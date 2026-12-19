import { describe, it, expect } from 'vitest';
import {
	addDaysISO,
	forecastCashFlow,
	occurrencesUntil,
	resolvePostingAmounts,
	parseForecastBalancesCSV,
} from '../src/utils/cashFlowForecast';
import type { ScheduledTransactionItem } from '../src/models/schedule';

function schedule(partial: Partial<ScheduledTransactionItem>): ScheduledTransactionItem {
	return {
		name: 'Rent',
		frequency: 'Monthly',
		startDate: '2026-01-01',
		nextDate: '2027-01-01',
		active: true,
		tags: [],
		links: [],
		postings: [],
		isDue: false,
		...partial,
	};
}

const rent = schedule({
	name: 'Rent',
	nextDate: '2027-01-01',
	payee: 'Landlord',
	postings: [
		{ account: 'Expenses:Rent', amount: 1200, currency: 'USD' },
		{ account: 'Assets:Bank:Checking' },
	],
});

const salary = schedule({
	name: 'Salary',
	nextDate: '2027-01-15',
	postings: [
		{ account: 'Assets:Bank:Checking', amount: 1000, currency: 'USD' },
		{ account: 'Income:Salary', amount: -1000, currency: 'USD' },
	],
});

describe('addDaysISO', () => {
	it('crosses month and year ends', () => {
		expect(addDaysISO('2026-12-19', 30)).toBe('2027-01-18');
		expect(addDaysISO('2028-02-28', 1)).toBe('2028-02-29');
	});
});

describe('occurrencesUntil', () => {
	it('lists every occurrence up to the end date, including overdue ones', () => {
		const s = schedule({ nextDate: '2026-11-01' });
		expect(occurrencesUntil(s, '2027-01-31')).toEqual(['2026-11-01', '2026-12-01', '2027-01-01']);
	});

	it('gives one date for a one-time schedule', () => {
		const s = schedule({ frequency: 'One-time', nextDate: '2027-01-05' });
		expect(occurrencesUntil(s, '2027-12-31')).toEqual(['2027-01-05']);
	});

	it('gives nothing when the next date is after the end date', () => {
		expect(occurrencesUntil(schedule({ nextDate: '2027-06-01' }), '2027-01-31')).toEqual([]);
	});
});

describe('resolvePostingAmounts', () => {
	it('fills a blank posting with minus the sum of the others', () => {
		expect(resolvePostingAmounts(rent.postings)).toEqual([
			{ amount: 1200, currency: 'USD' },
			{ amount: -1200, currency: 'USD' },
		]);
	});

	it('refuses more than one blank posting', () => {
		const r = resolvePostingAmounts([{ account: 'A' }, { account: 'B' }, { account: 'C', amount: 1, currency: 'USD' }]);
		expect(typeof r).toBe('string');
	});

	it('refuses a blank posting next to mixed currencies', () => {
		const r = resolvePostingAmounts([
			{ account: 'A', amount: 1, currency: 'USD' },
			{ account: 'B', amount: 1, currency: 'EUR' },
			{ account: 'C' },
		]);
		expect(typeof r).toBe('string');
	});
});

describe('forecastCashFlow', () => {
	const today = '2026-12-19';

	it('walks the balance through each occurrence and finds the lowest point', () => {
		const result = forecastCashFlow(
			[{ account: 'Assets:Bank:Checking', currency: 'USD', balance: 1500 }],
			[rent, salary],
			{ todayISO: today, horizonDays: 60 }
		);
		expect(result.endDate).toBe('2027-02-17');
		expect(result.accounts).toHaveLength(1);
		const checking = result.accounts[0];
		expect(checking.events.map((e) => [e.date, e.amount, e.balanceAfter])).toEqual([
			['2027-01-01', -1200, 300],
			['2027-01-15', 1000, 1300],
			['2027-02-01', -1200, 100],
			['2027-02-15', 1000, 1100],
		]);
		expect(checking.startBalance).toBe(1500);
		expect(checking.endBalance).toBe(1100);
		expect(checking.lowestBalance).toBe(100);
		expect(checking.lowestDate).toBe('2027-02-01');
		expect(checking.goesNegative).toBe(false);
	});

	it('flags an Assets account that would drop below zero', () => {
		const result = forecastCashFlow(
			[{ account: 'Assets:Bank:Checking', currency: 'USD', balance: 1000 }],
			[rent],
			{ todayISO: today, horizonDays: 30 }
		);
		const checking = result.accounts[0];
		expect(checking.goesNegative).toBe(true);
		expect(checking.firstNegativeDate).toBe('2027-01-01');
		expect(checking.lowestBalance).toBe(-200);
	});

	it('does not flag a liability for being negative', () => {
		const card = schedule({
			name: 'Card spend',
			nextDate: '2026-12-25',
			postings: [
				{ account: 'Expenses:Food', amount: 100, currency: 'USD' },
				{ account: 'Liabilities:Card', amount: -100, currency: 'USD' },
			],
		});
		const result = forecastCashFlow([{ account: 'Liabilities:Card', currency: 'USD', balance: -50 }], [card], {
			todayISO: today,
			horizonDays: 30,
		});
		expect(result.accounts[0].endBalance).toBe(-150);
		expect(result.accounts[0].goesNegative).toBe(false);
	});

	it('counts overdue occurrences as landing today', () => {
		const late = schedule({ ...rent, nextDate: '2026-12-01' });
		const result = forecastCashFlow(
			[{ account: 'Assets:Bank:Checking', currency: 'USD', balance: 1000 }],
			[late],
			{ todayISO: today, horizonDays: 5 }
		);
		const checking = result.accounts[0];
		expect(checking.events).toHaveLength(1);
		expect(checking.events[0].overdue).toBe(true);
		expect(checking.firstNegativeDate).toBe(today);
	});

	it('skips inactive schedules and lists ones it cannot work out', () => {
		const paused = schedule({ ...rent, name: 'Paused', active: false });
		const broken = schedule({
			name: 'Broken',
			postings: [{ account: 'Assets:Bank:Checking' }, { account: 'Expenses:X' }],
		});
		const result = forecastCashFlow([], [paused, broken], { todayISO: today, horizonDays: 30 });
		expect(result.accounts).toEqual([]);
		expect(result.skipped.map((s) => s.scheduleName)).toEqual(['Broken']);
	});

	it('ignores schedules that touch no Assets or Liabilities account', () => {
		const budgetOnly = schedule({
			postings: [
				{ account: 'Expenses:Rent', amount: 10, currency: 'USD' },
				{ account: 'Equity:Opening', amount: -10, currency: 'USD' },
			],
		});
		expect(forecastCashFlow([], [budgetOnly], { todayISO: today, horizonDays: 30 }).accounts).toEqual([]);
	});

	it('keeps currencies apart', () => {
		const eur = schedule({
			name: 'Transfer',
			nextDate: '2026-12-20',
			frequency: 'One-time',
			postings: [
				{ account: 'Assets:Bank:Checking', amount: -50, currency: 'EUR' },
				{ account: 'Expenses:Gift', amount: 50, currency: 'EUR' },
			],
		});
		const result = forecastCashFlow(
			[
				{ account: 'Assets:Bank:Checking', currency: 'USD', balance: 10 },
				{ account: 'Assets:Bank:Checking', currency: 'EUR', balance: 100 },
			],
			[eur],
			{ todayISO: today, horizonDays: 30 }
		);
		expect(result.accounts).toHaveLength(1);
		expect(result.accounts[0].currency).toBe('EUR');
		expect(result.accounts[0].endBalance).toBe(50);
	});
});

describe('parseForecastBalancesCSV', () => {
	it('reads account, currency and balance rows', () => {
		const csv = 'account,currency,balance\nAssets:Bank:Checking,USD,1500.00\nLiabilities:Card,USD,-42.10\n';
		expect(parseForecastBalancesCSV(csv)).toEqual([
			{ account: 'Assets:Bank:Checking', currency: 'USD', balance: 1500 },
			{ account: 'Liabilities:Card', currency: 'USD', balance: -42.1 },
		]);
	});
});
