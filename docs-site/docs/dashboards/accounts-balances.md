---
sidebar_position: 4
title: Accounts & Balances tab
---

# Accounts & Balances tab

This tab lists every account with its current balance, grouped into Assets, Liabilities and Equity, and charts your net worth over time. You also **open and close accounts** here.

![Balance sheet on the Accounts & Balances tab](/img/AccountsTab-BalanceSheet.png)

---

## See what's in an account

- **Click a category row** (e.g. `Assets:Investments`) to expand or collapse it. A category's balance includes everything under it.
- **Click an account** to list its transactions in the [Transactions tab](./transactions.md), with its running balance. Ctrl/Cmd + click opens them in the Journal.
- **Right-click an account** to open **Account details**:
  - **Metadata:** opening and closing dates, allowed currencies and reconciliation status. You can set how often to reconcile here.
  - **Balance History:** the account's balance over time as a chart or a table, monthly or weekly.

![Account details, opened by right-clicking an account](/img/account-details-modal.png)

## Track your net worth

![Net worth trend](/img/AccountsTab-NetWorthTrend.png)

The chart at the top starts on **Net Worth Trend**: what you own minus what you owe, over time. Switch between **Monthly** and **Weekly** points.

Switch the chart to **Balances** to see how your money is split:

![Balances chart](/img/AccountsTab-PieChart.png)

- Pick **Assets**, **Liabilities** or **Equity**.
- Show it as a **Sunburst** (rings) or **Icicle** (bars).
- Click a segment to zoom into the accounts under it.

## Value investments and foreign currency

The valuation menu changes how holdings that aren't in your operating currency are shown:

| Option | Shows | Use it to answer |
|---|---|---|
| **Market Value** | Everything converted to your operating currency at the latest price | "What is it all worth today?" |
| **At Cost** | What you originally paid | "How much did I put in?" |
| **Units** | Raw quantities, e.g. `10 AAPL`, `0.05 BTC` | "How many shares do I hold?" |

If something shows up only in the **Other Currencies** column under Market Value, there's no price for it in your operating currency yet. See [Prices](../adding-data/adding-price-metadata.md).

## Open an account

![The Open Account form](/img/open-account-modal.png)

1. Click **Open Account** at the top.
2. Enter the **Account name**. Pick a type and add the rest, e.g. `Assets:Savings:Vacation`.
3. Set the **Date** it starts. Use a date on or before its first transaction.
4. Optionally:
   - List **Currencies** (e.g. `USD, EUR`) to block anything else.
   - Set a **Reconciliation interval (days)** (e.g. `30`) to be reminded to check it against your bank. See [Reconcile your accounts](../workflows/periodic-reconciliation.md).
5. Click **Open Account**.

The account is added to `accounts.beancount` and is ready to use in the [Add form](../adding-data/using-plus-button.md). To give it a starting balance, see [Set up your accounts](../workflows/first-time-account-setup.md#4-record-opening-balances).

## Close an account

1. If the account still holds money, move it out first. For example, transfer the last balance to the account replacing it.
2. Click **Close Account**, choose the account and the closing date.
3. Click **Close Account**.

After that date, the account can't receive new transactions. Its history stays in your reports.

:::note
Beancount lets you close an account that still has a balance, and the plugin doesn't stop you. That leftover balance stays in your reports with nothing to explain it, so moving it out first keeps things clear.
:::

---

## Related

- [Accounts and commodities](../adding-data/adding-account-commodity.md): the open and close forms field by field.
- [Reconciliation](../reconciliation.md): what the reconciliation status in Account details means.
- [Overview tab](./overview.md): your net worth at a glance.
