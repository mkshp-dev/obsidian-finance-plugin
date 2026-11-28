// src/utils/import/formulaSuggest.ts
// What to suggest while typing a formula (`=…`) in an import template field:
// column names after `{{`, functions and keywords while typing a word, and
// account names inside quotes in an account field.

import { FUNCTION_NAMES, functionHelp } from './expression';

export interface FormulaSuggestion {
	kind: 'column' | 'function' | 'keyword' | 'account';
	/** What the list shows. */
	label: string;
	/** A short explanation shown under the label. */
	detail?: string;
	/** Replaces the text between the result's `from` and `to`. */
	text: string;
}

export interface FormulaSuggestResult {
	from: number;
	to: number;
	items: FormulaSuggestion[];
}

export interface FormulaSuggestContext {
	/** Column names usable in `{{…}}`, including built-ins like File name. */
	columns: string[];
	/** Open accounts, offered inside quotes when `wantsAccount`. */
	accounts: string[];
	/** The field is a posting account, so quoted text is usually an account. */
	wantsAccount: boolean;
}

const KEYWORDS: { label: string; detail: string }[] = [
	{ label: 'IF', detail: 'IF condition THEN value ELSE value' },
	{ label: 'THEN', detail: 'The value when the IF condition holds' },
	{ label: 'ELSE', detail: 'The value otherwise (also ELSE IF …)' },
	{ label: 'AND', detail: 'Both conditions hold' },
	{ label: 'OR', detail: 'Either condition holds' },
	{ label: 'NOT', detail: 'The condition doesn\'t hold' },
	{ label: 'CONTAINS', detail: 'Text contains other text (ignores case and extra spaces)' },
	{ label: 'STARTS WITH', detail: 'Text starts with other text' },
	{ label: 'ENDS WITH', detail: 'Text ends with other text' },
	{ label: 'IS EMPTY', detail: 'The value is empty' },
	{ label: 'IS NOT EMPTY', detail: 'The value isn\'t empty' },
	{ label: 'ACCOUNT WHERE', detail: 'ACCOUNT WHERE {{Column}} CONTAINS ALIAS ELSE "Expenses:…": the account whose alias matches' },
	{ label: 'ALIAS WHERE', detail: 'ALIAS WHERE {{Column}} CONTAINS ALIAS: the alias that matched, e.g. as a tidy payee' },
	{ label: 'CONTAINS ALIAS', detail: 'In a lookup: an alias appears in the text as whole words' },
	{ label: 'EQUALS ALIAS', detail: 'In a lookup: the whole text equals an alias' },
];

/** Case-insensitive match, with names starting with the query first, then names containing it. */
function rank<T>(items: T[], query: string, name: (item: T) => string): T[] {
	const q = query.toLowerCase();
	if (!q) return items;
	const starts: T[] = [];
	const contains: T[] = [];
	for (const item of items) {
		const n = name(item).toLowerCase();
		if (n.startsWith(q)) starts.push(item);
		else if (n.includes(q)) contains.push(item);
	}
	return [...starts, ...contains];
}

function columnItems(columns: string[], query: string, prefix: string): FormulaSuggestion[] {
	return rank(columns, query, (c) => c).map((c) => ({ kind: 'column', label: c, text: `${prefix}${c}}}` }));
}

function wordItems(query: string): FormulaSuggestion[] {
	const q = query.toUpperCase();
	const keywords = KEYWORDS
		.filter((k) => k.label.startsWith(q) && k.label !== q)
		.map((k): FormulaSuggestion => ({ kind: 'keyword', label: k.label, detail: k.detail, text: `${k.label} ` }));
	const functions = FUNCTION_NAMES
		.filter((f) => f.startsWith(q))
		.map((f): FormulaSuggestion => ({ kind: 'function', label: `${f}(…)`, detail: functionHelp(f), text: `${f}(` }));
	return [...keywords, ...functions];
}

/**
 * Suggestions for the formula in `value` with the cursor at `cursor`, or
 * null when there's nothing to suggest (not a formula, inside plain quoted
 * text, or between words). `explicit` (Ctrl+Space) lists everything that
 * fits even before anything is typed.
 */
export function formulaSuggestions(
	value: string,
	cursor: number,
	ctx: FormulaSuggestContext,
	explicit = false,
): FormulaSuggestResult | null {
	const lead = /^\s*=/.exec(value);
	if (!lead || cursor < lead[0].length) return null;

	// Where the cursor is: plain formula code, inside "quotes", or inside {{a column name.
	let state: 'code' | 'string' | 'column' = 'code';
	let start = 0;
	for (let i = lead[0].length; i < cursor; i++) {
		const ch = value[i];
		if (state === 'string') {
			if (ch === '\\') i++;
			else if (ch === '"') state = 'code';
		} else if (state === 'column') {
			if (value.startsWith('}}', i)) { state = 'code'; i++; }
		} else if (ch === '"') {
			state = 'string';
			start = i + 1;
		} else if (value.startsWith('{{', i)) {
			state = 'column';
			start = i + 2;
			i++;
		}
	}
	const before = value.slice(0, cursor);
	const after = value.slice(cursor);

	if (state === 'column') {
		// Replace the rest of a name already there, and its closing }}.
		const rest = /^[^{}"]*\}\}/.exec(after);
		const items = columnItems(ctx.columns, value.slice(start, cursor).trim(), '');
		return items.length ? { from: start, to: cursor + (rest ? rest[0].length : 0), items } : null;
	}

	if (state === 'string') {
		if (!ctx.wantsAccount) return null;
		const query = value.slice(start, cursor);
		const closing = after.indexOf('"');
		const items = rank(ctx.accounts, query, (a) => a)
			.filter((a) => a !== query)
			.map((a): FormulaSuggestion => ({ kind: 'account', label: a, text: closing < 0 ? `${a}"` : a }));
		return items.length ? { from: start, to: closing < 0 ? cursor : cursor + closing, items } : null;
	}

	// A single { starts a column name.
	if (before.endsWith('{')) {
		const items = columnItems(ctx.columns, '', '{{');
		return items.length ? { from: cursor - 1, to: cursor, items } : null;
	}

	const word = /[A-Za-z_][A-Za-z0-9_]*$/.exec(before);
	if (word && !/[0-9.]$/.test(before.slice(0, word.index))) {
		const tail = /^[A-Za-z0-9_]*/.exec(after)![0];
		const items = wordItems(word[0]);
		return items.length ? { from: word.index, to: cursor + tail.length, items } : null;
	}

	const nothingTyped = before.slice(lead[0].length).trim() === '';
	if (explicit || nothingTyped) {
		const items = [...columnItems(ctx.columns, '', '{{'), ...wordItems('')];
		return { from: cursor, to: cursor, items };
	}
	return null;
}
