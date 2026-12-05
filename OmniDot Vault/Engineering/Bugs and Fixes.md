# Bugs and fixes

## 2026-12-04 · App crashed when leaving Home
- **Symptom:** every screen after Home rendered blank; console: `destroy is not a function`.
- **Cause:** `useEffect(() => end.current?.scrollIntoView(...))` returned a value. In this Chromium `scrollIntoView` returns a Promise, so React got a Promise as the cleanup function.
- **Fix:** all effects use block bodies `useEffect(() => { ... })`, so they return nothing.
- **Guard:** `scripts/smoke-routes.js` visits every route and fails on errors or blank screens.

## 2026-12-04 · Installer build failed inside OneDrive
- **Symptom:** `npm run dist:win` failed: NSIS `File: "...OmniDot Setup 1.0.0.__uninstaller.exe" -> no files found`, `Error in macro installApplicationFiles`.
- **Cause:** the project sits in a OneDrive-synced folder; the temporary uninstaller exe written to `release/` vanished (sync/antivirus) before NSIS packed it.
- **Fix:** build to a folder outside OneDrive: `npx electron-builder --win -c.directories.output="%TEMP%\omnidot-release"`.
- **Guard:** Architecture notes say to build releases outside OneDrive.
