# Bugs and fixes

## 2026-12-04 · App crashed when leaving Home
- **Symptom:** every screen after Home rendered blank; console: `destroy is not a function`.
- **Cause:** `useEffect(() => end.current?.scrollIntoView(...))` returned a value. In this Chromium `scrollIntoView` returns a Promise, so React got a Promise as the cleanup function.
- **Fix:** all effects use block bodies `useEffect(() => { ... })`, so they return nothing.
- **Guard:** `scripts/smoke-routes.js` visits every route and fails on errors or blank screens.

## 2026-12-04 · Installer build failed inside OneDrive
- **Symptom:** `npm run dist:win` failed: NSIS `File: "...OmniDot Setup 1.0.0.__uninstaller.exe" -> no files found`, `Error in macro installApplicationFiles`.
- **Cause:** (confirmed in Session 4) Defender **Controlled Folder Access** protects `OneDrive\Documents`. electron-builder runs the setup stub to write the uninstaller into `release/`, and CFA blocked it (event 1123).
- **Fix:** `directories.output` is now `${env.LOCALAPPDATA}/OmniDot-release`, so `npm run dist:win` works with no flags.
- **Guard:** the default build output is outside protected folders.

## 2026-12-04 · "Defender blocks OmniDot from starting"
- **Symptom:** Windows says OmniDot is unsafe and will not start it.
- **Cause:** not a virus detection. Defender scans (local + cloud) of the installer and app find no threats, and the Defender log has no 1116/1117 detections. The warning is **SmartScreen**: the installer is unsigned and new, so it has no reputation ("unrecognized app"). Running it from `Documents`/`Desktop` also hits Controlled Folder Access (1123). A silent install from a normal folder installs and launches with zero blocks.
- **Fix:** v1.0.1 README and release notes explain "More info → Run anyway" and give the SHA-256. The real fix is code signing (for example Azure Artifact Signing via electron-builder `win.azureSignOptions`); needs the owner's account.
- **Guard:** release checklist in [[Architecture]] includes the Defender scan and hash.

## 2026-12-04 · "I opened the app and 5 bots were working"
- **Symptom:** a fresh install showed five Dots, two "Working", running tasks, approvals and activity.
- **Cause:** the Phase 0 preview data in `src/data.ts` was a scripted demo, shown to every user.
- **Fix:** the defaults are now a fresh workspace: Omni only (idle), no tasks, goals, routines, approvals or events, and a short greeting in chat. Users create their own bots.
- **Guard:** Home says "Nothing is running" and Stop all lists only what really runs. Projects, Memory and Connections still show demo entries.

## 2026-12-04 · MCP tool errors came back as "Script failed to execute"
- **Cause:** Electron's `executeJavaScript` hides the message of an error thrown in the page.
- **Fix:** the injected call catches the error in the page and returns `{ error }`; the server sends it as an `isError` tool result.
