# John's Junk: photo rules and process

Last updated: December 11, 2026.

## Rules

1. **Serial numbers are masked on every published photo.**
2. **Serial numbers never appear in text, file names, alt text, commit messages or docs.**
3. **Zoomed-out photos are for display.** These are the photos on the site.
4. **Close-up photos are for comps only.** They help identify the model and price it. They are never published.
5. **Display photos are upright,** with the gun right side up.
6. **Original, unedited gun photos are never committed to the repo.**
7. **Never add or replace a photo without masking it first.**

## Where the source photos live

The original photos are kept outside the repo, on Adam's PC (bubba) and in Adam's iCloud shared album. Earlier batches on bubba:

- C:\Users\adamp\Aether\.deploy\johnsjunk-batch3-src\ (26 .jpg files, the later batch of 11 guns)
- C:\Users\adamp\Aether\.deploy\johnsjunk-gunphotos-src\ (10 .jpeg files, the earlier batch of 5 guns)

The long guns and the 5 handguns added on December 10, 2026 came from Adam's iCloud shared album and chat photos. Working copies of those were kept on the agents' box, outside the repo.

Do not commit source photos. Only the masked display copies go into the repo's `photos/` folder.

## Masking process

This is how the display photos on the site were made, using Python and Pillow.

1. **Sort the photos.** Group the source photos by gun. Pick the zoomed-out shot for display. Set close-ups aside for comps.
2. **Rotate.** Turn the photo so the gun is right side up.
3. **Find every serial number.** Zoom in on the areas where serial numbers are stamped, such as the frame and slide. A coordinate grid was drawn over the zoomed crop to mark exactly where each serial number is.
4. **Cover each serial number.** Draw a solid dark rectangle (near black) over each one. A solid patch is used, not a blur, so nothing can be read back from it. Some guns needed more than one patch.
5. **Resize for the web.** Scale the photo down so the longest side is at most 1600 px.
6. **Save as JPEG.** Save at quality 80, optimized. Saving this way drops the photo's metadata, including any GPS location.
7. **Check the result.** Zoom in on each masked spot in the finished photo and compare it with the source to confirm the patch fully covers the serial number.
8. **Name and publish.** Give the file a short name with the gun model only, for example `photos/gun-sig-p365.jpg`, and point the item's `photo` field in `items.json` at it.
9. **Make the card copy.** Run `python tools/make-card-photos.py` from the repo root. It writes a 640 px wide copy of every item's `photo` into `photos/cards/`, under the same file name. The cards on the page load these small copies so a phone does not download a full-size photo per card; the detail view loads the full-size photo. A copy is a plain downscale of the masked display photo, so the patches stay in place. Commit the copy together with the photo.

## What is on the site now

- 44 guns are listed, and every one has a display photo in `photos/`.
- 5 of the original handguns also have a second display photo (`photoDetail`): Taurus G2C, Springfield XD-S, Ruger Mark II, Ruger Mark IV 22/45 Lite and Ruger GP100. That makes 49 gun photos on the site.
- Every photo has a 640 px wide card copy in `photos/cards/`, made by `tools/make-card-photos.py`. If a copy is missing, the card falls back to the full-size photo.
- The display photos are 4:3. The batch 3 photos (2 guns and 12 purse photos) are 1400x1050 with no EXIF.
- On December 11, 2026, a contact-sheet review of all 47 gun photos on main found every one upright, with solid patches visible where serial numbers are covered. The patches were checked zoomed in when each photo was made.
- On December 11, 2026, at Adam's request, 23 main photos were mirrored left to right so every gun on the cards points right: the 20 long guns other than the FN SCAR 17S, plus the SIG P320, the Staccato C2 and the custom SIG P320. A mirrored photo shows any lettering backwards and puts the controls, bolt handle and ejection port on the opposite side from the real gun. The 5 second photos (close-ups with readable lettering) were not mirrored. To undo, mirror the same 23 files again and rerun `python tools/make-card-photos.py`.
- On December 16, 2026, all 49 gun photos were cut out onto plain grey, and the markings were checked again zoomed in, including sights, scopes and lights. Check those for numbers too, not just the gun.
- The FN Five-seveN and FN 509 Compact photos have solid patches: on the Five-seveN over the slide sticker and a marking near the ejection port, on the FN 509 over a marking by the ejection port. On December 16 the FN 509 patch was made slightly larger to cover the edge of a barrel marking that still showed. Both guns already pointed right and were not mirrored.
- 11 purses have 12 display photos. The Idylle Elegie has two. The white Multicolore Alma photo arrived upside down and was rotated upright on December 16.
- The 4 example purses use `photos/placeholder-purses.svg` and are hidden.

## Still needed

- Nothing right now. Every listed item has at least one display photo.

## Checklist before publishing a new gun photo

- [ ] It is a zoomed-out display photo, not a close-up.
- [ ] It is upright, with the gun right side up.
- [ ] Every serial number is covered with a solid patch.
- [ ] The masked spots were checked zoomed in.
- [ ] The file name has no serial number.
- [ ] The alt text (the item name) has no serial number.
- [ ] The original photo stays outside the repo.
