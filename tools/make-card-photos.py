"""Make the small card-size copies of the display photos.

Every photo of an item in items.json (`photo`, `photoDetail` and each entry in the
`photos` list) gets a 640 px wide copy in photos/cards/, under the same file name. The cards on the page load these small
copies; the detail view loads the full-size photo. A copy is a plain downscale of
the display photo, so every serial-number patch stays exactly where it is.

Run from the repo root after adding or changing a display photo:

    python tools/make-card-photos.py
"""
import json
import os

from PIL import Image, ImageOps

WIDTH = 640
OUT = os.path.join("photos", "cards")


def main():
    os.makedirs(OUT, exist_ok=True)
    with open("items.json", encoding="utf-8") as f:
        items = json.load(f)
    sources = []
    for item in items:
        for src in [item.get("photo"), item.get("photoDetail")] + list(item.get("photos") or []):
            if src and src not in sources:
                sources.append(src)
    made = 0
    for src in sources:
        if not src.lower().endswith((".jpg", ".jpeg")):
            continue
        im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        height = round(im.height * WIDTH / im.width)
        small = im.resize((WIDTH, height), Image.LANCZOS)
        # Saving a fresh image writes no EXIF, so no location or camera data is kept.
        small.save(os.path.join(OUT, os.path.basename(src)), "JPEG", quality=72, optimize=True, progressive=True)
        made += 1
    print("card photos written:", made)


if __name__ == "__main__":
    main()
