// src/utils/cashFlowForecast.ts
// Projects Assets/Liabilities balances forward using the scheduled transactions
// in events.beancount. Pure logic: no queries, no Obsidian APIs.

import type { ScheduledTransactionItem } from '../models/schedule';
import type { PostingStub } from './directives/types';
import { parse as parseCsv } from 'csv-parse/sync';
import { advanceScheduleDate } from './directives/scheduleDirectives';

/** Current balance of one account in one currency (units, not converted). */
export interface AccountBalance {
	account: string;
	currency: string;
	balance: number;
}

/** One scheduled occurrence that moves a forecast account. */
export interface ForecastEvent {
	/** The date the occurrence is scheduled for. Overdue ones are earlier than today. */
	date: string;
	/** True when the occurrence is due on or before today but hasn't been inserted yet. */
	overdue: boolean;
	scheduleName: string;
	payee?: string;
	narration?: string;
	/** Signed change to this account's balance. */
	amount: number;
	/** Balance right after this occurrence. */
	balanceAfter: number;
}

/** The projection for one account and currency. */
export interface AccountForecast {
	account: string;
	currency: string;
	/** Balance today, before any pending occurrence. */
	startBalance: number;
	/** Balance at the end of the horizon. */
	endBalance: number;
	/** Lowest balance reached during the horizon (startBalance if it never dips). */
	lowestBalance: number;
	/** Date the lowest balance is first reached; today's date when it is the start. */
	lowestDate: string;
	/** True for an Assets account whose balance drops below zero during the horizon. */
	goesNegative: boolean;
	/** Date the balance first drops below zero, for an Assets account. */
	firstNegativeDate?: string;
	events: ForecastEvent[];
}

export interface ForecastResult {
	today: string;
	/** Last day included in the forecast. */
	endDate: string;
	accounts: AccountForecast[];
	/** Schedules left out because an amount could not be worked out, with the reason. */
	skipped: { scheduleName: string; reason: string }[];
}

export interface ForecastOptions {
	todayISO: string;
	horizonDays: number;
	/** Accounts to project: those matching this pattern. Defaults to Assets and Liabilities. */
	accountPattern?: RegExp;
	/** Safety cap on occurrences per schedule (a weekly schedule over a year is 53). */
	maxOccurrencesPerSchedule?: number;
}

const DEFAULT_ACCOUNT_PATTERN = /^(Assets|Liabilities)(:|$)/;

/** Adds `days` calendar days to a YYYY-MM-DD date, in local time. */
export function addDaysISO(dateStr: string, days: number): string {
	const [y, m, d] = dateStr.split('-').map(Number);
	const date = new Date(y, m - 1, d + days);
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/**
 * Every occurrence date of a schedule from its `nextDate` up to `endDate`,
 * oldest first. Occurrences before today are included: they are due but not
 * yet inserted, so they will still move the balance.
 */
export function occurrencesUntil(schedule: ScheduledTransactionItem, endDate: string, cap = 400): string[] {
	const dates: string[] = [];
	let cursor: string | null = schedule.nextDate || null;
	while (cursor !== null && cursor <= endDate && dates.length < cap) {
		dates.push(cursor);
		if (schedule.frequency === 'One-time') break;
		cursor = advanceScheduleDate(cursor, schedule.frequency);
	}
	return dates;
}

/**
 * The signed amount each posting adds to its account, by posting index.
 * A blank posting (no amount) balances the others: it gets minus their sum,
 * which only works when every amount shares one currency. Postings with a
 * cost or price still change their own account by their units, which is what
 * these amounts are. Returns a reason string when the amounts can't be worked out.
 */
export function resolvePostingAmounts(postings: PostingStub[]): { amount: number; currency: string }[] | string {
	const explicit = postings.filter((p) => p.amount !== undefined && p.currency);
	const blanks = postings.filter((p) => p.amount === undefined || !p.currency);
	if (blanks.length > 1) return 'it has more than one posting without an amount';
	if (blanks.length === 1) {
		const currencies = new Set(explicit.map((p) => p.currency));
		const hasConversion = explicit.some((p) => p.cost || p.price);
		if (currencies.size !== 1 || hasConversion) {
			return 'its blank posting can\'t be worked out (mixed currencies, cost or price)';
		}
	}
	const blankCurrency = explicit[0]?.currency ?? '';
	const blankAmount = -explicit.reduce((sum, p) => sum + (p.amount ?? 0), 0);
	return postings.map((p) =>
		p.amount !== undefined && p.currency
			? { amount: p.amount, currency: p.currency }
			: { amount: blankAmount, currency: blankCurrency }
	);
}

/** Rounds away floating-point noise from repeated additions. */
function tidy(n: number): number {
	return Math.round(n * 1e8) / 1e8;
}

/**
 * Projects balances forward over `horizonDays` from today. Only active
 * schedules count, and only accounts matching `accountPattern` that a
 * schedule touches are returned. Balances are kept per currency, unconverted.
 */
export function forecastCashFlow(
	balances: AccountBalance[],
	schedules: ScheduledTransactionItem[],
	options: ForecastOptions
): ForecastResult {
	const { todayISO, horizonDays } = options;
	const pattern = options.accountPattern ?? DEFAULT_ACCOUNT_PATTERN;
	const cap = options.maxOccurrencesPerSchedule ?? 400;
	const endDate = addDaysISO(todayISO, Math.max(0, horizonDays));
	const key = (account: string, currency: string) => `${account}\u0000${currency}`;

	const startBalances = new Map<string, number>();
	for (const b of balances) {
		const k = key(b.account, b.currency);
		startBalances.set(k, (startBalances.get(k) ?? 0) + b.balance);
	}

	type RawEvent = Omit<ForecastEvent, 'balanceAfter'> & { account: string; currency: string };
	const rawEvents: RawEvent[] = [];
	const skipped: ForecastResult['skipped'] = [];

	for (const schedule of schedules) {
		if (!schedule.active) continue;
		const touched = schedule.postings.some((p) => pattern.test(p.account));
		if (!touched) continue;
		const resolved = resolvePostingAmounts(schedule.postings);
		if (typeof resolved === 'string') {
			skipped.push({ scheduleName: schedule.name, reason: resolved });
			continue;
		}
		const dates = occurrencesUntil(schedule, endDate, cap);
		for (const date of dates) {
			schedule.postings.forEach((posting, i) => {
				if (!pattern.test(posting.account)) return;
				const { amount, currency } = resolved[i];
				if (!currency || amount === 0) return;
				rawEvents.push({
					account: posting.account,
					currency,
					date,
					overdue: date <= todayISO,
					scheduleName: schedule.name,
					payee: schedule.payee,
					narration: schedule.narration,
					amount,
				});
			});
		}
	}

	const groups = new Map<string, RawEvent[]>();
	for (const e of rawEvents) {
		const k = key(e.account, e.currency);
		const list = groups.get(k);
		if (list) list.push(e);
		else groups.set(k, [e]);
	}

	const accounts: AccountForecast[] = [];
	for (const [k, list] of groups) {
		const { account, currency } = list[0];
		list.sort((a, b) => a.date.localeCompare(b.date) || a.scheduleName.localeCompare(b.scheduleName));
		const startBalance = tidy(startBalances.get(k) ?? 0);
		const isAsset = account.startsWith('Assets');
		let running = startBalance;
		let lowestBalance = startBalance;
		let lowestDate = todayISO;
		let firstNegativeDate: string | undefined = isAsset && startBalance < 0 ? todayISO : undefined;
		const events: ForecastEvent[] = list.map((e) => {
			running = tidy(running + e.amount);
			// An overdue occurrence lands today at the earliest.
			const effectiveDate = e.date < todayISO ? todayISO : e.date;
			if (running < lowestBalance) {
				lowestBalance = running;
				lowestDate = effectiveDate;
			}
			if (isAsset && running < 0 && firstNegativeDate === undefined) firstNegativeDate = effectiveDate;
			return {
				date: e.date,
				overdue: e.overdue,
				scheduleName: e.scheduleName,
				payee: e.payee,
				narration: e.narration,
				amount: e.amount,
				balanceAfter: running,
			};
		});
		accounts.push({
			account,
			currency,
			startBalance,
			endBalance: running,
			lowestBalance,
			lowestDate,
			goesNegative: firstNegativeDate !== undefined,
			firstNegativeDate,
			events,
		});
	}

	// Accounts heading below zero first, then by name.
	accounts.sort((a, b) =>
		Number(b.goesNegative) - Number(a.goesNegative) ||
		a.account.localeCompare(b.account) ||
		a.currency.localeCompare(b.currency)
	);

	return { today: todayISO, endDate, accounts, skipped };
}

/** Rows of getForecastBalancesQuery() (account, currency, balance) → balances. */
export function parseForecastBalancesCSV(csv: string): AccountBalance[] {
	const rows = parseCsv<Record<string, string>>(csv, { columns: true, skip_empty_lines: true, trim: true });
	return rows
		.map((r) => ({
			account: r.account ?? '',
			currency: r.currency ?? '',
			balance: Number.parseFloat((r.balance ?? '').replace(/,/g, '')),
		}))
		.filter((b) => b.account && b.currency && Number.isFinite(b.balance));
}
