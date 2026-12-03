---
sidebar_position: 6
title: Reconciliation
---

# Reconciliation

Reconciling means checking that an account in your ledger matches the real account at your bank. The **Reconciliation** tab in the [Snapshot sidebar](./snapshot-view.md) reminds you which accounts are due a check and helps you record it.

![The Reconciliation tab in the Snapshot sidebar](/img/snapshot-reconciliation.png)

For a regular routine using this tab, see [Reconcile your accounts](./workflows/periodic-reconciliation.md).

---

## Choose which accounts to track

Set a **reconciliation interval** on each account you want reminders for: how many days can pass between checks. For example, use `30` for a checking account or credit card you reconcile monthly.

Set it in any of these places:

- when opening the account: the **Reconciliation interval (days)** field in **Open Account**
- on an existing account: **Edit** on its row in this tab, or right-click it on the [Accounts & Balances tab](./dashboards/accounts-balances.md#see-whats-in-an-account)
- in `accounts.beancount`: add `reconcile: 30` under the account's `open` line:

  ```beancount
  2020-01-01 open Assets:Checking USD
    reconcile: 30
  ```

## Check an account

1. Find an account marked **Overdue** or **Never reconciled**.
2. Get its balance from your bank app or statement, along with the date.
3. Click **Balance** on its row. The [Add form](./adding-data/using-plus-button.md#check-a-balance-against-your-bank) opens with the account filled in. Enter the date and amount, then click **Add Balance**.
4. Click **Refresh** at the top of the sidebar.

If your ledger matches, the account turns ✅ **Up to date** until its interval runs out again.

## When a check fails

If the account shows 🔴 **Failing** with an amount it's off by, something in your ledger doesn't match the bank:

1. Click the **account name**. The [Transactions tab](./dashboards/transactions.md) opens showing everything since its last successful check.
2. Compare the list with your statement. Look for a missing transaction, a mistyped amount or a wrong sign.
3. Fix it with the [Journal](./dashboards/journal.md), or add what's missing. Then click **Refresh**.

### Force reconcile

If you can't find the difference and want to accept the bank's figure, click **Force reconcile**. Choose a **Pad account** to absorb the difference, usually `Equity:Opening-Balances`, then click **Insert pad directive**. Beancount adds an automatic adjustment so the check passes.

:::caution Use this sparingly
A failing check usually means a real transaction is missing. Forcing it hides the gap rather than explaining it. It's the right tool when setting starting balances (see [Set up your accounts](./workflows/first-time-account-setup.md#4-record-opening-balances)), or when a difference is truly old and untraceable.
:::

---

## Reference

### Statuses

| Status | Meaning |
|---|---|
| ✅ **Up to date** | The last passing check is within the interval. |
| ⚠️ **Overdue** | The last passing check is older than the interval. Shows by how long. |
| ⚠️ **Never reconciled** | The account has no balance check yet. |
| 🔴 **Failing** | The latest balance check doesn't match your ledger. Shows by how much. |

### Controls

| Control | What it does |
|---|---|
| **Only overdue** | Hides accounts that are up to date. |
| **Account name** | Opens its transactions since the last passing check. Ctrl/Cmd + click opens the Journal instead. |
| **Edit** | Opens Account details, where you can change or clear the interval. |
| **Balance** | Opens the Add form's Balance tab for this account. |
| **Force reconcile** | Adds a `pad` entry that plugs the gap. Only available when the account is failing. |

The summary at the top shows how many accounts are overdue and how many are up to date.

---

## Related

- [Reconcile your accounts](./workflows/periodic-reconciliation.md): a monthly routine.
- [Beancount basics: balance checks](./getting-started/beancount-basics.md#5-balance-checks): what a balance check is.
