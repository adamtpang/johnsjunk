"""Make og.png, the picture shown when the site link is shared in a text or post.

A plain dark card with the site name: no gun photo, because some apps restrict
gun imagery in link previews. 1200 x 630 is the size link previews expect.

Run from the repo root on Windows (it uses the Segoe UI font):

    python tools/make-link-preview.py
"""
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
BG, INK, MUTED = (9, 9, 11), (250, 250, 250), (161, 161, 170)
BOLD = "C:/Windows/Fonts/segoeuib.ttf"
REGULAR = "C:/Windows/Fonts/segoeui.ttf"
SCALE = 2  # draw at double size, then shrink, for smooth edges


def main():
    im = Image.new("RGB", (W * SCALE, H * SCALE), BG)
    d = ImageDraw.Draw(im)
    s = SCALE
    name_font = ImageFont.truetype(BOLD, 104 * s)
    mark_font = ImageFont.truetype(BOLD, 74 * s)
    line_font = ImageFont.truetype(REGULAR, 36 * s)

    name = "John's Junk"
    mark = 124 * s
    gap = 36 * s
    name_w = d.textlength(name, font=name_font)
    x = (W * s - (mark + gap + name_w)) / 2
    cy = 280 * s
    d.rounded_rectangle([x, cy - mark / 2, x + mark, cy + mark / 2], radius=30 * s, fill=INK)
    d.text((x + mark / 2, cy), "J", font=mark_font, fill=BG, anchor="mm")
    d.text((x + mark + gap, cy), name, font=name_font, fill=INK, anchor="lm")
    d.text((W * s / 2, 420 * s), "Family items for sale in New Braunfels, Texas", font=line_font, fill=MUTED, anchor="mm")

    im.resize((W, H), Image.LANCZOS).save("og.png", optimize=True)
    print("og.png written")


if __name__ == "__main__":
    main()
