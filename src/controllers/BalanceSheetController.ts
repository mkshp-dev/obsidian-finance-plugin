// src/controllers/BalanceSheetController.ts

import { writable, type Writable, get } from 'svelte/store';
import type BeancountPlugin from '../main';
import * as queries from '../queries/index';
import { parse as parseCsv } from 'csv-parse/sync';
import type { ChartConfiguration } from 'chart.js/auto';

/**
 * Helper to clean other currencies output from BQL subst() function.
 */
function cleanOtherCurrencies(bqlOtherCurrencies: string): string {
	if (!bqlOtherCurrencies) return '';
	const trimmed = bqlOtherCurrencies.trim();
	if (trimmed === '()' || trimmed === '') return '';
	let content = trimmed;
	if (content.startsWith('(') && content.endsWith(')')) {
		content = content.slice(1, -1).trim();
	}
	return content.split(',')
		.map(c => c.trim())
		.filter(c => c !== '')
		.join('\n');
}
import { Logger } from '../utils/logger';
import { buildAccountHierarchy, sumAccountTotals, type AccountRow } from '../utils/accountHierarchy';

/**
 * Interface representing a node in the balance sheet hierarchy.
 */
export interface AccountItem {
	/** Full account path (e.g., "Assets:Bank"). */
	account: string;
	/** Display name (e.g., "Bank"). */
	displayName: string;
	/** Hierarchy depth level (0-based). */
	level: number;
	/** Formatted amount string. */
	amount: string;
	/** Numeric amount value. */
	amountNumber: number;
	/** String representation of other currencies held. */
	otherCurrencies: string;
	/** True if this is a parent category, false if a leaf account. */
	isCategory: boolean;
	/** Child accounts/categories. */
	children?: AccountItem[];
	/** Balance posted to this account itself, not counting subaccounts. */
	ownAmountNumber?: number;
	/** Other currencies held by this account itself, not counting subaccounts. */
	ownOtherCurrencies?: string;
}

/**
 * Interface representing the state of the Balance Sheet view.
 */
export interface BalanceSheetState {
	/** Whether data is loading. */
	isLoading: boolean;
	/** Error message if loading failed. */
	error: string | null;
	/** Tree of Asset accounts. */
	assets: AccountItem[];
	/** Tree of Liability accounts. */
	liabilities: AccountItem[];
	/** Tree of Equity accounts. */
	equity: AccountItem[];
	/** Total numeric value of Assets. */
	totalAssets: number;
	/** Total numeric value of Liabilities. */
	totalLiabilities: number;
	/** Total numeric value of Equity. */
	totalEquity: number;
	/** The reporting currency used. */
	currency: string;
	/** Whether multi-currency entries were detected. */
	hasUnconvertedCommodities: boolean;
	/** Warning message for unconverted commodities. */
	unconvertedWarning: string | null;
	/** Current valuation method used. */
	valuationMethod: 'convert' | 'cost' | 'units';
	/** Chart.js configuration object for the net worth trend chart. */
	chartConfig: ChartConfiguration | null;
	/** Error specific to chart data loading. */
	chartError: string | null;
	/** Whether chart data is being reloaded (e.g. on interval toggle). */
	chartLoading: boolean;
	/** The active chart interval granularity. */
	chartInterval: 'month' | 'week';
}

/**
 * BalanceSheetController
 *
 * Manages the data fetching and state for the Balance Sheet tab.
 * Responsible for querying account balances, building the hierarchy,
 * calculating totals, and handling different valuation methods.
 */
export class BalanceSheetController {
	public plugin: BeancountPlugin;
	public state: Writable<BalanceSheetState>;

	/**
	 * Creates an instance of BalanceSheetController.
	 * @param {BeancountPlugin} plugin - The main plugin instance.
	 */
	constructor(plugin: BeancountPlugin) {
		this.plugin = plugin;
		this.state = writable({
			isLoading: true,
			error: null,
			assets: [],
			liabilities: [],
			equity: [],
			totalAssets: 0,
			totalLiabilities: 0,
			totalEquity: 0,
			currency: plugin.settings.operatingCurrency || 'USD',
			hasUnconvertedCommodities: false,
			unconvertedWarning: null,
			valuationMethod: 'convert' as const,
			chartConfig: null,
			chartError: null,
			chartLoading: false,
			chartInterval: 'month' as const,
		});
	}

	/** Builds the account tree with each parent's total (own balance + subaccounts). */
	private buildAccountHierarchy(accounts: AccountRow[]): AccountItem[] {
		const currency = this.plugin.settings.operatingCurrency;
		return buildAccountHierarchy(accounts, currency, this.plugin.currencyPrecisionService.getDecimals(currency));
	}

	/** Sums the totals of the given top-level nodes (recomputing their totals). */
	private calculateCategoryTotals(accounts: AccountItem[], currency: string): number {
		return sumAccountTotals(accounts, currency, this.plugin.currencyPrecisionService.getDecimals(currency));
	}

	/**
	 * Sets the valuation method (market value, at cost, or units) and reloads data.
	 * @param {'convert' | 'cost' | 'units'} method - The valuation method.
	 */
	async setValuationMethod(method: 'convert' | 'cost' | 'units') {
		await this.loadData(method);
	}

	/**
	 * Flattens the hierarchy for a linear list display if needed (but keeps children property).
	 * Useful for ensuring all nodes are traversable in a list.
	 * @param {AccountItem[]} accounts - The root nodes.
	 * @returns {AccountItem[]} Flattened list of all nodes.
	 */
	private flattenHierarchy(accounts: AccountItem[]): AccountItem[] {
		const result: AccountItem[] = [];
		
		const flatten = (items: AccountItem[]) => {
			for (const item of items) {
				result.push(item);
				if (item.children && item.children.length > 0) {
					flatten(item.children);
				}
			}
		};
		
		flatten(accounts);
		return result;
	}

	/**
	 * Changes the chart interval granularity and reloads only the chart data.
	 */
	async setChartInterval(interval: 'month' | 'week') {
		if (get(this.state).chartInterval === interval) return;
		this.state.update(s => ({ ...s, chartInterval: interval, chartConfig: null, chartError: null, chartLoading: true }));
		const reportingCurrency = this.plugin.settings.operatingCurrency;
		try {
			const result = await this.plugin.runQuery(queries.getHistoricalNetWorthDataQuery(interval, reportingCurrency));
			this._processChartData(result, interval, reportingCurrency);
		} catch (e) {
			Logger.error('Error loading chart data:', e);
			const errMsg = e instanceof Error ? e.message : String(e);
			this.state.update(s => ({ ...s, chartLoading: false, chartError: `Failed to load chart: ${errMsg}` }));
		}
	}

	/**
	 * Parses raw BQL result into chart config and updates the store.
	 * Handles both monthly (3-col) and weekly (2-col) formats.
	 */
	private _processChartData(rawResult: string, interval: 'month' | 'week', reportingCurrency: string) {
		try {
			const clean = rawResult.replace(/\r/g, '').trim();
			const records: string[][] = parseCsv(clean, { columns: false, skip_empty_lines: true, relax_column_count: true });
			if (records.length === 0) throw new Error('No data available for chart.');

			const dataMap = new Map<string, number>();
			const labels: string[] = [];
			const dataPoints: (number | null)[] = [];

			if (interval === 'month') {
				let minYear = Infinity, maxYear = -Infinity, minMonth = Infinity, maxMonth = -Infinity;
				for (const row of records) {
					if (row.length < 3) continue;
					const year = parseInt(row[0].trim());
					const monthNum = parseInt(row[1].trim());
					const nw = parseFloat(row[2]?.trim() || '0') || 0;
					dataMap.set(`${year}-${monthNum.toString().padStart(2, '0')}`, nw);
					if (year < minYear || (year === minYear && monthNum < minMonth)) { minYear = year; minMonth = monthNum; }
					if (year > maxYear || (year === maxYear && monthNum > maxMonth)) { maxYear = year; maxMonth = monthNum; }
				}
				let cy = minYear, cm = minMonth;
				while (cy < maxYear || (cy === maxYear && cm <= maxMonth)) {
					const key = `${cy}-${cm.toString().padStart(2, '0')}`;
					labels.push(new Date(cy, cm - 1).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }).toUpperCase());
					dataPoints.push(dataMap.get(key) ?? null);
					if (++cm > 12) { cm = 1; cy++; }
				}
			} else {
				const dates: Date[] = [];
				for (const row of records) {
					if (row.length < 2) continue;
					const dateStr = row[0].trim();
					const d = new Date(dateStr + 'T00:00:00');
					if (isNaN(d.getTime())) continue;
					const nw = parseFloat(row[1]?.trim() || '0') || 0;
					dataMap.set(dateStr, nw);
					dates.push(d);
				}
				if (dates.length === 0) throw new Error('No weekly data.');
				const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
				const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
				const cur = new Date(minDate);
				while (cur <= maxDate) {
					const key = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
					labels.push(cur.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' }));
					dataPoints.push(dataMap.get(key) ?? null);
					cur.setDate(cur.getDate() + 7);
				}
			}

			const xAxisTitle = interval === 'month' ? 'Month' : 'Week ending (Sunday)';
			this.state.update(s => ({ ...s, chartConfig: this._buildChartConfig(labels, dataPoints, reportingCurrency, xAxisTitle), chartError: null, chartLoading: false }));
		} catch (err) {
			Logger.error('Error processing chart data:', err);
			const errMsg = err instanceof Error ? err.message : String(err);
			this.state.update(s => ({ ...s, chartConfig: null, chartError: `Failed to process chart data: ${errMsg}`, chartLoading: false }));
		}
	}

	/**
	 * Builds a Chart.js line chart configuration for the Net Worth Trend.
	 */
	private _buildChartConfig(labels: string[], dataPoints: (number | null)[], currency: string, xAxisTitle: string): ChartConfiguration {
		return {
			type: 'line',
			data: {
				labels,
				datasets: [{
					label: `Net Worth (${currency})`,
					data: dataPoints,
					borderColor: 'rgb(75, 192, 192)',
					backgroundColor: 'rgba(75, 192, 192, 0.1)',
					tension: 0.3,
					fill: true,
					pointRadius: 4,
					pointHoverRadius: 6,
					spanGaps: true
				}]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: {
					title: {
						display: false,
						text: `Net Worth (${currency})`,
						font: { size: 16 }
					},
					legend: { display: true, position: 'top' },
					tooltip: {
						mode: 'index',
						intersect: false,
						callbacks: {
							label: (context: { parsed: { y: number | null } }) => `Net Worth: ${context.parsed.y !== null ? context.parsed.y.toLocaleString() : 0} ${currency}`
						}
					}
				},
				scales: {
					x: {
						display: true,
						title: { display: true, text: xAxisTitle },
						grid: { display: true, color: 'rgba(0, 0, 0, 0.1)' }
					},
					y: {
						display: true,
						title: { display: true, text: `Amount (${currency})` },
						grid: { display: true, color: 'rgba(0, 0, 0, 0.1)' },
						ticks: { callback: (value: number | string) => typeof value === 'number' ? value.toLocaleString() : value }
					}
				},
				interaction: { mode: 'nearest', axis: 'x', intersect: false }
			}
		};
	}

	/**
	 * Main data fetching method.
	 * Runs Beancount queries based on the valuation method and updates state.
	 * @param {'convert' | 'cost' | 'units'} [valuationMethod='convert'] - The valuation method to use.
	 */
	async loadData(valuationMethod: 'convert' | 'cost' | 'units' = 'convert') {
		this.state.update(s => ({ ...s, isLoading: true, error: null }));
		const reportingCurrency = this.plugin.settings.operatingCurrency;
		
		if (valuationMethod === 'convert' && !reportingCurrency) {
			this.state.update(s => ({ ...s, isLoading: false, error: "Operating currency not set." }));
			return;
		}

		try {
			let query: string;
			switch (valuationMethod) {
				case 'convert':
					query = queries.getBalanceSheetQuery(reportingCurrency);
					break;
				case 'cost':
					query = queries.getBalanceSheetQueryByCost(reportingCurrency);
					break;
				case 'units':
					query = queries.getBalanceSheetQueryByUnits(reportingCurrency);
					break;
			}

			const [result] = await Promise.all([
				this.plugin.runQuery(query),
				this.plugin.currencyPrecisionService.ensureLoaded()
			]);
			const cleanStdout = result.replace(/\r/g, "").trim();
			const records: string[][] = parseCsv(cleanStdout, { columns: false, skip_empty_lines: true });

			const firstRowIsHeader = records[0]?.[0]?.toLowerCase().includes('account');
			const rows = firstRowIsHeader ? records.slice(1) : records;

			const tempAssets: [string, number, string][] = [];
			const tempLiab: [string, number, string][] = [];
			const tempEquity: [string, number, string][] = [];
			let hasUnconvertedCommodities = false;
			const unconvertedAccounts: string[] = [];

			const isConvert = valuationMethod === 'convert';

			for (let i = 0, len = rows.length; i < len; i++) {
				const row = rows[i];
				if (row.length < 2) continue;
				const account = row[0];
				const amountVal = parseFloat(row[1]?.trim() || '0') || 0;
				const otherCurrenciesRaw = row[2] || '';
				const otherCurrenciesClean = cleanOtherCurrencies(otherCurrenciesRaw);

				// Check for multi-currency results (only relevant for convert method)
				if (isConvert && otherCurrenciesClean !== '') {
					hasUnconvertedCommodities = true;
					unconvertedAccounts.push(account);
				}

				if (account.startsWith('Assets')) {
					tempAssets.push([account, amountVal, otherCurrenciesClean]);
				} else if (account.startsWith('Liabilities')) {
					tempLiab.push([account, amountVal, otherCurrenciesClean]);
				} else if (account.startsWith('Equity')) {
					tempEquity.push([account, amountVal, otherCurrenciesClean]);
				}
			}

			// Build hierarchical structures
			const assetsHierarchy = this.buildAccountHierarchy(tempAssets);
			const liabilitiesHierarchy = this.buildAccountHierarchy(tempLiab);
			const equityHierarchy = this.buildAccountHierarchy(tempEquity);

			// Calculate totals - always use reporting currency
			const totalAssets = this.calculateCategoryTotals(assetsHierarchy, reportingCurrency);
			const totalLiabilities = this.calculateCategoryTotals(liabilitiesHierarchy, reportingCurrency);
			const totalEquity = this.calculateCategoryTotals(equityHierarchy, reportingCurrency);

			// Create warning message
			let unconvertedWarning = null;
			if (hasUnconvertedCommodities) {
				unconvertedWarning = `Multi-currency accounts detected. ${reportingCurrency} amounts are shown in the ${reportingCurrency} column; other currencies are displayed separately. Only ${reportingCurrency} amounts are included in totals.`;
			}

			const currentState = get(this.state);

			// Update the store with all new data (preserve chart state)
			this.state.set({
				isLoading: false,
				error: null,
				assets: this.flattenHierarchy(assetsHierarchy),
				liabilities: this.flattenHierarchy(liabilitiesHierarchy),
				equity: this.flattenHierarchy(equityHierarchy),
				totalAssets,
				totalLiabilities,
				totalEquity,
				currency: reportingCurrency,
				hasUnconvertedCommodities,
				unconvertedWarning,
				valuationMethod,
				chartConfig: currentState.chartConfig,
				chartError: currentState.chartError,
				chartLoading: true,
				chartInterval: currentState.chartInterval,
			});

			// Load chart data
			try {
				const chartResult = await this.plugin.runQuery(queries.getHistoricalNetWorthDataQuery(currentState.chartInterval, reportingCurrency));
				this._processChartData(chartResult, currentState.chartInterval, reportingCurrency);
			} catch (chartErr) {
				Logger.error('Error loading chart data in loadData:', chartErr);
				const errMsg = chartErr instanceof Error ? chartErr.message : String(chartErr);
				this.state.update(s => ({ ...s, chartLoading: false, chartError: `Failed to load chart: ${errMsg}` }));
			}

		} catch (e) {
			Logger.error('Error loading balance sheet:', e);
			this.state.update(s => ({ ...s, isLoading: false, error: e instanceof Error ? e.message : String(e) }));
		}
	}
}
