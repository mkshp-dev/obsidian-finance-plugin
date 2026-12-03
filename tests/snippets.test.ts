import { describe, it, expect } from 'vitest';
import {
	parseSnippetDefinitions,
	withDate,
	hasPlaceholders,
	resolvePlaceholders,
	snippetToTransactionData,
	transactionDataError,
	snippetSummary,
} from '../src/utils/snippets';

const FILE = `;; User-Defined Transaction Snippets
;;
2026-01-01 * "Cafe" "Coffee" #food
  Snippet: "Coffee"
  Expenses:Food:Coffee   4.50 USD
  Assets:Cash

; a comment between blocks
2026-01-01 * "Landlord" "Rent"
  Assets:Checking  -\${1:1500.00} USD
  Snippet: Rent
  Expenses:Rent

2026-01-01 * "Not a snippet"
  Assets:Cash  1 USD
  Equity:Opening
`;

describe('parseSnippetDefinitions', () => {
	const defs = parseSnippetDefinitions(FILE);

	it('keeps only transactions with Snippet metadata, quoted or not', () => {
		expect(defs.map((d) => d.name)).toEqual(['Coffee', 'Rent']);
	});

	it('drops the Snippet line and trailing comments/blank lines', () => {
		expect(defs[0].text).toBe(
			'2026-01-01 * "Cafe" "Coffee" #food\n  Expenses:Food:Coffee   4.50 USD\n  Assets:Cash'
		);
	});

	it('handles CRLF files', () => {
		expect(parseSnippetDefinitions(FILE.replace(/\n/g, '\r\n')).map((d) => d.name)).toEqual(['Coffee', 'Rent']);
	});
});

describe('placeholders', () => {
	it('detects and resolves CodeMirror fields', () => {
		expect(hasPlaceholders('Assets:Cash  4.50 USD')).toBe(false);
		expect(hasPlaceholders('Assets:Cash  ${1:4.50} USD')).toBe(true);
		expect(resolvePlaceholders('"${payee}" ${1:Assets:Cash} ${2} #{3:x}')).toBe('"payee" Assets:Cash  x');
	});

	it('does not treat a #tag as a field', () => {
		expect(hasPlaceholders('2026-01-01 * "x" #food')).toBe(false);
	});
});

describe('snippetToTransactionData', () => {
	const [coffee] = parseSnippetDefinitions(FILE);

	it('re-dates the snippet and keeps payee, tags and the elided posting', () => {
		const data = snippetToTransactionData(coffee, '2026-12-01');
		expect(data.date).toBe('2026-12-01');
		expect(data.payee).toBe('Cafe');
		expect(data.narration).toBe('Coffee');
		expect(data.tags).toEqual(['food']);
		expect(data.metadata).toEqual({});
		expect(data.postings).toHaveLength(2);
		expect(data.postings![0]).toMatchObject({ account: 'Expenses:Food:Coffee', amount: '4.50', currency: 'USD' });
		expect(data.postings![1].amount).toBeUndefined();
		expect(transactionDataError(data)).toBeNull();
	});

	it('withDate only touches the leading date', () => {
		expect(withDate('2026-01-01 * "2026-01-01"', '2026-12-01')).toBe('2026-12-01 * "2026-01-01"');
	});
});

describe('transactionDataError', () => {
	const ok = {
		date: '2026-12-01',
		postings: [
			{ account: 'Expenses:Food', amount: '4.50', currency: 'USD' },
			{ account: 'Assets:Cash' },
		],
	};

	it('accepts a well-formed transaction', () => {
		expect(transactionDataError(ok)).toBeNull();
	});

	it('rejects bad dates, accounts, half amounts and two elided postings', () => {
		expect(transactionDataError({ ...ok, date: '12/01/2026' })).toMatch(/date/);
		expect(transactionDataError({ ...ok, postings: [] })).toMatch(/posting/);
		expect(transactionDataError({ ...ok, postings: [{ account: 'Cash' }] })).toMatch(/account/);
		expect(transactionDataError({ ...ok, postings: [{ account: 'Assets:Cash', amount: '1' }] })).toMatch(/currency/);
		expect(transactionDataError({ ...ok, postings: [{ account: 'Assets:A' }, { account: 'Assets:B' }] })).toMatch(/At most one/);
	});
});

describe('snippetSummary', () => {
	it('shows payee and the first amount without its sign', () => {
		const [coffee, rent] = parseSnippetDefinitions(FILE);
		expect(snippetSummary(coffee)).toBe('Cafe · 4.50 USD');
		expect(snippetSummary(rent)).toBe('Landlord · 1500.00 USD');
	});
});

describe('transactionPeriod', () => {
	it('reads year and month from the date string, whatever the timezone', async () => {
		const { transactionPeriod } = await import('../src/utils/structuredLayout');
		expect(transactionPeriod('2027-01-01')).toEqual({ year: '2027', month: '01' });
		expect(transactionPeriod('2026-12-01')).toEqual({ year: '2026', month: '12' });
		expect(transactionPeriod('2026-03-31')).toEqual({ year: '2026', month: '03' });
	});

	it('falls back to the local current period', async () => {
		const { transactionPeriod } = await import('../src/utils/structuredLayout');
		const now = new Date();
		expect(transactionPeriod()).toEqual({
			year: `${now.getFullYear()}`,
			month: `${now.getMonth() + 1}`.padStart(2, '0'),
		});
	});
});
