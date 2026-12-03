// src/utils/quickAdd.ts
// Writing a transaction without the add-transaction form: from a snippet
// (Quick add picker, api.addSnippetTransaction) or from data/text
// supplied by another plugin (api.addTransaction). Errors are thrown so both
// callers can surface them their own way.

import type BeancountPlugin from '../main';
import type { TransactionData } from './directives/types';
import { createTransaction } from './directives/transactionDirectives';
import { parseTransactionText } from './transactionText';
import { todayISO } from './formatters';
import {
	hasPlaceholders,
	parsedToTransactionData,
	snippetToTransactionData,
	transactionDataError,
	type SnippetDefinition,
} from './snippets';

export { todayISO };

/** Validates, appends to the ledger and refreshes the Journal. */
export async function writeTransaction(plugin: BeancountPlugin, input: TransactionData | string): Promise<void> {
	const data = typeof input === 'string' ? parsedToTransactionData(parseTransactionText(input.trim())) : input;
	const problem = transactionDataError(data);
	if (problem) throw new Error(problem);

	const result = await createTransaction(plugin, data);
	if (!result.success) throw new Error(result.error || 'Could not write the transaction.');
	await plugin.journalStore.refresh();
	// Same as the ➕ form: refresh an open dashboard. The write already
	// succeeded, so a refresh failure isn't reported as one.
	await plugin.getDashboardRefreshCallback()().catch(() => undefined);
}

export function findSnippet(plugin: BeancountPlugin, name: string): SnippetDefinition {
	if (!plugin.settings.enableUserSnippets) {
		throw new Error('Transaction snippets are turned off (Settings → Editor → User-defined snippets).');
	}
	const snippet = plugin.snippetDefinitions.find((s) => s.name === name)
		?? plugin.snippetDefinitions.find((s) => s.name.toLowerCase() === name.toLowerCase());
	if (!snippet) throw new Error(`No snippet named "${name}".`);
	return snippet;
}

/** Writes the snippet as-is, dated `date` (default today). */
export async function writeSnippetTransaction(plugin: BeancountPlugin, name: string, date = todayISO()): Promise<void> {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Invalid date "${date}" — expected YYYY-MM-DD.`);
	const snippet = findSnippet(plugin, name);
	if (hasPlaceholders(snippet.text)) {
		throw new Error(`Snippet "${snippet.name}" has fill-in fields (\${…}), so it can't be added without review.`);
	}
	await writeTransaction(plugin, snippetToTransactionData(snippet, date));
}
