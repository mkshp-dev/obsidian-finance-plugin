---
sidebar_position: 3
title: Journal tab
---

# Journal tab

The Journal tab shows every entry in your ledger as a card, newest first: transactions, balance checks and notes. This is where you **fix, delete or reuse** entries.

![Journal tab](/img/JournalTab.png)

---

## Find an entry

Type in the **Search** box to match payee, narration or account. To narrow it further, use the other filters:

- **Type**
- **Account**
- **From / To** dates
- **Payee**
- **Tag**

Click **Clear** to reset them all.

You can also click any **account** or **tag** on a card to see it in the [Transactions tab](./transactions.md). Ctrl/Cmd + click it to filter the Journal by it instead.

## Fix a mistake

1. Find the entry and click **✏️** (Edit).
2. The [Add form](../adding-data/using-plus-button.md) opens with the entry filled in. Make your change.
3. Click **Save Changes**.

The entry is changed in place in your ledger file.

## Delete an entry

Click **❌** on its card and confirm. The entry is removed from your ledger file.

:::tip Backups
With **Create backups** turned on in [Settings](../settings.md) (the default), the plugin keeps a `.bak` copy of the file from just before the latest change. If you delete something by mistake, you can get it back from there.
:::

## Turn a transaction into a recurring one

Click **🔁** on a transaction, e.g. this month's rent. A new schedule opens, copied from it and starting one cycle later. Save it and the [Upcoming tab](../upcoming-transactions.md) reminds you each time it's due. See [Track subscriptions and bills](../workflows/tracking-subscriptions.md).

## Save a transaction as a snippet

Click **📋** on a transaction and give it a name. Next time, add it in two keystrokes with [Quick add](../adding-data/quick-add.md). This button appears when **User-defined snippets** is turned on in Settings.

## Import a bank statement

The **Import** button at the top opens the [CSV import](../adding-data/importing-statements.md). New entries appear here when it finishes.

---

## Reference

| Control | What it does |
|---|---|
| **Search** | Matches payee, narration and account names. |
| **Type** | All Types, Transactions, Balances or Notes. |
| **Account, Payee, Tag** | Narrow to matching entries. Suggestions appear as you type. |
| **From / To** | Date range, both days included. |
| **Clear** | Resets all filters. |
| **Refresh** | Re-reads your ledger. |
| **Page buttons** | The journal shows entries a page at a time. Use the buttons at the bottom to move between pages. |

The Journal shows transactions, balance checks and notes. Other kinds of entry, such as account openings, prices and budgets, aren't shown. Open the files in the [File editor](../adding-data/editing-files.md) to see those.

---

## Related

- [Transactions tab](./transactions.md): a compact table for searching and following balances.
- [Add form](../adding-data/using-plus-button.md): what each field in the edit form means.
