# Docs screenshots

The images the documentation uses, and what each should show. Every file below already exists in `static/img/`. Some are placeholders ("Screenshot coming soon"), and some are older screenshots that no longer match the plugin. **To update one, save the new image over the file with the same name.** The pages don't need to change.

## How to capture

- Use the **demo ledger** (setup wizard → Start with Demo Data), so every image shows the same data and no real finances.
- Use Obsidian's **default light theme**, with no other plugins changing the look.
- Crop to the part being described, plus a little margin. Leave out Obsidian's window chrome unless the list says otherwise.
- Save as **PNG**. Aim for about 1600 px wide for full views and about 1000 px for forms and dialogs. A 2× (retina) capture is fine.
- For "filled in" shots, use the example values from the page, so the image matches the text.

## New: placeholders to replace

| File | Used on | Show |
|---|---|---|
| `dashboard-overview.png` | Welcome, Quickstart | The whole Overview tab with demo data: the four summary cards, Period menu and a couple of budget cards. This is the main image on the landing page, so it should look its best. |
| `wizard-organize-demo.png` | Quickstart | Setup wizard, **Organize** step, with **Start with Demo Data** selected, folder `Finances`, currency `USD`. |
| `ribbon-icons.png` | Quickstart | A tight crop of Obsidian's left ribbon showing the plugin's **+**, **⚡** and dashboard icons. Hovering one to show its tooltip would help. |
| `quickstart-first-transaction.png` | Quickstart | Add form filled in: payee `Coffee Shop`, narration `Morning coffee`, line 1 `Expenses:Food:Dining` `4.50`, line 2 `Liabilities:CreditCard` with the amount empty. |
| `quickstart-bql-note.png` | Quickstart | A note in reading view with the sentence "My checking balance: …" showing the inline result, and the spending-by-category table below it. Use the note text from Quickstart step 6. |
| `open-account-modal.png` | Accounts & Balances tab | **Open Account** form filled in, e.g. `Assets:Savings:Vacation`, with Currencies `USD` and Reconciliation interval `30`. |
| `account-details-modal.png` | Accounts & Balances tab | **Account details** for `Assets:Checking` (right-click it), Metadata tab, showing the reconciliation status. |
| `snapshot-reconciliation.png` | Reconciliation | Snapshot sidebar, **Reconciliation** tab, with at least one ✅ Up to date and one ⚠️ Overdue account. A 🔴 Failing one too would be ideal. Set `reconcile:` on a few demo accounts first. |
| `snapshot-upcoming.png` | Upcoming transactions | Snapshot sidebar, **Upcoming** tab, with two or three schedules (e.g. Rent, Netflix), one of them due (orange). |
| `due-transactions-dialog.png` | Upcoming transactions | The **Transactions due** dialog with one row ticked, one skipped and one on hold. |
| `quick-add-picker.png` | Quick add | The Quick add picker open, with three or four snippets listed (e.g. Coffee, Rent, Fuel). |
| `import-mapping.png` | Import a bank statement | Import, mapping page, filled in as in "Your first import" step 3, with the preview showing one transaction. |
| `import-review.png` | Import a bank statement | Import, review page, with a mix of statuses: ready, unresolved and possible duplicate. |
| `account-aliases-window.png` | Account aliases | The **Account aliases** window with a few aliases, e.g. `Uber` on `Expenses:Transport`. |
| `settings-connection.png` | Settings | **Settings → Connection** with the Bean Query command verified (green). |

## Existing: out of date, please recapture

These no longer match the plugin. Recapture them showing the same thing.

| File | Used on | What changed |
|---|---|---|
| `Overview-KPI.png` | Overview tab | Cards are now "Income" and "Expenses", not "Monthly Income" / "Monthly Expenses". |
| `Snapshot.png` | Snapshot sidebar | The sidebar now has the Key Metrics / Upcoming toggle and the Errors / Reconciliation tabs. |
| `JournalTab.png` | Journal tab | There's now an **Import** button, and cards have ✏️ 🔁 📋 ❌ buttons. Show at least one transaction card. |
| `TransactionsTab.png` | Transactions tab | There's now a **Clear** button and help icon. Keep the account filter set to `Assets:Checking` so the Balance column shows. |
| `Add-Transaction.png` | Add form | Check against the current form. The button reads **Add Transaction**. |

## Existing: please check

Probably fine, but worth a look next to the current plugin:

`Add-Balance.png`, `Overview-Indicators.png`, `Overview-AddBudgetModal.png`, `AccountsTab-BalanceSheet.png`, `AccountsTab-NetWorthTrend.png`, `AccountsTab-PieChart.png` (the chart can now also be shown as an Icicle), `Income.png`, `IncomeTab-NetIncomeTrend.png`, `IncomeTab-ExpensesPieChart.png`, `CommoditiesTab.png`, `CommoditiesTab-CommodityDetailsModal.png`, `Query.png`, `File-Error.png`, `Onboarding-checkingPreRequisites.png`, `Onboarding-FileSetup_topPart.png`, `Onboarding-verification_topPart.png`.

## Social card

`social-card.jpg` (1200×630) is shown when a docs link is shared. It's made from `logo.png` and `AccountsTab-NetWorthTrend.png`. Regenerate it after the logo or that screenshot changes, with `python scripts/social-card.py static/img/logo.png static/img/AccountsTab-NetWorthTrend.png static/img/social-card.jpg` (needs Pillow).
