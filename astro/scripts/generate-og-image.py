"""
Generates the single default Open Graph / Twitter share image
(public/images/og-image.png, 1200x630) used as the site-wide social
preview image for pages that don't supply a more specific content
image (see src/components/SEO.astro).

Built entirely from already-approved assets: the production logo
(public/mgtc-logo.png), the homepage hero photo
(src/assets/images/hero.png), and the site's existing CSS custom
property palette (src/styles/global.css). No new photography, no
AI-generated imagery, no invented claims — text content matches
copy already live elsewhere on the site (header brand-tag / homepage
title).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
LOGO_PATH = ROOT / "public" / "mgtc-logo.png"
HERO_PATH = ROOT / "src" / "assets" / "images" / "hero.png"
OUT_PATH = ROOT / "public" / "images" / "og-image.jpg"

W, H = 1200, 630

# From src/styles/global.css :root tokens.
NAVY = (11, 31, 51)  # --c-navy #0b1f33
NAVY_2 = (14, 39, 64)  # --c-navy-2 #0e2740
ORANGE = (242, 140, 40)  # --c-orange #f28c28
OFFWHITE = (248, 248, 245)  # --c-warm #f8f8f5
STEEL = (220, 227, 232)  # --c-lsteel #dce3e8

FONT_DIR = Path(r"C:\Windows\Fonts")


def font(path, size):
    return ImageFont.truetype(str(path), size)


def build():
    canvas = Image.new("RGB", (W, H), NAVY)

    # Right-hand photo panel, cropped from the hero photo and blended
    # into the navy background with a left-edge gradient so the left
    # two-thirds stays fully legible for text.
    panel_w = 620
    hero = Image.open(HERO_PATH).convert("RGB")
    side = min(hero.size)
    hero_sq = hero.crop((0, 0, side, side))
    panel = hero_sq.resize((panel_w, H), Image.LANCZOS)

    # Darken slightly for contrast, then composite with a horizontal
    # fade (opaque at the right edge, transparent into the navy at
    # the seam) so the join reads as an intentional gradient, not a hard cut.
    dark = Image.new("RGB", panel.size, (0, 0, 0))
    panel = Image.blend(panel, dark, 0.18)

    gradient = Image.new("L", (panel_w, 1), color=0)
    for x in range(panel_w):
        # 0 -> fully navy near the seam, 255 -> full photo toward the right edge
        t = x / panel_w
        fade = int(255 * min(1.0, t / 0.55))
        gradient.putpixel((x, 0), fade)
    gradient = gradient.resize((panel_w, H))

    canvas.paste(panel, (W - panel_w, 0), mask=gradient)

    # Soft navy vignette over the far right edge so the photo panel
    # doesn't compete with platform UI chrome that overlays this corner.
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    odraw = ImageDraw.Draw(overlay)
    odraw.rectangle([W - 90, 0, W, H], fill=(*NAVY, 70))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), overlay).convert("RGB")

    draw = ImageDraw.Draw(canvas)

    # Logo, top-left.
    logo = Image.open(LOGO_PATH).convert("RGBA")
    logo_w = 300
    logo_h = int(logo.height * (logo_w / logo.width))
    logo = logo.resize((logo_w, logo_h), Image.LANCZOS)
    canvas.paste(logo, (72, 64), mask=logo)

    # Thin orange rule under the logo lockup.
    rule_y = 64 + logo_h + 34
    draw.rectangle([72, rule_y, 72 + 64, rule_y + 4], fill=ORANGE)

    # Headline — matches the header's existing brand-tag copy
    # ("Material Handling & Warehouse Solutions") plus the approved
    # "Industrial Solutions — Kuwait" eyebrow copy from the homepage hero.
    f_head = font(FONT_DIR / "segoeuib.ttf", 54)
    f_sub = font(FONT_DIR / "segoeui.ttf", 30)
    f_mono = font(FONT_DIR / "consolab.ttf", 20)

    head_y = rule_y + 44
    draw.text((72, head_y), "Material Handling &", font=f_head, fill=OFFWHITE)
    draw.text((72, head_y + 66), "Warehouse Solutions", font=f_head, fill=OFFWHITE)

    draw.text((72, head_y + 66 + 78), "Industrial equipment, service, parts & systems", font=f_sub, fill=STEEL)

    # "Kuwait" accent line, mono, orange — echoes the header topbar / hero eyebrow treatment.
    kw_y = head_y + 66 + 78 + 56
    draw.text((72, kw_y), "MGTC", font=f_mono, fill=ORANGE)
    draw.text((72 + 92, kw_y), "\u2022", font=f_mono, fill=STEEL)
    draw.text((72 + 108, kw_y), "FAHAHEEL, KUWAIT", font=f_mono, fill=STEEL)

    canvas.save(OUT_PATH, "JPEG", quality=85, optimize=True)
    print(f"Wrote {OUT_PATH} ({OUT_PATH.stat().st_size/1024:.1f} KB, {canvas.size[0]}x{canvas.size[1]})")


if __name__ == "__main__":
    build()
