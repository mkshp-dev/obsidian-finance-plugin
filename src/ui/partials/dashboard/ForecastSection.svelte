<!-- src/ui/partials/dashboard/ForecastSection.svelte -->
<!-- Cash-flow forecast: projects Assets/Liabilities balances forward from the
     schedules in events.beancount and flags accounts that would go below zero. -->
<script lang="ts">
	import HelpTip from '../../common/HelpTip.svelte';
	import CustomSelect from '../../common/CustomSelect.svelte';
	import { onMount, createEventDispatcher } from 'svelte';
	import { parse as parseCsv } from 'csv-parse/sync';
	import { runQuery, parseScheduleRow } from '../../../utils';
	import { todayISO } from '../../../utils/formatters';
	import { getScheduleListQuery, getForecastBalancesQuery, MAX_SCHEDULE_POSTINGS } from '../../../queries';
	import { forecastCashFlow, parseForecastBalancesCSV, type ForecastResult, type AccountForecast } from '../../../utils/cashFlowForecast';
	import { SCHEDULES_CHANGED_EVENT } from '../../../models/schedule';
	import { resolveNavTab, type NavRequest } from '../../../types/navigation';

	export let plugin: any = null;
	export let navigate: ((req: NavRequest) => void) | null = null;

	const dispatch = createEventDispatcher();

	const horizonOptions = [
		{ value: '30', label: 'Next 30 days' },
		{ value: '90', label: 'Next 90 days' },
		{ value: '180', label: 'Next 6 months' },
	];
	let horizon = '30';

	let isLoading = false;
	let loadError: string | null = null;
	let result: ForecastResult | null = null;
	let scheduleCount = 0;
	let expanded = new Set<string>();

	$: atRisk = result ? result.accounts.filter((a) => a.goesNegative) : [];

	const rowKey = (a: AccountForecast) => `${a.account}|${a.currency}`;

	function decimalsFor(currency: string): number {
		return plugin?.currencyPrecisionService?.getDecimals(currency) ?? 2;
	}

	function formatAmount(amount: number, currency: string, signed = false): string {
		const decimals = decimalsFor(currency);
		const text = Math.abs(amount).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
		const sign = amount < 0 ? '−' : signed && amount > 0 ? '+' : '';
		return `${sign}${text} ${currency}`;
	}

	const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	/** "2027-01-05" -> "Jan 5". */
	function formatShortDate(dateStr: string): string {
		const [y, m, d] = dateStr.split('-').map(Number);
		if (!y || !m || !d) return dateStr;
		return `${MONTH_ABBR[m - 1]} ${d}`;
	}

	async function loadAll() {
		if (!plugin) return;
		isLoading = true;
		loadError = null;
		try {
			const [scheduleCsv, balanceCsv] = await Promise.all([
				runQuery(plugin, getScheduleListQuery()),
				runQuery(plugin, getForecastBalancesQuery()),
			]);
			const today = todayISO();
			const rows = parseCsv(scheduleCsv, { columns: true, skip_empty_lines: true, trim: true }) as Record<string, unknown>[];
			const schedules = rows.map((r) => parseScheduleRow(r, MAX_SCHEDULE_POSTINGS, today));
			scheduleCount = schedules.filter((s) => s.active).length;
			result = forecastCashFlow(parseForecastBalancesCSV(balanceCsv), schedules, {
				todayISO: today,
				horizonDays: Number(horizon),
			});
		} catch (e) {
			loadError = e instanceof Error ? e.message : String(e);
		} finally {
			isLoading = false;
		}
	}

	function handleHorizonChange(value: string) {
		horizon = value;
		loadAll();
	}

	function toggle(a: AccountForecast) {
		const k = rowKey(a);
		if (expanded.has(k)) expanded.delete(k);
		else expanded.add(k);
		expanded = expanded;
	}

	function handleAccountClick(a: AccountForecast, event: MouseEvent) {
		event.stopPropagation();
		const req: NavRequest = { tab: resolveNavTab(event), filters: { account: a.account } };
		if (navigate) navigate(req);
		else dispatch('navigate', req);
	}

	onMount(() => {
		if (!plugin) return;
		loadAll();
		const ref = plugin.app.workspace.on(SCHEDULES_CHANGED_EVENT, () => loadAll());
		return () => plugin.app.workspace.offref(ref);
	});
</script>

<div class="forecast-section">
	<div class="forecast-header">
		<div class="title-row">
			<h4>Cash-flow Forecast <HelpTip topic="forecast" /></h4>
			<button class="btn btn-primary" on:click={loadAll} disabled={isLoading}>Refresh</button>
		</div>
		<div class="controls-row">
			<CustomSelect
				variant="secondary"
				position="single"
				options={horizonOptions}
				value={horizon}
				disabled={isLoading}
				on:change={(e) => handleHorizonChange(e.detail)}
				ariaLabel="Forecast period"
			/>
			{#if result}
				<span class="muted">Through {formatShortDate(result.endDate)}, from {scheduleCount} active {scheduleCount === 1 ? 'schedule' : 'schedules'}</span>
			{/if}
		</div>
	</div>

	<div class="forecast-body">
		{#if isLoading && !result}
			<div class="skeleton-row"></div>
			<div class="skeleton-row"></div>
		{:else if loadError}
			<div class="error-banner">{loadError}</div>
		{:else if result && result.accounts.length === 0}
			<div class="empty-state">
				<p>No scheduled transactions move an Assets or Liabilities account in this period.</p>
				<p class="muted">Add recurring bills and income in the Snapshot sidebar's Upcoming tab to see where your balances are heading.</p>
			</div>
		{:else if result}
			{#if atRisk.length > 0}
				<div class="warning-banner" role="alert">
					<strong>{atRisk.length === 1 ? '1 account' : `${atRisk.length} accounts`} would go below zero:</strong>
					{#each atRisk as a, i}
						{a.account} on {formatShortDate(a.firstNegativeDate ?? a.lowestDate)}{i < atRisk.length - 1 ? ', ' : ''}
					{/each}
				</div>
			{/if}

			<table class="forecast-table">
				<thead>
					<tr>
						<th>Account</th>
						<th class="num">Today</th>
						<th class="num">Change</th>
						<th class="num">Lowest</th>
						<th class="num">On {formatShortDate(result.endDate)}</th>
					</tr>
				</thead>
				<tbody>
					{#each result.accounts as a (rowKey(a))}
						{@const open = expanded.has(rowKey(a))}
						<tr class="account-row" class:at-risk={a.goesNegative} on:click={() => toggle(a)} title="Click to show the scheduled transactions">
							<td>
								<span class="chevron" class:open>›</span>
								<button class="link-btn" on:click={(e) => handleAccountClick(a, e)} title="Click: view in Transactions · Ctrl/Cmd+click: view in Journal">{a.account}</button>
							</td>
							<td class="num">{formatAmount(a.startBalance, a.currency)}</td>
							<td class="num" class:positive={a.endBalance > a.startBalance} class:negative={a.endBalance < a.startBalance}>{formatAmount(a.endBalance - a.startBalance, a.currency, true)}</td>
							<td class="num" class:negative={a.goesNegative}>
								{formatAmount(a.lowestBalance, a.currency)}
								<span class="sub">{a.lowestDate === result.today ? 'today' : formatShortDate(a.lowestDate)}</span>
							</td>
							<td class="num">{formatAmount(a.endBalance, a.currency)}</td>
						</tr>
						{#if open}
							{#each a.events as e}
								<tr class="event-row">
									<td>
										<span class="event-date">{formatShortDate(e.date)}</span>
										{e.scheduleName}{e.payee && e.payee !== e.scheduleName ? ` · ${e.payee}` : ''}
										{#if e.overdue}<span class="badge" title="Already due but not inserted yet: counted as happening today">due</span>{/if}
									</td>
									<td></td>
									<td class="num" class:positive={e.amount > 0} class:negative={e.amount < 0}>{formatAmount(e.amount, a.currency, true)}</td>
									<td></td>
									<td class="num" class:negative={a.account.startsWith('Assets') && e.balanceAfter < 0}>{formatAmount(e.balanceAfter, a.currency)}</td>
								</tr>
							{/each}
						{/if}
					{/each}
				</tbody>
			</table>

			{#if result.skipped.length > 0}
				<p class="muted skipped">
					Left out: {#each result.skipped as s, i}{s.scheduleName} ({s.reason}){i < result.skipped.length - 1 ? '; ' : ''}{/each}.
				</p>
			{/if}
			<p class="muted footnote">Based only on your schedules. Spending you haven't scheduled isn't included.</p>
		{/if}
	</div>
</div>

<style>
	.forecast-section {
		margin-top: var(--size-4-6);
		border: 1px solid var(--background-modifier-border);
		border-radius: var(--radius-m);
		overflow: hidden;
	}

	.forecast-header {
		padding: var(--size-4-3) var(--size-4-4);
		background: var(--background-secondary);
		border-bottom: 1px solid var(--background-modifier-border);
		display: flex;
		flex-direction: column;
		gap: var(--size-4-2);
	}

	.title-row,
	.controls-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--size-4-2);
		flex-wrap: wrap;
	}

	.title-row h4 {
		margin: 0;
		font-size: var(--font-ui-medium);
		color: var(--text-normal);
	}

	.btn {
		padding: 0.4rem 0.8rem;
		border-radius: 4px;
		border: 1px solid var(--background-modifier-border);
		background: var(--interactive-normal);
		color: var(--text-normal);
		cursor: pointer;
		font-size: 0.9rem;
	}

	.btn-primary {
		background: var(--interactive-accent);
		color: var(--text-on-accent);
		border-color: var(--interactive-accent);
	}

	.btn-primary:hover { background: var(--interactive-accent-hover); }

	.forecast-body { padding: var(--size-4-4); }

	.muted {
		color: var(--text-muted);
		font-size: var(--font-ui-small);
	}

	.skeleton-row {
		height: 28px;
		margin-bottom: var(--size-4-2);
		border-radius: var(--radius-s);
		background: var(--background-modifier-border);
		animation: pulse 1.5s ease-in-out infinite;
	}

	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.45; }
	}

	.error-banner,
	.warning-banner {
		padding: var(--size-4-2) var(--size-4-3);
		margin-bottom: var(--size-4-3);
		border-radius: var(--radius-s);
		font-size: var(--font-ui-small);
		border: 1px solid var(--background-modifier-border);
	}

	.error-banner { color: var(--text-error); }

	.warning-banner {
		color: var(--text-normal);
		background: rgba(var(--color-red-rgb), 0.1);
		border-color: rgba(var(--color-red-rgb), 0.4);
	}

	.empty-state { text-align: center; }
	.empty-state p { margin: var(--size-4-1) 0; }

	.forecast-table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--font-ui-small);
	}

	.forecast-table th {
		text-align: left;
		color: var(--text-muted);
		font-weight: var(--font-medium);
		padding: var(--size-4-1) var(--size-4-2);
		border-bottom: 1px solid var(--background-modifier-border);
	}

	.forecast-table td {
		padding: var(--size-4-1) var(--size-4-2);
		vertical-align: top;
	}

	.num {
		text-align: right;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	th.num { text-align: right; }

	.account-row {
		cursor: pointer;
		border-top: 1px solid var(--background-modifier-border);
	}

	.account-row:hover { background: var(--background-modifier-hover); }

	.account-row.at-risk td:first-child { box-shadow: inset 3px 0 0 var(--color-red); }

	.chevron {
		display: inline-block;
		width: 1em;
		color: var(--text-muted);
		transition: transform 0.15s;
	}

	.chevron.open { transform: rotate(90deg); }

	.link-btn {
		background: none;
		border: none;
		box-shadow: none;
		padding: 0;
		height: auto;
		color: var(--text-normal);
		font-size: inherit;
		cursor: pointer;
	}

	.link-btn:hover {
		color: var(--text-accent);
		text-decoration: underline;
	}

	.sub {
		display: block;
		color: var(--text-faint);
		font-size: var(--font-ui-smaller);
	}

	.event-row td {
		color: var(--text-muted);
		padding-left: var(--size-4-6);
	}

	.event-row td.num { padding-left: var(--size-4-2); }

	.event-date {
		display: inline-block;
		min-width: 4em;
		color: var(--text-faint);
	}

	.badge {
		margin-left: 6px;
		padding: 0 6px;
		border-radius: var(--radius-s);
		background: var(--background-modifier-border);
		font-size: var(--font-ui-smaller);
	}

	.negative { color: var(--color-red); }
	.event-row td.negative { color: var(--color-red); }
	.positive { color: var(--color-green); }

	.skipped,
	.footnote { margin: var(--size-4-3) 0 0; }
</style>
