---
sidebar_position: 3
title: Accounts and commodities
---

# Accounts and commodities

Before you can use an account in a transaction, Beancount needs to know it exists. Commodities (currencies, shares, crypto) don't have to be declared, but declaring them lets you add a price source, a name and a logo.

This page covers how they're written in your files and the extra details the plugin understands. For the buttons, see:

- **Open or close an account:** [Accounts & Balances tab](../dashboards/accounts-balances.md#open-an-account)
- **Add a commodity:** [Commodities tab](../dashboards/commodities.md#add-a-commodity)

---

## Accounts

Accounts live in `accounts.beancount`. Each one starts with an `open` line:

```beancount
2020-01-01 open Assets:Checking USD
```

That is: the date it starts, `open`, the account name, and optionally the currencies it may hold. Leave the currencies off to allow any. Separate several with commas: `USD, EUR`.

The name must start with one of the five types: `Assets`, `Liabilities`, `Equity`, `Income` or `Expenses`. See [Beancount basics](../getting-started/beancount-basics.md#1-everything-is-an-account).

To retire an account, add a `close` line. After that date, it can't be used in new transactions:

```beancount
2026-05-30 close Assets:Checking
```

### Extra details the plugin uses

Put these on indented lines under the `open` line:

```beancount
2020-01-01 open Assets:Checking USD
  reconcile: 30
  aliases: "CHASE CHK|Chase Checking"
```

| Key | What it does |
|---|---|
| `reconcile` | Days between checks against your bank. Shows the account on the [Reconciliation](../reconciliation.md) tab. |
| `aliases` | Words from bank statements that mean this account, separated by `\|`. Used by [CSV import](./importing-statements.md). See [Account aliases](./account-aliases.md). |

You can set both without editing the file: `reconcile` from **Account details**, and `aliases` with the **Manage account aliases** command.

---

## Commodities

Commodities live in `commodities.beancount`:

```beancount
2020-01-01 commodity BTC
  name: "Bitcoin"
  logo: "https://cryptologos.cc/logos/bitcoin-btc-logo.png"
  price: "USD:coinbase/BTC-USD"
```

Symbols are written in capitals and can include digits and `. _ - '`, e.g. `AAPL`, `BTC`, `VWRL.L`.

| Key | What it does |
|---|---|
| `name` | Full name shown on the [Commodities tab](../dashboards/commodities.md). There's no form field for this; add it in the file. |
| `logo` | Image URL shown on the commodity's card. |
| `price` | Where to fetch prices from. See [Prices](./adding-price-metadata.md#set-a-price-source). |

### Finding logo URLs

- **Companies:** [Logo.dev](https://www.logo.dev/) serves logos by company website. Check their site for the URL format and free token.
- **Currencies:** [Flagcdn](https://flagcdn.com/) serves country flags, e.g. `https://flagcdn.com/w40/us.png` for USD.
- **Crypto:** [TrustWallet Assets](https://github.com/trustwallet/assets) or [CryptoLogos](https://cryptologos.cc/).

Paste the image link into the commodity's logo field, then click **Test** to preview it.
