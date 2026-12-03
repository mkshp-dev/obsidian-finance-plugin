---
sidebar_position: 6
title: Commodities tab
---

# Commodities tab

In Beancount, anything you count is a **commodity**: currencies like `USD` and `EUR`, shares like `AAPL`, and crypto like `BTC`. This tab lists them with their latest prices, and it's where you keep those prices up to date.

![Commodities tab](/img/CommoditiesTab.png)

Prices matter because the dashboard uses them to turn your holdings into your operating currency. Without a recent price, shares or foreign cash are left out of Total Balance and net worth.

---

## Check whether prices are current

Each card shows the latest price and its date. The status pill tells you how fresh it is:

- **LIVE** (green): the price is current.
- **Yesterday**, **3d ago** or a date such as **Mar 5**: when the last price was recorded.
- **No data**: there's no price for it at all.

Your operating currency has a highlighted border. Everything else is converted into it.

To find something, type in **Search commodities**, or use the filter menu:

| Filter | Shows |
|---|---|
| **All Commodities** | Everything declared in your ledger. |
| **Has Holding** | Only things you currently own, plus your operating currency. |
| **Has Price** | Only things with at least one price. |
| **Has Both** | Things you own that also have a price. Usually the list to watch. |

## Update prices automatically

1. Make sure `bean-price` is set up in **Settings → Connection**. See [Automatic price fetching](../advanced/bean-price-support.md).
2. Give each commodity a **price source** (below).
3. Click **Update Prices**.

The plugin fetches the latest price for every commodity that has a source and adds them to `prices.beancount`. To have this happen on its own, turn on automatic price fetching in [Settings](../settings.md).

## Set a price source

![Commodity details](/img/CommoditiesTab-CommodityDetailsModal.png)

1. Click a commodity's card to open its details.
2. In the price source field, enter the currency you want the price in, a colon, then where to fetch it from. For example, `USD:yahoo/AAPL` for Apple shares, or `USD:coinbase/BTC-USD` for Bitcoin. More examples are in [Prices](../adding-data/adding-price-metadata.md#set-a-price-source).
3. Click **Test** to check that a price can actually be fetched.
4. Click **Done**.

The details view also shows a chart of the commodity's price history. You can set a logo by pasting an image URL into the logo field.

## Add a commodity

Click **+ Add Commodity** and fill in:

- **Symbol** (`AAPL`)
- **Date**
- Optional: price source and logo URL

The commodity is declared in `commodities.beancount`.

You don't have to declare every currency or share before using it. Declaring one lets you give it a price source and a logo. To add a price by hand instead, see [Prices](../adding-data/adding-price-metadata.md).

## Delete a commodity

Open its details and click **Delete Commodity**. This removes its declaration only. Transactions and prices that use it stay in your ledger.

---

## Reference

### Card details

| Item | Meaning |
|---|---|
| **Symbol** | The code used in your ledger, e.g. `AAPL`. |
| **Name** | Shown when the commodity has a `name` in its declaration. There's no form field for it; add it in the [File editor](../adding-data/editing-files.md). |
| **Latest price** | The most recent price in your operating currency, and its date. |
| **Status** | **LIVE**, when the last price was recorded, or **No data**. |

---

## Related

- [Prices](../adding-data/adding-price-metadata.md): price sources and price entries in detail.
- [Automatic price fetching](../advanced/bean-price-support.md): setting up `bean-price`.
- [Accounts & Balances tab](./accounts-balances.md#value-investments-and-foreign-currency): Market Value, At Cost and Units.
