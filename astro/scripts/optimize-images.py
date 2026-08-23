"""
Generates responsive WebP/AVIF/PNG delivery variants from the archived
original PNGs in src/assets/images/ into public/images/optimized/.

The originals are never modified or deleted — this script only reads
them. Most source images in this project are square 1024x1024 photos,
but this isn't a hard requirement (e.g. the 5:4 hero carousel photos) —
every resize is height-scaled from the source's own aspect ratio, so a
square source still lands on square variants and a non-square source
is never stretched or force-cropped to square.
"""
import os
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src" / "assets" / "images"
OUT_DIR = ROOT / "public" / "images" / "optimized"
OUT_DIR.mkdir(parents=True, exist_ok=True)

WIDTHS = [640, 960]
WEBP_QUALITY = 82
AVIF_QUALITY = 55  # AVIF's quality scale is not directly comparable to JPEG/WebP; 55 is visually close to webp q82 for this content
PNG_FALLBACK_WIDTH = 640  # PNG fallback only matters for the small share of
# browsers/tools that support neither AVIF nor WebP (virtually none in
# 2026) — a single, more modestly sized fallback keeps the build artifact
# reasonable without affecting what real visitors actually receive.

report = []

for src_path in sorted(SRC_DIR.glob("*.png")):
    name = src_path.stem
    im = Image.open(src_path).convert("RGB")
    orig_w, orig_h = im.size
    orig_size = src_path.stat().st_size

    variant_sizes = {}

    for w in WIDTHS:
        h = round(w * orig_h / orig_w)
        resized = im.resize((w, h), Image.LANCZOS)

        webp_path = OUT_DIR / f"{name}-{w}.webp"
        resized.save(webp_path, "WEBP", quality=WEBP_QUALITY, method=6)
        variant_sizes[webp_path.name] = webp_path.stat().st_size

        avif_path = OUT_DIR / f"{name}-{w}.avif"
        resized.save(avif_path, "AVIF", quality=AVIF_QUALITY)
        variant_sizes[avif_path.name] = avif_path.stat().st_size

    # PNG fallback: downsized to PNG_FALLBACK_WIDTH (still lossless/no
    # visible quality loss from the source at that resolution) and
    # optimized — used only by <picture>'s final <img> fallback for
    # browsers that support neither AVIF nor WebP source.
    fallback_h = round(PNG_FALLBACK_WIDTH * orig_h / orig_w)
    fallback = im.resize((PNG_FALLBACK_WIDTH, fallback_h), Image.LANCZOS)
    png_path = OUT_DIR / f"{name}-{PNG_FALLBACK_WIDTH}.png"
    fallback.save(png_path, "PNG", optimize=True)
    variant_sizes[png_path.name] = png_path.stat().st_size

    total_variants = sum(variant_sizes.values())
    report.append((name, orig_size, total_variants, variant_sizes))

# ---- report ----
total_orig = sum(r[1] for r in report)
total_new = sum(r[2] for r in report)
print(f"{'image':45s} {'orig(PNG)':>12s} {'all variants':>14s}")
for name, orig, new, _ in report:
    print(f"{name:45s} {orig/1024:9.1f} KB {new/1024:11.1f} KB")
print("-" * 75)
print(f"{'TOTAL':45s} {total_orig/1024/1024:9.2f} MB {total_new/1024/1024:11.2f} MB")
print(f"Reduction (build-artifact size, all variants combined): {100*(1-total_new/total_orig):.1f}%")

# Typical per-visitor payload: one AVIF (or WebP) at one responsive
# width — usually the smallest applicable webp/avif file, not the sum.
smallest_per_image = [min(v for k, v in variants.items() if k.endswith(("640.webp", "640.avif"))) for _, _, _, variants in report]
print(f"\nTypical single-image transfer (smallest AVIF/WebP @640w) range: "
      f"{min(smallest_per_image)/1024:.1f}KB - {max(smallest_per_image)/1024:.1f}KB per image")
