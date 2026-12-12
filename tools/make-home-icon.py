"""Make apple-touch-icon.png, the icon an iPhone shows when the site is saved to the home screen.

It matches favicon.svg: a white "J" on the same dark square. iPhones round the
corners themselves, so the square fills the whole image with no transparency.

Run from the repo root on Windows (it uses the Segoe UI font):

    python tools/make-home-icon.py
"""
from PIL import Image, ImageDraw, ImageFont

SIZE = 180
BG, INK = (29, 29, 31), (255, 255, 255)
BOLD = "C:/Windows/Fonts/segoeuib.ttf"
SCALE = 4  # draw large, then shrink, for smooth edges


def main():
    im = Image.new("RGB", (SIZE * SCALE, SIZE * SCALE), BG)
    d = ImageDraw.Draw(im)
    font = ImageFont.truetype(BOLD, 104 * SCALE)
    # Centre the letter by its drawn shape, not by the font's line box.
    left, top, right, bottom = d.textbbox((0, 0), "J", font=font)
    x = (SIZE * SCALE - (right - left)) / 2 - left
    y = (SIZE * SCALE - (bottom - top)) / 2 - top
    d.text((x, y), "J", font=font, fill=INK)
    im.resize((SIZE, SIZE), Image.LANCZOS).save("apple-touch-icon.png", optimize=True)
    print("apple-touch-icon.png written")


if __name__ == "__main__":
    main()
