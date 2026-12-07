---
sidebar_position: 8
title: Settings
---

# Settings

Open **Settings → Community plugins → Beancount Ledger**. The settings are split into six pages: General, Connection, File organization, Editor, BQL and Performance. On Obsidian 1.13 and later, you can also find any setting by typing its name into Obsidian's settings search.

---

## Common changes

| I want to… | Go to |
|---|---|
| Report everything in a different currency | General → **Operating currency**, then **Save to ledger** |
| Open the dashboard on this year instead of this month | General → **Default dashboard period** |
| Fetch share and crypto prices every day | General → **Enable automatic price fetching**. See [Automatic price fetching](./advanced/bean-price-support.md). |
| Fix "bean-query not found" | Connection → edit and **Verify** the Bean Query command. See [Troubleshooting](./troubleshooting.md). |
| Rename the `Finances` folder | File organization → **Folder name** |
| Turn off the red error underlines | Editor → **Inline lint mode** → Off |
| Make the dashboard faster on a big ledger | Performance → lower **Max transaction results** |
| Hide the ⓘ help icons | General → **Show help icons** |

---

## General

| Setting | What it does |
|---|---|
| **Operating currency** | Your main currency, e.g. `USD` or `EUR`. Totals and net worth are shown in it, and new transactions default to it. **Save to ledger** also writes it into `ledger.beancount`. |
| **Default dashboard period** | The period the [Overview tab](./dashboards/overview.md) opens on: This month, Last month, This year or Last year. |
| **Show help icons** | Shows the ⓘ icon on each sidebar and dashboard section. Hover or click it for a short explanation. |
| **Debug mode** | Writes detailed logs to the developer console (`Ctrl+Shift+I`, or `Cmd+Option+I` on macOS). Logs start with `[Beancount]`. Turn this on when reporting a bug. |
| **Enable automatic price fetching** | Runs `bean-price` on a timer and adds new prices to `prices.beancount`. Needs `bean-price` set up under Connection. |
| **Fetch interval (hours)** | How often automatic fetching runs. Default 24. |
| **Last automatic fetch** | When prices were last fetched automatically. |

You can also fetch prices any time with the command **Beancount Ledger: Fetch commodity prices**, or **Update Prices** on the [Commodities tab](./dashboards/commodities.md).

## Connection

How the plugin reaches Beancount on your computer.

![Settings, Connection page](/img/settings-connection.png)

| Setting | What it does |
|---|---|
| **Bean Query Command** | The command used to read your ledger. Usually `bean-query`, a full path to it, or `wsl bean-query` on Windows with WSL. Click **Edit** to change it and **Verify** to test it. Required. |
| **Bean Price Command** | The command used to fetch prices, usually `bean-price`. Optional. |
| **System Information** | Your platform and whether WSL was detected. Useful when asking for help. |

For installing these tools on each system, see [Requirements](./getting-started/requirements.md).

## File organization

| Setting | What it does |
|---|---|
| **Folder name** | The vault folder holding your ledger (default `Finances`). Click **Edit** to rename it. The folder itself is renamed for you. |
| **Transaction file organization** | **Yearly**: one file per year, `transactions/2026.beancount`. **Monthly**: one per month, `transactions/2026/2026-03.beancount`. |
| **Structured layout files** | Lists the files in your ledger folder. |
| **Main ledger file path** | The file that ties the others together, `Finances/ledger.beancount`. Point other Beancount tools, such as Fava, at this file. |

To bring an existing single-file ledger into this layout, run the setup wizard again: **Beancount Ledger: Run setup/onboarding**. See [Setup wizard](./getting-started/first-time-setup.md).

## Editor

Applies when you open `.beancount` files. See [File editor](./adding-data/editing-files.md).

| Setting | What it does |
|---|---|
| **Editor autocomplete** | Suggests accounts, payees, narrations, currencies, tags and links as you type. Reopen the file to apply. |
| **User-defined snippets** | Loads your own transaction templates from `snippets.beancount`, for autocomplete and [Quick add](./adding-data/quick-add.md). |
| **Format on save** | Tidies indentation and lines up amounts each time you save. Off by default. |
| **Inline lint mode** | When to underline errors: **Off**, **On save** (default) or **On change**. Reopen the file to apply. |

## BQL

How [BQL query](./queries/bql.md) blocks look in your notes.

| Setting | What it does |
|---|---|
| **Show query tools** | Shows Refresh, Copy and Export buttons above each result. On by default. |
| **Show query text** | Shows the query itself above the result, in a section you can fold. Off by default. |

## Performance

| Setting | What it does |
|---|---|
| **Max transaction results** | The most rows the [Transactions tab](./dashboards/transactions.md) loads. Default 2000. Lower it if the dashboard feels slow. |
| **Max journal results** | The most entries the [Journal tab](./dashboards/journal.md) loads at once. Default 1000. |
| **Create backups** | Before changing a file, saves a copy as `<filename>.bak` next to it. On by default. Only the most recent copy is kept, so for a full history, keep your vault in git or another backup. |
