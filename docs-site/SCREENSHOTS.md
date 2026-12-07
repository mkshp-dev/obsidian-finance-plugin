# Docs screenshots

The images the documentation uses live in `static/img/`. **To update one, save the new image over the file with the same name.** The pages don't need to change.

## How to capture

- Use the **demo ledger** (setup wizard → Start with Demo Data), so every image shows the same data and no real finances.
- Use Obsidian's **default light theme**, with no other plugins changing the look.
- Crop to the part being described, plus a little margin. Leave out Obsidian's window chrome unless the shot is about it (e.g. `ribbon-icons.png`).
- Save as **PNG**, captured at 2× (retina).
- For "filled in" shots, use the example values from the page, so the image matches the text.
- Show `bean-query` or a short path such as `~/miniconda3/bin/bean-query`, never your full home folder.

## Still to retake

| File | Used on | Retake when |
|---|---|---|
| `AccountsTab-BalanceSheet.png`, `AccountsTab-PieChart.png` | Accounts & Balances tab | Now: a parent account's own balance is counted (`Assets:Savings` should show 15,891.00, not 819.00). The pie chart can now also be shown as an Icicle. |
| `quickstart-bql-note.png` | Quickstart | Now: the stray commas (`, 8700.00 USD`) are fixed. |
| `wizard-organize-demo.png`, `Onboarding-checkingPreRequisites.png`, `Onboarding-verification_topPart.png` | Quickstart, Setup wizard | Now: the heading reads "Welcome to Beancount Ledger", and the Ready step lists the 6 dashboard tabs. |
| `settings-connection.png` | Settings | Now: the hints suggest `python3 -m beanquery` and `python3 -m beanprice.price`. |
| `Snapshot.png`, `snapshot-reconciliation.png` | Snapshot | Now: error text wraps between words, and "Failing — off by" has its space. |
| `due-transactions-dialog.png` | Upcoming | Now: the "Transactions due" heading shows once. |
| `Add-Transaction.png` | Adding data | Now: the Currency fields match the other fields. |

Other images go out of date when the screen they show changes. If you change a screen, search `docs/` for its image and retake it.

`Onboarding-FileSetup_topPart.png` and `Onboarding-FileSetup_lowerPart.png` are only used by released doc versions. Leave them as they are.

## Social card

`social-card.jpg` (1200×630) is shown when a docs link is shared. It's made from `logo.png` and `AccountsTab-NetWorthTrend.png`. It hasn't been regenerated since the new net worth screenshot. Regenerate it whenever the logo or that screenshot changes:

```
python scripts/social-card.py static/img/logo.png static/img/AccountsTab-NetWorthTrend.png static/img/social-card.jpg
```

It needs Pillow, and it uses Windows fonts, so run it on Windows.
