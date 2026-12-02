// src/utils/snippets.ts
// User-defined transaction snippets (snippets.beancount): parsing the file into
// named templates, and turning a template into transaction data to write.
// Pure — no Obsidian or CodeMirror imports — so it's shared by the editor
// autocomplete, the add-transaction modal, the Quick add picker and the
// public API.

import type { TransactionData } from './directives/types';
import { parseTransactionText, type ParsedTransaction } from './transactionText';

/** Fired on `app.workspace` whenever the loaded snippets change. */
export const SNIPPETS_CHANGED_EVENT = 'beancount-finance:snippets-changed';

export interface SnippetDefinition {
	/** The `Snippet:` metadata value. */
	name: string;
	/** The transaction block with the `Snippet:` line removed, date as written in the file. */
	text: string;
}

const SNIPPET_META_LINE = /^\s*Snippet:\s*/i;
const DATE_PREFIX = /^\d{4}-\d{2}-\d{2}/;

/**
 * Every transaction in `content` that carries `Snippet: <name>` metadata.
 * Transactions without it are ignored (e.g. the sample header comments).
 */
export function parseSnippetDefinitions(content: string): SnippetDefinition[] {
	const definitions: SnippetDefinition[] = [];
	let block: string[] = [];
	let name: string | null = null;

	const finish = () => {
		if (block.length > 0 && name) {
			const lines = block.filter((line, i) => i === 0 || !SNIPPET_META_LINE.test(line));
			// Trailing blank lines and comments between blocks aren't part of the template.
			while (lines.length > 1 && (lines[lines.length - 1].trim() === '' || lines[lines.length - 1].trim().startsWith(';'))) {
				lines.pop();
			}
			definitions.push({ name, text: lines.join('\n') });
		}
		block = [];
		name = null;
	};

	for (const line of content.split(/\r?\n/)) {
		if (DATE_PREFIX.test(line)) {
			finish();
			block.push(line);
			continue;
		}
		if (block.length === 0) continue;

		const trimmed = line.trim();
		if (/^\s/.test(line) || trimmed === '' || trimmed.startsWith(';')) {
			block.push(line);
			const match = line.match(/^\s*Snippet:\s*(.+)$/i);
			if (match) {
				let value = match[1].trim();
				if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
					value = value.slice(1, -1);
				}
				name = value;
			}
		} else {
			finish();
		}
	}
	finish();

	return definitions;
}

/** `text` with its leading YYYY-MM-DD replaced by `date`. */
export function withDate(text: string, date: string): string {
	return text.replace(DATE_PREFIX, date);
}

/** CodeMirror snippet fields: `${1:default}`, `${name}`, `${1}`, and the `#{…}` forms. */
const PLACEHOLDER = /[$#]\{(?:\d+:?)?([^}]*)\}/g;

/** Whether the template has fill-in fields, so it can't be written as-is. */
export function hasPlaceholders(text: string): boolean {
	return new RegExp(PLACEHOLDER.source).test(text);
}

/** Replaces each fill-in field with the text CodeMirror would insert for it. */
export function resolvePlaceholders(text: string): string {
	return text.replace(PLACEHOLDER, '$1');
}

/** Parsed transaction text → the shape createTransaction() writes. */
export function parsedToTransactionData(parsed: ParsedTransaction): TransactionData {
	const dropSnippetKey = (map: Record<string, string>) =>
		Object.fromEntries(Object.entries(map).filter(([key]) => key.toLowerCase() !== 'snippet'));
	return {
		date: parsed.date,
		flag: parsed.flag,
		payee: parsed.payee || undefined,
		narration: parsed.narration,
		tags: parsed.tags,
		links: parsed.links,
		metadata: dropSnippetKey(parsed.metadata),
		postings: parsed.postings.map((p) => ({
			account: p.account,
			amount: p.amount || undefined,
			currency: p.currency || undefined,
			flag: p.flag ?? undefined,
			comment: p.comment || undefined,
			metadata: dropSnippetKey(p.metadata),
			cost: p.cost ?? undefined,
			price: p.price ?? undefined,
		})),
	};
}

/** The snippet as a transaction dated `date`. Fill-in fields must be resolved first. */
export function snippetToTransactionData(snippet: SnippetDefinition, date: string): TransactionData {
	return parsedToTransactionData(parseTransactionText(withDate(snippet.text, date)));
}

/**
 * Why `data` can't be written, or null when it looks like a transaction.
 * Only catches what would produce a malformed block — balancing and
 * open-account checks are left to bean-check, as for every other write.
 */
export function transactionDataError(data: TransactionData): string | null {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date ?? '')) {
		return `Invalid date "${data.date ?? ''}" — expected YYYY-MM-DD.`;
	}
	const postings = data.postings ?? [];
	if (postings.length === 0) return 'A transaction needs at least one posting.';
	for (const posting of postings) {
		if (!/^[^\s:]+(:[^\s:]+)+$/.test(posting.account ?? '')) {
			return `Invalid account "${posting.account ?? ''}".`;
		}
		if ((posting.amount !== undefined && posting.amount !== '') !== !!posting.currency) {
			return `Posting to ${posting.account} needs both an amount and a currency, or neither.`;
		}
	}
	if (postings.filter((p) => p.amount === undefined || p.amount === '').length > 1) {
		return 'At most one posting can leave its amount blank.';
	}
	return null;
}

/** One-line summary for a button: "Cafe · 4.50 USD" (first posting with an amount). */
export function snippetSummary(snippet: SnippetDefinition): string {
	const parsed = parseTransactionText(resolvePlaceholders(snippet.text));
	const withAmount = parsed.postings.find((p) => p.amount);
	const amount = withAmount ? `${withAmount.amount.replace(/^-/, '')} ${withAmount.currency}` : '';
	return [parsed.payee || parsed.narration, amount].filter(Boolean).join(' · ');
}
