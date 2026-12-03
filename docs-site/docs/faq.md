---
sidebar_position: 9
title: FAQ
---

# Frequently asked questions

## Getting started

### Does it work on Obsidian mobile?

No. The plugin runs Beancount, a Python program, on your computer, so it needs Obsidian on Windows, macOS or Linux. Your ledger files still sync to your phone with the rest of your vault; you just can't use the dashboard there.

### Do I need to know Python or programming?

No. You install Python and Beancount once ([Quickstart](./getting-started/quickstart.md) step 1), and the plugin handles the rest. You can do everything from forms and the dashboard without writing Beancount text.

### Do I need to know accounting?

Not much. [Beancount basics](./getting-started/beancount-basics.md) covers the five ideas you need in about 5 minutes.

### Is it free?

Yes. The plugin is open source under the MIT licence, and Beancount is free too.

---

## Your data

### Where is my data stored? Is it sent anywhere?

Everything stays in plain text files in your vault, in the `Finances/` folder by default. The plugin has no account, no server and no tracking.

The only time it goes online is when you fetch prices. Then `bean-price` asks the price sites you chose, such as Yahoo Finance, for current prices of your commodities. It doesn't send your balances or transactions.

### How do I back up or sync my ledger?

Your ledger is ordinary files in your vault, so whatever backs up or syncs your vault covers it too, e.g. Obsidian Sync, iCloud or git. The plugin also keeps a `.bak` copy of each file from just before its latest change. See **Create backups** in [Settings](./settings.md#performance).

### Can I use other Beancount tools, like Fava, alongside the plugin?

Yes. Point them at `Finances/ledger.beancount`, which pulls in all the other files. Anything they write in Beancount format, the plugin reads too.

---

## Using it

### Can I use my existing Beancount ledger?

Yes. In the setup wizard, choose **Use My Existing Ledger** and pick your file. The plugin copies its entries into the new folder layout. Your original file isn't changed, but comments and custom formatting aren't carried over to the new files. See [Setup wizard](./getting-started/first-time-setup.md).

### Can it connect to my bank?

Not directly. Download a CSV statement from your bank and use [Import a bank statement](./adding-data/importing-statements.md). The second time you import from the same bank, your saved setup comes back with one click.

### Does it handle more than one currency?

Yes. Accounts can hold any currency, and the dashboard converts everything to your operating currency using the latest prices. See [Prices](./adding-data/adding-price-metadata.md).

### Can I track investments?

Yes. Record purchases with their cost (the **$** button on a line in the [Add form](./adding-data/using-plus-button.md#field-reference)), add price sources so values stay current, and see holdings on the [Commodities](./dashboards/commodities.md) and [Accounts & Balances](./dashboards/accounts-balances.md#value-investments-and-foreign-currency) tabs.

### How do I undo a mistake?

Find the entry on the [Journal tab](./dashboards/journal.md) and click **✏️** to fix it or **❌** to delete it.

### How do I get rid of the demo data and start for real?

Delete the `Finances/` folder, then run **Beancount Ledger: Run setup/onboarding** from the command palette. To keep the demo for reference, choose a different folder name in the wizard instead. Then follow [Set up your accounts](./workflows/first-time-account-setup.md).

---

Didn't find your answer? See [Troubleshooting](./troubleshooting.md), or ask in [GitHub Discussions](https://github.com/mkshp-dev/obsidian-finance-plugin/discussions).
