#!/bin/sh
# Points the PKGBUILD at a published GitHub release and regenerates .SRCINFO.
# Usage: ./update.sh 0.1.0
set -eu
cd "$(dirname "$0")"
version=${1:?usage: ./update.sh <version>}

name=proton-drive-desktop
file=$name-$version-system-electron.tar.gz
sums=$(curl -fsSL "https://github.com/FirstIntegral/$name/releases/download/v$version/SHA256SUMS")
sum=$(printf '%s\n' "$sums" | awk -v file="$file" '$2 == file { print $1 }')
if [ "${#sum}" -ne 64 ]; then
  echo "SHA256SUMS of v$version has no entry for $file" >&2
  exit 1
fi

sed -i \
  -e "s/^pkgver=.*/pkgver=$version/" \
  -e 's/^pkgrel=.*/pkgrel=1/' \
  -e "s/^sha256sums=.*/sha256sums=('$sum')/" \
  -e '/^# Placeholder until/d' \
  PKGBUILD
makepkg --printsrcinfo > .SRCINFO
