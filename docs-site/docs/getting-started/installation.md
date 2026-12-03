---
sidebar_position: 2
title: Installation
---

# Installation

:::note Install Beancount first
The plugin needs Python and Beancount on your computer. If you haven't installed them yet, see [Requirements](./requirements.md).
:::

## From Obsidian (recommended)

1. In Obsidian, open **Settings → Community plugins**.
2. Turn off **Restricted mode** if it's on.
3. Click **Browse** and search for **Beancount Ledger**.
4. Click **Install**, then **Enable**.

The [setup wizard](./first-time-setup.md) opens straight away.

Updates appear in **Settings → Community plugins → Check for updates**, like any other plugin.

---

## Other ways to install

### Method 2: BRAT (beta testing / latest features)

To try new features before they're released, use the **BRAT** plugin:

1. Install and enable **Obsidian42 - BRAT** from Community plugins.
2. Run **BRAT: Add a beta plugin for testing** from the command palette (`Ctrl/Cmd + P`).
3. Enter `mkshp-dev/obsidian-finance-plugin` and click **Add Plugin**.

Beta versions can have rough edges. Keep your vault backed up, and please [report anything odd](https://github.com/mkshp-dev/obsidian-finance-plugin/issues/new).

### Method 3: Manual install

For computers without internet access, or to install a specific version:

1. From the [GitHub releases page](https://github.com/mkshp-dev/obsidian-finance-plugin/releases), download `main.js`, `manifest.json` and `styles.css` from the release you want.
2. In your vault, open the `.obsidian/plugins/` folder. It's hidden, so you may need to show hidden files.
3. Create a folder named `beancount-finance` and put the three files in it.
4. Restart Obsidian, then enable **Beancount Ledger** in **Settings → Community plugins**.

---

## Next step

The [setup wizard](./first-time-setup.md) connects the plugin to Beancount and creates your ledger folder. For a guided first run with sample data, follow the [Quickstart](./quickstart.md).
