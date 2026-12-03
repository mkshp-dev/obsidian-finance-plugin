---
sidebar_position: 2
title: File editor
---

# File editor

Your ledger is a set of plain text files, and you can open and edit them in Obsidian like any note. The plugin's editor helps you write them: it suggests accounts and payees, fills in templates, lines up amounts and underlines mistakes.

Most people use the [Add form](./using-plus-button.md) for everyday entries and open the files for bigger jobs: opening many accounts at once, fixing several entries, or pasting in history.

<video width="100%" autoplay loop muted playsinline controls>
  <source src={require('@site/static/img/File-AddingTransaction.mp4').default} type="video/mp4" />
  Your browser does not support the video tag.
</video>

---

## Open a file

Click any `.beancount` file in Obsidian's file explorer, e.g. `Finances/transactions/2026.beancount`. It opens in the Beancount editor with syntax colours and line numbers. Files ending in `.bean` work too.

Not sure which file an entry belongs in? See [Where your data lives](../getting-started/beancount-basics.md#where-your-data-lives).

## Write a transaction

1. On a new line, type `txn` and pick it from the suggestions. A transaction template appears with today's date.
2. Type the payee between the first pair of quotes. Payees you've used before are suggested.
3. On the posting lines, start typing an account, e.g. `Exp`. Your open accounts are suggested, most-used first.
4. Type the amount. Currencies are suggested after the number.

When you press **Enter** after a line, the next one is indented for you.

### Templates for other entries

Type one of these at the start of a line and pick it from the suggestions. Each fills in today's date, and **Tab** moves between the blanks.

| Type | To add |
|---|---|
| `txn` | a transaction |
| `open` | a new account |
| `close` | a closed account |
| `bal` | a balance check |
| `pad` | an automatic adjustment up to the next balance check (used for opening balances) |
| `price` | a price for a share, coin or currency |
| `note` | a dated note on an account |

### Your own templates

For transactions you write often, save your own snippets in `snippets.beancount` and they're suggested here too. See [Quick add](./quick-add.md#adding-snippets) for how to write them. The same snippets work in Quick add.

## Find and fix errors

![An error underlined in the editor](/img/File-Error.png)

After you save, the plugin checks the file with Beancount. Problems get a **red squiggly underline** and a red mark in the margin. Hover over one to read the error.

Common errors and what they mean:

| Error says | Usually means |
|---|---|
| Transaction does not balance | The amounts don't add up to zero. Check the signs, or leave one amount empty. |
| Invalid reference to unknown account | The account hasn't been opened, or it's misspelled. |
| Balance failed | A balance check doesn't match. A transaction is missing or wrong before that date. |

To check while you type instead of on save, set **Inline lint mode** to **On change** in **Settings → Editor**.

The [Snapshot sidebar](../snapshot-view.md) also shows whether the whole ledger is error-free, and clicking an error there jumps to the line.

## Tidy up a file

Press `Ctrl/Cmd + Shift + F`, or run **Beancount Ledger: Format Beancount document** from the command palette. This:

- sets every posting's indent to two spaces
- lines up amounts in each transaction
- tidies spacing around `@` prices

To do this every time you save, turn on **Format on save** in **Settings → Editor**.

---

## Reference

### What gets suggested, and where

| You're typing | Suggestions |
|---|---|
| An account on a posting line | Your open accounts, most-used first |
| Inside the first quotes of a transaction | Payees from your ledger |
| Inside the second quotes | Narrations, matched to the payee you typed |
| After an amount, or after `commodity`, `price` or `balance` | Currencies and commodities |
| After `#` or `^` | Tags or links you've used |
| A snippet name at the start of a line | Your own snippets |

Nothing is suggested inside comments.

### Editor settings

All in **Settings → Editor**:

| Setting | What it does |
|---|---|
| **Editor autocomplete** | Turns the suggestions above on or off. Reopen the file to apply. |
| **User-defined snippets** | Loads your snippets from `snippets.beancount`, and creates the file if it's missing. |
| **Format on save** | Tidies the file each time you save. Off by default. |
| **Inline lint mode** | **Off**, **On save** (default) or **On change** (checks 2 seconds after you stop typing). Reopen the file to apply. |

Find and replace (`Ctrl/Cmd + F`) and undo/redo work as in any Obsidian note.

---

## Related

- [Beancount syntax](../advanced/beancount-syntax.md): every kind of entry, with examples.
- [Quick add](./quick-add.md): add a saved snippet without opening a file.
- [Troubleshooting](../troubleshooting.md): if errors don't make sense.
