---
sidebar_position: 3
title: Automatic price fetching
---

# Automatic price fetching

The plugin can look up current prices for your shares, funds, crypto and currencies online, and add them to your ledger. That keeps your net worth up to date without typing prices by hand. It uses [bean-price](https://github.com/beancount/beanprice), a free tool from the Beancount project.

---

## Set it up

1. **Install bean-price** if you didn't during setup:

   ```bash
   pip install beanprice
   ```

2. **Connect it.** In **Settings → Connection**, check that **Bean Price Command** shows `bean-price` (or the full path to it), and click **Verify**.
3. **Give each commodity a price source,** e.g. `USD:yahoo/AAPL`. See [Prices: set a price source](../adding-data/adding-price-metadata.md#set-a-price-source).

## Fetch prices now

Use either of these:

- Click **Update Prices** on the [Commodities tab](../dashboards/commodities.md).
- Run **Beancount Ledger: Fetch commodity prices** from the command palette.

A notice tells you how many new prices were saved.

## Fetch prices on a schedule

1. In **Settings → General**, turn on **Enable automatic price fetching**.
2. Set **Fetch interval (hours)**. The default, `24`, means once a day.

Fetching runs in the background while Obsidian is open. **Last automatic fetch** in Settings shows when it last ran.

## How it works

The plugin runs `bean-price` on your main ledger file. `bean-price` finds every commodity with a `price:` source and fetches today's price for each. The plugin then adds the results to `prices.beancount`, skipping any it already has, so running it often is safe.

If a price doesn't arrive, test that commodity's source with **Test** in its details on the Commodities tab. The error from `bean-price` usually says what's wrong, such as an unknown ticker or no connection.

---

## Price sources

These are the sources `bean-price` includes. In a price source, use the name in the first column, e.g. `USD:coinbase/BTC-USD`.

| Name | Prices for | Notes |
|---|---|---|
| `yahoo` | Shares, funds, ETFs, indices, currencies | The most widely used. Add the exchange suffix for non-US shares, e.g. `RELIANCE.NS`. |
| `coinbase` | Crypto | Many quote currencies. |
| `coincap` | Crypto | USD only. |
| `coinmarketcap` | Crypto | Needs an API key. |
| `alphavantage` | Shares, currencies, crypto | Needs an API key. Latest prices only. |
| `ecbrates` | Currencies | European Central Bank reference rates. |
| `oanda` | Currencies | |
| `quandl` | Various datasets | Needs an API key. |
| `tsp` | US Thrift Savings Plan funds | USD. |
| `eastmoneyfund` | Chinese funds | CNY. |

For ticker formats and API keys, see the [bean-price documentation](https://github.com/beancount/beanprice). Online services change over time, so if one stops working, check there first.

---

## Related

- [Prices](../adding-data/adding-price-metadata.md): price sources, and adding prices by hand.
- [Commodities tab](../dashboards/commodities.md): see which prices are missing or out of date.
- [Settings](../settings.md#general): the price fetching settings.
