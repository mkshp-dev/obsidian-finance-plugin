// src/api.ts
//
// Public API surface exposed to other Obsidian plugins.
// Access via: (app.plugins.plugins['beancount-finance'] as any).api
//
// Example usage from another plugin:
//
//   const financePlugin = (app.plugins.plugins as any)['beancount-finance'];
//   if (financePlugin?.api) {
//     const csv = await financePlugin.api.runQuery('SELECT account, sum(position) GROUP BY account');
//     await financePlugin.api.addSnippetTransaction('Coffee');
//   }

import type BeancountPlugin from './main';
import { runQuery, type BQLFormat } from './utils/queryRunner';
import type { TransactionData } from './utils/directives/types';
import { writeSnippetTransaction, writeTransaction, todayISO } from './utils/quickAdd';

export type { TransactionData };

/**
 * The typed public API object exposed on the plugin instance.
 * Other plugins receive this via `(app.plugins.plugins['beancount-finance'] as any).api`.
 */
export interface BeancountPluginApi {
    /**
     * Execute a Beancount Query Language (BQL) statement against the configured ledger.
     *
     * @param query    - A valid BQL query string (e.g. `"SELECT account, sum(position) GROUP BY account"`).
     * @param filepath - Optional absolute path to a `.beancount` file.
     *                   Defaults to the file configured in the plugin settings.
     * @param format   - Output format requested from `bean-query`.
     *                   `'csv'` (default) | `'text'` | `'beancount'`
     * @returns A promise that resolves to the raw query output as a string.
     *
     * @example
     * // Retrieve all open balances as CSV
     * const csv = await api.runQuery('SELECT account, sum(position) GROUP BY account');
     *
     * @example
     * // Query a specific ledger file in text format
     * const txt = await api.runQuery('SELECT date, narration', '/path/to/other.beancount', 'text');
     */
    runQuery(query: string, filepath?: string, format?: BQLFormat): Promise<string>;

    /**
     * Append a transaction to the ledger, in the same file the Add Transaction
     * form would use for its date. Rejects (and writes nothing) when the date,
     * an account or a posting is malformed. Balancing and open accounts are
     * checked by bean-check afterwards, as for any other edit.
     *
     * @param transaction - Beancount text for one transaction, or a `TransactionData` object.
     *
     * @example
     * await api.addTransaction(`2026-12-01 * "Cafe" "Coffee"
     *   Expenses:Food:Coffee   4.50 USD
     *   Assets:Cash`);
     */
    addTransaction(transaction: string | TransactionData): Promise<void>;

    /** Names of the user's transaction snippets (empty when snippets are turned off). */
    listSnippets(): string[];

    /**
     * Append the snippet called `name` (exact match first, then case-insensitive)
     * as a transaction dated `options.date`, or today. Rejects when snippets are
     * turned off, no snippet has that name, or the snippet has `${…}` fill-in
     * fields — those need values, so they can't be written as-is.
     */
    addSnippetTransaction(name: string, options?: { date?: string }): Promise<void>;
}

/**
 * Builds the API object that is assigned to `BeancountPlugin.api`.
 * Called once during `onload()`.
 *
 * @internal
 */
export function createPluginApi(plugin: BeancountPlugin): BeancountPluginApi {
    return {
        runQuery(query: string, filepath?: string, format: BQLFormat = 'csv'): Promise<string> {
            return runQuery(plugin, query, filepath, format);
        },
        addTransaction(transaction: string | TransactionData): Promise<void> {
            return writeTransaction(plugin, transaction);
        },
        listSnippets(): string[] {
            return plugin.settings.enableUserSnippets ? plugin.snippetDefinitions.map((s) => s.name) : [];
        },
        addSnippetTransaction(name: string, options: { date?: string } = {}): Promise<void> {
            return writeSnippetTransaction(plugin, name, options.date ?? todayISO());
        },
    };
}
