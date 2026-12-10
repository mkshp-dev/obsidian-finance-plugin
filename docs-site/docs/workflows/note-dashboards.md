---
sidebar_position: 5
title: Build dashboards in your notes
---

# Build dashboards in your notes

The [dashboard](../dashboards/overview.md) shows your whole ledger. With **[Dataview](https://github.com/blacksmithgu/obsidian-dataview)** or **[Datacore](https://github.com/blacksmithgu/datacore)** you can also put live numbers from your ledger into ordinary notes, and mix them with things only your notes know about, such as trips, goals or a journal.

This page has three ready-made dashboards. Copy one into a note and it works with your own ledger:

| Dashboard | What it shows | Uses |
|:---|:---|:---|
| [Trip budgets](#trip-budgets) | One card per trip note: spent against budget, by category, with an **Add expense** button | Datacore |
| [Monthly review](#monthly-review) | A month's income, spending and savings rate, where the money went, and what to reconcile | Dataview |
| [Daily finance strip](#daily-finance-strip) | Today's spending, the month so far, bills due soon and Quick add buttons, at the top of a daily note | Dataview |

![Trip budgets dashboard in a note](/img/note-dashboard-trips.png)

They read your ledger through the plugin's [`runQuery`](../plugin-api.md#apirunqueryquery-filepath-format), and the buttons write through [`addTransaction` and `addSnippetTransaction`](../plugin-api.md), so new entries land in the right file just like the Add form's.

---

## Before you start

1.  Install **Dataview**, **Datacore**, or both, from **Settings → Community plugins**. For Dataview, also turn on **Enable JavaScript queries** in its settings.
2.  Add the style sheet the dashboards share:
    1.  Open **Settings → Appearance**, scroll to **CSS snippets** and click the folder icon.
    2.  Save the CSS below in that folder as `beancount-dashboards.css`.
    3.  Click the refresh icon, then turn on **beancount-dashboards**.

<details>
<summary>beancount-dashboards.css</summary>

```css
/* Beancount Ledger — dashboards built with Dataview / Datacore.
   Uses Obsidian's theme variables, so it follows light/dark mode and your accent colour. */

.bl {
  --bl-good: var(--color-green);
  --bl-warn: var(--color-orange);
  --bl-bad: var(--color-red);
  --bl-card: var(--background-secondary);
  --bl-line: var(--background-modifier-border);
  font-variant-numeric: tabular-nums;
}
.bl * { box-sizing: border-box; }
.bl .bl-muted { color: var(--text-muted); }
.bl .bl-faint { color: var(--text-faint); }
.bl .bl-good { color: var(--bl-good); }
.bl .bl-warn { color: var(--bl-warn); }
.bl .bl-bad { color: var(--bl-bad); }
.bl .bl-num { white-space: nowrap; }

/* tiles */
.bl .bl-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 8px 0 18px; }
.bl .bl-tile { background: var(--bl-card); border: 1px solid var(--bl-line); border-radius: 12px; padding: 12px 14px; }
.bl .bl-tile-label { font-size: var(--font-ui-smaller); color: var(--text-muted); text-transform: uppercase; letter-spacing: .04em; }
.bl .bl-tile-value { font-size: 1.45em; font-weight: 700; margin-top: 2px; }
.bl .bl-tile-sub { font-size: var(--font-ui-smaller); margin-top: 2px; }

/* progress bars */
.bl .bl-bar { position: relative; height: 8px; border-radius: 99px; background: var(--background-modifier-hover); overflow: visible; }
.bl .bl-bar > .bl-fill { height: 100%; border-radius: 99px; background: var(--interactive-accent); }
.bl .bl-bar > .bl-fill.good { background: var(--bl-good); }
.bl .bl-bar > .bl-fill.warn { background: var(--bl-warn); }
.bl .bl-bar > .bl-fill.bad { background: var(--bl-bad); }
.bl .bl-bar > .bl-mark { position: absolute; top: -3px; width: 2px; height: 14px; background: var(--text-normal); opacity: .55; border-radius: 1px; }

/* pills & chips */
.bl .bl-pill { display: inline-block; font-size: var(--font-ui-smaller); padding: 1px 9px; border-radius: 99px; background: var(--background-modifier-hover); color: var(--text-muted); white-space: nowrap; }
.bl .bl-pill.accent { background: hsla(var(--interactive-accent-hsl), .15); color: var(--text-accent); }
.bl .bl-pill.good { background: rgba(var(--color-green-rgb), .15); color: var(--bl-good); }
.bl .bl-pill.warn { background: rgba(var(--color-orange-rgb), .15); color: var(--bl-warn); }
.bl .bl-pill.bad { background: rgba(var(--color-red-rgb), .15); color: var(--bl-bad); }
.bl .bl-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.bl .bl-chip { font-size: var(--font-ui-smaller); padding: 2px 8px; border-radius: 6px; border: 1px solid var(--bl-line); background: var(--background-primary); }

/* cards (trip budgets) */
.bl .bl-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px; }
.bl .bl-card { background: var(--bl-card); border: 1px solid var(--bl-line); border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.bl .bl-card-head { display: flex; align-items: flex-start; gap: 12px; }
.bl .bl-emoji { font-size: 1.9em; line-height: 1; }
.bl .bl-card-title { font-weight: 700; font-size: 1.1em; }
.bl .bl-card-title a { color: var(--text-normal); text-decoration: none; }
.bl .bl-amounts { display: flex; align-items: baseline; justify-content: space-between; }
.bl .bl-big { font-size: 1.5em; font-weight: 700; }
.bl ul.bl-list { margin: 0; padding: 0; padding-inline-start: 0; list-style: none; font-size: var(--font-ui-small); }
.bl ul.bl-list li { margin-inline-start: 0; display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; border-bottom: 1px dashed var(--bl-line); }
.bl ul.bl-list li:last-child { border-bottom: none; }
.bl ul.bl-list li::before { display: none; }

/* tables */
.bl table.bl-table { width: 100%; border-collapse: collapse; border: none; margin: 0; }
.bl table.bl-table th, .bl table.bl-table td { border: none; border-bottom: 1px solid var(--bl-line); background: none; padding: 6px 8px; font-size: var(--font-ui-small); vertical-align: middle; }
.bl table.bl-table th { text-align: left; font-weight: 600; color: var(--text-muted); }
.bl table.bl-table tr:last-child td { border-bottom: none; }
.bl table.bl-table td.r, .bl table.bl-table th.r { text-align: right; }
.bl table.bl-table td.barcell { width: 30%; }

/* small form */
.bl .bl-form { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding-top: 4px; }
.bl .bl-form input, .bl .bl-form select { width: 100%; }
.bl .bl-form .bl-span { grid-column: 1 / -1; display: flex; gap: 8px; justify-content: flex-end; }

/* daily strip */
.bl.bl-strip { border: 1px solid var(--bl-line); border-radius: 14px; padding: 12px 14px; background: var(--bl-card); margin-bottom: 16px; }
.bl.bl-strip .bl-tiles { margin: 0 0 10px; }
.bl.bl-strip .bl-tile { background: var(--background-primary); }
.bl .bl-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.bl .bl-section-title { font-size: var(--font-ui-smaller); color: var(--text-muted); text-transform: uppercase; letter-spacing: .04em; margin: 2px 0 6px; }
```

</details>

The styles use your theme's colours, so the dashboards follow light and dark mode and your accent colour:

![Trip budgets in the dark theme](/img/note-dashboard-trips-dark.png)

Each dashboard has its settings (currency, accounts) in capitals at the top of its code. Change them to match your ledger.

:::note
Every query runs `bean-query`, which takes about half a second. Each dashboard asks for everything it needs in one to four queries at once, so it loads in a second or two. Keep that in mind if you write your own.
:::

---

## Trip budgets

Make a note per trip, tag it `#trip`, and give it a budget and a ledger tag:

```yaml
---
tags: trip
emoji: 🇵🇹
destination: Lisbon, Portugal
start: 2026-10-08
end: 2026-10-13
budget: 1500
ledger_tag: trip-lisbon
---
```

Then tag the trip's transactions in your ledger with the same tag, for example `#trip-lisbon`. Each card shows how much you've spent against the budget, a bar that turns orange near the limit and red over it, spending by category, and the latest purchases. Amounts in other currencies are converted.

**＋ Add expense** opens a small form on the card. It adds a transaction dated today, tagged for the trip, paid from the account in `PAID_FROM`, and the card updates straight away.

Paste this into a note such as `Trip budgets.md` (needs Datacore):

````markdown
```datacorejsx
const api = app.plugins.plugins['beancount-finance']?.api;
const CURRENCY = 'USD';
const CATEGORIES = {               // label -> account used by "Add expense"
  'Lodging & flights': 'Expenses:Travel',
  'Food':              'Expenses:Food:Dining',
  'Getting around':    'Expenses:Transport',
  'Activities':        'Expenses:Entertainment',
  'Shopping':          'Expenses:Shopping',
};
const PAID_FROM = 'Liabilities:CreditCard';

// --- tiny helpers ------------------------------------------------------------
function parseCsv(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head = [], ...data] = rows;
  return data.map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}
const money = n => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const iso = v => (v?.toISODate ? v.toISODate() : String(v ?? '')).slice(0, 10);
const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
const short = d => new Date(d + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const label = acct => Object.keys(CATEGORIES).find(k => CATEGORIES[k] === acct) ?? acct.split(':').pop();

function status(start, end) {
  const today = window.moment().format('YYYY-MM-DD');
  if (today < start) return { text: `In ${days(today, start)} days`, cls: 'accent' };
  if (today <= end) return { text: 'Happening now', cls: 'good' };
  return { text: 'Done', cls: '' };
}

// --- one trip card -----------------------------------------------------------
function TripCard({ trip, rows, reload }) {
  const [open, setOpen] = dc.useState(false);
  const [form, setForm] = dc.useState({ amount: '', cat: Object.keys(CATEGORIES)[0], payee: '' });
  const [msg, setMsg] = dc.useState('');

  const spent = rows.reduce((s, r) => s + r.amt, 0);
  const pct = trip.budget ? spent / trip.budget : 0;
  const tone = pct > 1 ? 'bad' : pct > 0.85 ? 'warn' : 'good';
  const byCat = {};
  rows.forEach(r => { byCat[label(r.account)] = (byCat[label(r.account)] ?? 0) + r.amt; });
  const st = status(trip.start, trip.end);

  async function add() {
    const amount = parseFloat(form.amount);
    if (!(amount > 0)) return setMsg('Enter an amount.');
    const date = window.moment().format('YYYY-MM-DD');
    const payee = (form.payee || form.cat).replace(/"/g, "'");
    try {
      await api.addTransaction(
        `${date} * "${payee}" "${trip.name}" #${trip.tag}\n` +
        `  ${CATEGORIES[form.cat]}  ${amount.toFixed(2)} ${CURRENCY}\n` +
        `  ${PAID_FROM}`);
      setMsg(`Added ${money(amount)} ${CURRENCY}.`); setForm(f => ({ ...f, amount: '', payee: '' })); setOpen(false);
      reload();
    } catch (e) { setMsg(e.message); }
  }

  return (
    <div class="bl-card">
      <div class="bl-card-head">
        <div class="bl-emoji">{trip.emoji}</div>
        <div style={{ flex: 1 }}>
          <div class="bl-card-title"><dc.Link link={trip.link} /></div>
          <div class="bl-muted" style={{ fontSize: 'var(--font-ui-small)' }}>
            {trip.destination} · {short(trip.start)} – {short(trip.end)}
          </div>
        </div>
        <span class={`bl-pill ${st.cls}`}>{st.text}</span>
      </div>

      <div>
        <div class="bl-amounts">
          <span class="bl-big bl-num">{money(spent)}</span>
          <span class="bl-muted bl-num">of {money(trip.budget)} {CURRENCY}</span>
        </div>
        <div class="bl-bar" style={{ marginTop: '6px' }}>
          <div class={`bl-fill ${tone}`} style={{ width: `${Math.min(100, pct * 100)}%` }} />
        </div>
        <div class={`bl-${tone}`} style={{ fontSize: 'var(--font-ui-small)', marginTop: '4px' }}>
          {pct > 1 ? `${money(spent - trip.budget)} over budget` : `${money(trip.budget - spent)} left · ${Math.round(pct * 100)}% used`}
        </div>
      </div>

      <div class="bl-chips">
        {Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([k, v]) =>
          <span class="bl-chip">{k} <b class="bl-num">{money(v)}</b></span>)}
      </div>

      <ul class="bl-list">
        {rows.slice(-3).reverse().map(r =>
          <li><span><span class="bl-faint">{short(r.date)}</span>&nbsp; {r.payee}</span><span class="bl-num">{money(r.amt)}</span></li>)}
      </ul>

      {open ? (
        <div class="bl-form">
          <input type="number" step="0.01" placeholder={`Amount (${CURRENCY})`} value={form.amount}
                 onInput={e => setForm(f => ({ ...f, amount: e.target.value }))} />
          <select class="dropdown" value={form.cat} onChange={e => setForm(f => ({ ...f, cat: e.target.value }))}>
            {Object.keys(CATEGORIES).map(k => <option value={k}>{k}</option>)}
          </select>
          <input type="text" placeholder="Where? (payee)" value={form.payee} style={{ gridColumn: '1 / -1' }}
                 onInput={e => setForm(f => ({ ...f, payee: e.target.value }))} />
          <div class="bl-span">
            <button onClick={() => setOpen(false)}>Cancel</button>
            <button class="mod-cta" onClick={add}>Add to ledger</button>
          </div>
        </div>
      ) : (
        <div class="bl-row" style={{ justifyContent: 'space-between' }}>
          <span class="bl-muted" style={{ fontSize: 'var(--font-ui-smaller)' }}>{msg || `#${trip.tag}`}</span>
          <button class="mod-cta" onClick={() => { setMsg(''); setOpen(true); }}>＋ Add expense</button>
        </div>
      )}
    </div>
  );
}

// --- the dashboard -----------------------------------------------------------
return function TripBudgets() {
  const pages = dc.useQuery('@page and #trip');
  const trips = pages
    .filter(p => p.value('ledger_tag'))
    .map(p => ({
      name: p.$name, link: p.$link, emoji: p.value('emoji') ?? '🧳',
      destination: p.value('destination') ?? '', start: iso(p.value('start')), end: iso(p.value('end')),
      budget: Number(p.value('budget') ?? 0), tag: String(p.value('ledger_tag')),
    }))
    .sort((a, b) => b.start.localeCompare(a.start));

  const [rows, setRows] = dc.useState(null);
  const [error, setError] = dc.useState('');
  const [tick, setTick] = dc.useState(0);
  const tagKey = trips.map(t => t.tag).join('|');

  dc.useEffect(() => {
    if (!api) { setError('Beancount Ledger is not enabled.'); return; }
    if (!trips.length) { setRows([]); return; }
    const where = trips.map(t => `'${t.tag}' IN tags`).join(' OR ');
    api.runQuery(
      `SELECT date, payee, account, number(convert(position, '${CURRENCY}')) AS amt, tags ` +
      `WHERE account ~ '^Expenses:' AND (${where}) ORDER BY date`)
      .then(csv => setRows(parseCsv(csv).map(r => ({ ...r, amt: parseFloat(r.amt) || 0 }))))
      .catch(e => setError(e.message));
  }, [tagKey, tick]);

  if (error) return <p class="bl-bad">{error}</p>;
  if (!rows) return <p class="bl-muted">Loading trips…</p>;

  const forTrip = t => rows.filter(r => r.tags.split(',').includes(t.tag));
  const total = trips.reduce((s, t) => s + forTrip(t).reduce((a, r) => a + r.amt, 0), 0);
  const budget = trips.reduce((s, t) => s + t.budget, 0);

  return (
    <div class="bl">
      <div class="bl-tiles">
        <div class="bl-tile"><div class="bl-tile-label">Trips</div><div class="bl-tile-value">{trips.length}</div>
          <div class="bl-tile-sub bl-muted">{trips.filter(t => status(t.start, t.end).cls === 'accent').length} upcoming</div></div>
        <div class="bl-tile"><div class="bl-tile-label">Spent on trips</div><div class="bl-tile-value bl-num">{money(total)}</div>
          <div class="bl-tile-sub bl-muted">{CURRENCY}</div></div>
        <div class="bl-tile"><div class="bl-tile-label">Total budget</div><div class="bl-tile-value bl-num">{money(budget)}</div>
          <div class="bl-tile-sub bl-muted">{Math.round(total / (budget || 1) * 100)}% used</div></div>
      </div>
      <div class="bl-cards">
        {trips.map(t => <TripCard trip={t} rows={forTrip(t)} reload={() => setTick(t => t + 1)} />)}
      </div>
    </div>
  );
}
```
````

To change the categories in the form, edit `CATEGORIES`: each label maps to the expense account it posts to.

---

## Monthly review

![Monthly review note](/img/note-dashboard-monthly-review.png)

A note per month, with the month in its frontmatter:

```yaml
---
month: 2026-11
---
```

It shows:

- **Income, spending, saved and savings rate**, each compared with the month before.
- **Spending over the last six months**, with this month highlighted.
- **Where it went**: each expense category against last month and against its average. Categories well above their average are marked *above usual*.
- **Biggest expenses**, **new payees** (first time you paid them), and **reconciled**: when each account last had a [balance check](../reconciliation.md). Accounts not checked near the end of the month get a ⚠️.

Write your own thoughts underneath. Put the code block in a template, and each new review only needs its `month:` changed. Paste this at the top (needs Dataview):

````markdown
```dataviewjs
// Monthly review — set `month: YYYY-MM` in this note's frontmatter.
const api = app.plugins.plugins['beancount-finance']?.api;
const CUR = 'USD';
const HISTORY = 6;                                   // months used for the average

// ---- helpers ----------------------------------------------------------------
function parseCsv(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head = [], ...data] = rows;
  return data.map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}
const bql = async q => parseCsv(await api.runQuery(q));
const money = n => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pctChange = (a, b) => b ? (a - b) / Math.abs(b) : (a ? Infinity : 0);
const arrow = (d, goodWhenUp) => {
  if (d === Infinity) return '<span class="bl-pill">new</span>';
  if (Math.abs(d) < 0.005) return '<span class="bl-muted">no change</span>';
  const good = (d > 0) === goodWhenUp;
  return `<span class="${good ? 'bl-good' : 'bl-bad'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d * 100).toFixed(0)}%</span>`;
};

// ---- which month? -----------------------------------------------------------
const m = window.moment(String(dv.current().month), 'YYYY-MM');
const start = m.clone().startOf('month'), end = m.clone().add(1, 'month').startOf('month');
const from = m.clone().subtract(HISTORY, 'month').startOf('month');
const D = d => d.format('YYYY-MM-DD');
const key = d => d.format('YYYY-M');
const months = [...Array(HISTORY + 1)].map((_, i) => from.clone().add(i, 'month'));

const box = dv.el('div', 'Loading your month…', { cls: 'bl' });

// ---- data (4 queries, run together) -----------------------------------------
const [cats, top, payees, checks] = await Promise.all([
  bql(`SELECT year, month, root(account, 2) AS cat, sum(number(convert(position, '${CUR}'))) AS amt
       WHERE account ~ '^(Income|Expenses):' AND date >= ${D(from)} AND date < ${D(end)}
       GROUP BY year, month, cat`),
  bql(`SELECT date, payee, narration, account, number(convert(position, '${CUR}')) AS amt
       WHERE account ~ '^Expenses:' AND date >= ${D(start)} AND date < ${D(end)}
       ORDER BY amt DESC LIMIT 5`),
  bql(`SELECT payee, min(date) AS first, count(*) AS n WHERE account ~ '^Expenses:' GROUP BY payee`),
  bql(`SELECT account, max(date) AS last FROM #balances GROUP BY account`),
]);

// month -> category -> amount
const by = {};
for (const r of cats) {
  const k = `${r.year}-${r.month}`, v = parseFloat(r.amt) || 0;
  (by[k] ??= {})[r.cat] = (by[k][r.cat] ?? 0) + v;
}
const sum = (k, re) => Object.entries(by[k] ?? {}).filter(([c]) => re.test(c)).reduce((s, [, v]) => s + v, 0);
const income = k => -sum(k, /^Income:/), spend = k => sum(k, /^Expenses:/);
const cur = key(start), prev = key(start.clone().subtract(1, 'month'));
const past = months.slice(0, -1).map(key).filter(k => spend(k) > 0);   // skip months before your ledger starts
const avg = f => past.length ? past.reduce((s, k) => s + f(k), 0) / past.length : 0;

const inc = income(cur), exp = spend(cur), saved = inc - exp, rate = inc ? saved / inc : 0;
const incPrev = income(prev), expPrev = spend(prev), ratePrev = incPrev ? (incPrev - expPrev) / incPrev : 0;

// ---- tiles ------------------------------------------------------------------
let html = `<div class="bl-tiles">
  <div class="bl-tile"><div class="bl-tile-label">Income</div><div class="bl-tile-value">${money(inc)}</div>
    <div class="bl-tile-sub">${arrow(pctChange(inc, incPrev), true)} <span class="bl-muted">vs ${start.clone().subtract(1, 'month').format('MMM')}</span></div></div>
  <div class="bl-tile"><div class="bl-tile-label">Spending</div><div class="bl-tile-value">${money(exp)}</div>
    <div class="bl-tile-sub">${arrow(pctChange(exp, expPrev), false)} <span class="bl-muted">vs ${start.clone().subtract(1, 'month').format('MMM')}</span></div></div>
  <div class="bl-tile"><div class="bl-tile-label">Saved</div><div class="bl-tile-value ${saved >= 0 ? 'bl-good' : 'bl-bad'}">${money(saved)}</div>
    <div class="bl-tile-sub bl-muted">${CUR}</div></div>
  <div class="bl-tile"><div class="bl-tile-label">Savings rate</div><div class="bl-tile-value">${Math.round(rate * 100)}%</div>
    <div class="bl-tile-sub"><span class="bl-muted">was ${Math.round(ratePrev * 100)}%</span></div></div>
</div>`;

// ---- spending, last months (mini column chart) ------------------------------
const series = months.map(d => ({ d, v: spend(key(d)) })).filter((s, i, a) => a.slice(0, i + 1).some(x => x.v > 0));
const max = Math.max(...series.map(s => s.v), 1);
html += `<div class="bl-section-title">Spending, last ${series.length} months</div>
<div style="display:flex;align-items:flex-end;gap:10px;height:110px;margin:4px 0 18px">` +
  series.map(s => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end">
     <div class="bl-faint" style="font-size:var(--font-ui-smaller)">${Math.round(s.v).toLocaleString()}</div>
     <div style="width:100%;max-width:46px;height:${Math.max(3, s.v / max * 70)}px;border-radius:6px 6px 2px 2px;background:${key(s.d) === cur ? 'var(--interactive-accent)' : 'var(--background-modifier-border)'}"></div>
     <div class="${key(s.d) === cur ? '' : 'bl-muted'}" style="font-size:var(--font-ui-smaller);font-weight:${key(s.d) === cur ? 700 : 400}">${s.d.format('MMM')}</div></div>`).join('') +
  `</div>`;

// ---- categories table -------------------------------------------------------
const catNames = [...new Set(Object.values(by).flatMap(o => Object.keys(o)))].filter(c => c.startsWith('Expenses:'));
const rows = catNames.map(c => ({ c, now: by[cur]?.[c] ?? 0, before: by[prev]?.[c] ?? 0, avg: avg(k => by[k]?.[c] ?? 0) }))
  .filter(r => r.now > 0).sort((a, b) => b.now - a.now);
const scale = Math.max(...rows.map(r => Math.max(r.now, r.avg)), 1);
html += `<div class="bl-section-title">Where it went</div><table class="bl-table"><thead><tr>
  <th>Category</th><th class="r">${start.format('MMM')}</th><th class="r">vs ${start.clone().subtract(1, 'month').format('MMM')}</th><th class="r">${past.length}-mo avg</th><th></th></tr></thead><tbody>` +
  rows.map(r => {
    const over = r.avg > 0 && r.now > r.avg * 1.2 && r.now - r.avg > 20;
    return `<tr><td>${esc(r.c.replace('Expenses:', ''))}${over ? ' <span class="bl-pill warn">above usual</span>' : ''}</td>
      <td class="r"><b>${money(r.now)}</b></td><td class="r">${arrow(pctChange(r.now, r.before), false)}</td>
      <td class="r bl-muted">${money(r.avg)}</td>
      <td class="barcell"><div class="bl-bar"><div class="bl-fill ${over ? 'warn' : ''}" style="width:${r.now / scale * 100}%"></div>
        <div class="bl-mark" style="left:${r.avg / scale * 100}%" title="${past.length}-month average"></div></div></td></tr>`;
  }).join('') + `</tbody></table>`;

// ---- biggest, new payees, reconciliation ------------------------------------
const fresh = payees.filter(p => p.payee && p.first >= D(start) && p.first < D(end));
html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:18px">
  <div><div class="bl-section-title">Biggest expenses</div><ul class="bl-list">` +
  top.map(t => `<li><span><span class="bl-faint">${window.moment(t.date).format('MMM D')}</span>&nbsp; ${esc(t.payee || t.narration)}</span><b>${money(parseFloat(t.amt))}</b></li>`).join('') +
  `</ul></div>
  <div><div class="bl-section-title">New payees</div><div class="bl-chips" style="margin-bottom:14px">` +
  (fresh.length ? fresh.map(p => `<span class="bl-chip">${esc(p.payee)}</span>`).join('') : '<span class="bl-muted">None this month</span>') +
  `</div><div class="bl-section-title">Reconciled</div><ul class="bl-list">` +
  checks.map(c => {
    const ok = c.last >= D(start.clone().endOf('month').subtract(7, 'day'));
    return `<li><span>${ok ? '✅' : '⚠️'} ${esc(c.account.split(':').slice(1).join(':'))}</span>
      <span class="${ok ? 'bl-muted' : 'bl-warn'}">${window.moment(c.last).format('MMM D')}</span></li>`;
  }).join('') + `</ul></div></div>`;

box.innerHTML = html;
```
````

---

## Daily finance strip

![Daily note with the finance strip](/img/note-dashboard-daily-strip.png)

A compact strip for the top of your daily note. It shows:

- **Today**: what you've spent today.
- **The month so far**, compared with where you usually are by this day of the month (the average of the last three months).
- **Card balance**: what you owe on the account in `CARD`.
- **Bills due** in the next two weeks, from your [Upcoming transactions](../upcoming-transactions.md). Overdue ones are marked.
- **Quick add**: one button per [snippet](../adding-data/quick-add.md). Snippets with fill-in fields, such as an amount, open the Quick add picker instead.

It uses the note's date, so a note named like `2026-12-10.md` (the Daily notes default) shows that day. Add it to your daily note template (needs Dataview):

````markdown
```dataviewjs
// Daily finance strip — put this at the top of your daily note template.
const api = app.plugins.plugins['beancount-finance']?.api;
const CUR = 'USD';
const CARD = 'Liabilities:CreditCard';
const LOOKAHEAD = 14;                                   // days of upcoming bills to show

function parseCsv(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head = [], ...data] = rows;
  return data.map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}
const bql = async q => parseCsv(await api.runQuery(q));
const money = n => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const day = window.moment(dv.current().file.day?.toISODate?.() ?? undefined);   // the note's date, or today
const D = d => d.format('YYYY-MM-DD');
const monthStart = day.clone().startOf('month'), histStart = monthStart.clone().subtract(3, 'month');

const root = dv.el('div', '', { cls: 'bl bl-strip' });
const body = root.createDiv({ text: 'Loading…', cls: 'bl-muted' });
const buttons = root.createDiv({ cls: 'bl-row' });
const status = root.createSpan({ cls: 'bl-muted', attr: { style: 'font-size:var(--font-ui-smaller)' } });

async function render() {
  const [tx, bills, card] = await Promise.all([
    bql(`SELECT date, payee, narration, number(convert(position, '${CUR}')) AS amt
         WHERE account ~ '^Expenses:' AND date >= ${D(histStart)} AND date <= ${D(day)} ORDER BY date`),
    bql(`SELECT description, meta('nextDate') AS next, meta('displayAmount') AS amt, meta('active') AS active
         FROM #events WHERE type = 'Recurring'`),
    bql(`SELECT sum(number(convert(position, '${CUR}'))) AS bal WHERE account = '${CARD}' AND date <= ${D(day)}`),
  ]);
  tx.forEach(t => t.amt = parseFloat(t.amt) || 0);

  // today & month-to-date, compared with the same point in the last 3 months
  const today = tx.filter(t => t.date === D(day));
  const spentToday = today.reduce((s, t) => s + t.amt, 0);
  const mtd = tx.filter(t => t.date >= D(monthStart)).reduce((s, t) => s + t.amt, 0);
  const past = [1, 2, 3].map(i => {
    const ms = monthStart.clone().subtract(i, 'month'), cut = ms.clone().date(Math.min(day.date(), ms.daysInMonth()));
    return tx.filter(t => t.date >= D(ms) && t.date <= D(cut)).reduce((s, t) => s + t.amt, 0);
  }).filter(v => v > 0);
  const usual = past.length ? past.reduce((a, b) => a + b, 0) / past.length : 0;
  const ratio = usual ? mtd / usual : 0;
  const tone = ratio > 1.1 ? 'bad' : ratio > 1.0 ? 'warn' : 'good';

  // bills due soon (from the plugin's Upcoming schedules)
  const soon = bills.filter(b => b.next && b.active !== '0' && b.active !== 'False')
    .map(b => ({ ...b, inDays: window.moment(b.next).diff(day, 'days') }))
    .filter(b => b.inDays <= LOOKAHEAD).sort((a, b) => a.inDays - b.inDays);
  const due = d => d < 0 ? `<span class="bl-pill warn">overdue</span>` : d === 0 ? `<span class="bl-pill accent">today</span>`
    : `<span class="bl-pill">${d === 1 ? 'tomorrow' : 'in ' + d + ' days'}</span>`;
  const owed = -(parseFloat(card[0]?.bal) || 0);

  body.className = '';
  body.innerHTML = `<div class="bl-tiles">
    <div class="bl-tile"><div class="bl-tile-label">Today</div><div class="bl-tile-value">${money(spentToday)}</div>
      <div class="bl-tile-sub bl-muted">${today.length} purchase${today.length === 1 ? '' : 's'}</div></div>
    <div class="bl-tile"><div class="bl-tile-label">${day.format('MMMM')} so far</div><div class="bl-tile-value">${money(mtd)}</div>
      <div class="bl-bar" style="margin:8px 0 4px"><div class="bl-fill ${tone}" style="width:${Math.min(100, ratio * 80)}%"></div>
        <div class="bl-mark" style="left:80%"></div></div>
      <div class="bl-tile-sub bl-${tone}">${!usual ? '' : Math.abs(ratio - 1) < 0.05 ? 'Right on your usual pace' : ratio < 1 ? `${money(usual - mtd)} under your usual pace` : `${money(mtd - usual)} over your usual pace`}</div></div>
    <div class="bl-tile"><div class="bl-tile-label">Card balance</div><div class="bl-tile-value">${money(owed)}</div>
      <div class="bl-tile-sub bl-muted">${esc(CARD.split(':').pop())}</div></div>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:10px">
    <div><div class="bl-section-title">Bills, next ${LOOKAHEAD} days</div><ul class="bl-list">${
      soon.length ? soon.map(b => `<li><span>${esc(b.description)} ${due(b.inDays)}</span><b>${money(parseFloat(b.amt) || 0)}</b></li>`).join('')
                  : '<li class="bl-muted">Nothing due</li>'}</ul></div>
    <div><div class="bl-section-title">Spent today</div><ul class="bl-list">${
      today.length ? today.map(t => `<li><span>${esc(t.payee || t.narration)}</span><b>${money(t.amt)}</b></li>`).join('')
                   : '<li class="bl-muted">No spending yet 🎉</li>'}</ul></div>
  </div>
  <div class="bl-section-title">Quick add</div>`;
}

// one button per Quick add snippet
for (const name of api?.listSnippets() ?? []) {
  const b = buttons.createEl('button', { text: name });
  b.onclick = async () => {
    try { await api.addSnippetTransaction(name, { date: D(day) }); status.setText(`Added "${name}".`); await render(); }
    catch (e) {
      // snippets with fill-in fields (${Amount}…) need the review form: open Quick add instead
      if (/fill-in/.test(e.message)) app.commands.executeCommandById('beancount-finance:quick-add-transaction');
      else status.setText(e.message);
    }
  };
}
if (!api) body.setText('Turn on the Beancount Ledger plugin to see your finances here.');
else render().catch(e => body.setText(e.message));
```
````

---

## Make your own

Each dashboard starts with the same small helper, `parseCsv`, which turns `runQuery`'s CSV output into a list of rows. From there it's ordinary JavaScript. Some queries that are handy for dashboards:

| You want | BQL |
|:---|:---|
| Amounts as plain numbers in one currency | `SELECT date, payee, number(convert(position, 'USD')) AS amt WHERE account ~ '^Expenses:'` |
| Totals per month and category | `SELECT year, month, root(account, 2) AS cat, sum(number(convert(position, 'USD'))) AS amt WHERE account ~ '^Expenses:' GROUP BY year, month, cat` |
| Transactions with a tag | `... WHERE 'trip-lisbon' IN tags` |
| Last balance check per account | `SELECT account, max(date) AS last FROM #balances GROUP BY account` |
| Upcoming schedules | `SELECT description, meta('nextDate') AS next, meta('displayAmount') AS amt FROM #events WHERE type = 'Recurring'` |

See [BQL queries](../queries/bql.md) for the query language, and [Add transactions from other plugins](../adding-data/quick-add-recipes.md) for more ways to add entries from a note.
