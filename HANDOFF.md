# Handoff for Fable: John's Junk

Last updated: December 16, 2026.

This file describes how the site works today and the rules for changing it. For the next build, start with **docs/FABLE-PROMPT.md**. It is the copy-paste prompt for making the site complete and comprehensive once Uncle John answers the open questions.

## What the site is

John's Junk is Uncle John's family sale menu, at https://johnsjunk.vercel.app. The items are in New Braunfels, Texas.

- **44 guns are listed** (23 handguns, 21 long guns). **41 are available**, adding up to $33,955: 21 handguns ($13,800) and 20 long guns ($20,155). **3 are sold** ($4,475): FN SCAR 17S, Ruger GP100 and SIG Sauer P365.
- **11 Louis Vuitton purses are listed**, adding up to $5,060. They are counted separately from the guns. The 4 example purses are still in items.json with `"hidden": true`.
- Guns and Purses are two separate pages behind a Guns / Purses switch in the header. The Guns page is dark and compact. The Purses page is a cool grey gallery: Tenor Sans for names and titles, square corners, no boxes, a black "Pay with PayPal" button, and one large lead bag set by `leadPurse` in `config.json`.
- Prices are $100 to $4,275.

## Current features on main

- A sticky filter bar on the Guns page: search by model name, Brand, Caliber and Sort (sold guns always come last; Handguns first by default, Newest, Price low to high, Price high to low), plus a live count of the guns still available (for example "41 guns") and a Clear button.
- Gun cards with photo, name, brand and caliber tags, price and a "Cash only" label. Sold items stay listed with a "SOLD" badge, after the available ones.
- A swipeable photo strip with dots on every card that has more than one photo. Cards with one photo show a plain image.
- A detail view for each item, opened by tapping a card: swipeable photo gallery with thumbnails when there is more than one photo, tap to zoom in a lightbox, name, tags, price, notes, a Share button, and the how-to-buy box.
- Shareable links: each item opens at `#<item id>`, for example `#gun-glock-19x`. The phone back button closes the detail view.
- The how-to-buy box: "Cash only, in person.", "In New Braunfels, Texas.", "Contact: coming soon" (while `gunsContact` is blank), and the Texas basics (buyers 18 or older, Texas residents, use a bill of sale).
- Not built yet: a price range filter, a Handgun / Long gun filter, a pre-filled text or call inquiry for one gun, a way to ask about several guns at once, included extras (box, magazines, optics) on each gun, and a separate FAQ section.

## How it works

It is a plain static site. There is no build step and no framework.

| File | What it does |
| --- | --- |
| `index.html` | The page shell: header with the shop switch, an empty `#menu` div, footer, and the detail view dialog. |
| `styles.css` | All the styling, including the dark Guns theme and the light Purses theme. |
| `app.js` | Loads the JSON files and builds the page in the browser. |
| `config.json` | Site name, tagline, category order, the purse PayPal value, the guns contact (`gunsContact`, blank now), category notes. |
| `items.json` | Every item: name, category, price, photo, optional `photoDetail` or `photos` list, type, brand, caliber, condition, notes, status, hidden. |
| `photos/` | Display photos. 5 guns have a second display photo (`photoDetail`). The Idylle Elegie purse has two, in its `photos` list. |
| `photos/cards/` | 640 px wide copies of every item photo (`photo`, `photoDetail` and `photos`), loaded by the cards. Made by `tools/make-card-photos.py`; rerun it after adding or changing a display photo. |
| `apple-touch-icon.png` | The icon an iPhone shows when the site is saved to the home screen: the white "J" on a dark square, matching `favicon.svg`. Made by `tools/make-home-icon.py`. |
| `og.png` | The picture shown when the site link is texted or posted: a plain dark card with the site name, no gun photo. Made by `tools/make-link-preview.py`. The preview tags are in the `<head>` of `index.html`. |
| `favicon.svg` | Browser tab icon. |
| `vercel.json` | Turns on clean URLs. |

Data rules:

- All items and prices come from `items.json`. Do not hardcode item names, prices, brands or calibers in HTML or JavaScript.
- Site-wide text like the PayPal value and the guns contact comes from `config.json`.
- The 4 example purses have `"hidden": true`. Keep it that way, so placeholders never show next to the real purses.
- `photos` is an optional list of every photo of an item, main photo first. When it is set it replaces `photo` plus `photoDetail` in the card strip and the gallery. Keep `photo` set too.
- To mark something sold, change only `"status"` to `"sold"`. Keep the item listed, at the same price.
- Extras stay with their item as one listing: the TLR-4 with the FN 509, the silk scarf with the blue Soufflot.
- Guns have `type`, `brand` and `caliber` fields. The filter options are built from those values. `type` is `Handgun`, `Rifle` or `Shotgun`; give every new gun one, or it will not show up when a buyer filters by type. Three guns have no `caliber` yet: the plain SIG Sauer P320, the Staccato C2 and the custom SIG P320.
- Every gun has `"condition": "ask"`, which is hidden on the page.

## Hard rules

1. Guns are cash only, in person, in New Braunfels, Texas. No PayPal, checkout or online payment for guns.
2. The purse PayPal is for purses only, paid to Auntie Ange. Never show it on a gun.
3. Never show serial numbers anywhere: not on the page, in text, file names, alt text, commits or docs. The display photos are already masked.
4. Never add or replace photos without masking the serial numbers first. Do not commit original, unedited gun photos.
5. Only zoomed-out, upright display photos go on the site. Close-up photos are never published.
6. Scopes and optics stay with their guns.
7. Do not change prices or item data unless Adam approved the change.
8. "Contact: coming soon" stays until there is a contact number.
9. Do not publish a private street address.
10. No em dashes in anything you write.
11. Keep the copy minimal, clean and Apple-like.

## Deploy

- The Vercel project is linked to the GitHub repo (github.com/adamtpang/johnsjunk).
- A push to `main` goes straight to production at johnsjunk.vercel.app.
- Work on a new branch and open a pull request. Vercel makes a preview for each branch.
- Adam decides when it goes to main. Do not push to main and do not merge without Adam's yes.

To run it locally:

```bash
python -m http.server 3000
```

Then open http://localhost:3000. Opening `index.html` directly from the folder does not load the data.

## Current state

- 44 guns listed: 41 available, adding up to $33,955, and 3 sold ($4,475).
- 11 purses listed, adding up to $5,060. The 4 example purses are hidden.
- The redesign from the `redesign-fable` branch was merged on December 9, 2026 (e1aa3cc), followed by the two-shop layout and polish.

## Where to read more

- docs/FABLE-PROMPT.md: the prompt for the next build.
- docs/OPEN-QUESTIONS.md: the questions for Uncle John and Auntie Ange.
- docs/PROJECT.md, docs/PRICING.md, docs/PHOTOS.md, docs/SELLING.md: project context.
- REDESIGN.md: the December 9 redesign plan. It describes the 16-gun site of that day, so its counts are out of date. The rules in this file win.
