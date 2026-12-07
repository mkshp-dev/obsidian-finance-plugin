---
sidebar_position: 2
title: Query recipes
---

# Query recipes

Ready-made queries for common questions about investments, spending, currencies and date ranges. Paste any of them into a `bql` code block in a note; see [BQL queries](../queries/bql.md) for how blocks work.

The account names match the [demo ledger](../getting-started/quickstart.md#3-load-the-demo-ledger), so you can try them there first. For your own ledger, change the account names and `USD` to yours.

---

## 📈 Investment Tracking

### 1. Current Stock and Crypto Holdings
Displays the raw quantity and currency of items held in your brokerage accounts, grouped by account and asset symbol:
```sql
SELECT account, currency, units(sum(position)) WHERE account ~ '^Assets:Investments' GROUP BY account, currency
```

### 2. Investment Performance (Market Value vs. Cost)
Compares the original cost basis (acquisition cost) against the current market value (converted to your operating currency, e.g. USD) to see unrealized gains:
```sql
SELECT account, cost(sum(position)), convert(sum(position), 'USD') WHERE account ~ '^Assets:Investments' GROUP BY account
```

### 3. Capital Gains Summary
Aggregates capital gains realized from asset sales, grouped by calendar year:
```sql
SELECT year, sum(position) WHERE account ~ '^Income:CapitalGains' GROUP BY year ORDER BY year DESC
```

### 4. Dividend Income History
Lists all dividends received, sorted chronologically:
```sql
SELECT date, payee, position WHERE account ~ '^Income:Dividends' ORDER BY date DESC
```

---

## 📊 Budget & Spending Analysis

### 1. Year-over-Year Expense Comparison
Groups monthly expenditures converted to your operating currency to analyze seasonal patterns:
```sql
SELECT year, month, convert(sum(position), 'USD') WHERE account ~ '^Expenses' GROUP BY year, month ORDER BY year, month
```

### 2. Top Merchants (Spending by Payee)
Lists your top 20 merchants by total spending across all expense accounts:
```sql
SELECT payee, sum(position) WHERE account ~ '^Expenses' GROUP BY payee ORDER BY sum(position) DESC LIMIT 20
```

### 3. Tag-Based Expense Tracking
Filters postings to a specific tag (e.g. tracking spending for a specific `#vacation` or `#business` project):
```sql
SELECT date, payee, narration, position WHERE 'vacation' IN tags ORDER BY date DESC
```

---

## 🧮 Advanced Account Analysis

### 1. Monthly Net Worth Change
How much your net worth went up or down each month (the change in Assets plus Liabilities). For the running total over time, see the Net Worth Trend chart on the [Accounts & Balances tab](../dashboards/accounts-balances.md#track-your-net-worth).
```sql
SELECT year, month, convert(sum(position), 'USD') WHERE account ~ '^(Assets|Liabilities)' GROUP BY year, month ORDER BY year, month
```

### 2. Monthly Income and Expenses (for Savings Rate)
BQL doesn't support correlated subqueries, so compute income and expenses as two separate queries for a given year, then divide `(income - expenses) / income` yourself:
```sql
SELECT month, convert(sum(position), 'USD') WHERE account ~ '^Income' AND year = 2026 GROUP BY month ORDER BY month
```
```sql
SELECT month, convert(sum(position), 'USD') WHERE account ~ '^Expenses' AND year = 2026 GROUP BY month ORDER BY month
```

### 3. Credit Card Balance History
Tracks the day-by-day running balance of a credit card liabilities account:
```sql
SELECT date, balance WHERE account = 'Liabilities:CreditCard' ORDER BY date DESC LIMIT 50
```

---

## 💱 Multi-Currency Reports

### 1. Non-Operating Currency Assets
Lists all asset balances held in currencies other than your primary operating currency (e.g. excluding USD):
```sql
SELECT account, currency, sum(position) WHERE NOT currency = 'USD' AND account ~ '^Assets' GROUP BY account, currency
```

### 2. Multi-Currency Conversion
Displays both the raw units held and their converted value in your operating currency:
```sql
SELECT account, units(sum(position)), convert(sum(position), 'USD') WHERE account ~ '^Assets' GROUP BY account
```

---

## 📅 Date Range Operations

### 1. Quarter Performance
Compares income categories accrued during the first quarter of the year:
```sql
SELECT account, sum(position) WHERE account ~ '^Income' AND date >= 2026-01-01 AND date <= 2026-03-31 GROUP BY account
```

### 2. Relative Date Ranges (Last 90 Days)
Lists your top expense accounts over the last 90 days using the dynamic `today()` function:
```sql
SELECT account, sum(position) WHERE account ~ '^Expenses' AND date >= today() - 90 GROUP BY account ORDER BY sum(position) DESC
```
