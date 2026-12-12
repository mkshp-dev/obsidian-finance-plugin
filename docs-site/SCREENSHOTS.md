# Docs screenshots

The images the documentation uses live in `static/img/`. **To update one, save the new image over the file with the same name.** The pages don't need to change.

## How to capture

- Use the **demo ledger** (setup wizard → Start with Demo Data), so every image shows the same data and no real finances.
- Use Obsidian's **default light theme**, with no other plugins changing the look.
- Crop to the part being described, plus a little margin. Leave out Obsidian's window chrome unless the shot is about it (e.g. `ribbon-icons.png`).
- Save as **PNG**, captured at 2× (retina).
- For "filled in" shots, use the example values from the page, so the image matches the text.
- Show `bean-query` or a short path such as `~/miniconda3/bin/bean-query`, never your full home folder.

## Keeping images current

Images go out of date when the screen they show changes. If you change a screen, search `docs/` for its image and retake it.

`Onboarding-FileSetup_topPart.png` and `Onboarding-FileSetup_lowerPart.png` are only used by released doc versions. Leave them as they are.

The `note-dashboard-*.png` images (Build dashboards in your notes) need more than the demo ledger: Dataview, Datacore and the `beancount-dashboards.css` snippet from that page, three trip notes (Lisbon, Ski weekend, Québec City) with matching `#trip-…` transactions, a November review note, and a daily note with two purchases dated that day. Hide properties (**Settings → Editor → Properties in document**) while capturing, and use the default dark theme for `note-dashboard-trips-dark.png`.

## Social card

`social-card.jpg` (1200×630) is shown when a docs link is shared. It's made from `favicon.png` (the straw hat) and `AccountsTab-NetWorthTrend.png`. Regenerate it whenever the logo (`favicon.png`) or that screenshot changes:

```
python scripts/social-card.py static/img/favicon.png static/img/AccountsTab-NetWorthTrend.png static/img/social-card.jpg
```

It needs Pillow, and it uses Windows fonts, so run it on Windows.
