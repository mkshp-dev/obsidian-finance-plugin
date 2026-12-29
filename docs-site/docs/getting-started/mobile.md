---
sidebar_position: 2
title: Mobile and the built-in engine
---

# Mobile and the built-in engine

The plugin can read your ledger in two ways. **bean-query** is the Python tool from the Beancount project, which you install yourself. **rustledger** is a Beancount engine that ships inside the plugin, so it needs nothing installed. Obsidian mobile (iOS and Android) can't run Python, so on a phone or tablet the plugin always uses rustledger.

## What works on mobile

Everything that reads or writes your ledger works on mobile: the dashboard tabs, the Snapshot sidebar, `bql` code blocks in notes, the Add form and Quick add, the file editor, importing statements, budgets and scheduled transactions. Plugin windows fill the screen on a phone, and wide tables scroll sideways.

Two things still need the desktop app:

- **Automatic price fetching** uses bean-price, which is a Python tool. Fetch prices on your computer and let your sync tool carry `prices.beancount` to your phone.
- **Detecting your Python setup** in the setup wizard. On mobile the wizard skips straight to choosing your ledger.

Your ledger files must be inside the vault so they sync to the phone. Sync works the same as for any other note (Obsidian Sync, iCloud, Syncthing and so on).

## Choosing the engine on desktop

Open **Settings → Beancount Ledger → Connection → Query engine**:

| Option | What it does |
|---|---|
| **Auto** (default) | Uses bean-query if a bean-query command is set, otherwise the built-in engine. |
| **bean-query (Python Beancount)** | Always runs your installed bean-query. |
| **rustledger (built in)** | Always uses the built-in engine, even if Python is installed. |

You don't need Python at all to try the plugin: if the wizard can't find bean-query, continue anyway and the built-in engine takes over.

## Known differences

The two engines agree on balances, the journal, the income statement and the error list. One difference to know about: when the built-in engine converts a holding to your main currency for a past date, it can use a price implied by a transaction (for example the cost of a share purchase), while bean-query only uses `price` lines. If you record prices regularly, the figures match.

The first query after opening Obsidian takes a moment longer while the engine starts, usually under a second.
