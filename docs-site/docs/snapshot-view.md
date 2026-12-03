---
sidebar_position: 5
title: Snapshot sidebar
---

# Snapshot sidebar

The Snapshot sidebar stays beside your notes and shows three things at a glance:

- your net worth
- whether your ledger has any errors
- what needs doing: bills that are due, and accounts to check against the bank

![Snapshot sidebar](/img/Snapshot.png)

**Open it** with the command **Beancount Ledger: Open Beancount snapshot** (`Ctrl/Cmd + P`). It opens in the right sidebar. Drag its tab anywhere in your layout, and it stays open until you close it.

---

## What's in it

| Part | What it's for |
|---|---|
| **Status pill** (top) | ✅ when your ledger has no errors, or the number of errors. Shows **Checking…** while it runs. |
| **Refresh** (top) | Re-reads the ledger and re-checks for errors. Use it after editing files. |
| **Key Metrics** | Net Worth, Assets and Liabilities, in your operating currency. |
| **Upcoming** | Scheduled and recurring transactions. A count appears when some are due. See [Upcoming transactions](./upcoming-transactions.md). |
| **Errors** | Each problem Beancount found in your files. |
| **Reconciliation** | Accounts that are due a check against your bank. A count appears when some are overdue. See [Reconciliation](./reconciliation.md). |

**Key Metrics** and **Upcoming** share the top half of the sidebar; switch between them with the toggle. **Errors** and **Reconciliation** share the bottom half.

## Fix an error

1. When the status pill shows errors, open the **Errors** tab.
2. Click an error. Its file opens at the exact line.
3. Fix it and save, then click **Refresh**.

Each error reads `file:line: message`. For what common messages mean, see [File editor](./adding-data/editing-files.md#find-and-fix-errors).

## Read the Key Metrics

- **Net Worth:** Assets minus Liabilities.
- **Assets:** everything you own.
- **Liabilities:** everything you owe, shown as a positive number. A negative number means you've overpaid, e.g. a credit on your card.

:::note Missing investments?
Holdings without a price in your operating currency are left out of these totals. Add prices for them; see [Prices](./adding-data/adding-price-metadata.md).
:::

---

## Related

- [Reconciliation](./reconciliation.md): keep each account matched to your bank.
- [Upcoming transactions](./upcoming-transactions.md): bills, subscriptions and other repeating entries.
- [Overview tab](./dashboards/overview.md): the full picture, with budgets.
