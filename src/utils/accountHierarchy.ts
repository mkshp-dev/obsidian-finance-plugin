// src/utils/accountHierarchy.ts
//
// Builds the account tree shown on the Accounts & Balances and Income
// Statement tabs from flat [account, amount, otherCurrencies] rows.
//
// A parent account can hold a balance of its own as well as having
// subaccounts (e.g. Assets:Savings and Assets:Savings:Emergency). A parent's
// total is its own balance plus the totals of its children.

import type { AccountItem } from '../controllers/BalanceSheetController';

/** One flat row: full account name, amount in the reporting currency, other currencies text. */
export type AccountRow = [string, number, string];

/**
 * Builds the account tree and fills in every node's total.
 * @param rows Flat account rows; parents may appear before or after their children.
 * @param currency Reporting currency used in the formatted amounts.
 * @param decimals Decimal places for the formatted amounts.
 */
export function buildAccountHierarchy(rows: AccountRow[], currency: string, decimals: number): AccountItem[] {
	const accountMap = new Map<string, AccountItem>();
	const roots: AccountItem[] = [];

	for (const [fullAccount, amountNumber, otherCurrencies] of rows) {
		const parts = fullAccount.split(':');
		let currentPath = '';

		for (let i = 0; i < parts.length; i++) {
			const parentPath = currentPath;
			currentPath = currentPath ? `${currentPath}:${parts[i]}` : parts[i];

			let item = accountMap.get(currentPath);
			if (!item) {
				item = {
					account: currentPath,
					displayName: parts[i],
					level: i,
					amount: '',
					amountNumber: 0,
					otherCurrencies: '',
					isCategory: false,
					children: [],
					ownAmountNumber: 0,
					ownOtherCurrencies: '',
				};
				accountMap.set(currentPath, item);
				const parent = parentPath ? accountMap.get(parentPath) : undefined;
				if (parent) parent.children!.push(item);
				else if (i === 0) roots.push(item);
			}

			if (i === parts.length - 1) {
				item.ownAmountNumber = amountNumber;
				item.ownOtherCurrencies = otherCurrencies;
			}
		}
	}

	sumAccountTotals(roots, currency, decimals);
	return roots;
}

/**
 * Recomputes totals bottom-up: each node's amount is its own balance plus its
 * children's totals. Safe to call more than once on the same tree.
 * @returns The sum of the given nodes' totals.
 */
export function sumAccountTotals(items: AccountItem[], currency: string, decimals: number): number {
	let total = 0;
	for (const item of items) {
		const children = item.children ?? [];
		const childTotal = children.length > 0 ? sumAccountTotals(children, currency, decimals) : 0;
		const own = item.ownAmountNumber ?? (children.length > 0 ? 0 : item.amountNumber);

		item.isCategory = children.length > 0;
		item.amountNumber = own + childTotal;
		item.amount = `${item.amountNumber.toFixed(decimals)} ${currency}`;

		if (children.length > 0) {
			// List each other-currency entry once, the parent's own first.
			item.otherCurrencies = [item.ownOtherCurrencies ?? '', ...children.map(c => c.otherCurrencies)]
				.flatMap(text => (text || '').split(/[,\n]/).map(s => s.trim()))
				.filter((s, idx, arr) => s !== '' && arr.indexOf(s) === idx)
				.join('\n');
		} else {
			item.otherCurrencies = item.ownOtherCurrencies ?? item.otherCurrencies;
		}

		total += item.amountNumber;
	}
	return total;
}
