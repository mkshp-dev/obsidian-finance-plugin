---
sidebar_position: 10
title: Troubleshooting
---

# Troubleshooting

Find your symptom below. If it isn't here, see [Getting help](#getting-help) at the bottom.

---

## Setup and connection

### "bean-query: command not found", or the setup wizard can't find it

`bean-query` comes in its own package, separate from Beancount, so it's often missing.

1. Install it: `pip install beancount beanquery`. See [Requirements](./getting-started/requirements.md) for each system.
2. In a terminal, run `bean-query --version` to check it works.
3. In **Settings → Connection**, click **Edit** next to the Bean Query command, enter `bean-query` or its full path, and click **Verify**:
   - **Windows:** find the path with `Get-Command bean-query` in PowerShell, e.g. `C:\Users\<you>\AppData\Roaming\Python\Python313\Scripts\bean-query.exe`
   - **macOS / Linux:** find it with `which bean-query`, e.g. `/Users/<you>/.local/bin/bean-query`
   - **WSL:** `wsl bean-query`

On macOS, Obsidian doesn't see the `PATH` from your shell setup, so you usually need the full path. On Linux with Flatpak or Snap, see the extra steps in [Requirements](./getting-started/requirements.md).

### "Beancount 3 required" {#beancount-v2}

You have Beancount 2, whose built-in `bean-query` doesn't work with the plugin.

1. Upgrade both packages: `pip install -U beancount beanquery`. Use the same Python, virtual environment or WSL setup that provides your `bean-query`.
2. Check: `bean-query --version` should show the `beanquery` version, not `Beancount 2.x`.
3. If your command in **Settings → Connection** is `python -m beancount.query`, change it to `bean-query`.
4. Restart Obsidian, or click **Re-detect** in the setup wizard.

### Python not found

Install Python 3.9 or newer from [python.org](https://www.python.org/downloads/) or your system's package manager. On Windows, tick **Add Python.exe to PATH** in the installer. Restart Obsidian afterwards.

### Works on Windows, but files fail with WSL

Keep your vault where WSL can reach it (under `C:\` it appears as `/mnt/c/...`), and use `wsl bean-query` as the command. **Settings → Connection → System Information** shows whether WSL was detected.

---

## Ledger errors

### The Snapshot sidebar shows errors, or the dashboard is empty

The dashboard can't read a ledger that has errors. Open the **Errors** tab in the [Snapshot sidebar](./snapshot-view.md) and click an error to jump to its line. The most common ones:

| Error says | Fix |
|---|---|
| Invalid reference to unknown account | Open the account first (**Open Account** on the [Accounts & Balances tab](./dashboards/accounts-balances.md#open-an-account)), or fix its spelling. |
| Transaction does not balance | The amounts don't add up to zero. Check the signs, or leave one amount empty. |
| Balance failed | A balance check doesn't match. Find the missing or wrong transaction; see [Reconciliation](./reconciliation.md#when-a-check-fails). |

### "File not found"

The plugin reads `ledger.beancount` in your ledger folder. **Settings → File organization → Main ledger file path** shows which file it expects. If you moved or renamed the folder outside Obsidian, set **Folder name** to match, or run **Beancount Ledger: Run setup/onboarding** again.

---

## Numbers look wrong

### Investments or foreign cash are missing from Total Balance

Only holdings with a price in your operating currency can be counted. Check the [Commodities tab](./dashboards/commodities.md): anything showing **No data** or an old date needs a price. See [Prices](./adding-data/adding-price-metadata.md).

### Liabilities show as positive numbers

That's intentional. Beancount stores what you owe as negative numbers, and the plugin flips them so a debt reads as a positive amount owed. A negative liability means you've overpaid, e.g. a credit on your card. See [Beancount basics](./getting-started/beancount-basics.md#3-plus-and-minus-signs).

### Income Statement totals look too big

They cover your whole ledger, not this month. For one period, use the [Overview tab](./dashboards/overview.md)'s Period menu.

### A chart is empty

Trend charts need at least two months (or weeks) of transactions to draw a line.

---

## Queries in notes

### A query shows an error

- **Dates** must be written `2026-01-01`. `date >= 01/01/2026` fails.
- **Matching part of a name** needs `~`: `account ~ '^Assets'`. Using `=` with a pattern runs but returns nothing, because `=` looks for an exact name.
- Start simple, e.g. `SELECT account GROUP BY account`, and build up from there.

### A query returns nothing

- Check account names. With `=`, the name must match exactly, capitals included. `~` ignores case.
- Check the date range covers your transactions.

### convert() shows shares instead of money

`convert(sum(position), 'USD')` leaves anything without a price as it is, e.g. `2 AAPL`. Add a price for it; see [Prices](./adding-data/adding-price-metadata.md).

### Queries are slow

On very large ledgers, narrow queries with a date range (`WHERE date >= 2026-01-01`) and more specific conditions. For the dashboard, lower **Max transaction results** in **Settings → Performance**.

---

## Getting help

1. **Turn on debug logs:** **Settings → General → Debug mode**. Open the developer console (`Ctrl+Shift+I`, or `Cmd+Option+I` on macOS) and look for lines starting with `[Beancount]`.
2. **Search existing issues** on [GitHub](https://github.com/mkshp-dev/obsidian-finance-plugin/issues), or ask in [Discussions](https://github.com/mkshp-dev/obsidian-finance-plugin/discussions).
3. **Open a new issue** with:
   - your operating system
   - your Beancount and beanquery versions (`bean-query --version`)
   - the error message
   - the debug log

   Remove any personal amounts or account names first.
