"""Builds the logo and favicon set from the official Octopusbot logo PNG
(tools/brand/source/octopusbot-logo-white.png, taken from octopusbotai.com).
The logo is only resized and cropped, never redrawn.
Usage: python tools/brand/make_icons.py
"""
import pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "tools/brand/source/octopusbot-logo-white.png"
PUB = ROOT / "public"
NAVY = (7, 31, 69, 255)  # --c-navy-900

logo = Image.open(SRC).convert("RGBA")
logo = logo.crop(logo.getbbox())

# Header logo (white wordmark, for navy backgrounds). 2x the 36 px display height.
h = 80
w = round(logo.width * h / logo.height)
lg = logo.resize((w, h), Image.LANCZOS)
lg.save(PUB / "brand/octopusbot-logo-white.png", optimize=True)
lg.save(PUB / "brand/octopusbot-logo-white.webp", quality=92, method=6)
print("logo", w, "x", h)

# The mark is the coloured symbol on the left (columns 0 to 1228 of the source).
mark = logo.crop((0, 0, 1228, logo.height))
mark = mark.crop(mark.getbbox())

def square(size, pad, bg=None):
    canvas = Image.new("RGBA", (size, size), bg or (0, 0, 0, 0))
    inner = size - 2 * pad
    m = mark.copy(); m.thumbnail((inner, inner), Image.LANCZOS)
    canvas.alpha_composite(m, ((size - m.width) // 2, (size - m.height) // 2))
    return canvas

square(512, 0).save(PUB / "brand/octopusbot-mark-512.png", optimize=True)  # not octopusbot-mark.png: that is the shared site frame's copy
square(32, 1).save(PUB / "favicon-32.png", optimize=True)
square(256, 8).save(PUB / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
square(180, 28, NAVY).convert("RGB").save(PUB / "apple-touch-icon.png", optimize=True)
square(192, 30, NAVY).save(PUB / "icon-192.png", optimize=True)
square(512, 80, NAVY).save(PUB / "icon-512.png", optimize=True)
print("icons done")
