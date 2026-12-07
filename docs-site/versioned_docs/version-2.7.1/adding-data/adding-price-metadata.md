---
sidebar_position: 4
title: Prices
---

# Prices

A price says what one unit of something was worth on a date, e.g. one Apple share was 182.30 USD on 28 May. The dashboard uses the latest price to value your shares, crypto and foreign cash in your operating currency.

Without a price, a holding is left out of Total Balance and net worth. The [Commodities tab](../dashboards/commodities.md) shows which prices are missing or old.

You can add prices by hand, or have them fetched for you.

---

## Add a price by hand

Open `prices.beancount` in the [File editor](./editing-files.md), type `price` at the start of a line, and pick the template. Then fill in the symbol, amount and currency:

```beancount
2026-05-28 price AAPL 182.30 USD
2026-05-28 price EUR 1.08 USD
```

Read the first line as *on 28 May 2026, one AAPL was worth 182.30 USD*.

Adding a price by hand is useful for things no online source covers, like a house, a private fund or a pension valuation. Add a new price whenever you get a new valuation.

## Set a price source

A price source tells `bean-price` where to look up a commodity's price online. It's written as:

```
CURRENCY:source/TICKER
```

- **CURRENCY:** the currency you want the price in.
- **source:** the website to ask.
- **TICKER:** that site's symbol for it.

| For | Price source |
|---|---|
| US shares and ETFs | `USD:yahoo/AAPL`, `USD:yahoo/VTI` |
| Shares on other exchanges | add the exchange suffix, e.g. `INR:yahoo/RELIANCE.NS`, `CAD:yahoo/SHOP.TO` |
| Crypto | `USD:coinbase/BTC-USD`, `USD:coinbase/ETH-USD` |
| Currencies | `USD:yahoo/EURUSD=X` (one euro in dollars) |

The full list of sources is in [Automatic price fetching](../advanced/bean-price-support.md#price-sources).

**To set it:**

1. Click the commodity's card on the [Commodities tab](../dashboards/commodities.md).
2. Type the price source.
3. Click **Test**. You'll see the fetched price, or the error from `bean-price`.

Or write it in `commodities.beancount`:

```beancount
2020-01-01 commodity AAPL
  name: "Apple Inc."
  price: "USD:yahoo/AAPL"
```

Then fetch prices with **Update Prices**, or turn on automatic fetching. See [Automatic price fetching](../advanced/bean-price-support.md).

---

## Related

- [Commodities tab](../dashboards/commodities.md): see how current your prices are.
- [Accounts & Balances tab](../dashboards/accounts-balances.md#value-investments-and-foreign-currency): Market Value, At Cost and Units.
