#!/bin/bash
# Regenerate every web brand asset in public/ from the master logo.
#
#   brand/wisaw-logo.png  master artwork, full-bleed navy tile (never referenced by page code)
#   favicon set           feathered emblem, the form that reads at 16px
#   wisaw-mark-192.webp   transparent flat mark at 4x the 48px header icon
#   apple-touch, mstile,
#   android-chrome, logo* full-bleed tile, opaque app-icon family
#   safari-pinned-tab.svg flat mark, monochrome template for Safari
#
# Same derivation as the expo repo's assets/brand/build-brand-assets.sh, so web
# and apps stay on one brand source. Requires ImageMagick 7 and cwebp. Run from
# the repo root:
#   bash brand/build-web-brand-assets.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
M="$ROOT/brand/wisaw-logo.png"
B="$ROOT/brand"
P="$ROOT/public"
WORK="$(mktemp -d -t wisaw-brand-web)"
trap 'rm -rf "$WORK"' EXIT

# Soft-edged badge: feather the tile's alpha to nothing just inside its own
# rounded corners so small-size uses blend into any background instead of
# showing a hard box seam. The mask must be written out as a matte-free
# grayscale file first -- an inline gradient carries an opaque matte, which
# CopyOpacity then copies as "fully opaque" and ImageMagick discards alpha.
magick -size 1254x1254 xc:black \
  -fill white -draw "roundrectangle 36,36 1217,1217 190,190" \
  -alpha off -blur 0x38 "$WORK/mask.png"
magick "$M" "$WORK/mask.png" -compose CopyOpacity -composite -depth 8 "$WORK/emblem.png"

webp() { cwebp -quiet "$1" -o "$2"; }

# Favicon set from the feathered emblem; color-type 6 keeps TrueColorAlpha so
# the flat brand coral is not quantised away at small sizes.
magick "$WORK/emblem.png" -resize 16x16 -define png:color-type=6 -depth 8 "$P/favicon-16x16.png"
magick "$WORK/emblem.png" -resize 32x32 -define png:color-type=6 -depth 8 "$P/favicon-32x32.png"
webp "$P/favicon-16x16.png" "$P/favicon-16x16.webp"
webp "$P/favicon-32x32.png" "$P/favicon-32x32.webp"
magick "$P/favicon-16x16.png" "$P/favicon-32x32.png" "$P/favicon.ico"

# Header and served first-frame icon: the flat transparent mark at 4x the
# rendered 48px. Transparent, not the navy tile, so the icon box's own
# theme-aware background shows through and the coral reads in light and dark.
magick -background none "$B/wisaw-mark.svg" -resize 192x192 -depth 8 "$WORK/mark-192.png"
webp "$WORK/mark-192.png" "$P/wisaw-mark-192.webp"

# Opaque app-icon family from the full-bleed tile.
magick "$M" -resize 180x180 -alpha off -depth 8 "$P/apple-touch-icon.png"
webp "$P/apple-touch-icon.png" "$P/apple-touch-icon.webp"
magick "$M" -resize 150x150 -alpha off -depth 8 "$P/mstile-150x150.png"
webp "$P/mstile-150x150.png" "$P/mstile-150x150.webp"
magick "$M" -resize 192x192 -alpha off -depth 8 "$P/android-chrome-192x192.png"
webp "$P/android-chrome-192x192.png" "$P/android-chrome-192x192.webp"
magick "$M" -resize 256x256 -alpha off -depth 8 "$WORK/chrome-256.png"
webp "$WORK/chrome-256.png" "$P/android-chrome-256x256.webp"
magick "$M" -resize 512x512 -alpha off -depth 8 "$P/android-chrome-512x512.png"
webp "$P/android-chrome-512x512.png" "$P/android-chrome-512x512.webp"
# Photo-fallback placeholders on the feed double as brand art; keep in sync.
cp "$P/android-chrome-192x192.png" "$P/logo192.png"
cp "$P/android-chrome-512x512.png" "$P/logo512.png"

# Safari pinned tab: the flat mark, which Safari tints with the link's color.
cp "$B/wisaw-mark.svg" "$P/safari-pinned-tab.svg"