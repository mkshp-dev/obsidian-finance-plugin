import { describe, it, expect } from 'vitest';
import { formulaSuggestions, type FormulaSuggestContext, type FormulaSuggestResult } from '../src/utils/import/formulaSuggest';

const ctx: FormulaSuggestContext = {
	columns: ['Date', 'Description', 'Dr / Cr', 'Amount', 'File name'],
	accounts: ['Assets:Bank:Kotak', 'Expenses:Food', 'Expenses:Shopping'],
	wantsAccount: false,
};

/** Suggestions with the cursor at `|`. */
function at(source: string, context = ctx, explicit = false) {
	const cursor = source.indexOf('|');
	const value = source.replace('|', '');
	return { value, result: formulaSuggestions(value, cursor, context, explicit) };
}

/** The field after picking the suggestion labelled `label`. */
function pick(value: string, result: FormulaSuggestResult | null, label: string): string {
	const item = result?.items.find((i) => i.label === label);
	if (!result || !item) throw new Error(`No suggestion ${label}`);
	return value.slice(0, result.from) + item.text + value.slice(result.to);
}

const labels = (r: FormulaSuggestResult | null) => r?.items.map((i) => i.label) ?? [];

describe('formulaSuggestions', () => {
	it('suggests nothing outside formulas', () => {
		expect(at('Desc|').result).toBeNull();
		expect(at('INR|').result).toBeNull();
	});

	it('offers columns after {{, starting matches first', () => {
		const { value, result } = at('={{d|');
		expect(labels(result)).toEqual(['Date', 'Description', 'Dr / Cr']);
		expect(pick(value, result, 'Description')).toBe('={{Description}}');
	});

	it('matches column names containing the text, and replaces a name already there', () => {
		const { value, result } = at('={{cr|Old}} + 1');
		expect(labels(result)).toEqual(['Description', 'Dr / Cr']);
		expect(pick(value, result, 'Dr / Cr')).toBe('={{Dr / Cr}} + 1');
	});

	it('starts a column on a single {', () => {
		const { value, result } = at('=-{|');
		expect(labels(result)).toContain('Amount');
		expect(pick(value, result, 'Amount')).toBe('=-{{Amount}}');
	});

	it('offers keywords and functions for a word', () => {
		const { value, result } = at('={{Amount}} > 0 AND {{Description}} co|');
		expect(labels(result)).toEqual(['CONTAINS', 'CONTAINS ALIAS']);
		expect(pick(value, result, 'CONTAINS')).toBe('={{Amount}} > 0 AND {{Description}} CONTAINS ');

		const fn = at('=sp|');
		expect(labels(fn.result)).toEqual(['SPLIT(…)']);
		expect(pick(fn.value, fn.result, 'SPLIT(…)')).toBe('=SPLIT(');
		expect(fn.result!.items[0].detail).toMatch(/SPLIT\(text/);
	});

	it('leaves out a keyword already typed in full', () => {
		expect(labels(at('=IF|').result)).toEqual([]);
		expect(at('=IF|').result).toBeNull();
	});

	it('suggests nothing inside quoted text, except accounts in account fields', () => {
		expect(at('=IF {{Description}} CONTAINS "Ex|').result).toBeNull();

		const account = { ...ctx, wantsAccount: true };
		const { value, result } = at('=ACCOUNT WHERE {{Description}} CONTAINS ALIAS ELSE "shop|"', account);
		expect(labels(result)).toEqual(['Expenses:Shopping']);
		expect(pick(value, result, 'Expenses:Shopping')).toBe('=ACCOUNT WHERE {{Description}} CONTAINS ALIAS ELSE "Expenses:Shopping"');

		const open = at('=IF {{Amount}} > 0 THEN "exp|', account);
		expect(pick(open.value, open.result, 'Expenses:Food')).toBe('=IF {{Amount}} > 0 THEN "Expenses:Food"');
	});

	it('handles escaped quotes and closed columns when finding the cursor', () => {
		expect(at('="a \\" b" + {{Am|').result?.items.map((i) => i.label)).toEqual(['Amount', 'File name']);
		expect(labels(at('={{Amount}} + ab|').result)).toEqual(['ABS(…)']);
	});

	it('lists everything right after =, or on Ctrl+Space', () => {
		const start = at('=|').result;
		expect(labels(start)).toContain('Description');
		expect(labels(start)).toContain('IF');
		expect(labels(start)).toContain('FORMAT_DATE(…)');

		expect(at('={{Amount}} |').result).toBeNull();
		expect(labels(at('={{Amount}} |', ctx, true).result)).toContain('AND');
	});

	it('does not treat part of a number as a word', () => {
		expect(at('=1.5e|').result).toBeNull();
	});
});
