import { describe, it, expect } from 'vitest';
import {
	formatCell,
	formatErrorsText,
	isErrorsCommand,
	isPrintResult,
	toCsv,
	toPrintText,
} from '../src/engine/rustledger/format';
import { joinPath, relativeToVault } from '../src/utils/vaultPath';

describe('rustledger cell formatting', () => {
	it('renders amounts, positions and inventories as bean-query does', () => {
		expect(formatCell({ number: '12.50', currency: 'USD' })).toBe('12.50 USD');
		expect(formatCell({ units: { number: '10', currency: 'AAPL' }, cost: { number: '187.00', currency: 'USD', date: '2026-06-02' } }))
			.toBe('10 AAPL {187.00 USD}');
		expect(formatCell({ positions: [
			{ units: { number: '688.45', currency: 'USD' } },
			{ units: { number: '7', currency: 'AAPL' }, cost: { number: '187.00', currency: 'USD' } },
		] })).toBe('7 AAPL {187.00 USD}, 688.45 USD');
		expect(formatCell({ positions: [] })).toBe('');
	});

	it('renders sets comma-joined and dicts as a Python repr', () => {
		expect(formatCell(['food', 'groceries'])).toBe('food,groceries');
		expect(formatCell([])).toBe('');
		expect(formatCell({ name: "Bob's", reconcile: 14 })).toBe("{'name': 'Bob\\'s', 'reconcile': 14}");
	});

	it('renders scalars', () => {
		expect(formatCell(null)).toBe('');
		expect(formatCell(true)).toBe('TRUE');
		expect(formatCell(3)).toBe('3');
		expect(formatCell('2026-01-01')).toBe('2026-01-01');
	});
});

describe('rustledger CSV output', () => {
	it('quotes fields with commas and keeps a lone empty field from looking blank', () => {
		const csv = toCsv(['account', 'bal'], [['Assets:A', { positions: [{ units: { number: '1', currency: 'USD' } }, { units: { number: '2', currency: 'EUR' } }] }]]);
		expect(csv).toBe('account,bal\nAssets:A,"2 EUR, 1 USD"\n');
		expect(toCsv(['tags'], [[[]], [['x']]])).toBe('tags\n""\nx\n');
	});

	it('maps file paths through the given function', () => {
		const csv = toCsv(['filename'], [['Finances/a.beancount']], v => (v === 'Finances/a.beancount' ? 'C:\\v\\Finances\\a.beancount' : v));
		expect(csv).toBe('filename\nC:\\v\\Finances\\a.beancount\n');
	});

	it('prints PRINT results as plain directives', () => {
		expect(isPrintResult(['directive'])).toBe(true);
		expect(toPrintText([['\n2020-01-01 commodity USD\n'], ['\n2020-01-01 commodity EUR\n']]))
			.toBe('2020-01-01 commodity USD\n\n2020-01-01 commodity EUR\n');
	});

	it('writes .errors in the file:line: message form the lint parser reads', () => {
		expect(isErrorsCommand('.errors')).toBe(true);
		expect(isErrorsCommand('ERRORS')).toBe(true);
		expect(isErrorsCommand('SELECT errors')).toBe(false);
		const text = formatErrorsText([
			{ message: 'Transaction does not balance', file: 'Finances/t.beancount', line: 12, severity: 'error' },
			{ message: 'just a warning', file: 'Finances/t.beancount', line: 3, severity: 'warning' },
		], f => `/vault/${f}`);
		expect(text).toBe('/vault/Finances/t.beancount:12: Transaction does not balance\n');
	});
});

describe('vault paths without Node', () => {
	it('joins with the separator of the first segment', () => {
		expect(joinPath('C:\\Users\\me\\Vault', 'Finances/ledger.beancount')).toBe('C:\\Users\\me\\Vault\\Finances\\ledger.beancount');
		expect(joinPath('/home/me/vault', 'Finances', 'ledger.beancount')).toBe('/home/me/vault/Finances/ledger.beancount');
		expect(joinPath('Finances', 'transactions', '2026')).toBe('Finances/transactions/2026');
	});

	it('strips the vault root, or keeps a relative path on mobile', () => {
		expect(relativeToVault('C:\\Users\\me\\Vault', 'C:\\Users\\me\\Vault\\Finances\\a.beancount')).toBe('Finances/a.beancount');
		expect(relativeToVault('c:\\users\\me\\vault', 'C:\\Users\\me\\Vault\\Finances\\a.beancount')).toBe('Finances/a.beancount');
		expect(relativeToVault('/home/me/vault', '/home/me/vault/Finances/a.beancount')).toBe('Finances/a.beancount');
		expect(relativeToVault(null, 'Finances/a.beancount')).toBe('Finances/a.beancount');
	});
});
