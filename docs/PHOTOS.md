# John's Junk: photo rules and process

## Rules

1. **Serial numbers are masked on every published photo.**
2. **Serial numbers never appear in text, file names, alt text, commit messages or docs.**
3. **Zoomed-out photos are for display.** These are the photos on the site.
4. **Close-up photos are for comps only.** They help identify the model and price it. They are never published.
5. **Original, unedited gun photos are never committed to the repo.**
6. **Never add or replace a photo without masking it first.**

## Where the source photos live

The original photos from Uncle John are kept outside the repo, on Adam's PC (bubba):

- C:\Users\adamp\Aether\.deploy\johnsjunk-batch3-src\ (26 .jpg files, the later batch of 11 guns)
- C:\Users\adamp\Aether\.deploy\johnsjunk-gunphotos-src\ (10 .jpeg files, the earlier batch of 5 guns)

Do not commit these folders. Only the masked display copies go into the repo's `photos/` folder.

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

## What is on the site now

- 16 guns, each with a masked display photo in `photos/`.
- 5 of the guns also have a second display photo (`photoDetail`), shown as a small thumbnail under the main photo.
- The purse photos have not been added yet. The placeholder purses are hidden.

## Checklist before publishing a new gun photo

- [ ] It is a zoomed-out display photo, not a close-up.
- [ ] Every serial number is covered with a solid patch.
- [ ] The masked spots were checked zoomed in.
- [ ] The file name has no serial number.
- [ ] The alt text (the item name) has no serial number.
- [ ] The original photo stays outside the repo.
