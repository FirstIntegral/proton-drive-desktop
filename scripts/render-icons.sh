#!/bin/sh
# Renders build/icon.svg to the committed PNG files. Needs rsvg-convert (librsvg).
set -eu
cd "$(dirname "$0")/.."
for size in 16 24 32 48 64 128 256 512; do
  rsvg-convert -w "$size" -h "$size" build/icon.svg -o "build/icons/${size}x${size}.png"
done
cp build/icons/128x128.png static/icon.png
