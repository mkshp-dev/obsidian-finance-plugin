// src/engine/index.ts
// Chooses the query engine for each run.
//
//   bean-query  – Python Beancount, desktop only (the long-standing default).
//   rustledger  – rustledger in WebAssembly, runs anywhere Obsidian does.
//
// Mobile always uses rustledger. On desktop the "auto" setting keeps
// bean-query when a command is configured, and falls back to rustledger when
// there is none, so a desktop without Python still gets a working plugin.

import { TFile, type TAbstractFile } from 'obsidian';
import type BeancountPlugin from '../main';
import type { QueryEngine, QueryEngineId } from './types';
import { BeanQueryEngine } from './beanQueryEngine';
import { RustledgerEngine, type LedgerFileSource } from './rustledger/rustledgerEngine';
import { loadRustledger } from './rustledger/module';
import { isMobileApp } from '../utils/platform';
import { getVaultRelativePath } from '../utils/fileEditor';
import { toEnginePath } from '../utils/vaultPath';

export type { BQLFormat, QueryEngine, QueryEngineId, QueryEngineSetting } from './types';

const LEDGER_EXTENSIONS = new Set(['beancount', 'bean']);

export function isLedgerFile(file: TAbstractFile | null | undefined): boolean {
    return file instanceof TFile && LEDGER_EXTENSIONS.has(file.extension);
}

function vaultSource(plugin: BeancountPlugin): LedgerFileSource {
    const vault = plugin.app.vault;
    return {
        listFiles: () => vault.getFiles().filter(f => LEDGER_EXTENSIONS.has(f.extension)).map(f => f.path),
        stat: async (path) => {
            const s = await vault.adapter.stat(path);
            return s ? { mtime: s.mtime, size: s.size } : null;
        },
        read: (path) => vault.adapter.read(path),
        toRelative: (p) => getVaultRelativePath(plugin, p),
        toEnginePath: (rel) => toEnginePath(plugin, rel),
    };
}

export class QueryEngines {
    private beanQuery: BeanQueryEngine | null = null;
    private rustledger: RustledgerEngine | null = null;

    constructor(private plugin: BeancountPlugin) {}

    /** The engine the next query will use. */
    activeId(): QueryEngineId {
        if (isMobileApp()) return 'rustledger';
        const setting = this.plugin.settings.queryEngine ?? 'auto';
        if (setting === 'auto') return this.plugin.settings.beancountCommand ? 'bean-query' : 'rustledger';
        return setting;
    }

    active(): QueryEngine {
        return this.activeId() === 'rustledger' ? this.getRustledger() : this.getBeanQuery();
    }

    /** True when queries can run: rustledger always can, bean-query needs a command. */
    canQuery(): boolean {
        return this.activeId() === 'rustledger' || !!this.plugin.settings.beancountCommand;
    }

    invalidate(): void {
        this.rustledger?.invalidate();
    }

    dispose(): void {
        this.rustledger?.dispose();
        this.rustledger = null;
        this.beanQuery = null;
    }

    private getBeanQuery(): BeanQueryEngine {
        return (this.beanQuery ??= new BeanQueryEngine(this.plugin));
    }

    private getRustledger(): RustledgerEngine {
        return (this.rustledger ??= new RustledgerEngine(vaultSource(this.plugin), loadRustledger));
    }
}
