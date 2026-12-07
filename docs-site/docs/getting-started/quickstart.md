---
sidebar_position: 0
title: Quickstart
---

# Quickstart

This gets you from nothing to a working dashboard with sample data in about 10 minutes. You'll install the tools, load a demo ledger, add your first transaction and put a live number in a note.

**You'll need:** Obsidian on Windows, macOS or Linux, and permission to install software on your computer.

---

## 1. Install Python and Beancount

The plugin reads your finances using `bean-query`, a small command-line tool from the Beancount project.

1. Install **Python 3.9 or newer** from [python.org](https://www.python.org/downloads/). On Windows, tick **"Add Python.exe to PATH"** in the installer.
2. Open a terminal (PowerShell on Windows, Terminal on macOS) and run:

   ```bash
   pip install beancount beanquery beanprice
   ```

3. Check it worked:

   ```bash
   bean-query --version
   ```

   If you see a version number, you're done with this step.

:::tip Command not found?
On macOS use `pip3` instead of `pip`. On Linux, Flatpak, Snap or WSL there are extra steps. See [Requirements](./requirements.md) for instructions for each system.
:::

## 2. Install the plugin

1. In Obsidian, open **Settings → Community plugins**.
2. Turn off **Restricted mode** if it's on.
3. Click **Browse**, search for **Beancount Ledger**, then click **Install** and **Enable**.

Other ways to install, including beta versions, are in [Installation](./installation.md).

## 3. Load the demo ledger

When you enable the plugin, a setup wizard opens. If it doesn't, open the command palette (`Ctrl/Cmd + P`) and run **Beancount Ledger: Run setup/onboarding**.

1. **Connect.** The wizard looks for `bean-query`. A green dot means it found it. Click **Next: Organize**.
2. **Organize.** Choose **Start with Demo Data**. Leave the folder name as `Finances` and the currency as `USD`. Click **Set Up**.
3. **Ready.** Click **Open Dashboard**.

![Setup wizard, Organize step, with Start with Demo Data selected](/img/wizard-organize-demo.png)

The demo creates a `Finances/` folder in your vault with a few months of made-up activity: a salary, rent, groceries, a credit card, savings and some shares. It doesn't touch any other notes. You can delete the folder when you're done.

## 4. Look around the dashboard

![The Overview tab with demo data](/img/dashboard-overview.png)

The dashboard has six tabs. Try these three first:

- **Overview**: total balance, this month's income and spending, and budgets.
- **Accounts & Balances**: every account, with a net worth chart.
- **Income Statement**: where the money came from and where it went.

The plugin adds three icons, one under the other, to Obsidian's left ribbon: **+** adds a transaction, **⚡** opens [Quick add](../adding-data/quick-add.md), and the one below opens the dashboard. Obsidian's own Canvas icon looks the same as the dashboard icon, so use the one just below **⚡**.

![The plugin's icons in Obsidian's left ribbon](/img/ribbon-icons.png)

## 5. Add your first transaction

1. Click the **+** icon in the left ribbon.
2. Fill in the form:
   - **Payee:** `Coffee Shop`
   - **Narration:** `Morning coffee`
   - First line: account `Expenses:Food:Dining`, amount `4.50`
   - Second line: account `Liabilities:CreditCard`, leave the amount empty
3. Click **Add Transaction**.

![The Add form filled in for a coffee purchase](/img/quickstart-first-transaction.png)

Leaving one amount empty tells Beancount to work it out: here it becomes `-4.50`, because the money came off your credit card. Refresh the dashboard and the coffee shows up under this month's expenses.

Why does a transaction need two lines? See [Beancount basics](./beancount-basics.md).

## 6. Put a live number in a note

Create a new note and paste this:

````markdown
My checking balance: `bql:SELECT sum(position) WHERE account = 'Assets:Checking'`

```bql
SELECT account, sum(position) WHERE account ~ '^Expenses' GROUP BY account
```
````

Switch to reading view. The first line shows your checking balance in the sentence. The block below it becomes a table of spending by category. Both update when your ledger changes.

![A note in reading view with a live balance and a spending table](/img/quickstart-bql-note.png)

---

## Next steps

You've seen the main parts of the plugin. When you're ready to use your real finances:

1. **Learn the basics.** [Beancount basics](./beancount-basics.md) explains accounts, double entry and plus/minus signs in about 5 minutes.
2. **Set up your own accounts.** [Set up your accounts](../workflows/first-time-account-setup.md) walks you from the demo to your real accounts and opening balances. Run the setup wizard again to start a fresh folder.
3. **Bring in your history.** [Import a bank statement](../adding-data/importing-statements.md) turns a CSV export into transactions.
4. **Keep it accurate.** [Periodic reconciliation](../workflows/periodic-reconciliation.md) shows how to check your accounts against bank statements.
