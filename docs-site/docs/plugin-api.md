---
sidebar_position: 6
---

# Plugin API

The Beancount Ledger plugin exposes a public JavaScript API so that other Obsidian plugins (and scripts run by plugins like Buttons, QuickAdd or Templater) can run Beancount queries and add transactions, without needing to invoke `bean-query` or edit ledger files themselves.

---

## Accessing the API

```typescript
const financePlugin = (app.plugins.plugins as any)['beancount-finance'];

if (!financePlugin?.api) {
  console.warn('Beancount Ledger plugin is not enabled.');
  return;
}

const { api } = financePlugin;
```

---

## `api.runQuery(query, filepath?, format?)`

Executes a BQL (Beancount Query Language) statement against the configured ledger file (or any `.beancount` file you provide).

### Signature

```typescript
runQuery(
  query: string,
  filepath?: string,
  format?: 'csv' | 'text' | 'beancount'
): Promise<string>
```

### Parameters

| Parameter  | Type                              | Default                        | Description |
|:---|:---|:---|:---|
| `query`    | `string`                          | _(required)_                   | A valid BQL query string. |
| `filepath` | `string \| undefined`             | Plugin's configured ledger     | Absolute path to a `.beancount` file. If omitted, the file path from the plugin settings is used. |
| `format`   | `'csv' \| 'text' \| 'beancount'`  | `'csv'`                        | Output format passed to `bean-query` via the `-f` flag. |

### Return value

A `Promise<string>` that resolves to the raw output of `bean-query` in the requested format.

### Errors

The promise rejects with an `Error` if:
*   The ledger file path is not configured and no `filepath` was provided.
*   The `bean-query` command is not configured in the plugin settings.
*   The query itself fails (e.g. syntax error or missing account).

---

## `api.addTransaction(transaction)`

Appends one transaction to your ledger, in the same file the Add Transaction form would use for its date, then refreshes the Journal.

### Signature

```typescript
addTransaction(transaction: string | TransactionData): Promise<void>
```

### Parameters

| Parameter     | Type                          | Description |
|:---|:---|:---|
| `transaction` | `string \| TransactionData`   | Either the Beancount text of a single transaction, or an object (see [TypeScript types](#typescript-types)). |

### Errors

The promise rejects, and nothing is written, if:
*   The date is not `YYYY-MM-DD`.
*   There are no postings, or an account name is malformed.
*   A posting has an amount without a currency (or the reverse), or more than one posting leaves its amount blank.

Balancing and whether accounts are open are not checked here. As with any edit, `bean-check` reports those afterwards in the Snapshot's Errors tab.

---

## `api.listSnippets()`

Returns the names of the user's [transaction snippets](./adding-data/quick-add.md), in file order. Returns an empty array when snippets are turned off.

```typescript
listSnippets(): string[]
```

---

## `api.addSnippetTransaction(name, options?)`

Appends the snippet called `name` as a transaction, the same as pressing Enter on it in the [Quick add](./adding-data/quick-add.md) picker. The name is matched exactly first, then ignoring case.

### Signature

```typescript
addSnippetTransaction(name: string, options?: { date?: string }): Promise<void>
```

### Parameters

| Parameter      | Type     | Default | Description |
|:---|:---|:---|:---|
| `name`         | `string` | _(required)_ | The snippet's `Snippet:` name. |
| `options.date` | `string` | Today | The transaction date, `YYYY-MM-DD`. |

### Errors

The promise rejects if snippets are turned off, no snippet has that name, the date is invalid, or the snippet has `${…}` fill-in fields (those need a value, so they can't be written as-is).

---

## Examples

### Add a frequent transaction from a button in a note

With the [Buttons](https://github.com/shabegom/buttons) plugin, or any plugin that runs JavaScript:

```javascript
const api = app.plugins.plugins['beancount-finance']?.api;
try {
  await api.addSnippetTransaction('Coffee');
  new Notice('Coffee added');
} catch (e) {
  new Notice(e.message);
}
```

### Add a transaction from text

```typescript
await api.addTransaction(`2026-12-01 * "Corner Cafe" "Coffee"
  Expenses:Food:Coffee   4.50 USD
  Assets:Cash`);
```

### Add a transaction from data

```typescript
await api.addTransaction({
  date: '2026-12-01',
  payee: 'Corner Cafe',
  narration: 'Coffee',
  tags: ['food'],
  postings: [
    { account: 'Expenses:Food:Coffee', amount: '4.50', currency: 'USD' },
    { account: 'Assets:Cash' }, // amount left blank: Beancount balances it
  ],
});
```

### Fetch account balances (CSV)

```typescript
const csv = await api.runQuery(
  'SELECT account, sum(position) GROUP BY account ORDER BY account'
);
// csv is a CSV string you can parse with your preferred library
```

### Query a specific ledger file

```typescript
const csv = await api.runQuery(
  'SELECT date, narration, position WHERE account ~ "Expenses"',
  '/home/user/finances/main.beancount'
);
```

### Get output as plain text

```typescript
const text = await api.runQuery(
  'BALANCES',
  undefined,
  'text'
);
```

---

## TypeScript types

If you are writing a plugin in TypeScript and want full type safety, you can copy the interface below into your project:

```typescript
interface PostingData {
  account: string;
  amount?: string | number;   // omit amount and currency to auto-balance
  currency?: string;
  flag?: string;
  cost?: { number?: string | number; currency?: string; isTotal?: boolean; date?: string; label?: string };
  price?: { amount?: string | number; currency?: string; isTotal?: boolean };
  comment?: string;
  metadata?: Record<string, string>;
}

interface TransactionData {
  date: string;               // YYYY-MM-DD
  flag?: string;              // '*' (default) or '!'
  payee?: string;
  narration?: string;
  tags?: string[];
  links?: string[];
  metadata?: Record<string, string>;
  postings?: PostingData[];
}

interface BeancountPluginApi {
  runQuery(
    query: string,
    filepath?: string,
    format?: 'csv' | 'text' | 'beancount'
  ): Promise<string>;
  addTransaction(transaction: string | TransactionData): Promise<void>;
  listSnippets(): string[];
  addSnippetTransaction(name: string, options?: { date?: string }): Promise<void>;
}
```

Then cast the plugin instance:

```typescript
const api = (app.plugins.plugins as any)['beancount-finance']
  ?.api as BeancountPluginApi | undefined;
```
