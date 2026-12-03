---
sidebar_position: 2
title: Transactions tab
---

# Transactions tab

The Transactions tab is where you look things up: "What did I spend on dining in March?", "When did the gym last charge me?", "What's my checking balance been doing?"

![Transactions tab](/img/TransactionsTab.png)

---

## Find transactions

Type into any of the filters at the top. The list updates as you type, and you can combine filters freely.

**Example: dining out in March**

1. **Account:** `Expenses:Food:Dining`
2. **From:** `2026-03-01`, **To:** `2026-03-31`

**Example: every payment to one shop**

- **Payee:** `Grocery Store`. Or click any payee name in the list to filter by it.

**Example: everything from a trip**

- **Tag:** `vacation` (with or without the `#`).

Click **Clear** to remove all filters.

## Follow one account's balance

Choose a single account in **Account**, such as `Assets:Checking`. The **Balance** column then shows the account's balance after each transaction, so you can see where it went up or down.

## Go to the Journal to edit

This tab is read-only. To change an entry, **Ctrl/Cmd + click** a payee name to open the same transactions in the [Journal tab](./journal.md), then click **Edit** on the entry there.

---

## Reference

### Filters

| Filter | How it matches |
|---|---|
| **Account** | Accounts that **start with** what you type, including their sub-accounts. `Expenses:Food` shows both groceries and dining; `Food` on its own shows nothing. Suggestions appear as you type. |
| **From / To** | Dates, both included. Leave either empty for no limit. |
| **Payee** | Payees that contain what you type. |
| **Tag** | Transactions with exactly that tag. Suggestions appear as you type. |

### The table

- **One row per account line.** A transaction that touches two accounts can show up twice, once for each. Filter by account to see one side only.
- **Columns:** Date, Payee, Narration, Amount, and Balance (only when you've chosen an account).
- **Sorting:** newest first. Click a column header to sort by it, and click again to reverse.
- **How many rows:** the newest rows up to **Max transaction results** in [Settings](../settings.md). Narrow the dates to see older entries.
- **Payee names:** click to filter by that payee. Ctrl/Cmd + click to open them in the Journal.
- **Refresh** re-reads your ledger. Use it after changing files outside the dashboard.

Other tabs can open this one with filters already set. For example, clicking **Expenses** on the [Overview](./overview.md) shows this period's spending here. See [Jumping between tabs](../advanced/inter-tab-navigation.md).

---

## Related

- [Journal tab](./journal.md): view and edit full entries.
- [Income Statement](./income-statement.md): totals by category instead of individual rows.
- [BQL queries](../queries/bql.md): save a search like this in a note.
