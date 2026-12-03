---
sidebar_position: 2
title: Quick add
---

# Quick add

For things you record over and over (coffee, rent, a bus fare, your salary), **Quick add** lets you pick one from a list and write it to your ledger, dated today, in a couple of keystrokes.

The list is your [transaction snippets](./editing-files.md#your-own-templates), so it lives in a plain Beancount file you can edit.

---

## Opening Quick add

*   **Ribbon**: click the **⚡ Quick add transaction** icon in the left ribbon.
*   **Command palette**: `Ctrl/Cmd + P` → **"Beancount Ledger: Quick add transaction from a snippet"**.
*   **Hotkey**: assign one to that command in **Settings → Hotkeys** for one-keystroke access.

The first time, if snippets are off, Quick add offers to turn them on (the same switch as **Settings → Editor → User-defined snippets**) and opens `snippets.beancount` so you can add your first one.

---

## Adding snippets

*   **From a past transaction**: in the [Journal](../dashboards/journal.md), click **📋 Save as Snippet** on a transaction you repeat and give it a name.
*   **By hand**: open the file (command **"Open Beancount snippets file"**) and add a transaction with a `Snippet:` line:

```beancount
2026-01-01 * "Corner Cafe" "Coffee" #food
  Snippet: "Coffee"
  Expenses:Food:Coffee   4.50 USD
  Assets:Cash

2026-01-01 * "Landlord" "Rent"
  Snippet: "Rent"
  Assets:Checking       -1500.00 USD
  Expenses:Housing:Rent
```

The date in the file doesn't matter; it is replaced when the snippet is used. The `Snippet:` line names the entry in the list and is not written to your ledger. Changes to the file are picked up right away.

---

## Using the picker

![The Quick add picker](/img/quick-add-picker.png)

Type to search by name. Each entry shows the payee and the first amount, so you can tell what it will add.

| Action | What happens |
|:---|:---|
| **Enter** or click | Adds the transaction exactly as written, dated today, to the same file the ➕ form would use. A notice confirms it. |
| **Shift + Enter** or ✎ | Opens the Add Transaction form pre-filled, so you can change the amount, date or accounts before saving. |
| **Esc** | Closes the picker without adding anything. |

### Amounts that change each time

If the price varies (fuel, groceries), mark it as a fill-in field with `${…}`:

```beancount
2026-01-01 * "Shell" "Fuel"
  Snippet: "Fuel"
  Expenses:Transport:Fuel   ${1:60.00} USD
  Liabilities:CreditCard
```

A snippet with fill-in fields always opens the form, with the field's default (`60.00` here) filled in, so it is never written without a value. The same fields become Tab stops when you use the snippet by autocomplete in a `.beancount` file.

---

## Tips

*   **Undoing an add**: the transaction is a normal ledger entry. Delete or edit it from the [Journal](../dashboards/journal.md).
*   **Recurring on a fixed date?** Use [Upcoming Transactions](../upcoming-transactions.md) instead, which reminds you when each one is due.
*   **Buttons in your notes**: other plugins (Buttons, QuickAdd, Templater, Commander) can add a specific snippet directly through the [Plugin API](../plugin-api.md#apiaddsnippettransactionname-options), e.g. a "Coffee" button in your daily note.
