# Decisions & Rationale (ADRs)

Append an entry (date + decision + why + rejected alternatives) in the same turn a meaningful choice is made.

## 2026-12-21 Names
- App, command and folder: `proton-drive-desktop`. AUR package: `proton-drive-desktop-bin`, chosen by the user. Neither name existed on the AUR on this date. The package provides and conflicts with `proton-drive-desktop`.

## 2026-12-21 The AUR package runs on the system Electron
- The release has a small `system-electron` archive with `app.asar`, the launcher, the desktop file and the icons. The PKGBUILD installs it and depends on `electron`.
- Why: Arch updates Chromium with the system. A bundled copy stays vulnerable until this project makes a release. The download is 32 KB, not 119 MB.
- Rejected: installing the bundled `linux-x64` archive. It stays available for other distributions.
- `xdg-utils` is a hard dependency. Electron needs `xdg-open` for external links, and Arch lists it as optional for Electron.

## 2026-12-21 Two origins in the app, everything else in the browser
- Only `https://drive.proton.me` and `https://account.proton.me` open in the app, as the brief asks. Other `http`, `https` and `mailto` links go to the browser. Every other scheme is dropped.
- Cost: Proton Docs (`docs.proton.me`) and external identity providers open in the browser. The README lists both.
- Rejected: all of `*.proton.me`. The brief names two hosts, and the smaller list is easier to reason about.

## 2026-12-21 The user agent has no Electron or app token
- Proton's web bundle tests the user agent with `/electron/i`. A match turns on code for Proton's own desktop apps.
- Rejected: the default user agent, because this app is not one of those.

## 2026-12-21 Downloads go straight to the Downloads folder
- A taken name gets a number, as in a browser. A notification reports the result.
- Rejected: a save dialog for each file. It interrupts downloads of several files.

## 2026-12-21 Confirm before unload
- Electron cancels a close without a message when a page blocks unload. Proton Drive does that during transfers. The app shows a Stay/Leave dialog. "Stay" also clears the quit flag, so that "Close to tray" keeps working.

## 2026-12-21 Spellcheck is off
- Chromium downloads its dictionaries from a Google server.

## 2026-12-21 `--ozone-platform-hint=auto` stays in the launcher
- The brief asks for it. The app also ran natively on Wayland without it, on Electron 44. It is there for older versions.

## 2026-12-21 Electron 44 for the bundled archives
- It is the version that Arch's `electron` package uses today, so both kinds of install run the same major version. npm already has 45.

## 2026-12-21 Icon: a cloud with a keyhole on teal
- It reads as private storage and stays clear at 16 px.
- Rejected: a folder or purple, because Proton Drive's own icon has both. Stacked layers and a cloud over a disk lost their shape in the tray size.

## 2026-12-21 Icon: an outlined cloud with an amber arrow on a dark tile
- Replaces the cloud with a keyhole, which the user found ugly. The user took this one from four candidates.
- Proton's own icon stays out of the public app. It is their trademark, and the brief asks for an icon that is clearly unofficial.
- Rejected: layered clouds without a tile, a 3D box, and a cloud on a drive.
