// src/engine/rustledger/format.ts
// Turns rustledger's JSON query results into the text bean-query would print,
// so every parser in the plugin keeps working unchanged.
//
// bean-query's CSV renders an amount as "12.50 USD", a position as
// "10 AAPL {187.00 USD}", an inventory as its positions joined by ", ",
// a set (tags, links) as comma-joined names, and a dict as a Python repr.
// Pure functions: no Obsidian or WASM imports, so they are unit-tested directly.

export interface RlAmount { number: string; currency: string }
export interface RlCost { number?: string | null; currency?: string | null; date?: string | null; label?: string | null }
export interface RlPosition { units: RlAmount; cost?: RlCost | null }
export interface RlInventory { positions: RlPosition[] }

export interface RlQueryResult {
    columns?: string[] | null;
    rows?: unknown[][] | null;
    errors?: RlError[] | null;
}

export interface RlError {
    message: string;
    code?: string | null;
    phase?: string | null;
    file?: string | null;
    line?: number | null;
    severity?: string | null;
}

function isObject(v: unknown): v is Record<string, unknown> {
    return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isAmount(v: unknown): v is RlAmount {
    return isObject(v) && typeof v.number === 'string' && typeof v.currency === 'string' && Object.keys(v).length === 2;
}

function isPosition(v: unknown): v is RlPosition {
    return isObject(v) && isAmount(v.units);
}

function isInventory(v: unknown): v is RlInventory {
    return isObject(v) && Array.isArray(v.positions) && Object.keys(v).length === 1;
}

export function formatAmount(a: RlAmount): string {
    return `${a.number} ${a.currency}`;
}

/** "10 AAPL {187.00 USD}" — the cost's date and label are left out, as bean-query does. */
export function formatPosition(p: RlPosition): string {
    const units = formatAmount(p.units);
    const cost = p.cost;
    if (!cost || cost.number === undefined || cost.number === null || !cost.currency) return units;
    return `${units} {${cost.number} ${cost.currency}}`;
}

/** Positions joined by ", ", sorted by currency like bean-query's inventory. */
export function formatInventory(inv: RlInventory): string {
    const positions = [...inv.positions].sort((a, b) => {
        const byCurrency = a.units.currency.localeCompare(b.units.currency);
        if (byCurrency !== 0) return byCurrency;
        return (a.cost?.date ?? '').localeCompare(b.cost?.date ?? '');
    });
    return positions.map(formatPosition).join(', ');
}

/** Python repr of a scalar, as bean-query prints it inside a dict. */
function reprScalar(v: unknown): string {
    if (v === null || v === undefined) return 'None';
    if (typeof v === 'boolean') return v ? 'True' : 'False';
    if (typeof v === 'number') return String(v);
    if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
    return `'${formatCell(v)}'`;
}

function formatDict(d: Record<string, unknown>): string {
    const entries = Object.entries(d).map(([k, v]) => `${reprScalar(k)}: ${reprScalar(v)}`);
    return `{${entries.join(', ')}}`;
}

/** One cell as bean-query would print it in CSV and text output. */
export function formatCell(v: unknown): string {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'number') return String(v);
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (Array.isArray(v)) return v.map(formatCell).join(',');
    if (isAmount(v)) return formatAmount(v);
    if (isInventory(v)) return formatInventory(v);
    if (isPosition(v)) return formatPosition(v);
    if (isObject(v)) return formatDict(v);
    return String(v);
}

function csvField(text: string): string {
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Header plus rows, comma-separated, quoted where needed. */
export function toCsv(columns: string[], rows: unknown[][], mapCell: (v: unknown) => unknown = v => v): string {
    const lines = [columns.map(csvField).join(',')];
    for (const row of rows) {
        const line = row.map(cell => csvField(formatCell(mapCell(cell)))).join(',');
        // Python's csv module (bean-query) writes a lone empty field as "" so the row isn't blank.
        lines.push(line === '' && row.length === 1 ? '""' : line);
    }
    return lines.join('\n') + '\n';
}

/** A plain aligned table, close to bean-query's `-f text`. */
export function toTextTable(columns: string[], rows: unknown[][], mapCell: (v: unknown) => unknown = v => v): string {
    const cells = rows.map(row => row.map(cell => formatCell(mapCell(cell)).replace(/\r?\n/g, ' ')));
    const widths = columns.map((c, i) => Math.max(c.length, ...cells.map(r => (r[i] ?? '').length)));
    const pad = (s: string, w: number) => s + ' '.repeat(Math.max(0, w - s.length));
    const lines = [
        columns.map((c, i) => pad(c, widths[i])).join('  ').trimEnd(),
        widths.map(w => '-'.repeat(w)).join('  '),
        ...cells.map(r => columns.map((_, i) => pad(r[i] ?? '', widths[i])).join('  ').trimEnd()),
    ];
    return lines.join('\n') + '\n';
}

/** True for the result of a PRINT statement: one "directive" column of Beancount text. */
export function isPrintResult(columns: string[]): boolean {
    return columns.length === 1 && columns[0] === 'directive';
}

/** PRINT output: the directives one after another, as bean-query prints them. */
export function toPrintText(rows: unknown[][]): string {
    return rows.map(r => String(r[0] ?? '')).join('').replace(/^\n+/, '');
}

/**
 * `.errors` text: "<file>:<line>: <message>" per error, the format
 * parseLintErrors() and the sidebar's error list read.
 */
export function formatErrorsText(errors: RlError[], mapFile: (file: string) => string = f => f): string {
    return errors
        .filter(e => e.severity !== 'warning')
        .map(e => {
            const where = e.file ? `${mapFile(e.file)}:${e.line ?? 0}: ` : '';
            return `${where}${e.message}`;
        })
        .join('\n') + (errors.length ? '\n' : '');
}

/** True when `query` is bean-query's `.errors` / `errors` shell command. */
export function isErrorsCommand(query: string): boolean {
    return /^\s*\.?errors\s*;?\s*$/i.test(query);
}
