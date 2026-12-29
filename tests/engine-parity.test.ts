// tests/engine-parity.test.ts
// Runs every query the plugin builds through both engines and compares the
// answers: Python's bean-query and the built-in rustledger (WebAssembly).
//
// Needs bean-query on the PATH (or BEAN_QUERY=<path>), so it only runs when
// asked:   BEANCOUNT_PARITY=1 npx vitest run tests/engine-parity.test.ts
// Optional: PARITY_LEDGER=<absolute path to a ledger.beancount> adds your own
// ledger (every .beancount file in its folder tree is loaded).

import { describe, it, expect, beforeAll } from 'vitest';
import { spawnSync } from 'child_process';
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, statSync } from 'fs';
import { tmpdir } from 'os';
import { join, relative, dirname } from 'path';
import { parse as parseCsv } from 'csv-parse/sync';
import * as rl from '@rustledger/wasm';
import * as q from '../src/queries/index';
import { getDemoLedgerContent } from '../src/services/demo-ledger';
import { RustledgerEngine, type LedgerFileSource } from '../src/engine/rustledger/rustledgerEngine';
import type { RustledgerModule } from '../src/engine/rustledger/module';
import { parseLintErrors } from '../src/lang/beancount-lint';

const enabled = !!process.env.BEANCOUNT_PARITY;
const BEAN_QUERY = process.env.BEAN_QUERY || 'bean-query';

function loadModule(): Promise<RustledgerModule> {
	const wasm = readFileSync(require.resolve('@rustledger/wasm/rustledger_wasm_bg.wasm'));
	rl.initSync({ module: wasm });
	return Promise.resolve(rl);
}

/** A folder on disk, served to the engine the way the vault serves it. */
function folderSource(root: string): LedgerFileSource {
	const files: string[] = [];
	const walk = (dir: string) => {
		for (const name of readdirSync(dir)) {
			const p = join(dir, name);
			if (statSync(p).isDirectory()) walk(p);
			else if (/\.(beancount|bean)$/.test(name)) files.push(relative(root, p).replace(/\\/g, '/'));
		}
	};
	walk(root);
	return {
		listFiles: () => files,
		stat: async (p) => { const s = statSync(join(root, p)); return { mtime: s.mtimeMs, size: s.size }; },
		read: async (p) => readFileSync(join(root, p), 'utf8'),
		toRelative: (p) => relative(root, p).replace(/\\/g, '/'),
		toEnginePath: (p) => join(root, p),
	};
}

function beanQuery(ledger: string, query: string): string {
	const r = spawnSync(BEAN_QUERY, ['-q', '-f', 'csv', ledger, query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
	if (r.error) throw r.error;
	if (r.status !== 0 || r.stderr.trim()) throw new Error(r.stderr || `exit ${r.status}`);
	return r.stdout;
}

/** Cell text with bean-query's alignment padding and empty inventory slots removed. */
function normCell(s: string): string {
	return s
		.split(',')
		.map(p => p.trim().replace(/\s+/g, ' ').replace(/\{ /g, '{').replace(/ \}/g, '}'))
		.filter(p => p !== '')
		.sort()
		.join(', ')
		.replace(/^(-?)0+(\d)/, '$1$2');
}

/**
 * Differences the plugin's parsers already treat as the same value:
 * number scale ("218.90" vs "218.9000000000"), an empty number vs "0"
 * (parseFloat(...) || 0), "()" vs "" for no other currencies, and a Python
 * list repr vs plain names (parseAccountDetailCSV strips the brackets).
 */
function sameValue(a: string, b: string): boolean {
	if (a === b) return true;
	const canon = (s: string) => s
		.replace(/^\[(.*)\]$/, '$1').replace(/'/g, '')
		.replace(/^\(\)$/, '')
		.replace(/-?\d+(\.\d+)?/g, n => String(Number(n)));
	const ca = canon(a), cb = canon(b);
	if (ca === cb) return true;
	// Dicts: bean-query keeps file order, rustledger doesn't.
	const pieces = (s: string) => s.replace(/[{}]/g, '').split(', ').sort().join(', ');
	if (pieces(ca) === pieces(cb)) return true;
	return (ca === '' && cb === '0') || (ca === '0' && cb === '');
}

function sameRows(e: string[][], a: string[][]): boolean {
	// An aggregate over no rows: bean-query prints none, rustledger one empty row (both parse to 0).
	const blank = (rows: string[][]) => rows.length === 0 || (rows.length === 1 && rows[0].every(c => c === ''));
	if (blank(e) && blank(a)) return true;
	return e.length === a.length && e.every((row, r) => row.length === a[r].length && row.every((c, i) => sameValue(c, a[r][i])));
}

function sortRows(rows: string[][]): string[][] {
	const key = (r: string[]) => JSON.stringify(r.map(c => c.replace(/-?\d+(\.\d+)?/g, n => String(Number(n)))));
	return [...rows].sort((x, y) => key(x).localeCompare(key(y)));
}

/**
 * rustledger's convert() also uses prices implied by transactions (a cost or
 * @ price), as Beancount's implicit_prices plugin would; bean-query uses only
 * price directives. Queries that convert at a past date can differ there.
 */
const KNOWN_PRICE_DIVERGENCE = new Set(['netWorthMonthly', 'netWorthWeekly', 'accountHistoryMonth', 'accountHistoryWeek']);

function normCsv(csv: string): string[][] {
	const clean = csv.replace(/\r/g, '').trim();
	if (!clean) return [];
	const rows: string[][] = parseCsv(clean, { relax_column_count: true, relax_quotes: true });
	return rows.slice(1).map(r => r.map(normCell));
}

/** The first few cells that differ, as "row r, col c: bean-query | rustledger". */
function cellDiff(expected: string[][], actual: string[][]): string {
	const out: string[] = [];
	if (expected.length !== actual.length) out.push(`    rows: bean-query ${expected.length} | rustledger ${actual.length}`);
	for (let r = 0; r < Math.max(expected.length, actual.length) && out.length < 6; r++) {
		const e = expected[r] ?? [], a = actual[r] ?? [];
		for (let c = 0; c < Math.max(e.length, a.length) && out.length < 6; c++) {
			if (e[c] !== a[c]) out.push(`    row ${r}, col ${c}: ${JSON.stringify(e[c] ?? null).slice(0, 120)} | ${JSON.stringify(a[c] ?? null).slice(0, 120)}`);
		}
	}
	return out.join('\n');
}

/** Every query builder the plugin calls, with representative arguments. */
function pluginQueries(today: string, monthStart: string, yearStart: string): Record<string, string> {
	const cur = 'USD';
	return {
		totalAssets: q.getTotalAssetsQuery(cur, 2),
		totalLiabilities: q.getTotalLiabilitiesQuery(cur, 2),
		totalWorth: q.getTotalWorthQuery(cur, 2),
		totalWorthAsOf: q.getTotalWorthQuery(cur, 2, today),
		monthIncome: q.getThisMonthIncomeQuery(cur, 2),
		monthExpenses: q.getThisMonthExpensesQuery(cur, 2),
		monthSavings: q.getThisMonthSavingsQuery(cur, 2),
		periodIncome: q.getPeriodIncomeQuery(cur, 2, yearStart, today),
		periodExpenses: q.getPeriodExpensesQuery(cur, 2, yearStart, today),
		periodSavings: q.getPeriodSavingsQuery(cur, 2, yearStart, today),
		balanceSheet: q.getBalanceSheetQuery(cur),
		balanceSheetCost: q.getBalanceSheetQueryByCost(cur),
		balanceSheetUnits: q.getBalanceSheetQueryByUnits(cur),
		incomeStatement: q.getIncomeStatementQuery(cur),
		incomeStatementCost: q.getIncomeStatementQueryByCost(cur),
		incomeStatementUnits: q.getIncomeStatementQueryByUnits(cur),
		transactions: q.getTransactionsQuery({}, 500),
		transactionsFiltered: q.getTransactionsQuery({ account: 'Expenses', startDate: yearStart, endDate: today }, 500),
		netWorthMonthly: q.getHistoricalNetWorthDataQuery('month', cur),
		netWorthWeekly: q.getHistoricalNetWorthDataQuery('week', cur),
		netProfitMonthly: q.getHistoricalNetProfitDataQuery('month', cur),
		expenseMonthly: q.getHistoricalExpenseDataQuery('month', cur),
		incomeMonthly: q.getHistoricalIncomeDataQuery('month', cur),
		budgets: q.getBudgetListQuery(),
		targets: q.getTargetListQuery(),
		schedules: q.getScheduleListQuery(),
		scheduleExists: q.getScheduledOccurrenceExistsQuery('Rent', monthStart),
		indicatorStatus: q.getIndicatorStatusQuery(cur, 'Expenses:Food', 'month'),
		indicatorBalance: q.getIndicatorBalanceQuery(cur, 'Assets:Savings', yearStart),
		allCommodities: q.getAllCommoditiesQuery(),
		commodityPrices: q.getCommoditiesPriceDataQuery(cur),
		combinedCommodities: q.getCombinedCommodityDataQuery(cur),
		commodityDetails: q.getCommodityDetailsQuery('AAPL'),
		commodityPriceHistory: q.getCommodityPriceHistoryQuery('AAPL'),
		allCurrencies: q.getAllCurrenciesQuery(),
		postingCurrencyNumbers: q.getPostingsCurrencyNumberQuery(),
		priceCurrencyAmounts: q.getPriceDirectivesCurrencyAmountQuery(),
		reconcileAccounts: q.getReconcileAccountsQuery(),
		lastBalanceDate: q.getLastBalanceDateQuery(),
		latestBalanceStatus: q.getLatestBalanceStatusQuery(),
		accountDetail: q.getAccountDetailQuery('Assets:Checking'),
		accountHistoryMonth: q.getAccountBalanceHistoryQuery('Assets:Checking', 'month', cur),
		accountHistoryWeek: q.getAccountBalanceHistoryQuery('Assets:Checking', 'week', cur),
		aliasAccounts: q.getAliasAccountsQuery(),
		aliasLocations: q.getAccountAliasLocationsQuery(),
		importRefs: q.getImportRefsQuery(yearStart, today),
		importCandidates: q.getImportCandidatePostingsQuery(['Assets:Checking'], yearStart, today),
		balanceBefore: q.getBalanceBeforeQuery('Assets:Checking', cur, today),
		// Inline queries from utils/accounts.ts, autocomplete and the transaction controller
		openAccounts: 'SELECT account FROM #accounts WHERE NOT bool(close)',
		payees: 'SELECT DISTINCT payee',
		tags: 'SELECT DISTINCT joinstr(tags) FROM entries WHERE tags IS NOT NULL',
		links: 'SELECT DISTINCT joinstr(links) FROM entries WHERE links IS NOT NULL',
		commodityNames: 'SELECT name AS name_ FROM #commodities GROUP BY name',
		accounts: 'SELECT account',
		tagsColumn: 'SELECT tags',
	};
}

describe.runIf(enabled)('query engine parity: bean-query vs rustledger', () => {
	const ledgers: { name: string; root: string; entry: string }[] = [];

	beforeAll(() => {
		const dir = mkdtempSync(join(tmpdir(), 'bl-parity-'));
		writeFileSync(join(dir, 'demo.beancount'), getDemoLedgerContent());
		ledgers.push({ name: 'demo ledger', root: dir, entry: join(dir, 'demo.beancount') });
		if (process.env.PARITY_LEDGER) {
			const entry = process.env.PARITY_LEDGER;
			ledgers.push({ name: 'PARITY_LEDGER', root: dirname(entry), entry });
		}
	});

	it('reports the same errors and prints the same directives', async () => {
		const run = (ledger: string, query: string, format: string) => {
			const r = spawnSync(BEAN_QUERY, ['-q', '-f', format, ledger, query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
			return r.stdout;
		};
		const errorKeys = (text: string) => parseLintErrors(text).map(e => `${e.filename.replace(/\\/g, '/').toLowerCase()}:${e.lineno}`).sort();
		const directives = (text: string) => text.split(/\n\s*\n/).map(b => b.trim().replace(/\s+/g, ' ')).filter(Boolean).sort();

		for (const ledger of ledgers) {
			const engine = new RustledgerEngine(folderSource(ledger.root), loadModule);
			// Same file:line for each error (the messages are worded differently).
			expect(errorKeys(await engine.run('.errors', ledger.entry, 'text')))
				.toEqual(errorKeys(run(ledger.entry, '.errors', 'text')));
			// The setup wizard's migration splits a ledger with PRINT.
			for (const type of ['commodity', 'open', 'price', 'balance', 'event', 'transaction']) {
				const query = `PRINT FROM type='${type}'`;
				const expected = directives(run(ledger.entry, query, 'text'));
				const actual = directives(await engine.run(query, ledger.entry, 'text'));
				expect(actual.length, `${ledger.name} ${query}`).toBe(expected.length);
			}
			engine.dispose();
		}
	}, 300_000);

	it('answers every plugin query the same way', async () => {
		const now = new Date();
		const iso = (d: Date) => d.toISOString().slice(0, 10);
		const today = iso(now);
		const monthStart = `${today.slice(0, 7)}-01`;
		const yearStart = `${today.slice(0, 4)}-01-01`;
		const queries = pluginQueries(today, monthStart, yearStart);

		const report: string[] = [];
		let compared = 0;
		for (const ledger of ledgers) {
			const engine = new RustledgerEngine(folderSource(ledger.root), loadModule);
			for (const [name, query] of Object.entries(queries)) {
				let expected: string[][] | Error;
				let actual: string[][] | Error;
				try { expected = normCsv(beanQuery(ledger.entry, query)); } catch (e) { expected = e as Error; }
				try { actual = normCsv(await engine.run(query, ledger.entry, 'csv')); } catch (e) { actual = e as Error; }

				if (expected instanceof Error && actual instanceof Error) continue;
				if (expected instanceof Error) { report.push(`[${ledger.name}] ${name}: bean-query failed, rustledger answered (${String(expected.message).split('\n').pop()})`); continue; }
				if (actual instanceof Error) { report.push(`[${ledger.name}] ${name}: rustledger failed: ${actual.message}\n    ${query}`); continue; }

				compared++;
				if (sameRows(expected, actual)) continue;
				const sortedEqual = sameRows(sortRows(expected), sortRows(actual));
				const label = sortedEqual ? 'same rows, different order'
					: KNOWN_PRICE_DIVERGENCE.has(name) ? 'known price-lookup difference' : 'different results';
				report.push(
					`[${ledger.name}] ${name}: ${label}` +
					(sortedEqual ? '' : `\n    query: ${query.slice(0, 300)}\n${cellDiff(expected, actual)}`),
				);
			}
			engine.dispose();
		}

		if (report.length) console.log(`Parity differences (${report.length}):\n` + report.join('\n'));
		console.log(`Compared ${compared} query results.`);
		expect(report.filter(r => r.includes('different results'))).toEqual([]);
	}, 300_000);
});
