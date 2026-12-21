# AUR package: `proton-drive-desktop-bin`

The package installs the `system-electron` archive from a GitHub release and runs it on Arch's `electron` package.

## Publish a version

Do this after the GitHub release exists.

```sh
cd aur
./update.sh 0.1.0        # sets pkgver and sha256sums, then writes .SRCINFO
makepkg -sf --cleanbuild # builds the package
sudo pacman -U proton-drive-desktop-bin-*.pkg.tar.zst
```

Start the app and check it. Then push `PKGBUILD` and `.SRCINFO` to the AUR:

```sh
git clone ssh://aur@aur.archlinux.org/proton-drive-desktop-bin.git /tmp/proton-drive-desktop-bin
cp PKGBUILD .SRCINFO /tmp/proton-drive-desktop-bin/
cd /tmp/proton-drive-desktop-bin
git add PKGBUILD .SRCINFO
git commit -m 'Update to 0.1.0'
git push
```

The first push creates the package. It needs an AUR account with your SSH public key in its profile.

If you edit `PKGBUILD` by hand, regenerate `.SRCINFO` and raise `pkgrel`:

```sh
makepkg --printsrcinfo > .SRCINFO
```
