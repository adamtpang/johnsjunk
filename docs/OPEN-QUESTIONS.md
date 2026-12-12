# John's Junk: open questions

Last updated: December 11, 2026. Times are Central Time (CT).

Current state: all 42 guns are live on https://johnsjunk.vercel.app (main at `b8a1965`, after PR #1 merged on December 11, 2026 at 1:20 PM CT). They add up to $36,805. The 4 example purses are hidden and say "Purses coming soon".

The questions below are the power-law ones: the few answers that change the site or the sale the most. Most are for Uncle John, to go through when he is home. Paste his answers into the [UNCLE JOHN ANSWERS] slot in docs/FABLE-PROMPT.md.

## Questions for Uncle John, most important first

### 1. Contact and pickup rules

1. What phone number or contact should buyers use? The site says "Contact: coming soon" while `gunsContact` in config.json is blank.
2. Should buyers call, text, or both?
3. Where do buyers meet you? (City or area only, for example "New Braunfels, Texas". Never a private street address.)
4. What days and times work for pickup?
5. Is cash the only payment for guns, paid in person? (This is the current rule.)
6. Will you do a bill of sale for each gun?

### 2. The gap to your estimate, and the guns not listed

Uncle John estimated the whole sale at about $45,000. The 42 listed guns add up to $36,805, a gap of $8,195 (about $8.2k).

7. Do you still have the FN Five-seveN? It is not listed because it has no photo. If yes, we need one zoomed-out photo to list it. Flipping's Texas asking price for it is $850.
8. Is the FN 509 FDE with TLR-4 a separate gun, or was it the FN FNX-45 Tactical counted twice? No FN 509 shows up in any of the photos. Flipping's Texas asking price for an FN 509 is $525 ($475 if not a Tactical).
9. Are there any other guns, or accessories sold on their own, that are not on the site yet?
10. Does your $45,000 estimate include the purses, or only the guns?

### 3. Custom SIG P320: factory Spectre Comp or your own build?

11. Is the custom SIG P320 with the ROMEO red dot, gold trigger and compensator a factory Spectre Comp, or did you build it yourself? It is listed at $950 as a factory Spectre Comp. If it is your own build, the price would be about $600.

### 4. Kimber Ultra CDP .45 ACP price

12. The Kimber is listed at $750. Since you paid $1,100 or more for it, do you want it listed at $950 with room to negotiate down to about $750, or kept at $750?

### 5. Price floors and bundles

13. Is there a lowest price you would accept for any gun, especially the 9 guns listed at $1,000 or more? (Floors stay private. They are not shown on the site.)
14. Are there any listed prices you want changed? Price changes need Adam's yes.
15. Would you give a discount to a buyer who takes more than one gun? If yes, how much?

### 6. Boxes, magazines, condition and round count

Most useful for the 9 guns listed at $1,000 or more:

| Gun | Listed price |
| --- | --- |
| Hill Country Rifles Custom 6.5 Creedmoor | $4,275 |
| FN SCAR 17S 7.62x51 | $3,200 |
| Staccato C2 | $2,050 |
| Springfield Armory M1A .308 | $2,025 |
| Desert Eagle .50 AE | $1,950 |
| Bergara B-14 HMR .308 | $1,580 |
| Ruger Red Label Over/Under 12 Gauge | $1,500 |
| Ruger Mini-14 A-Team Edition .223 | $1,500 |
| FN FNX-45 Tactical .45 ACP with red dot | $1,050 |

16. Which of these include the original box?
17. How many magazines come with each?
18. What condition is each one in, and about how many rounds has it fired?
19. Anything else included, such as cases, slings, extra barrels, choke tubes or paperwork?

Then the same questions for the rest of the guns, if he has time.

### 7. Missing calibers

20. What caliber is the plain black SIG Sauer P320?
21. What caliber is the Staccato C2?
22. What caliber is the custom SIG P320?

These 3 are the only listed guns with no `caliber` in items.json, so they do not show up when a buyer filters by caliber.

### 8. Scopes and optics

23. Please confirm every scope, red dot and optic stays with the gun it is on. (This is the current rule.)

## Question for Auntie Ange

24. Purse photos and prices, whenever she is ready. Purses are paid by PayPal to Auntie Ange.

## Question for Adam

25. Does the site stay as two shops (dark Guns page, light Purses page), or should it change? The Fable prompt keeps the current look unless you say otherwise.

## Already answered

- The Glock is a Glock 43 in 9mm ($375).
- The Kimber is an Ultra CDP .45 ACP. Its price is still open (question 12).
- The H&K is the full-size P30 .40.
- The Ruger 22/45 Lite is a Mark IV.
- The Aero Precision X15 is .223 Wylde.
- The Desert Eagle, FN FNX-45 Tactical, plain SIG P320, Staccato C2 and custom SIG P320 were found in Adam's iCloud shared album and are listed.
- The items are in New Braunfels, Texas.
- Guns are cash only, in person. Purses are paid by PayPal to Auntie Ange.
- Uncle John confirmed the Desert Eagle.
