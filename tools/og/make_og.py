"""Builds the 1200 x 630 link-preview images (Open Graph) for every page into public/og/.
Re-run after adding or renaming a video:  python tools/og/make_og.py
Pages without their own image fall back to public/og/default.png automatically.
"""
import pathlib, re
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "public/og"
POSTERS = ROOT / "src/assets/posters"
FONT = ROOT / "node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2"
LOGO = ROOT / "tools/brand/source/octopusbot-logo-white.png"
W, H = 1200, 630
NAVY = (4, 21, 47)
GREEN = (0, 247, 184)

def font(size, weight):
    f = ImageFont.truetype(str(FONT), size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f

def wrap(draw, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= width:
            cur = t
        else:
            lines.append(cur); cur = w
    lines.append(cur)
    return lines

def rounded(img, r):
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, *img.size), r, fill=255)
    out = img.convert("RGBA"); out.putalpha(mask)
    return out

def base():
    im = Image.new("RGBA", (W, H), NAVY + (255,))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse((760, -320, 1500, 420), fill=(0, 247, 184, 70))
    g.ellipse((-260, 380, 300, 900), fill=(0, 251, 251, 40))
    im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(120)))
    logo = Image.open(LOGO).convert("RGBA")
    logo = logo.crop(logo.getbbox())
    lh = 46
    logo = logo.resize((round(logo.width * lh / logo.height), lh), Image.LANCZOS)
    im.alpha_composite(logo, (64, 56))
    d = ImageDraw.Draw(im)
    d.line((64 + logo.width + 18, 60, 64 + logo.width + 18, 98), fill=(255, 255, 255, 90), width=2)
    d.text((64 + logo.width + 36, 62), "OctoFarm guide", font=font(30, 600), fill=(255, 255, 255, 220))
    return im

def card(kicker, title, sub, poster=None, out=None):
    im = base()
    d = ImageDraw.Draw(im)
    text_w = 600 if poster else 1000
    if poster:
        p = Image.open(POSTERS / poster).convert("RGB")
        p = p.resize((560, round(560 * p.height / p.width)), Image.LANCZOS)
        shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(shadow).rounded_rectangle((690, 205, 690 + p.width, 205 + p.height), 22, fill=(0, 0, 0, 150))
        im.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(24)))
        im.alpha_composite(rounded(p, 20), (680, 190))
    y = 170
    d.text((64, y), kicker.upper(), font=font(26, 750), fill=GREEN)
    y += 50
    size = 64
    while True:
        f = font(size, 800)
        lines = wrap(d, title, f, text_w)
        if len(lines) <= 3 or size <= 44:
            break
        size -= 4
    for line in lines[:4]:
        d.text((64, y), line, font=f, fill=(255, 255, 255))
        y += int(size * 1.12)
    if sub:
        y += 18
        fs = font(28, 500)
        for line in wrap(d, sub, fs, text_w)[:3]:
            d.text((64, y), line, font=fs, fill=(205, 218, 238))
            y += 38
    d.rectangle((0, H - 10, W, H), fill=GREEN)
    out.parent.mkdir(parents=True, exist_ok=True)
    im.convert("RGB").save(out, optimize=True)

def fm(path):
    txt = path.read_text(encoding="utf-8")
    get = lambda k: (re.search(rf'^{k}: "?(.*?)"?\s*$', txt, re.M) or [None, ""])[1]
    return get

products = {}
for p in sorted((ROOT / "src/content/products").glob("*.md")):
    g = fm(p)
    products[p.stem] = g("title")
    card("OctoFarm guide", f"{g('title')} how-to videos", g("tagline"), g("poster"), OUT / f"{p.stem}.png")

n = 0
for v in sorted((ROOT / "src/content/videos").rglob("*.md")):
    g = fm(v)
    card(f"{products[g('product')]} · Video {g('number')} · {g('duration')}", g("title"), None, g("poster"), OUT / g("product") / f"{g('slug')}.png")
    n += 1

card("Demo data", "Worked example: reading a yield review", "Forecast, sensitivity, CV accuracy and parameter selection, explained on a made-up Demo Farm.", "farm-09-yield-estimates.jpg", OUT / "worked-example.png")
card("OctoFarm guide", "Common questions", "Accounts, free trials, pins, forecast updates, yield data, privacy and getting help.", None, OUT / "faq.png")
card("OctoFarm guide", "Glossary", "Plain-English meanings of decile, NDVI, WUE, DSE, carryover, Delta T and more.", None, OUT / "glossary.png")
card("OctoFarm guide", "Get help", "Watch the video for your page, then the technical support video, then email customers@octopusbot.com.au.", None, OUT / "help.png")
card("OctoFarm guide", "All 30 how-to videos", "Farm Dashboard, Water Dashboard and Pasture & Livestock in one list.", "hero-farm-water-data.jpg", OUT / "videos.png")
card("OctoFarm guide", "Every how-to video, in plain English, in one place.", "Farm Dashboard, Water Dashboard and Pasture & Livestock.", "home-farm-weather.jpg", OUT / "default.png")
print("og images:", n, "videos +", len(products), "products + 2")
