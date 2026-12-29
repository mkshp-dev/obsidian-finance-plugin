// src/engine/types.ts
// The query-engine seam. Everything that reads the ledger goes through
// runQuery(), which hands the query to one of these engines.

/** Output formats a query can be rendered in (bean-query's `-f` values). */
export type BQLFormat = 'csv' | 'text' | 'beancount';

/** Engine ids as stored in settings. `auto` picks per platform. */
export type QueryEngineId = 'bean-query' | 'rustledger';
export type QueryEngineSetting = 'auto' | QueryEngineId;

export interface QueryEngine {
    readonly id: QueryEngineId;
    /**
     * Runs a BQL query against `filePath` (an engine path: absolute on
     * desktop, vault-relative on mobile) and returns bean-query-shaped output.
     */
    run(query: string, filePath: string, format: BQLFormat): Promise<string>;
    /** Drops anything cached about the ledger (after files change). */
    invalidate(): void;
    /** Frees resources when the plugin unloads. */
    dispose(): void;
}
