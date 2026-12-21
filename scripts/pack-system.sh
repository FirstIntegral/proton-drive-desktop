#!/bin/sh
# Packs app.asar, the launcher and the desktop files, without Electron, for distributions that ship Electron.
# Run after electron-builder. The AUR package installs this archive.
set -eu
cd "$(dirname "$0")/.."

name=proton-drive-desktop
version=$(node -p 'require("./package.json").version')
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT

install -Dm755 "packaging/$name.sh" "$stage/usr/bin/$name"
install -Dm644 release/linux-unpacked/resources/app.asar "$stage/usr/lib/$name/app.asar"
install -Dm644 "packaging/$name.desktop" "$stage/usr/share/applications/$name.desktop"
install -Dm644 build/icon.svg "$stage/usr/share/icons/hicolor/scalable/apps/$name.svg"
for png in build/icons/*.png; do
  size=$(basename "$png" .png)
  install -Dm644 "$png" "$stage/usr/share/icons/hicolor/$size/apps/$name.png"
done
install -Dm644 LICENSE "$stage/LICENSE"

tar --sort=name --owner=0 --group=0 --numeric-owner --mtime=@0 \
  -C "$stage" -cf - LICENSE usr | gzip -n > "release/$name-$version-system-electron.tar.gz"
