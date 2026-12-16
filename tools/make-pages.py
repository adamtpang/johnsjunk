"""Make guns.html and purses.html from index.html.

Texts and posts read a link's title and picture straight from the page file,
so each shop needs its own file. Only the head and the starting colors differ.
Run this again after any edit to index.html:

    python tools/make-pages.py          write the two pages
    python tools/make-pages.py --check  only say whether they are up to date
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://johnsjunk.vercel.app"
OLD_TITLE = "John's Junk"
OLD_DESC = "Family items for sale in New Braunfels, Texas. Guns are cash only, in person."
OLD_ALT = "John's Junk. Family items for sale in New Braunfels, Texas."

PAGES = {
    "guns": {
        "title": "Guns | John's Junk",
        "desc": "Handguns, rifles and shotguns for sale in New Braunfels, Texas. Cash only, in person.",
        "image": "og.png",
        "alt": OLD_ALT,
        "color": "#09090b",
    },
    "purses": {
        "title": "Purses | John's Junk",
        "desc": "Pre-owned purses and wallets for sale. Pay with PayPal, pick up in New Braunfels, Texas.",
        "image": "og-purses.png",
        "alt": "Purses at John's Junk. Pre-owned purses and wallets.",
        "color": "#e9eaeb",
    },
}


def swap(html, old, new, count):
    found = html.count(old)
    if found != count:
        sys.exit(f"index.html changed: expected {count} of {old!r}, found {found}")
    return html.replace(old, new)


def build(shop, page):
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    html = swap(html, f"<title>{OLD_TITLE}</title>", f"<title>{page['title']}</title>", 1)
    html = swap(html, f'og:title" content="{OLD_TITLE}"', f'og:title" content="{page["title"]}"', 1)
    html = swap(html, f'content="{OLD_DESC}"', f'content="{page["desc"]}"', 2)
    html = swap(html, f'content="{OLD_ALT}"', f'content="{page["alt"]}"', 1)
    html = swap(html, f"{SITE}/og.png", f"{SITE}/{page['image']}", 1)
    html = swap(html, 'theme-color" content="#09090b"', f'theme-color" content="{page["color"]}"', 1)
    html = swap(html, '<body data-shop="guns">', f'<body data-shop="{shop}">', 1)
    note = "<!-- Made by tools/make-pages.py from index.html. Edit index.html, then run it again. -->\n"
    return html.replace("<!DOCTYPE html>\n", "<!DOCTYPE html>\n" + note, 1)


def main():
    stale = []
    for shop, page in PAGES.items():
        path, html = ROOT / f"{shop}.html", build(shop, page)
        if "--check" in sys.argv:
            if not path.exists() or path.read_text(encoding="utf-8") != html:
                stale.append(path.name)
        else:
            path.write_text(html, encoding="utf-8", newline="\n")
            print(path.name, "written")
    if "--check" in sys.argv:
        sys.exit("Out of date: " + ", ".join(stale) if stale else print("Pages are up to date"))


if __name__ == "__main__":
    main()
