---
sidebar_position: 7
title: Upcoming transactions
---

# Upcoming transactions

The **Upcoming** tab in the [Snapshot sidebar](./snapshot-view.md) handles transactions that repeat, like rent, salary and subscriptions, plus one-off future payments you don't want to forget. You set each one up once. When it's due, the plugin asks before adding it.

Nothing is ever added to your ledger without your say-so.

![The Upcoming tab in the Snapshot sidebar](/img/snapshot-upcoming.png)

For a worked example, see [Track subscriptions and bills](./workflows/tracking-subscriptions.md).

---

## Set up a recurring transaction

1. In the Snapshot sidebar, switch the top toggle to **Upcoming** and click **＋**.
2. Fill in **Add Scheduled Transaction**:
   - **Name:** how it appears in the list, e.g. `Rent`
   - **Frequency:** One-time, Weekly, Monthly, Quarterly or Yearly
   - **Start Date:** the first time it's due (just **Date** for one-time entries)
   - **Payee**, **Narration** and **postings**, as in the [Add form](./adding-data/using-plus-button.md). You can leave one amount empty.
3. Click **Save Schedule**.

:::tip From an existing transaction
On the [Journal tab](./dashboards/journal.md), click **🔁** on a transaction, such as last month's rent. The form opens filled in, starting one cycle later.
:::

Tags you add here go on every transaction the schedule creates. That makes it easy to report on a whole series later, e.g. everything tagged `subscription`.

## Add what's due

When something is due, it turns orange and a count appears on the **Upcoming** toggle.

1. Click **Process dues**. The **Transactions due** dialog lists every due occurrence, grouped by schedule. If you've fallen behind, each missed one is listed.
2. For each occurrence:
   - **Ticked:** it will be added. Change the date if it went out on a different day.
   - **Skip:** it didn't happen this time, e.g. a cancelled payment. It won't be asked again.
   - **Unticked:** it stays **On hold** and you'll be asked again next time.
3. Click **Confirm**.

![The Transactions due dialog](/img/due-transactions-dialog.png)

The transactions go into your ledger like any other. You can edit them afterwards in the Journal, for example if the actual amount was different.

:::note Hold blocks later ones
Occurrences of one schedule are handled in date order. If you hold an earlier one, the later ones in that schedule show **Blocked by hold above** until you deal with it.
:::

## Change or remove a schedule

Hover a schedule and click **✏️** to edit it or **❌** to delete it. Transactions it already added stay in your ledger.

---

## Reference

| Control | What it does |
|---|---|
| **Period filter** | Shows what's due **Today**, **This Week**, **This Month**, or **All**. Overdue items always show. |
| **＋** | Adds a scheduled transaction. |
| **Process dues** | Opens the dialog for everything that's due. |
| **✏️ / ❌** | Edits or deletes a schedule. |

### How schedules are stored

Each schedule is saved as an `event "Recurring"` entry in `events.beancount`. It's plain text like the rest of your ledger, but it isn't a transaction, so it doesn't affect your balances.

Each transaction a schedule adds gets a `scheduled: "<name>"` line, which links it back to its schedule. The plugin also uses this to avoid adding the same occurrence twice.

---

## Related

- [Track subscriptions and bills](./workflows/tracking-subscriptions.md): a step-by-step example.
- [Cash-flow forecast](./dashboards/overview.md#see-where-your-balances-are-heading): see where your balances are heading based on your schedules.
- [Quick add](./adding-data/quick-add.md): for frequent transactions that don't fall on fixed dates.
