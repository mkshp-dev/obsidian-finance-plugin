// src/utils/queryRunner.ts
// BQL query execution — the foundational utility that all other utils depend on.
// The work is done by the active query engine (src/engine): bean-query on a
// desktop with Python, rustledger (WebAssembly) on mobile or without Python.

import type BeancountPlugin from '../main';
import { getMainLedgerPath } from './structuredLayout';
import type { BQLFormat } from '../engine/types';

export type { BQLFormat };

/**
 * Executes a Beancount query (BQL) against the configured ledger file.
 *
 * @param {BeancountPlugin} plugin  - The plugin instance (for settings).
 * @param {string}          query   - The BQL query string.
 * @param {string}         [filepath] - Optional path to a specific file. Defaults to the main ledger.
 * @param {BQLFormat}      [format='csv'] - Output format (bean-query's -f flag).
 * @returns {Promise<string>} The raw output of the query in the requested format.
 * @throws {Error} If the query fails or command / path is not configured.
 */
export async function runQuery(plugin: BeancountPlugin, query: string, filepath?: string, format: BQLFormat = 'csv'): Promise<string> {
    const filePath = filepath || getMainLedgerPath(plugin);
    if (!filePath) throw new Error('File path not set.');
    return plugin.queryEngines.active().run(query, filePath, format);
}
