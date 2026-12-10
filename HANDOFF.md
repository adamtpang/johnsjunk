# Design handoff for Fable: restyle johnsjunk

Read this first, then read REDESIGN.md. HANDOFF.md is the rules and how the site works. REDESIGN.md is the design plan to build.

## What the site is

John's Junk is Uncle John's family sale menu, at https://johnsjunk.vercel.app.

- Guns come first. There are 16 guns listed right now.
- Purses come second and say "Purses coming soon".
- The items are in New Braunfels, Texas.

## Goal for Fable

Make it more beautiful.

- Clean, minimal and Apple-like.
- Mobile-first. Most visitors open it on a phone from a shared link or text.
- Photos are the hero.
- Keep the copy minimal. Show only what a buyer needs.

This is a restyle. Change the look and the layout, not the data.

## How it works

It is a plain static site. There is no build step and no framework.

| File | What it does |
| --- | --- |
| `index.html` | The page shell: header, hero, an empty `#menu` div, footer. |
| `styles.css` | All the styling. |
| `app.js` | Loads the JSON files and builds the page in the browser. |
| `config.json` | Site name, tagline, category order, the purse PayPal value, the guns contact, category notes. |
| `items.json` | Every item: name, category, price, photo, brand, caliber, condition, notes, status. |
| `photos/` | Item photos. Some guns also have a second display photo (`photoDetail`). |
| `favicon.svg` | Browser tab icon. |

Data rules:

- All items and prices come from `items.json`. Do not hardcode item names, prices, brands or calibers in HTML or JavaScript.
- Site-wide text like the PayPal value and the guns contact comes from `config.json`.
- The 4 placeholder purses have `"hidden": true`, so they stay in `items.json` but do not show. Keep it that way.
- Guns have `brand` and `caliber` fields. The filter dropdowns are built from those values.

### The filter bar

The Guns section has a filter bar built in `app.js` (`buildGunFilters`). It has:

- **Brand** dropdown: All, plus each brand found in `items.json`.
- **Caliber** dropdown: All, plus each caliber found in `items.json` (.22 LR, .357 Magnum, .40 S&W, .45 ACP, 9mm).
- **Sort** dropdown: Newest, Price low to high, Price high to low.
- **Search** box: searches the model name.
- **Count**: for example "16 guns", updated as filters change, announced to screen readers.

It must keep working exactly as it does now. You may restyle it and move it, but do not remove any control and do not break the filtering, sorting or count.

### Other behavior to keep

- Sold items get a "Sold" badge.
- Guns show "Cash only" on the card. They never get a PayPal button.
- The Guns section shows "Contact: coming soon" while `gunsContact` in `config.json` is blank.
- The Purses section shows "Purses coming soon" and the purse PayPal address.

## Hard rules

1. Guns are cash only, in person. No PayPal, checkout or online payment for guns.
2. The purse PayPal shows only in the Purses section. Never show it on a gun.
3. Never show serial numbers anywhere: not on the page, in text, file names, alt text, commits or docs. The display photos are already masked.
4. Never add or replace photos without masking the serial numbers first. Do not commit original, unedited gun photos.
5. Close-up photos are not published. Only the display photos in `photos/` go on the site.
6. Do not change prices or item data in `items.json` or `config.json`.
7. "Contact: coming soon" stays until there is a contact number.
8. Do not publish a private street address.
9. No em dashes in anything you write.

## Deploy

- The Vercel project is linked to the GitHub repo (github.com/adamtpang/johnsjunk).
- A push to `main` goes straight to production at johnsjunk.vercel.app.
- Work on a new branch and push the branch. Vercel makes a preview for each branch.
- Adam decides when it goes to main. Do not push to main and do not merge.

To run it locally:

```bash
python -m http.server 3000
```

Then open http://localhost:3000. Opening `index.html` directly from the folder does not load the data.

## Current state

- Latest commit on main: `7e5527f` ("Glock is a 43 in 9mm, update price; name Kimber Ultra CDP .45 ACP and Ruger Mark IV 22/45 Lite").
- 16 guns listed, all available.
- 4 placeholder purses, all hidden.
- The Glock is a Glock 43 in 9mm. The Kimber is the Ultra CDP in .45 ACP. The Ruger 22/45 Lite is a Mark IV.
