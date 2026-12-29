// src/engine/rustledger/rustledgerEngine.ts
// In-process engine: rustledger compiled to WebAssembly. Runs on desktop and
// mobile alike, with no Python install.
//
// The WASM build has no file system, so the engine hands it the ledger's files
// as a { path: text } map read through Obsidian's vault adapter. The parsed
// ledger is kept between queries and rebuilt only after a .beancount file
// changes, so a dashboard's dozen queries parse the ledger once.

import type { BQLFormat, QueryEngine } from '../types';
import type { RustledgerModule } from './module';
import {
    formatErrorsText,
    isErrorsCommand,
    isPrintResult,
    toCsv,
    toPrintText,
    toTextTable,
    type RlError,
    type RlQueryResult,
} from './format';
import { Logger } from '../../utils/logger';

/** Where the engine reads ledger files from. The plugin passes the vault. */
export interface LedgerFileSource {
    /** Vault-relative paths of every Beancount file the ledger may include. */
    listFiles(): string[];
    /** Size and modification time, used to skip unchanged files. */
    stat(path: string): Promise<{ mtime: number; size: number } | null>;
    read(path: string): Promise<string>;
    /** Engine path (absolute on desktop) → vault-relative path. */
    toRelative(enginePath: string): string;
    /** Vault-relative path → the path shown to the user and to parsers. */
    toEnginePath(relativePath: string): string;
}

interface RlLedger {
    query(q: string): RlQueryResult;
    getErrors(): RlError[];
    free(): void;
}

interface LoadedLedger {
    entry: string;
    ledger: RlLedger | null;
    /** Set when an include uses a glob, which Ledger.fromFiles can't expand. */
    useHost: boolean;
    /** Entry locations by date + metadata, built on first need (see fillLocations). */
    locations?: Map<string, { filename: string; lineno: number }[]>;
}

const LOCATION_EXPR = /meta\(\s*'(filename|lineno)'\s*\)/i;
const GLOB_INCLUDE = /^\s*include\s+"[^"]*[*?[][^"]*"/m;

/** Thrown for a query rustledger answers with an error, not rows. */
export class RustledgerQueryError extends Error {
    constructor(message: string, readonly errors: RlError[]) {
        super(message);
        this.name = 'RustledgerQueryError';
    }
}

export class RustledgerEngine implements QueryEngine {
    readonly id = 'rustledger' as const;

    private files = new Map<string, { mtime: number; size: number; text: string }>();
    private loaded = new Map<string, LoadedLedger>();
    private dirty = true;
    private building: Promise<void> | null = null;

    constructor(
        private source: LedgerFileSource,
        private loadModule: () => Promise<RustledgerModule>,
    ) {}

    invalidate(): void {
        this.dirty = true;
    }

    dispose(): void {
        for (const l of this.loaded.values()) l.ledger?.free();
        this.loaded.clear();
        this.files.clear();
    }

    async run(query: string, filePath: string, format: BQLFormat): Promise<string> {
        const rl = await this.loadModule();
        await this.refreshFiles();
        const entry = this.source.toRelative(filePath);
        if (!this.files.has(entry)) {
            throw new Error(`Ledger file not found in the vault: ${entry}`);
        }

        if (isErrorsCommand(query)) {
            return formatErrorsText(this.ledgerErrors(rl, entry), f => this.source.toEnginePath(f));
        }

        const result = this.query(rl, entry, query);
        const columns = result.columns ?? [];
        const rows = result.rows ?? [];
        if (columns.length === 0) {
            throw new RustledgerQueryError(this.describeErrors(result.errors ?? []), result.errors ?? []);
        }

        const mapCell = (v: unknown) => (typeof v === 'string' && this.files.has(v) ? this.source.toEnginePath(v) : v);
        if (isPrintResult(columns)) return toPrintText(rows);
        return format === 'csv' ? toCsv(columns, rows, mapCell) : toTextTable(columns, rows, mapCell);
    }

    // ------------------------------------------------------------------ //

    private query(rl: RustledgerModule, entry: string, query: string): RlQueryResult {
        const result = this.rawQuery(rl, entry, query);
        return LOCATION_EXPR.test(query) ? this.fillLocations(rl, entry, query, result) : result;
    }

    /**
     * rustledger's #events and #commodities tables leave `filename` and
     * `lineno` out of `meta`, which bean-query includes and the plugin needs to
     * find a budget, schedule or commodity in its file. #entries does carry
     * them, so this matches each row to its entry by date and metadata and
     * fills the two columns in.
     */
    private fillLocations(rl: RustledgerModule, entry: string, query: string, result: RlQueryResult): RlQueryResult {
        const columns = result.columns ?? [];
        const rows = result.rows ?? [];
        const parsed = /^\s*SELECT\s+([\s\S]+?)\s+FROM\s+(#?(?:events|commodities))\b([\s\S]*)$/i.exec(query);
        if (!parsed || columns.length === 0 || rows.length === 0) return result;

        // Only bare `meta('filename')` / `meta('lineno')` columns, optionally aliased.
        const targets = splitTopLevel(parsed[1])
            .map((expr, i) => ({ i, key: /^meta\(\s*'(filename|lineno)'\s*\)(?:\s+AS\s+\w+)?$/i.exec(expr)?.[1]?.toLowerCase() }))
            .filter((t): t is { i: number; key: string } => !!t.key);
        if (targets.length === 0) return result;

        const keys = this.rawQuery(rl, entry, `SELECT date, meta FROM ${parsed[2]}${parsed[3]}`).rows ?? [];
        if (keys.length !== rows.length) return result;

        const index = this.locationIndex(rl, entry);
        const used = new Map<string, number>();
        for (let r = 0; r < rows.length; r++) {
            const k = locationKey(keys[r][0], keys[r][1]);
            const found = index.get(k);
            if (!found) continue;
            const n = used.get(k) ?? 0;
            used.set(k, n + 1);
            const loc = found[Math.min(n, found.length - 1)];
            for (const t of targets) {
                if (rows[r][t.i] === null || rows[r][t.i] === undefined) rows[r][t.i] = t.key === 'filename' ? loc.filename : loc.lineno;
            }
        }
        return result;
    }

    private locationIndex(rl: RustledgerModule, entry: string): Map<string, { filename: string; lineno: number }[]> {
        const loaded = this.ledgerFor(rl, entry);
        if (loaded.locations) return loaded.locations;
        const index = new Map<string, { filename: string; lineno: number }[]>();
        const res = this.rawQuery(rl, entry, `SELECT date, meta, filename, lineno FROM #entries WHERE type = 'event' OR type = 'commodity'`);
        for (const [date, meta, filename, lineno] of res.rows ?? []) {
            const k = locationKey(date, meta);
            const list = index.get(k) ?? [];
            list.push({ filename: String(filename), lineno: Number(lineno) });
            index.set(k, list);
        }
        loaded.locations = index;
        return index;
    }

    private rawQuery(rl: RustledgerModule, entry: string, query: string): RlQueryResult {
        const loaded = this.ledgerFor(rl, entry);
        if (loaded.useHost) {
            return rl.queryWithHost(this.host(), entry, query) as RlQueryResult;
        }
        return loaded.ledger!.query(query);
    }

    private ledgerErrors(rl: RustledgerModule, entry: string): RlError[] {
        const loaded = this.ledgerFor(rl, entry);
        if (loaded.useHost) {
            const v = rl.validateWithHost(this.host(), entry) as { errors?: RlError[] };
            return v.errors ?? [];
        }
        return loaded.ledger!.getErrors();
    }

    private ledgerFor(rl: RustledgerModule, entry: string): LoadedLedger {
        const cached = this.loaded.get(entry);
        if (cached) return cached;

        const map: Record<string, string> = {};
        let useHost = false;
        for (const [path, f] of this.files) {
            map[path] = f.text;
            if (!useHost && GLOB_INCLUDE.test(f.text)) useHost = true;
        }

        const started = Date.now();
        const loaded: LoadedLedger = {
            entry,
            useHost,
            ledger: useHost ? null : (rl.Ledger.fromFiles(map, entry)),
        };
        Logger.log(`[rustledger] Loaded ${entry} from ${this.files.size} file(s) in ${Date.now() - started} ms${useHost ? ' (glob includes)' : ''}`);
        this.loaded.set(entry, loaded);
        return loaded;
    }

    /** File access for queryWithHost, served from the in-memory copies. */
    private host() {
        const files = this.files;
        return {
            readFile: (path: string) => files.get(normalize(path))?.text ?? null,
            glob: (pattern: string) => {
                const re = globToRegExp(normalize(pattern));
                return [...files.keys()].filter(p => re.test(p));
            },
            realpath: (path: string) => normalize(path),
        };
    }

    /** Re-reads changed files after invalidate(); concurrent callers share one pass. */
    private async refreshFiles(): Promise<void> {
        if (!this.dirty) return;
        if (!this.building) {
            this.building = (async () => {
                this.dirty = false;
                const paths = this.source.listFiles();
                const next = new Map<string, { mtime: number; size: number; text: string }>();
                let changed = paths.length !== this.files.size;
                for (const path of paths) {
                    const stat = await this.source.stat(path);
                    const prev = this.files.get(path);
                    if (prev && stat && prev.mtime === stat.mtime && prev.size === stat.size) {
                        next.set(path, prev);
                        continue;
                    }
                    changed = true;
                    const text = await this.source.read(path);
                    next.set(path, { mtime: stat?.mtime ?? 0, size: stat?.size ?? text.length, text });
                }
                this.files = next;
                if (changed) {
                    for (const l of this.loaded.values()) l.ledger?.free();
                    this.loaded.clear();
                }
            })().finally(() => { this.building = null; });
        }
        await this.building;
        // A change that arrived while reading is picked up by the next query.
    }

    private describeErrors(errors: RlError[]): string {
        if (errors.length === 0) return 'rustledger returned no result for this query.';
        const blocking = errors.filter(e => e.severity !== 'warning');
        const shown = (blocking.length ? blocking : errors).slice(0, 3).map(e => {
            const where = e.file ? `${e.file}:${e.line ?? 0}: ` : '';
            return `${where}${e.message}`;
        });
        const more = errors.length > shown.length ? ` (and ${errors.length - shown.length} more)` : '';
        return shown.join('\n') + more;
    }
}

/** Date plus metadata (without its location keys), with keys sorted. */
function locationKey(date: unknown, meta: unknown): string {
    const m = (meta && typeof meta === 'object' ? meta : {}) as Record<string, unknown>;
    const clean = Object.keys(m).filter(k => k !== 'filename' && k !== 'lineno').sort().map(k => [k, String(m[k])]);
    return `|${JSON.stringify(clean)}`;
}

/** Splits a SELECT list on commas that are not inside brackets or quotes. */
function splitTopLevel(list: string): string[] {
    const out: string[] = [];
    let depth = 0, quote: string | null = null, start = 0;
    for (let i = 0; i < list.length; i++) {
        const c = list[i];
        if (quote) { if (c === quote) quote = null; continue; }
        if (c === "'" || c === '"') quote = c;
        else if (c === '(' || c === '[') depth++;
        else if (c === ')' || c === ']') depth--;
        else if (c === ',' && depth === 0) { out.push(list.slice(start, i).trim()); start = i + 1; }
    }
    out.push(list.slice(start).trim());
    return out;
}

function normalize(p: string): string {
    const parts: string[] = [];
    for (const piece of p.replace(/\\/g, '/').split('/')) {
        if (piece === '' || piece === '.') continue;
        if (piece === '..') { parts.pop(); continue; }
        parts.push(piece);
    }
    return parts.join('/');
}

function globToRegExp(glob: string): RegExp {
    let re = '';
    for (let i = 0; i < glob.length; i++) {
        const c = glob[i];
        if (c === '*') {
            if (glob[i + 1] === '*') { re += '.*'; i++; if (glob[i + 1] === '/') i++; }
            else re += '[^/]*';
        } else if (c === '?') re += '[^/]';
        else if ('\\^$+.()|{}[]'.includes(c)) re += '\\' + c;
        else re += c;
    }
    return new RegExp(`^${re}$`);
}
