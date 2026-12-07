import { describe, it, expect } from 'vitest';
import { buildAccountHierarchy, sumAccountTotals, type AccountRow } from '../src/utils/accountHierarchy';

const find = (items: any[], account: string): any => {
	for (const item of items) {
		if (item.account === account) return item;
		const hit = find(item.children ?? [], account);
		if (hit) return hit;
	}
	return undefined;
};

describe('buildAccountHierarchy', () => {
	it('adds a parent account\'s own balance to its subaccounts', () => {
		const rows: AccountRow[] = [
			['Assets:Savings', 15072, ''],
			['Assets:Savings:Emergency', 819, ''],
		];
		const tree = buildAccountHierarchy(rows, 'USD', 2);
		const savings = find(tree, 'Assets:Savings');
		expect(savings.amountNumber).toBe(15891);
		expect(savings.amount).toBe('15891.00 USD');
		expect(savings.isCategory).toBe(true);
		expect(find(tree, 'Assets').amountNumber).toBe(15891);
	});

	it('gives the same result when the parent row comes after its child', () => {
		const rows: AccountRow[] = [
			['Assets:Savings:Emergency', 819, ''],
			['Assets:Savings', 15072, ''],
		];
		const tree = buildAccountHierarchy(rows, 'USD', 2);
		expect(find(tree, 'Assets:Savings').amountNumber).toBe(15891);
		expect(find(tree, 'Assets:Savings').isCategory).toBe(true);
	});

	it('sums leaf accounts into parents with no balance of their own', () => {
		const rows: AccountRow[] = [
			['Assets:Bank:Checking', 100, ''],
			['Assets:Bank:Savings', 50.5, ''],
			['Assets:Cash', 20, ''],
		];
		const tree = buildAccountHierarchy(rows, 'EUR', 2);
		expect(find(tree, 'Assets:Bank').amountNumber).toBe(150.5);
		expect(find(tree, 'Assets').amountNumber).toBe(170.5);
		expect(find(tree, 'Assets:Cash').isCategory).toBe(false);
	});

	it('does not double-count when totals are recomputed', () => {
		const tree = buildAccountHierarchy([
			['Assets:Savings', 10, ''],
			['Assets:Savings:Emergency', 5, ''],
		], 'USD', 2);
		expect(sumAccountTotals(tree, 'USD', 2)).toBe(15);
		expect(sumAccountTotals(tree, 'USD', 2)).toBe(15);
		expect(find(tree, 'Assets:Savings').amountNumber).toBe(15);
	});

	it('keeps a parent\'s own other currencies alongside its children\'s', () => {
		const tree = buildAccountHierarchy([
			['Assets:Broker', 0, '10 AAPL'],
			['Assets:Broker:Cash', 0, '5 VTI'],
		], 'USD', 2);
		expect(find(tree, 'Assets:Broker').otherCurrencies).toBe('10 AAPL\n5 VTI');
		expect(find(tree, 'Assets:Broker:Cash').otherCurrencies).toBe('5 VTI');
	});
});
