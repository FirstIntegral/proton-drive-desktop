<img src="build/icons/128x128.png" alt="" width="96">

# Proton Drive (Unofficial)

A small Linux desktop app for the [Proton Drive](https://drive.proton.me) web app, built with Electron.

> **Unofficial community wrapper, not affiliated with Proton AG.** Proton and Proton Drive are trademarks of Proton AG.

It opens the Proton Drive website in its own window. It does not sync folders or mount your drive.

## Features

- Runs natively on Wayland, and on X11.
- Tray icon with Show/Hide and Quit. "Close to tray" keeps the app running when you close the window.
- Remembers window size and maximized state. On X11 it also remembers position; Wayland does not let apps set it.
- Uploads through the system file dialog.
- Saves downloads to your Downloads folder and notifies you when they finish. Click the notification to show the file.
- Asks before you quit during a transfer.
- Optional hidden titlebar.

## Install

### Arch Linux and Omarchy

The package is not on the AUR yet, because the AUR has paused new account registration. Until then, build it from this
repository:

```sh
git clone https://github.com/FirstIntegral/proton-drive-desktop.git
cd proton-drive-desktop/aur
makepkg -si
```

This package runs on Arch's own `electron` package, so Chromium security updates arrive with your system updates.

### Other distributions

Download the `linux-x64` or `linux-arm64` archive and `SHA256SUMS` from the
[releases page](https://github.com/FirstIntegral/proton-drive-desktop/releases). For x64:

```sh
sha256sum -c --ignore-missing SHA256SUMS
tar -xzf proton-drive-desktop-*-linux-x64.tar.gz
./proton-drive-desktop-*-linux-x64/proton-drive-desktop
```

These archives include Electron. They do not update themselves, so install new releases when they appear.

## Shortcuts

Press <kbd>Alt</kbd> to show the menu bar. The tray menu has the same settings.

| Keys | Action |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>R</kbd> | Reload |
| <kbd>Ctrl</kbd>+<kbd>+</kbd> / <kbd>-</kbd> / <kbd>0</kbd> | Zoom in, out, reset |
| <kbd>Alt</kbd>+<kbd>←</kbd> / <kbd>→</kbd> / <kbd>Home</kbd> | Back, forward, Drive home |
| <kbd>F11</kbd> | Full screen |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>I</kbd> | Developer tools |
| <kbd>Ctrl</kbd>+<kbd>W</kbd> | Close the window |
| <kbd>Ctrl</kbd>+<kbd>Q</kbd> | Quit |

## Security and privacy

- Web pages run with `sandbox`, `contextIsolation` and `webSecurity` on, and `nodeIntegration` off.
- There is no preload script, and nothing is injected into any page. The app never sees your password or keys.
- Only `https://drive.proton.me` and `https://account.proton.me` open in the app. Other links open in your browser.
- Pages may show notifications, write to the clipboard, go full screen and save files you choose. Other permission requests, such as camera and location, are refused.
- The app has no telemetry.
- The app removes the `Electron` and app names from its user agent. Otherwise the website behaves as if it runs inside Proton's own desktop app.
- Your session is stored in `~/.config/proton-drive-desktop`, readable only by your user. It is not encrypted on disk. Delete that folder to remove all local data.

## Known limits

- Proton Docs and Sheets open in your browser, because they live on another Proton domain.
- Organization sign-in through an external identity provider does not work, because the provider's page opens in your browser.

## Build from source

You need Node.js 24 or later.

```sh
git clone https://github.com/FirstIntegral/proton-drive-desktop.git
cd proton-drive-desktop
npm ci
npm start       # build and run
npm test        # type check and unit tests
npm run dist    # write release archives to release/
```

To release, set the version with `npm version <version>` and push the tag it creates. GitHub Actions builds the archives and
publishes them with `SHA256SUMS`. Then update the AUR package: see [aur/README.md](aur/README.md).

## License

[MIT](LICENSE)
