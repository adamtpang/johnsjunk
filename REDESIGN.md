> Status note (December 11, 2026): this plan was written on December 9 for the 16-gun site, and the redesign was merged that evening. The site now lists 42 guns in a two-shop layout. For the current state and the next build, see HANDOFF.md and docs/FABLE-PROMPT.md.

# Redesign plan: the ideal design for John's Junk

This is the design and UI/UX plan for the restyle. Read HANDOFF.md first for the hard rules. Everything on the page stays data-driven from `items.json` and `config.json`.

## 1. Who visits, and what they need

Most visitors open the site on a phone, from a link someone texted or shared. They are local buyers in the New Braunfels, Texas area looking at used guns.

Their jobs to be done:

1. **Find a specific gun fast.** "Do they have a Glock 43?" or "What do you have in 9mm?"
2. **See clear photos.** They want to see the real gun, big and sharp, from more than one angle when there is one.
3. **See the price right away.** No hunting for it.
4. **Know how to buy.** Cash only, in person, in New Braunfels, and how to get in touch.

A second, smaller group is family members checking that the listing looks right.

## 2. Design principles

1. **Photos first.** The photo is the biggest thing on every card and in every detail view.
2. **Price and name always visible.** Never hide the price behind a tap.
3. **Minimal copy.** Short labels, no marketing language.
4. **Calm and clean, Apple-like.** Lots of white space, soft gray background, one accent color, rounded corners, system font.
5. **Fast to scan on a phone.** One column, big tap targets, sticky filters.
6. **Trustworthy and plain.** Say clearly how the sale works. No hype.

## 3. Information architecture

Page order, top to bottom:

1. **Header (sticky):** site name on the left, links to Guns and Purses on the right.
2. **Landing (short hero):** site name, one line ("Family items for sale in New Braunfels, Texas") and one short line that says "Guns: cash only, in person". Keep it short so the first gun photo shows on the first phone screen.
3. **Guns section:**
   - A small how-to-buy note (see below).
   - The filter bar.
   - The gun grid.
4. **Purses section:** "Purses coming soon" and the purse PayPal line. Nothing else until purse photos and prices exist.
5. **Footer:** a short thank-you line and the how-to-buy basics again.

### Filters

- Keep all current controls: Brand, Caliber, Sort (Newest, Price low to high, Price high to low), Search by model name, and the count.
- On phones, make the filter bar sticky under the header so buyers can change filters while scrolling.
- Show the controls as compact chips or pill-shaped selects that fit on one or two rows on a 375 px wide phone.
- Add a "Clear" control that appears only when a filter is active.
- Show an empty state when nothing matches: "No guns match. Try clearing a filter."
- The dropdown options keep coming from the `brand` and `caliber` values in `items.json`.

### Item card

Each gun card, top to bottom:

1. Photo, 4:3, filling the card width.
2. Name (for example "Glock 43 9mm").
3. Small tags for brand and caliber, from `items.json`.
4. Price, bold and easy to read.
5. "Cash only" label.

Notes:

- Every gun has `"condition": "ask"`, so the card shows "Condition: ask". Hide the condition line when the value is "ask" or empty, and show it only when there is a real condition. This is a display rule only; do not edit the data.
- Tapping the card or photo opens the item detail view.
- If the item is sold, show a "Sold" badge and dim the photo.

### Item detail view (photo gallery or lightbox)

There is no detail view today. Add one.

- Opens as a full-screen sheet on phones and a large centered panel on desktop.
- Big photo at the top. If the item has a `photoDetail`, show a swipeable gallery or thumbnails for the main photo and the detail photo. Both are display photos.
- Tap the photo to zoom or open a lightbox.
- Below the photo: name, brand and caliber tags, price, the notes from `items.json`, and the how-to-buy box.
- Close with a visible X, the Escape key, and the phone back button.
- Give each item a shareable link using its `id`, for example `#gun-glock-19x`, so a buyer can send one gun to a friend. Opening that link opens the detail view.
- Keep focus inside the open view, and return focus to the card when it closes.

### How to buy

One short box, shown in the Guns section and in the detail view:

- "Cash only, in person."
- "In New Braunfels, Texas."
- "Contact: coming soon" until `gunsContact` in `config.json` has a number. When a number is added there, show it as a tap-to-call and tap-to-text link.
- The Texas private-sale basics in section 7.

### Purses coming soon

- Keep the heading "Purses" and the note "Purses coming soon".
- Keep the purse PayPal line in this section only.
- Do not show the hidden placeholder purses.

## 4. Visual system

Build on what is already there. The current site already uses an Apple-like system font and a light gray background.

### Type

System font stack (already in use): `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Helvetica, Arial, sans-serif`. No web font download.

| Use | Phone size | Desktop size | Weight |
| --- | --- | --- | --- |
| Site title (hero) | 32 px | 48 px | 700 |
| Section heading | 24 px | 32 px | 700 |
| Item name | 17 px | 18 px | 600 |
| Price | 18 px | 20 px | 600 |
| Body and notes | 15 px | 15 px | 400 |
| Tags, labels, meta | 12 to 13 px | 13 px | 600 |

Use slightly tight letter spacing on large headings, as the current site does.

### Color palette

Keep the current palette and add only what is needed:

| Token | Value | Use |
| --- | --- | --- |
| Background | `#f5f5f7` | Page |
| Card | `#ffffff` | Cards, filter bar, panels |
| Ink | `#1d1d1f` | Main text |
| Muted | `#6e6e73` | Secondary text |
| Line | `rgba(0, 0, 0, 0.08)` | Borders |
| Accent | `#0071e3` | Links, focus rings, active controls |
| Photo background | `#e8e8ed` | Behind photos while loading |

Avoid red "sale" colors. Keep it calm.

### Spacing

Use a 4 px base scale: 4, 8, 12, 16, 24, 32, 48, 64.

- Page side padding: 16 px on phones, more on desktop.
- Gap between cards: 12 to 16 px on phones, 18 to 24 px on desktop.
- Card inner padding: 16 px.
- Corner radius: 16 to 20 px on cards, pill shape on buttons and chips.

### Favicon

There is a `favicon.svg`: a dark rounded square with a white "J". Keep it, or refine it in the same simple style. Make sure it still reads at 16 px. If you change it, also add an `apple-touch-icon` PNG for home-screen saves.

### Card layout

- Photo on top, text below.
- Photo area has a fixed 4:3 aspect ratio.
- Price sits on the same row as the "Cash only" label, at the bottom of the card, so prices line up across a row.

### Motion

- Subtle only: a short fade or scale (150 to 200 ms) when the detail view opens, and a gentle hover lift on desktop cards.
- Respect `prefers-reduced-motion`: turn off non-essential motion.

## 5. Mobile-first layout

Design for a 375 px wide phone first, then scale up.

- **Phone (under 640 px):** one column of cards. Sticky header and sticky filter bar. Detail view is full screen.
- **Tablet (640 px and up):** two columns.
- **Desktop (960 px and up):** three columns, content max width about 1080 px. Detail view is a centered panel with the photo on the left and the details on the right.

Other mobile details:

- Tap targets at least 44 by 44 px.
- Respect the iPhone safe area at the bottom (`env(safe-area-inset-bottom)`).
- Keep the hero short so a gun photo is visible without scrolling.

## 6. Accessibility, performance and images

### Accessibility

- Color contrast at least 4.5 to 1 for text.
- Visible focus ring on every link, button, select and input.
- Every control has a label. The count uses `aria-live="polite"`, as it does now.
- Detail view and lightbox work with the keyboard: Escape closes, Tab stays inside.
- Alt text is the item name only. Never put a serial number in alt text.
- Text can be zoomed to 200% without breaking the layout.

### Performance

- No frameworks and no build step. Keep it plain HTML, CSS and JavaScript.
- Lazy-load photos below the first screen (`loading="lazy"`). The first one or two photos can load right away.
- The current JPG photos are about 450 to 570 KB each at 1600x1200 for the newer guns, and about 240 to 280 KB at 1024x768 for the older ones. That is heavy for phones. If you optimize images, only recompress or resize the existing masked display photos. Do not replace them with other photos. Check each result to make sure the serial number mask is still solid.

### No layout shift

- Give every photo container a fixed aspect ratio (4:3) in CSS, so the space is reserved before the photo loads.
- Set `width` and `height` attributes on `img` tags to match the file.
- Reserve space for the filter bar and the count so the page does not jump when data loads.

## 7. Trust signals

Show these plainly, in short lines:

- **Cash only, in person.**
- **In New Braunfels, Texas.**
- **Contact: coming soon**, until there is a number.
- **Texas private-sale basics:**
  - Buyers must be 18 or older.
  - Buyers must be Texas residents.
  - Use a bill of sale.

Keep this as a small, calm note. Do not add legal claims beyond these lines.

Other trust details:

- Real photos of the actual guns, never stock photos.
- Prices shown exactly as in `items.json`.

## 8. What not to do

- No checkout, cart, online payment or "Buy now" for guns.
- No PayPal on guns. The purse PayPal stays in the Purses section only.
- No fake urgency: no countdowns, "only 1 left", "selling fast" or flashing badges.
- No pop-ups, email signups or chat widgets.
- No changing prices or item data.
- No serial numbers anywhere, and no unmasked or close-up photos.
- No private street address.
- No heavy animation, autoplay video or large web fonts.
- No em dashes in copy.
- Do not push to main. Work on a branch and use the Vercel preview.

## 9. Acceptance checklist for Adam

Open the Vercel preview on your phone and check each one:

- [ ] The first screen shows the site name, a short line, and at least one gun photo.
- [ ] There are 16 guns, and each shows its photo, name and price.
- [ ] The prices match the live site today (total $6,875).
- [ ] The Brand filter works.
- [ ] The Caliber filter works, and .45 ACP is one of the options.
- [ ] Sort works: Newest, Price low to high, Price high to low.
- [ ] Search by model name works, and the count updates (for example "16 guns").
- [ ] A "Clear" control resets the filters.
- [ ] Tapping a gun opens a detail view with a big photo, and a gallery or thumbnails when there is a second photo.
- [ ] The detail view closes with the X and with the phone back button.
- [ ] Each gun has a shareable link that opens its detail view.
- [ ] "Cash only, in person" is easy to see.
- [ ] "Contact: coming soon" is still there.
- [ ] The Texas basics are shown: buyers 18+, Texas residents, bill of sale.
- [ ] No PayPal on any gun. The purse PayPal appears only in the Purses section.
- [ ] The Purses section says "Purses coming soon", and no placeholder purses show.
- [ ] No serial numbers are visible in any photo or text.
- [ ] Photos do not jump or shift the page while loading.
- [ ] It looks good on a phone and on a desktop.
- [ ] No checkout, no countdowns, no "selling fast" messages.
