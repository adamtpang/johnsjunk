# Fable prompt: make John's Junk complete and comprehensive

How to use this file:

1. Adam pastes Uncle John's answers into the [UNCLE JOHN ANSWERS] slot below. Leave any line blank if there is no answer yet.
2. Copy everything between the START and END lines into Claude Fable, in a session that has the `adamtpang/johnsjunk` repo checked out at `main`.
3. Fable works on a new branch and opens a pull request. Adam reviews the preview and decides on merging.

----- START OF PROMPT -----

You are building the complete, comprehensive version of John's Junk, a family sale menu for Adam's Uncle John at https://johnsjunk.vercel.app. The repo is `adamtpang/johnsjunk`. It is a plain static site (HTML, CSS, JavaScript, no build step) driven by `items.json` and `config.json`.

## [UNCLE JOHN ANSWERS]

Paste the answers here. Blank means "not answered yet": keep the current behavior for that item and do not guess.

```
1. Buyer contact (phone number, and call, text or both):
2. Pickup rules (meeting area, days and times, bill of sale):
3. FN Five-seveN: still has it? Photo available?
4. FN 509 FDE with TLR-4: separate gun, or the FNX-45 Tactical counted twice?
5. Any other guns or accessories not on the site yet:
6. Custom SIG P320: factory Spectre Comp ($950) or own build (about $600)?
7. Kimber Ultra CDP: answered. Uncle John set it at $1,000 on December 11, 2026.
8. Price changes Adam approved:
9. Bundle discount for more than one gun (yes or no, and how much):
10. Boxes, magazines, condition, round count and extras, per gun:
11. Caliber of the plain black SIG Sauer P320:
12. Caliber of the Staccato C2:
13. Caliber of the custom SIG P320:
14. Scopes and optics stay with their guns? (current rule: yes)
15. Purses from Auntie Ange (photos and prices, or "not ready"):
16. Anything else from Adam:
```

Price floors, if Uncle John gives them, are private. Never put them on the site or in the repo.

## Read these first

- `items.json`: the source of truth for every item, price, photo, brand and caliber.
- `config.json`: site name, categories, the purse PayPal value, `gunsContact` (blank now), category notes.
- `HANDOFF.md`: how the site works today and the rules.
- `docs/PROJECT.md`: goal, people, timeline and decisions.
- `docs/PRICING.md`: prices, comps and open pricing questions.
- `docs/PHOTOS.md`: photo rules and the masking process.
- `docs/SELLING.md`: how a sale works and the Texas private-sale basics.
- `docs/OPEN-QUESTIONS.md`: the questions behind the answers slot above.
- `README.md`: the item fields items.json supports.

## Where things stand today

- `main` is at `b8a1965` (PR #1 merged on December 11, 2026). 42 guns are live, all available, adding up to $37,055: 21 handguns ($13,700) and 21 long guns ($23,355). Prices run from $100 to $4,275.
- The 4 example purses are hidden (`"hidden": true`), and the Purses shop says "Purses coming soon".
- Guns and Purses are two shops behind a switch in the header: a dark, compact Guns page and a light Purses page.
- The Guns page has a sticky filter bar (search by model, Brand, Caliber, Sort, live count, Clear) and a detail view per item (gallery, zoom, Share, shareable `#<item id>` links, how-to-buy box).
- Every gun has a zoomed-out, upright display photo with serial numbers covered. 5 handguns also have a second display photo (`photoDetail`).
- Three guns have no caliber yet: the plain SIG Sauer P320, the Staccato C2 and the custom SIG P320.
- The guns contact is blank, so the site says "Contact: coming soon".

## Hard rules

1. **No serial numbers anywhere:** not on the page, in text, alt text, file names, commits, the pull request or docs.
2. **Only zoomed-out, upright display photos** from `photos/`. Never publish close-ups or original photos. If you recompress photos, check that every serial number patch is still solid.
3. **Guns are cash only, in person, in New Braunfels, Texas.** No PayPal, checkout, cart or online payment for guns.
4. **Purses are paid by PayPal to Auntie Ange.** The purse PayPal shows only in the Purses shop, never on a gun.
5. **Scopes and optics stay with their guns.** Say so where a gun has one, unless Uncle John says otherwise.
6. **Never publish a private street address,** in text or structured data. City and state only: New Braunfels, Texas.
7. **No em dashes** in any copy, docs, commits or the pull request. Use commas, periods or colons.
8. **Minimal copy, clean and Apple-like.** Show only what a buyer needs. No hype, no fake urgency, no pop-ups.
9. **Data stays in data.** Item names, prices, brands, calibers and extras come from `items.json`. Contact and site-wide text come from `config.json`.
10. **Do not invent facts.** Only add a spec, caliber, condition, box, magazine count or extra that is in `items.json` or in the answers above. If something is unknown, leave it out or say "Ask".
11. **Do not change prices** unless the answers above say Adam approved the change.
12. **Branch and pull request only.** Do not push to main, merge or deploy. Adam decides.

## What to build

Keep the current two-shop look unless Adam says otherwise. Make the site complete and comprehensive:

1. **Fast, mobile-first catalog.** Design for a 375 px phone first. Keep the photo-first cards, lazy-load photos below the first screen, reserve photo space so nothing jumps, and keep tap targets at least 44 px.
2. **Filtering and search.** Keep search, Brand, Caliber, Sort, the live count and Clear. Add:
   - a Handguns / Long guns filter (add a field such as `"type"` to each gun in `items.json` if needed, based on the gun itself),
   - a price range filter (for example under $500, $500 to $999, $1,000 and up),
   - search that also matches brand and caliber, not only the model name.
   Guns with no caliber must still appear when no caliber filter is chosen.
3. **Complete item detail view.** Keep the gallery, zoom, Share and shareable links. Add, only where known:
   - specs: brand, caliber, type, and the short notes from `items.json`,
   - condition and round count, if Uncle John gave them,
   - included extras: original box, number of magazines, scope, red dot, light, laser, bipod, sling, case, choke tubes,
   - "Scope included" where a gun has a scope, since scopes stay with their guns,
   - a one-tap inquiry (see 4).
   Remove internal notes from buyer view. The custom P320 notes currently say "Factory Spectre Comp pricing; price pending owner confirmation." Show a plain buyer description instead, and update the price only if the answers say so.
4. **One-tap inquiry for one gun.** In the detail view, add "Text to ask" and "Call" buttons that use `gunsContact` from `config.json`. The text opens pre-filled with the gun name, price and the item link, for example: "Hi, is the Glock 43 9mm ($375) still available? <link>". While `gunsContact` is blank, keep showing "Contact: coming soon" and hide the buttons.
5. **Bundle and multi-gun inquiries.** Let a buyer select several guns (for example an "Add to inquiry" toggle on cards and in the detail view) and send one text listing each gun name and price. If Uncle John gave a bundle discount, mention it in one short line. This is an inquiry list only, never a cart or checkout. Selections can stay on the device.
6. **Clear FAQ, pickup and payment section.** A short, calm section (and a link to it from the how-to-buy box) covering:
   - Guns: cash only, in person, in New Braunfels, Texas.
   - How to contact and arrange pickup, from the answers. Otherwise "Contact: coming soon".
   - Pickup days, times and meeting area, only if answered. Area only, never a street address.
   - Texas private-sale basics from docs/SELLING.md: buyers 18 or older, Texas residents, use a bill of sale. Add "This is not legal advice."
   - Scopes stay with their guns.
   - Purses: paid by PayPal to Auntie Ange.
   - Sold items are marked "Sold".
7. **Contact in config.** If a contact number is given, put it in `gunsContact` in `config.json` and show it as tap-to-call and tap-to-text links.
8. **Apply the answered details.** Add calibers, condition, boxes, magazines and extras to `items.json` only as answered. If the FN Five-seveN or FN 509 is confirmed and a masked, zoomed-out, upright photo is in the repo, add it. If there is no such photo, do not add the gun, and list it in your final report as still missing.
9. **Purses.** If Auntie Ange's purse photos and prices are ready and in the repo, replace the example purses with real ones and remove the "Purses coming soon" note. If not, keep the 4 example purses hidden and the "Purses coming soon" note as they are. Build the Purses shop so real purses drop in cleanly later, each with its own "Pay with PayPal" button.
10. **Accessibility.** Keep labels, visible focus, `aria-live` on the count, keyboard support in the detail view, and alt text that is only the item name.
11. **Docs.** Update HANDOFF.md, README.md and the docs/ files so they match what you built.

## Done when

- All 42 guns show (plus any confirmed new gun that has a proper photo), with prices exactly as in `items.json` unless Adam approved a change.
- Search, Brand, Caliber, Handguns / Long guns, price range, Sort, count and Clear all work on a phone and on desktop.
- Each detail view shows the full photo, known specs and extras, and the inquiry buttons when a contact exists.
- A buyer can select several guns and send one inquiry text.
- The FAQ, pickup and payment section is there and correct.
- Purses are handled as in item 9.
- No serial numbers, no street address, no em dashes, no PayPal on any gun.
- A pull request is open with before and after screenshots on a phone and on desktop, and a checklist of the items above.

In your final report, list: what you built, every data change and which answer it came from, anything still missing, and the pull request link.

----- END OF PROMPT -----
