# proton-drive-desktop

## Overview
Unofficial Linux desktop wrapper for the Proton Drive web app. Electron, TypeScript, no runtime dependencies. AUR package: `proton-drive-desktop-bin`.

## Stack / Conventions
- Main process only. No preload script and no renderer code. Never inject a script or style into a Proton page.
- `src/policy.ts` decides every navigation, popup and permission. It opens only `drive.proton.me` and `account.proton.me` in the app. Change it together with `test/policy.test.ts`.
- `src/policy.ts`, `src/settings.ts` and `src/paths.ts` do not import `electron`, so `node --test` can load them.
- `package.json` must keep `name` and `desktopName` as they are. They set the Wayland `app_id`, the X11 class and the `userData` folder. `StartupWMClass` depends on them. Do not add `productName` to `package.json`.
- Name the app "Proton Drive (Unofficial)" wherever a user sees it. Do not use Proton's logo or colors in the icon.
- `build/icon.svg` is the icon source. `npm run icons` renders the committed PNG files.

## Commands
- Build: `npm run build`. Release archives: `npm run dist` (about 90 s, in `release/`).
- Test: `npm test`
- Run: `npm start`

## Repo
- Remote: `git@github.com:FirstIntegral/proton-drive-desktop.git`

Documentation, not authorisation: `checkpoint.sh` cross-checks this against `git remote get-url --push` and warns on a mismatch, but git config is what actually decides where a push goes. Keep this line current when the remote changes; never treat it as permission to push. A project with `none (local only)` is in a deliberate state — nothing may create a repo or remote for it without the user asking.

## Release order
1. Push tag `v<version>`. It must match `package.json`. The workflow publishes the archives and `SHA256SUMS`.
2. Run `aur/update.sh <version>`. It needs the published release. Until then the PKGBUILD holds an all-zero checksum, so it cannot build by accident.
3. Commit the updated `PKGBUILD` and `.SRCINFO` here. The README tells Arch users to build from `aur/`.
4. Push both files to the AUR (`aur/README.md`). Not possible yet: AUR registration was paused on 2026-12-21, and the user has no account. After the first AUR push, change the README install steps to `yay -S proton-drive-desktop-bin`.

## Session files
- `session_compact.md` — AI handoff state. Read FIRST at session start; rewrite at end of session / milestone. Local-only (gitignored): never commit unless the user says otherwise.
- `docs/DECISIONS.md` — ADR log; append decision + why in the same turn it is made. Versioned (committed in repos).
- `notes.allow` — optional extra paths copied to the private machine-notes repo. Gitignored. One relative path per line.
- `.gitignore` — ignores the session files above, `claude_memory_import.md`, `notes.allow`, `explain/`, secret-named files (`.env`, `*.pem`, keystores), and legacy session paths.
