---
sidebar_position: 0.5
title: Beancount basics
---

# Beancount basics

You don't need to be an accountant to use this plugin. You do need five ideas, and this page explains them in about 5 minutes. The examples come from the [demo ledger](./quickstart.md#3-load-the-demo-ledger), so you can open it alongside.

---

## What is Beancount?

[Beancount](https://beancount.github.io/) is a free, open-source accounting tool. You record your money in ordinary text files, and Beancount reads them to work out balances and reports. The plugin gives those files a dashboard, forms and charts inside Obsidian.

Because everything is plain text, your data is never locked into an app. You can read it, search it, back it up and keep it in version control like any other note.

---

## 1. Everything is an account

Each place money can be, come from or go to is an **account**. Account names have levels separated by colons, and the first level is always one of five types:

| Type | What it is | Demo examples |
|---|---|---|
| **Assets** | What you own | `Assets:Checking`, `Assets:Savings`, `Assets:Investments` |
| **Liabilities** | What you owe | `Liabilities:CreditCard` |
| **Income** | Where money comes from | `Income:Salary`, `Income:Interest` |
| **Expenses** | Where money goes | `Expenses:Rent`, `Expenses:Food:Groceries` |
| **Equity** | Your starting point (see idea 4) | `Equity:Opening-Balances` |

You choose the levels below the type. `Expenses:Food:Groceries` and `Expenses:Food:Dining` both add up into `Expenses:Food` on the dashboard.

An account has to be **opened** before you can use it. The plugin's **Open Account** button does this for you.

## 2. Every transaction moves money between accounts

Money never appears from nowhere. It moves *from* somewhere *to* somewhere, so each transaction has at least two lines (called **postings**), and they add up to zero:

```beancount
2026-03-05 * "Grocery Store" "Weekly groceries"
  Expenses:Food:Groceries     82.40 USD
  Liabilities:CreditCard     -82.40 USD
```

Read it as: *82.40 went to groceries, and came from the credit card.* This is what accountants call **double entry**. It means every amount is accounted for: if a transaction doesn't add up to zero, Beancount shows an error instead of quietly getting your totals wrong.

You can leave **one** amount empty and Beancount fills in whatever makes the total zero.

## 3. Plus and minus signs

This is the part that surprises most people. Inside your files, the sign shows the direction money moved, not whether it's "good" or "bad":

| Account type | Positive amount means | Negative amount means |
|---|---|---|
| Assets | money came in | money went out |
| Expenses | you spent | refund |
| Liabilities | you paid some debt off | you borrowed more |
| Income | income reversed (rare) | you earned |

So a salary is written as a **negative** amount in `Income:Salary`, matched by a positive amount in `Assets:Checking`:

```beancount
2026-03-15 * "Employer" "Semi-monthly salary"
  Assets:Checking    2500.00 USD
  Income:Salary     -2500.00 USD
```

**You don't have to think about this on the dashboard.** The plugin flips income and liabilities for display, so your salary shows as positive income and your credit card shows as a positive amount owed. Signs only matter when you write transactions by hand or run your own [BQL queries](../queries/bql.md).

## 4. Opening balances

When you start tracking, your bank account already has money in it. You don't want to enter years of history, so you record today's balance as a starting point. That starting money comes from `Equity:Opening-Balances`:

```beancount
2026-01-01 * "Opening Balance"
  Assets:Checking            5000.00 USD
  Assets:Savings            10000.00 USD
  Liabilities:CreditCard     -300.00 USD
  Equity:Opening-Balances  -14700.00 USD
```

You rarely need to write this yourself. [Set up your accounts](../workflows/first-time-account-setup.md) shows how the plugin does it from a balance you type in.

## 5. Balance checks

A **balance assertion** says "on this date, this account should hold exactly this much":

```beancount
2026-03-31 balance Assets:Checking  4704.35 USD
```

If your records don't match, Beancount reports an error, so you notice a missing or mistyped transaction straight away. Copy the closing balance from each bank statement and you'll always know your ledger is right. The plugin's [reconciliation reminders](../reconciliation.md) help you do this regularly.

---

## Where your data lives

The setup wizard creates one folder in your vault (`Finances/` by default) with a few text files:

```
Finances/
├── ledger.beancount        # main file: pulls in all the others
├── accounts.beancount      # your account list
├── transactions/
│   └── 2026.beancount      # one file per year (or month)
└── ...                     # prices, balances, notes, budgets
```

You can open and edit any of these in Obsidian with syntax highlighting and error checking. See [Editing the files](../adding-data/editing-files.md). Most people use the forms and only open the files sometimes.

---

## Learn more

- **[Beancount syntax in this plugin](../advanced/beancount-syntax.md)**: every kind of entry, with examples.
- **[Official Beancount documentation](https://beancount.github.io/docs/)**: the full manual.
- **[Beancount cheat sheet](https://beancount.github.io/docs/beancount_cheat_sheet.html)**: a one-page syntax reference.
- **[Trading with Beancount](https://beancount.github.io/docs/trading_with_beancount.html)**: stocks, lots and cost basis.
- **[plaintextaccounting.org](https://plaintextaccounting.org/)**: the wider plain-text accounting community.
