# John's Junk: project context

Last updated: December 11, 2026. Times below are Central Time (CT).

## Goal

A menu site so Adam's Uncle John can sell items. It has a Guns shop and a Purses shop.

- Live site: https://johnsjunk.vercel.app
- Repo: https://github.com/adamtpang/johnsjunk
- Local copy on Adam's PC: C:\Users\adamp\Aether\johnsjunk
- Location of the items: New Braunfels, Texas.

## People

| Who | Role |
| --- | --- |
| Uncle John | The seller. He owns the guns. |
| Auntie Ange | Handles the purses. Purses are paid by PayPal to her. She flagged that the gun prices looked too low. |
| Adam | Owns the site and approves prices, content and deploys. |
| Flipping | Adam's flipping bot. It did the price comps. |

## Timeline

All of this happened on December 8 and 9, 2026.

- **Dec 8, 4:39 PM (23a7b17):** the menu site was created with example items and the PayPal and guns rules.
- **Dec 8, 4:42 PM (b2e68cf):** placeholder items, descriptions, prices and category images were added.
- **Dec 8, 4:43 PM (4695835):** only Purses and Guns are shown, and the category list moved into config.json.
- **Dec 8, 5:02 PM (59cc0ea):** real gun photos and 5 gun items replaced the placeholder guns.
- **Dec 8, 5:10 PM (e816d22):** asking prices were set on those 5 guns, Guns was put first, and the placeholder purses were hidden with a "coming soon" note.
- **Dec 9, 3:10 PM (7825c28):** 11 more guns were added with approved prices and display photos, the gun filter bar was added, and the purse PayPal was shown in the Purses section. That made 16 guns.
- **Pricing location mix-up:** Flipping first priced the guns for Guam (about $4,520 for 11 guns). Adam corrected the location to New Braunfels, Texas, and Flipping repriced for Texas (about $4,055).
- **Family feedback:** Auntie Ange said the gun pricing was way too low, based on what she saw on the gun market.
- **Dec 9, 5:57 PM (4570989):** Flipping re-checked all 16 guns against new retail, used asking and used sold prices. Adam approved its opening prices, and the site was updated. The total went from $6,235 to $6,850.
- **Dec 9, 6:12 PM (7e5527f):** Uncle John's photos confirmed some details. The Glock is a 43 in 9mm (price $375), the Kimber is an Ultra CDP .45 ACP, the H&K is a full-size P30 .40, and the Ruger 22/45 Lite is a Mark IV. The 16 gun total is now $6,875.
- **Dec 9, 6:16 PM (c535b21):** a design handoff for Fable was added (HANDOFF.md).
- **Dec 9, 6:16 PM (b10f322):** a redesign plan for Fable was added (REDESIGN.md).

## After December 9, 2026

- **Dec 9, 7:02 PM (e1aa3cc):** the Fable redesign was merged: sticky filters, detail view with a gallery, and shareable links.
- **Dec 9, 7:25 PM to 8:26 PM (8613360, 806599a, 5e5bf5a):** Guns and Purses became two shops (dark Guns page, light Purses page), with polish and a rose "Pay with PayPal" button for purses.
- **Dec 10, 6:08 PM and 6:15 PM (1073211, df0ba21):** 21 long guns were added on the `long-guns` branch, and the Aero Precision X15 caliber was set to .223 Wylde.
- **Dec 10, 8:36 PM (621f999):** 5 more handguns were added: Desert Eagle .50 AE ($1,950), FN FNX-45 Tactical with red dot ($1,050), SIG Sauer P320 ($375), Staccato C2 ($2,050) and custom SIG P320 with ROMEO red dot and compensator ($950). That made 42 guns listed, adding up to $36,605 at the time.
- **Dec 11:** Adam fixed Vercel billing and said to merge. The site had returned an error while the Vercel account was blocked.
- **Dec 11, 1:20 PM (b8a1965):** PR #1 merged `long-guns` into main, and all 42 guns went live on https://johnsjunk.vercel.app.
- **Dec 11, 8:07 PM (0f9b4b6):** the FN SCAR 17S and Springfield M1A photos were upside down and were rotated upright.
- **Dec 11, evening:** Uncle John set two prices himself: Taurus G2C from $175 to $300, and Springfield Armory XD-S 9mm from $275 to $350. The 42 guns then added up to $36,805. All 47 gun photos were checked again on contact sheets and every one is upright.
- **Dec 11, about 9 PM:** Uncle John asked for the Kimber Ultra CDP .45 ACP to move from $750 to $1,000. The 42 guns now add up to $37,055. This also answers the open Kimber pricing question.
- **Dec 13:** Uncle John said the FN SCAR 17S, Ruger GP100 and SIG Sauer P365 had sold. Adam approved prices for the FN Five-seveN, the FN 509 Compact and Auntie Ange's first 11 purses.
- **Dec 16 (batch 3, branch `batch-3`):** the 3 guns were marked sold, the 2 guns and 11 purses were added, and items with more than one photo got a swipeable strip. 44 guns listed, 41 available, adding up to $33,955. 11 purses, adding up to $5,060.
- **Dec 16 (branch `purses-luxury`):** Adam picked a new look for Purses from three options: cool grey, black, Tenor Sans, square corners, photos without boxes, and the red GO-14 as the large lead bag. It replaced the blush and rose look. The Guns page did not change.
- **Dec 16 (branch `purse-cutouts`):** All 12 purse photos now sit on plain grey (223, 225, 227) with a soft shadow, in place of the dotted cloth. Only the background and a thin edge strip changed; stains and wear still show. The earlier photos are in git history at `f546685`.
- **Dec 16 (branch `gun-cutouts`):** All 49 gun photos now sit on the same plain grey (223, 225, 227) with a soft shadow. Only the background, a thin edge strip and the solid cover patches changed. Each shop also got its own address, `/guns` and `/purses`, through rewrites in `vercel.json`. Older `#` links still work. Prices and item data did not change.
- **Dec 16 (branch `catalog-polish`):** Smoother gun outlines, handguns at a matching size, `/guns` and `/purses` as their own files with their own titles and link previews (`tools/make-pages.py`, `og-purses.png`), light boxes while photos load, one SOLD mark per card, and a hover underline on purses. Prices and item data did not change.
- **Dec 16 (branch `contact-details`):** Guns now show a number to call or text, with Text and Call buttons on each gun still for sale. Purses say pickup in New Braunfels, Texas, or drop-off case by case. Prices and item data did not change.
- The next step is to get Uncle John's answers (docs/OPEN-QUESTIONS.md) and give Fable the prompt in docs/FABLE-PROMPT.md to make the site complete and comprehensive.

## Decisions (December 9, 2026)

1. **Guns are cash only, in person.** No PayPal for guns.
2. **The purse PayPal is for purses only.** Adam approved publishing it for purses only. The address is in config.json.
3. **Pushes to main for site content.** Adam approved pushing site content to main. Vercel is linked to GitHub, so a push to main goes live.
4. **Filter bar.** A filter bar was added for the guns: Brand, Caliber, Sort, model name search and a count.
5. **Repricing.** After the family said prices were too low, Flipping re-checked against new retail, used asking and used sold prices. Adam approved Flipping's opening prices. See docs/PRICING.md.
6. **Confirmed models from Uncle John's photos:**
   - Glock: a Glock 43 in 9mm, priced at $375.
   - Kimber: an Ultra CDP .45 ACP.
   - H&K: the full-size P30 .40.
   - Ruger 22/45 Lite: a Mark IV.

## Commit history on main

| Commit | Date and time (CT) | What changed |
| --- | --- | --- |
| e816d22 | Dec 8, 5:10 PM | Set gun asking prices, put Guns first, hide placeholder purses with a coming soon note |
| 7825c28 | Dec 9, 3:10 PM | Add 11 guns with approved prices and display photos, add gun filter bar, show purse PayPal |
| 4570989 | Dec 9, 5:57 PM | Update gun prices to TX market comps |
| 7e5527f | Dec 9, 6:12 PM | Glock is a 43 in 9mm, update price; name Kimber Ultra CDP .45 ACP and Ruger Mark IV 22/45 Lite |
| c535b21 | Dec 9, 6:16 PM | Add design handoff for restyle |
| b10f322 | Dec 9, 6:16 PM | Add redesign plan for Fable |
| c2564c3 | Dec 9, 6:28 PM | Restyle on the redesign-fable branch |
| 0150d15 | Dec 9, 6:37 PM | Add project context docs |
| 27937e6 | Dec 9, 6:57 PM | Mask a second marking on the Springfield XD-S display photo |
| e1aa3cc | Dec 9, 7:02 PM | Merge redesign-fable |
| 4a09364 | Dec 9, 7:16 PM | Shapeable fixes: one-row filter bar, quieter cards, motion and detail polish |
| 8613360 | Dec 9, 7:25 PM | Two shops: compact dark Guns page and a luxury Purses page |
| 806599a | Dec 9, 7:53 PM | Shop polish |
| 5e5bf5a | Dec 9, 8:26 PM | Purses: rose "Pay with PayPal" button |
| 1073211 | Dec 10, 6:08 PM | Add 21 long guns with display photos (long-guns branch) |
| df0ba21 | Dec 10, 6:15 PM | Set Aero Precision X15 caliber to .223 Wylde (long-guns branch) |
| 621f999 | Dec 10, 8:36 PM | Add 5 handguns with display photos (long-guns branch) |
| b8a1965 | Dec 11, 1:20 PM | Merge pull request #1 from adamtpang/long-guns: all 42 guns live |

The redesign-fable branch (c2564c3, Dec 9, 6:28 PM) had the restyle: sticky pill filters, cleaner cards, and a detail view with a gallery and shareable links. It was merged on Dec 9, 7:02 PM (e1aa3cc).

## Where to read more

See docs/README.md for the index of all project docs.
