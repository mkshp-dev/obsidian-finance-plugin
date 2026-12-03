---
sidebar_position: 1
title: Add form
---

# Add form

The Add form lets you record a transaction, a balance check, a note or a saved query without writing Beancount text yourself. It writes the entry into the right file in your ledger folder.

**Open it** in any of these ways:

- Click the **+** icon in the left ribbon.
- Run **Beancount Ledger: Add Beancount transaction** from the command palette (`Ctrl/Cmd + P`).
- Assign a hotkey to that command in **Settings → Hotkeys**.

![The Add form with the Transaction tab open](/img/Add-Transaction.png)

---

## Record a purchase

1. Open the form. It starts on the **💰 Transaction** tab with today's date.
2. Type the **Payee** (who you paid) and **Narration** (what it was for). Both suggest names you've used before.
3. On the first line, choose the account the money went **to**, such as `Expenses:Food:Groceries`, and type the amount: `82.40`.
4. On the second line, choose the account the money came **from**, such as `Liabilities:CreditCard`. Leave the amount empty.
5. Click **Add Transaction**.

The empty amount is filled in for you so the transaction adds up to zero, here `-82.40`. The entry goes into the file for its year in `transactions/`, or for its month if you chose monthly files during setup.

:::tip Split one payment across categories
Click **+ Add Posting** to add more lines. For example, a supermarket receipt could put 60.00 on `Expenses:Food:Groceries` and 22.40 on `Expenses:Household`, both paid from the credit card. Leave only one amount empty.
:::

Not sure why there are two lines, or which sign to use? See [Beancount basics](../getting-started/beancount-basics.md#2-every-transaction-moves-money-between-accounts).

## Record a transfer or income

These work the same way. Only the accounts change:

| What happened | First line | Second line (leave empty) |
|---|---|---|
| Paycheck arrived | `Assets:Checking` 2500.00 | `Income:Salary` |
| Moved money to savings | `Assets:Savings` 500.00 | `Assets:Checking` |
| Paid off the credit card | `Liabilities:CreditCard` 300.00 | `Assets:Checking` |

## Check a balance against your bank

Use the **⚖️ Balance** tab when you have a bank statement in front of you:

![The Balance tab of the Add form](/img/Add-Balance.png)

1. Choose the **Account**, such as `Assets:Checking`.
2. Set the **Date** to the statement date and type the closing **Amount**.
3. Click **Add Balance**.

If your ledger doesn't come to exactly that amount on that date, Beancount reports an error, and the [Snapshot sidebar](../snapshot-view.md) shows it so you can find the missing transaction. See [Reconcile your accounts](../workflows/periodic-reconciliation.md) for the full routine.

## Fix or delete an entry

Find the entry on the dashboard's [Journal tab](../dashboards/journal.md) and click **Edit**. The same form opens with the entry filled in. Change it and click **Save Changes**, or click **Delete** to remove it.

---

## Field reference

### Transaction tab

| Field | What it does |
|---|---|
| **Date** | Defaults to today. |
| **Flag** | `*` means complete. `!` marks something to check later, such as a pending charge. |
| **Payee** | Who you paid or who paid you. Optional. |
| **Narration** | A short description. |
| **Account** | Where money moved to or from. Only accounts you've opened are listed. |
| **Amount / Currency** | Leave the amount empty on one line to fill it in automatically. |
| **Tags** | Words for grouping, such as `vacation`. Type without `#` and press Enter. |
| **Links** | IDs that tie related transactions together, such as an invoice number. Type without `^`. |
| **📋 (header)** | Adds metadata (key and value) to the whole transaction. Keys must be lowercase. |
| **📋 Load Snippet** | Fills the form from one of your saved snippets. Shown when snippets are turned on. See [Quick add](./quick-add.md). |

Each line also has buttons on the right for less common details:

| Button | Use it for |
|---|---|
| **$** Cost | What you paid per share or coin when buying investments: per unit `{}` or in total `{{}}`. |
| **@** Price | An exchange rate, e.g. paying in euros from a dollar account: per unit `@` or in total `@@`. |
| **!** Flag | Marks just this line as needing a check. |
| **💬** Comment | A note that stays in the file but isn't part of the entry. |
| **📋** Metadata | Key and value details for just this line. |

### Balance tab

| Field | What it does |
|---|---|
| **Date** | The date the balance applies to. Beancount checks the balance at the start of this day. |
| **Account** | The account to check. |
| **Amount** | The balance it should have. |

Saved to `balances.beancount`.

### Note tab

Attaches a dated comment to an account, e.g. "Asked bank about the late fee". Notes show in the [Journal tab](../dashboards/journal.md). Fields: **Date**, **Account**, **Comment**. Saved to `notes.beancount`.

### Query tab

Saves a BQL query under a name so you can reuse it in notes as `` `bql-q:name` ``.

| Field | What it does |
|---|---|
| **Date** | Required by Beancount. It doesn't affect the result. |
| **Query Name** | Starts with a letter. Letters, numbers, `-` and `_` only. |
| **SQL** | The BQL query. |

Saved to `queries.beancount`. See [BQL queries](../queries/bql.md#named-queries-bql-q) for how to use it.

---

## Related

- [Quick add](./quick-add.md): enter a frequent transaction in two keystrokes.
- [Import a bank statement](./importing-statements.md): add many transactions from a CSV file.
- [File editor](./editing-files.md): write or edit entries as text.
