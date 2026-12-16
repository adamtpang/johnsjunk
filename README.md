# John's Junk

A simple menu of family items for sale, at [johnsjunk.vercel.app](https://johnsjunk.vercel.app).

Categories for now, in page order: Guns and Purses. Electronics and Comic Books are paused and can be added back later (see below).

Each shop has its own link: [johnsjunk.vercel.app/guns](https://johnsjunk.vercel.app/guns) and [johnsjunk.vercel.app/purses](https://johnsjunk.vercel.app/purses). Each is its own small file (`guns.html`, `purses.html`) so a shared link shows the right title and picture. After editing `index.html`, run `python tools/make-pages.py` to remake them. A new category needs an entry in that script too. Older `#guns`, `#purses` and `#<item id>` links still work.

Purses get a **Pay with PayPal** button. Guns are cash only, in person, with no online payment.

It is a plain static site: HTML, CSS and JavaScript, no build step. As of December 16, 2026, the Guns shop lists 44 guns: 41 available, adding up to $33,955, and 3 sold. Each has a real photo with serial numbers covered. The Purses shop lists 11 purses, adding up to $5,060. The placeholder purse items are still in `items.json`, marked `"hidden": true`.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. |
| `guns.html`, `purses.html` | Copies of the page with their own title and link preview. Made by `tools/make-pages.py`, do not edit by hand. |
| `styles.css` | The look: a dark Guns shop and a light Purses shop, minimal, mobile first. |
| `app.js` | Loads the data and draws the menu and PayPal links. |
| `config.json` | Site name, tagline, the list of categories to show, the one PayPal value, and the guns contact. |
| `items.json` | The list of items. |
| `photos/` | Item photos, including the neutral `placeholder-*.svg` images (one per category). |
| `favicon.svg` | Browser tab icon. |

## Add or edit an item

Open `items.json`. Each item is one block like this:

```json
{
  "id": "purse-1",
  "name": "Item name",
  "category": "Purses",
  "price": 50,
  "photo": "photos/purse-1.jpg",
  "condition": "Good",
  "notes": "Short note about the item.",
  "status": "available"
}
```

- `category` must match a name in the `"categories"` list in `config.json` (for now `Guns` and `Purses`). Items in any other category are hidden.
- `price` is a number in US dollars, with no `$` sign. Use `null` if there is no price yet, and the site shows "Price on request".
- `photo` is the path to a photo in `photos/`, or `""` for a gray placeholder.
- `photoDetail` is an optional second photo.
- `photos` is an optional list of all photos of the item, main photo first. Use it for two or more photos, and keep `photo` set to the first one. Items with more than one photo get a swipeable strip with dots on the card and thumbnails in the detail view.
- After adding or changing a photo, run `python tools/make-card-photos.py` to make the small card copies.
- `priceText` is optional. If `price` is `null` and `priceText` is set (for example `"Price coming soon"`), the site shows that text instead of "Price on request".
- `status` is `available` or `sold`. Sold items get a "SOLD" badge and no buy button, come after the available items, and are left out of the gun count.
- `example` marks a placeholder. While it is `true`, the item shows a "Placeholder" tag on its photo and next to its price. Delete the `"example": true` line, or the whole placeholder item, once real items are in.
- If any visible item (not hidden) has `"example": true`, the note "Some photos and prices are placeholders until real ones are added." shows at the top and in the footer. It is hidden right now, because the visible guns and purses have real photos and prices and the placeholder purses are hidden.
- `hidden`: set `"hidden": true` on an item to keep it in `items.json` but not show it on the page.

Items show in the order they are listed in `items.json`, grouped by category.

## Add photos

1. Put the photo in `photos/`, for example `photos/purse-1.jpg`. Use short names with no spaces.
2. Set `"photo": "photos/purse-1.jpg"` on that item.
3. Photos around 1200 pixels wide and under 500 KB load fast on phones.

## Set up PayPal

Open `config.json`. There is one PayPal setting:

```json
"paypal": {
  "type": "paypalme",
  "value": ""
}
```

- For a PayPal.Me link, keep `"type": "paypalme"` and put the handle in `value`, for example `yourhandle`. The button goes to `paypal.me/yourhandle/AMOUNT`.
- For a PayPal account email, set `"type": "email"` and put the email in `value`. The button opens a PayPal Buy Now page with the item name and price filled in.

While `value` is empty, non-gun items show a gray "PayPal soon" button. Only add a PayPal email or handle after the owner of that PayPal account says it is OK to publish it on a public site.

## Guns policy

- Guns are **cash only, in person**. The Guns section says so at the top.
- Guns never get a PayPal button or any other online payment link, even when PayPal is set up. This is built into `app.js` by category.
- The Guns section also shows: "Local, in person only. Contact to arrange. Buyer must be legally allowed to buy and the sale has to follow local law."
- The guns contact is `"gunsContact"` in `config.json`. It shows as call and text links, and each gun has Text and Call buttons. If it is blank, the site shows "Contact: coming soon".
- The purse pickup line is `"pursesPickup"` in `config.json`.

## Preview on your computer

```bash
python -m http.server 3000
```

Then open http://localhost:3000. Opening `index.html` directly from the folder will not load the data, because browsers block `fetch` on local files.

## Deploys

The Vercel project is linked to this GitHub repo. Anything pushed to `main` goes live at johnsjunk.vercel.app, so work on a branch and open a pull request unless Adam asks for a direct push.

## Add a category back (or add a new one)

The categories on the page come from one list in `config.json`:

```json
"categories": ["Guns", "Purses"]
```

1. Add the category name to that list, in the order you want it to appear, for example `"categories": ["Purses", "Electronics", "Comic Books", "Guns"]`.
2. Add items with that exact `category` to `items.json`.
3. Add a placeholder image if you want one. `photos/placeholder-electronics.svg` and `photos/placeholder-comic-books.svg` are still in the repo for this.

Any non-gun category gets the PayPal button automatically. Only the `Guns` category is cash only, in person.

## Gun photos

- Gun photos on the site are rotated right side up, resized for the web, and saved with all metadata removed (including GPS).
- Serial numbers in the gun photos are covered with a solid patch. Before adding any new gun photo, check it for serial numbers and cover them. Never put a serial number in item text, file names, alt text or commit messages.
- Do not commit the original, unedited gun photos.

## "Coming soon" note for a category

`leadPurse` in `config.json` is the `id` of the purse shown first and large on the Purses page. If that purse is sold or the id is wrong, the first purse still for sale leads instead.

`categoryNotes` in `config.json` sets a short note that shows under a category heading while that category has no visible items:

```json
"categoryNotes": {
  "Purses": "Purses coming soon"
}
```

The note hides itself once the category has a visible item, so the Purses note is not showing now.

## Project context docs

Background on the project, written for review: [docs/README.md](docs/README.md).

- [docs/PROJECT.md](docs/PROJECT.md): goal, people, timeline, decisions and commit history.
- [docs/PRICING.md](docs/PRICING.md): price comps, the full price table with sources, and open pricing questions.
- [docs/PHOTOS.md](docs/PHOTOS.md): photo rules and the serial number masking process.
- [docs/SELLING.md](docs/SELLING.md): how a sale works and the Texas private-sale basics.
- [docs/OPEN-QUESTIONS.md](docs/OPEN-QUESTIONS.md): what is still open.
- [HANDOFF.md](HANDOFF.md): handoff for Fable, with how the site works and the rules.
- [docs/FABLE-PROMPT.md](docs/FABLE-PROMPT.md): prompt for Fable to make the site complete and comprehensive.
- [REDESIGN.md](REDESIGN.md): redesign plan.
