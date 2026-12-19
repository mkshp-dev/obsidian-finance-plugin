---
sidebar_position: 1
title: Overview tab
---

# Overview tab

The Overview tab is the first thing you see when you open the dashboard. It answers "How am I doing?": what you're worth, what came in and went out this period, and whether you're keeping to your budgets.

![Summary cards on the Overview tab](/img/Overview-KPI.png)

---

## Read the summary cards

| Card | What it shows |
|---|---|
| **Total Balance** | Everything you own minus everything you owe, today, in your operating currency. |
| **Income** | Money earned during the selected period. |
| **Expenses** | Money spent during the selected period. |
| **Savings Rate** | The share of income you kept: (income − expenses) ÷ income. Shows **N/A** when there's no income in the period. |

**Click a card** to see the transactions behind it in the [Transactions tab](./transactions.md). Clicking **Expenses**, for example, lists this period's spending. Ctrl/Cmd + click opens them in the Journal instead.

:::note Investments and other currencies
Total Balance only counts holdings that have a price in your operating currency. If shares or foreign cash seem to be missing, add prices for them. See [Prices](../adding-data/adding-price-metadata.md) and [Automatic price fetching](../advanced/bean-price-support.md).
:::

## Change the period

Use the **Period** menu at the top right: **This Month**, **Last Month**, **This Year**, **Last Year**, or **Custom Month** / **Custom Year** to pick any month or year. The Income, Expenses and Savings Rate cards follow the period. Total Balance is always today's figure.

To choose which period the dashboard opens on, change **Default dashboard period** in [Settings](../settings.md).

## Set a budget

A budget sets a spending limit for a period, such as $500 a month on groceries.

![Add Budget form](/img/Overview-AddBudgetModal.png)

1. Under **Financial Indicators**, make sure the menu is set to **Budgets**, then click **Add Budget**.
2. Enter a **Name** (`Groceries`) and choose an **Expense Account** (`Expenses:Food:Groceries`).
3. Choose the **Period** (`Monthly`) and enter the **Target**: the most you want to spend (`500`).
4. Click **Save Budget**.

The budget appears as a card with a progress bar:

![Budget cards on the Overview tab](/img/Overview-Indicators.png)

- **Green:** on track
- **Orange:** 75% or more used
- **Red:** over budget

Click **→ View** on the card to see the spending behind it.

**To cover several categories with one budget**, click **+ Add another account**, e.g. groceries and dining under one "Food" budget. Choosing a parent account such as `Expenses:Food` also includes everything under it.

**To carry unspent money forward**, turn on **Roll over** and pick a **Start Date**. If you budget $120 a month and spend $110, next month you'll have $130.

## Set a savings goal

A target tracks progress toward an amount you want to build up, such as a $5,000 emergency fund.

1. Under **Financial Indicators**, switch the menu to **Targets**, then click **Add Target**.
2. Enter a **Name** (`Emergency fund`), choose an **Asset Account** (`Assets:Savings`) and enter the **Target Amount** (`5000`).
3. Click **Save Target**.

The card shows the goal, how much you've saved so far and how much is still needed.

## See where your balances are heading

The **Cash-flow Forecast** section, below your budgets, uses your [scheduled transactions](../upcoming-transactions.md) to project each bank, cash and credit card balance forward. Pick **Next 30 days**, **Next 90 days** or **Next 6 months**.

| Column | What it shows |
|---|---|
| **Today** | The account's balance now. |
| **Change** | How much your schedules add or take away over the period. |
| **Lowest** | The lowest the balance gets, and when. |
| **On *date*** | The balance at the end of the period. |

An account that would go below zero is marked in red and named in a warning at the top, with the date it would happen. Click a row to see each scheduled transaction and the balance after it. Click the account name to open its transactions.

Occurrences that are already due but not added yet are marked **due** and counted as happening today. Schedules that touch only income or expense accounts don't appear.

:::note Only what you've scheduled
The forecast only knows about your schedules, so day-to-day spending you haven't scheduled isn't included. Balances are shown per currency, without conversion.
:::

## Change or remove a budget or target

Use the **✏️** (edit) and **❌** (delete) buttons on its card.

---

## Reference

### Budget and target fields

| Field | What it does |
|---|---|
| **Name** | The label on the card. |
| **Account** | An `Expenses` account for budgets, an `Assets` account for targets. Add more with **+ Add another account**. Sub-accounts are included. |
| **Period** | Weekly, Monthly, Quarterly or Yearly. |
| **Target** | The spending limit (budgets) or goal amount (targets). |
| **Currency** | Defaults to your operating currency. |
| **Roll over** | Carries unused amounts into the next period. |
| **Start Date** | When roll-over counting begins. Only shown with Roll over on. |
| **Tag** | Optional. **Has tag** counts only transactions with that tag, e.g. a `vacation` budget. **Does not have tag** leaves them out. |

### Where budgets are stored

Budgets and targets are saved as `event` entries in `events.beancount` in your ledger folder, so they're plain text like the rest of your data:

```beancount
2026-01-01 event "Indicator" "Budget"
  name: "Groceries"
  accountQuery: "Expenses:Food:Groceries"
  cycle: "Monthly"
  target: 500.00
  currency: "USD"
  isRollover: 1
  tag: "groceries"
  tagMode: "has"
```

---

## Related

- [Accounts & Balances](./accounts-balances.md): each account's balance and your net worth over time.
- [Income Statement](./income-statement.md): income and spending by category.
- [Jumping between tabs](../advanced/inter-tab-navigation.md): how clicks carry filters from one tab to another.
