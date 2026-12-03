---
sidebar_position: 5
title: Income Statement tab
---

# Income Statement tab

The Income Statement tab shows where your money came from and where it went: income and spending by category, the difference between them, and how both change month to month.

![Income Statement tab](/img/Income.png)

---

## See where your money goes

The table lists your **Income** and **Expenses** accounts with their totals. At the bottom, **Net Profit** is income minus expenses: green if you earned more than you spent, red if you spent more.

- **Click a category** (e.g. `Expenses:Food`) to expand or collapse it. Ctrl/Cmd + click lists its transactions.
- **Click an account** to see its transactions in the [Transactions tab](./transactions.md). Ctrl/Cmd + click opens them in the Journal.

:::note Totals cover your whole ledger
The table adds up everything from the first entry to today. Accounts you've closed are left out. For one month or year, use the [Overview tab](./overview.md) period menu, or click that month in the trend chart.
:::

Income is shown as a positive number here, even though Beancount stores it as negative. See [Beancount basics](../getting-started/beancount-basics.md#3-plus-and-minus-signs) for why.

## Compare months

![Net income trend](/img/IncomeTab-NetIncomeTrend.png)

The chart starts on **Trends**. Choose what to plot:

- **Net Profit:** what you kept each period.
- **Income:** what you earned.
- **Expense:** what you spent.

Switch between **Monthly** and **Weekly**. **Click a bar** to see that period's transactions in the Transactions tab.

## See spending by category

![Expenses breakdown](/img/IncomeTab-ExpensesPieChart.png)

Switch the chart to **Totals Breakdown**, then pick **Expenses** or **Income**. Click a segment to zoom into the accounts under it.

## Value other currencies

The valuation menu works as on the [Accounts & Balances tab](./accounts-balances.md#value-investments-and-foreign-currency):

- **Market Value** converts everything to your operating currency.
- **At Cost** uses what you originally paid.
- **Units** shows raw amounts in each currency.

---

## Related

- [Overview tab](./overview.md): income, expenses and savings rate for one period.
- [Set a budget](./overview.md#set-a-budget): a monthly spending limit for a category.
- [BQL queries](../queries/bql.md): build your own reports in a note.
