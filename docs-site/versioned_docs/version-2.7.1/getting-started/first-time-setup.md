---
sidebar_position: 3
title: Setup wizard
---

# Setup wizard

The setup wizard connects the plugin to Beancount and creates your ledger folder. It opens by itself the first time you enable the plugin. This page explains each step. For the short version, see the [Quickstart](./quickstart.md).

**To open it again later,** run **Beancount Ledger: Run setup/onboarding** from the command palette (`Ctrl/Cmd + P`).

---

## Step 1: Connect

![Connect step](/img/Onboarding-checkingPreRequisites.png)

The wizard looks for the Beancount tools on your computer:

- **bean-query** (required): reads your ledger for the dashboard and queries. A green dot and a version number mean it was found.
- **bean-price** (optional): fetches share, crypto and currency prices. You can set this up later in **Settings → Connection**.

**If bean-query isn't found:**

1. Install it: see [Requirements](./requirements.md).
2. Click **Re-detect**.
3. If it's still not found, click **Edit**, type the command or full path (e.g. `bean-query`, `/usr/local/bin/bean-query` or `wsl bean-query`) and verify it.

If you see **Beancount 2 detected — Beancount 3 is required**, follow [How to upgrade](../troubleshooting.md#beancount-v2).

**Skip for now** moves on without bean-query, but you'll need it for the next step: both the demo and an existing ledger are set up using bean-query. If you skip, connect it in **Settings → Connection** and run the wizard again.

## Step 2: Organize

![Organize step with demo data selected](/img/wizard-organize-demo.png)

Choose where your data comes from:

- **Start with Demo Data:** a few months of made-up activity, so you can try everything safely. The best choice if you're new.
- **Use My Existing Ledger:** pick a `.beancount` file already in your vault. The plugin copies its entries into the new folder. Your original file isn't changed, but comments and custom formatting aren't carried over.

Then set:

| Field | What it means |
|---|---|
| **Folder name** | The vault folder for your ledger. Default `Finances`. It must not exist yet; the wizard warns you if it does. |
| **Transaction file period** | **Yearly:** one file per year, `2026.beancount`. **Monthly:** one per month, `2026/2026-07.beancount`. Yearly suits most people. |
| **Operating currency** | Your main currency, e.g. `USD`. Totals are shown in it. You can change it later in [Settings](../settings.md). |

Click **Set Up**.

## Step 3: Ready

![Ready step](/img/Onboarding-verification_topPart.png)

You'll see a summary of what was set up: bean-query, bean-price, folder, data source, currency and transaction files. Click **Open Dashboard** to start, or **Close** to finish without opening it.

---

## What gets created

```
Finances/
├── ledger.beancount        # main file: includes all the others
├── accounts.beancount      # account open and close entries
├── commodities.beancount   # currencies, shares, crypto
├── prices.beancount        # prices
├── balances.beancount      # balance checks
├── pads.beancount          # automatic balance adjustments
├── notes.beancount         # notes on accounts
├── events.beancount        # budgets and scheduled transactions
├── queries.beancount       # saved queries
└── transactions/
    └── 2026.beancount      # one file per year (or per month)
```

The plugin writes each new entry to the right file. Point other Beancount tools, such as Fava, at `ledger.beancount`.

## Run it again

Running the wizard again is useful for:

- **moving from the demo to your own data:** delete `Finances/` first, or choose a different folder name
- **importing a different existing ledger**
- **re-detecting** bean-query or bean-price after installing or moving them

---

## Next steps

- New to Beancount? Read [Beancount basics](./beancount-basics.md).
- Moving from the demo to your real accounts: [Set up your accounts](../workflows/first-time-account-setup.md).
- Something not working: see [Troubleshooting](../troubleshooting.md).
