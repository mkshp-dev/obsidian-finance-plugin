---
sidebar_position: 3
title: Add transactions from other plugins
---

# Add transactions from other plugins

The [Quick add](./quick-add.md) picker covers most needs. If you'd rather have a button in your daily note, or a hotkey that skips the picker, other Obsidian plugins can add transactions through the [Plugin API](../plugin-api.md).

Pick whichever plugin you already use:

| Plugin | What you get | Needs code? |
|:---|:---|:---|
| [Buttons](#buttons-and-commander) / [Commander](#buttons-and-commander) | A button or toolbar icon that opens the Quick add picker | No |
| [Meta Bind](#meta-bind) | Styled buttons in a note, one per snippet | A few lines |
| [Dataview](#dataview) | A row of buttons built from your snippets automatically | Yes |
| [Datacore](#datacore) | The same, as a small React-style component | Yes |
| [JS Engine](#js-engine) | The same, without Dataview | Yes |
| [Templater](#templater) | A hotkey that pops up a snippet chooser | Yes |
| [QuickAdd](#quickadd) | A command or hotkey that pops up a snippet chooser | Yes |

Every recipe uses the same three calls:

```javascript
const api = app.plugins.plugins['beancount-finance']?.api;
api.listSnippets();                      // ['Coffee', 'Rent', ...]
await api.addSnippetTransaction('Coffee'); // adds it, dated today
await api.addTransaction({ ... });        // adds any transaction you build
```

`addSnippetTransaction` refuses snippets with `${…}` fill-in fields, since a script can't fill them in. For amounts that change, build the transaction with `addTransaction` instead (see [Templater](#templater)).

---

## Buttons and Commander

These can't run scripts, but they can run the **"Quick add transaction from a snippet"** command, which opens the picker.

**[Buttons](https://github.com/shabegom/buttons)**, in any note:

````markdown
```button
name ⚡ Quick add
type command
action Beancount Ledger: Quick add transaction from a snippet
```
````

**[Commander](https://github.com/phibr0/obsidian-commander)**: in its settings, add the same command to the status bar, the page header, the editor menu or the mobile toolbar.

---

## Meta Bind

**[Meta Bind](https://github.com/mProjectsCode/obsidian-meta-bind-plugin)** can open the picker with no code:

````markdown
```meta-bind-button
label: "⚡ Quick add"
style: default
actions:
  - type: command
    command: beancount-finance:quick-add-transaction
```
````

To add a specific snippet in one click, use an `inlineJS` action. This needs the **JS Engine** plugin, and *Enable JavaScript* on in Meta Bind's settings:

````markdown
```meta-bind-button
label: "☕ Coffee"
style: primary
actions:
  - type: inlineJS
    code: |
      try {
        await app.plugins.plugins['beancount-finance'].api.addSnippetTransaction('Coffee');
        new obsidian.Notice('Coffee added');
      } catch (error) {
        new obsidian.Notice(error.message);
      }
```
````

---

## Dataview

With **[Dataview](https://github.com/blacksmithgu/obsidian-dataview)** and its *Enable JavaScript queries* setting on, this draws one button per snippet. A snippet you add later gets a button automatically.

````markdown
```dataviewjs
const api = app.plugins.plugins['beancount-finance']?.api;
const status = dv.container.createEl('p');

for (const name of api.listSnippets()) {
  const button = dv.container.createEl('button', { text: name, cls: 'mod-cta' });
  button.style.marginRight = '8px';
  button.onclick = async () => {
    try {
      await api.addSnippetTransaction(name);
      status.setText(`Added "${name}" for today.`);
    } catch (e) {
      status.setText(e.message);
    }
  };
}
```
````

---

## Datacore

**[Datacore](https://github.com/blacksmithgu/datacore)** renders components written in JSX:

````markdown
```datacorejsx
return function QuickAddButtons() {
  const api = app.plugins.plugins['beancount-finance']?.api;
  const [status, setStatus] = dc.useState('');

  async function add(name) {
    try {
      await api.addSnippetTransaction(name);
      setStatus(`Added "${name}" for today.`);
    } catch (e) {
      setStatus(e.message);
    }
  }

  return (
    <div>
      {api.listSnippets().map((name) => (
        <button key={name} className="mod-cta" style={{ marginRight: '8px' }} onClick={() => add(name)}>
          {name}
        </button>
      ))}
      <p>{status}</p>
    </div>
  );
};
```
````

---

## JS Engine

**[JS Engine](https://github.com/mProjectsCode/obsidian-js-engine-plugin)** runs code blocks with a `container` element to draw into:

````markdown
```js-engine
const api = app.plugins.plugins['beancount-finance']?.api;
const status = container.createEl('p');

for (const name of api.listSnippets()) {
  const button = container.createEl('button', { text: name, cls: 'mod-cta' });
  button.style.marginRight = '8px';
  button.onclick = async () => {
    try {
      await api.addSnippetTransaction(name);
      status.setText(`Added "${name}" for today.`);
    } catch (e) {
      status.setText(e.message);
    }
  };
}
```
````

---

## Templater

A **[Templater](https://github.com/SilentVoid13/Templater)** template can run on a hotkey and add a transaction without inserting anything into your note. This one offers your snippets plus "Other amount…" for one-offs.

1.  Save the template below in your Templater templates folder, e.g. as `Beancount quick add.md`.
2.  In **Settings → Templater → Template hotkeys**, add it.
3.  In **Settings → Hotkeys**, give "Templater: Insert Beancount quick add" a key. Run it while any note is open.

```javascript
<%*
const CURRENCY = 'USD';
const EXPENSE_ACCOUNT = 'Expenses:Food:Groceries';
const PAID_FROM = 'Assets:Checking';

const { Notice } = tp.obsidian;
const api = app.plugins.plugins['beancount-finance']?.api;
const d = new Date();
const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const OTHER = '✏️ Other amount…';
const choices = [...api.listSnippets(), OTHER];
const choice = await tp.system.suggester(choices, choices, false, 'Add a transaction for today');

try {
  if (choice === OTHER) {
    const amount = Number(await tp.system.prompt(`Amount (${CURRENCY})`));
    const narration = await tp.system.prompt('What was it for?', 'Groceries');
    if (amount > 0 && narration) {
      await api.addTransaction({
        date: today,
        narration,
        postings: [
          { account: EXPENSE_ACCOUNT, amount: amount.toFixed(2), currency: CURRENCY },
          { account: PAID_FROM }, // left blank: Beancount balances it
        ],
      });
      new Notice(`Added ${narration}: ${amount.toFixed(2)} ${CURRENCY}`);
    }
  } else if (choice) {
    await api.addSnippetTransaction(choice);
    new Notice(`Added "${choice}" for today`);
  }
} catch (error) {
  new Notice(`Couldn't add: ${error.message}`);
}
-%>
```

---

## QuickAdd

**[QuickAdd](https://github.com/chhoumann/quickadd)** macros run a script file and can be turned into commands.

1.  Save the script below as a `.js` file in your vault, e.g. `QuickAdd/beancount-quick-add.js`.
2.  In QuickAdd's settings, open **Manage Macros**, create a macro and add the file as a **User Script**.
3.  Add a **Macro** choice that runs it, then click ⚡ next to the choice to make it a command you can give a hotkey.

```javascript
module.exports = async ({ app, quickAddApi, obsidian }) => {
  const api = app.plugins.plugins['beancount-finance']?.api;
  let choice;
  try {
    choice = await quickAddApi.suggester(api.listSnippets(), api.listSnippets());
  } catch {
    return; // cancelled
  }
  try {
    await api.addSnippetTransaction(choice);
    new obsidian.Notice(`Added "${choice}" for today`);
  } catch (error) {
    new obsidian.Notice(`Couldn't add: ${error.message}`);
  }
};
```
