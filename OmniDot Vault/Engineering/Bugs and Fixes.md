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

## 2026-12-04 · First goal disappeared
- **Bug.** Home and Welcome opened Chat with an empty composer after a user entered a goal.
- **Cause.** The goal lived in the screen that navigation unmounted.
- **Fix.** Both entry points pass the trimmed text to the shared draft. The user can revise it and press Send.
- **Guard.** Exercise both entry points, check the exact text in Chat and verify Send clears the draft.

## 2026-12-04 · Specialist controls disagreed across screens
- **Bug.** Leaving Team reset Pause. A saved profile could only be removed by changing app data.
- **Cause.** Pause used a screen-local map. The shared store only supported creation and model changes.
- **Fix.** Team edits and pauses the saved specialist. Both UI and MCP deletion use one confirmation dialog. A stale window detects a changed stored list before saving.
- **Guard.** Reload a paused specialist, compare its ID and status with MCP, then test cancellation and confirmed deletion. The route smoke script checks protected and missing input. A stale-tab check verified that pausing a deleted profile leaves storage intact.

## 2026-12-04 · Model setup implied a live connection
- **Bug.** A discarded key made a provider appear ready. Changing Omni’s model also reset on reload.
- **Cause.** Provider readiness was screen state, and the existing bot storage excludes the coordinator.
- **Fix.** Models describes a preview catalog and saves chat and coordinator preferences separately. Chat explains its placeholder reply.
- **Guard.** Set different models for chat, Omni and a specialist, reload and verify each selection.

## 2026-12-04 · Projects assumed sample data
- **Bug.** Removing the preview projects could prevent the screen from rendering.
- **Cause.** Selection read the first ID unconditionally and looked up details without checking for a match.
- **Fix.** Projects renders an empty state before reading project-specific data.
- **Guard.** Verified the route with its in-memory project list emptied in a disposable browser profile.

## 2026-12-05 · Specialist writes and storage failures

- Two tabs could both acknowledge a create after reading the same list and retain only one bot. The store now serializes the comparison and write. A stale tab reports a conflict. An open Team editor also rejects a save if MCP changed the profile underneath it.
- Invalid JSON, a non-array list or a malformed entry could blank the app. Startup validates the complete list, explains the failure and preserves the original bytes. Missing data still starts with Omni alone.
- Writing the assistant name on mount could crash a full profile before the user reached Team. Name, onboarding and chat preference writes now report failure and preserve the prior state. Unknown chat and coordinator preferences fall back to the default. An older specialist model remains visible and survives an unrelated edit.
- Reading bot storage inside a ref initializer repeated the read on every app render. The initial snapshot now comes from the same read that loads the profiles. Typing twenty characters in Chat went from forty profile reads to zero in development Strict Mode at both widths.
- **Guards.** The browser checks overlap two real tabs, edit while a model change lands, inject failed writes, load malformed records, compare Team, Models and tool output, and count reads during typing.

## 2026-12-05 · Canceled requests and keyboard navigation

- A disconnected MCP client left an actionable deletion dialog and blocked later requests. The main process now withdraws its own pending request. Curl checks cover Escape, overlap, disconnect, disconnect while a confirmed write waits, and successful deletion.
- The skip link replaced the hash route with `#main`. It now focuses the main landmark on the current route. A native mobile menu dialog keeps background page controls out of the tab order and returns focus to More on Escape. Team focuses Create bot after React removes a confirmed deletion dialog.
- **Guards.** The production-browser checks use Tab, Enter and Escape, verify the hash and active element, and check focus after both canceled and confirmed deletion.

## 2026-12-05 · Update tests read the wrong profile

- **Symptom.** After an in-app update, the test specialist seemed gone and the assistant had a different name.
- **Cause.** Packaged test builds kept the internal name `omnidot`, so they shared the real `%APPDATA%\OmniDot` profile. Programs started from the Claude desktop app also see a private, virtualized copy of `%APPDATA%` (MSIX). The NSIS installer relaunches the app through Explorer, outside that copy. So the test and the relaunched app read two different profiles. The product was fine: the same name keeps the same profile across versions.
- **Fix.** Test builds set `extraMetadata.name` and `productName` to their own name, and every launch and install goes through Explorer. Real-state checks read the registry and folders from outside the container. The real profile was checked and left unchanged. The `.updaterId` file the test run created there was removed.
- **Guard.** The Session 9 test steps are in [[2026-12-05 Session 9]]. Never run update tests with the real `appId` or name.


## 2026-12-05 · Cross-platform release pitfalls (Session 10)
- **macOS icon too small.** `electron/icon.png` was 256×256; electron-builder needs ≥512 px for the `.icns`. **Fix:** re-rendered `public/favicon.svg` at 1024 px with Electron offscreen rendering. **Guard:** `npm run test:release` fails below 512 px.
- **PR builds skipped macOS signing.** electron-builder skips all code signing on pull-request builds ("Current build is a part of pull request"), so the ad-hoc signature that tag builds apply was never exercised before a release. **Fix:** `CSC_FOR_PULL_REQUEST: true` in the workflow. **Guard:** the macOS smoke step runs `codesign --verify --deep --strict` and prints `Signature=adhoc`.
- **Self-update can't work on unsigned macOS, .deb or .rpm.** Squirrel.Mac rejects apps without a Developer ID; electron-updater's Deb/Rpm updaters would ask for a root password at quit to install an unsigned package. **Fix:** those installs get manual mode (check + open the release page). **Guard:** `manualHint` cases in `scripts/release.test.cjs`; CI prints `TeamIdentifier=not set` for unsigned macOS builds.
- **Release file names.** GitHub turns spaces in uploaded names into dots, but `latest.yml` uses dashes, so the default `OmniDot Setup <v>.exe` only matched after a manual rename. **Fix:** `nsis.artifactName` = `${productName}-Setup-${version}.${ext}`. **Guard:** `scripts/release-assets.cjs` checks every feed points at an uploaded file before publishing.
- **Smoke checks could pass on the wrong app.** A copy left running on port 7457 would answer the next check. **Fix:** `scripts/smoke-packaged.cjs` refuses a busy port and stops the whole process group (the AppImage runtime starts the app as a child).

## 2026-12-05 · PR #6 review (Session 12)
- **Wrong Claude model IDs.** The catalog showed Claude 5.5 but sent `claude-*-4-5` to the API. **Fix:** `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5` in `electron/ai-providers.cjs` and `src/data.ts`. **Guard:** change both catalogs together.
- **Readable keys without a keychain.** With no `safeStorage`, keys were saved as base64. **Fix:** saving refuses. **Guard:** test "credential store refuses to save an API key without OS encryption".
- **Gemini key in the URL.** `?key=` ends up in proxy and server logs. **Fix:** `x-goog-api-key` header. **Guard:** the provider test asserts the key is not in the URL.
- **Hangs.** No timeout on key checks or chats, and the Save dialog can't close while saving. **Fix:** 15 s for checks, 2 min for chats (`AbortSignal.timeout`). **Guard:** test "verifyProviderApi times out instead of hanging".
- **Reply in the wrong thread.** Chat keeps one component across threads, so a late reply landed in the next thread. **Fix:** a reply checks the thread it was sent from.
- **"Connected" with only a subscription.** A web sign-in can't power chat in OmniDot. **Fix:** the card shows "Web session" and says chat needs an API key.

## 2026-12-05 · v1.1.0 audit (Session 13)
- **Roblox setup text on fresh installs.** Welcome's goal placeholder read "Help me plan updates for my Roblox game", and sample memories, projects, connections (GitHub `donut-studio`), approvals history and the Cloud computer view described the owner's Donut Clicker game. *Cause:* personal preview data shipped as app data. *Fix:* neutral placeholder; empty memories/projects/history; connections catalog all off. *Guard:* grep `src` for personal names before a release.
- **Dot look, tone and language were never saved.** Welcome and Settings kept them in screen state. *Fix:* saved preferences; Omni's shape and hue come from them, tone and language go into every system prompt.
- **One model override replaced all three Claude models.** *Cause:* the override applied to every model of a provider. *Fix:* only for single-model providers; the field is hidden for Anthropic.
- **Claude replies could come back empty.** `max_tokens: 2048` with always-on thinking on Opus 5.5. *Fix:* 16,000 (billed only when used), clear messages for `max_tokens` and `refusal` stop reasons.
- **Chat sent the greeting as the first assistant turn**, and a failed send left two user turns in a row (Gemini rejects that). *Fix:* the greeting is not part of history; `trimMessages` drops leading assistant turns and joins same-role turns.
- **Chat history vanished on navigation, and chat ignored each bot's model.** *Fix:* one saved chat per Dot using its own model.
- **A damaged `ai-providers.json` was overwritten on the next save.** *Fix:* a copy is kept as `ai-providers.json.damaged`.
- **Network failures showed "fetch failed".** *Fix:* "Could not reach <provider>" message.
- *Guards:* `scripts/ai-providers.test.cjs` (history budget, Anthropic request shape, refusal); `scripts/check-specialists.cjs` updated for the per-Dot model.
- **Release tests cancelled on CI (Node 22).** The Session 12 timeout test waited on `AbortSignal.timeout`, whose timer does not keep Node 22 alive, so the run exited and cancelled the next tests. Local Node 26 passed. *Fix:* a ref'd keep-alive timer in that test. *Guard:* run `npx -y node@22 --test scripts/*.test.cjs` before tagging (CI uses Node 22).

## 2026-12-05 · Plan users could not chat (Session 14)
- **Signed in with a Claude or ChatGPT subscription, chat still refused.** *Cause:* "Sign in" only opened the provider's website in an Electron window and saved a cookie flag; chat had no way to use a web session and threw `SUBSCRIPTION_WEB_ONLY`. Consumer web sessions are not an API. *Fix:* Claude and ChatGPT plans chat through the official CLIs (Claude Code `claude -p`, Codex `codex exec`), which own the sign-in, as FolioNotebook does. Models are the newest of each family (CLI aliases), not older ones. *Guard:* `scripts/ai-providers.test.cjs` "plan chat" test (flags, transcript, errors, missing CLI, sign-in status); live Electron run connected both plans and got replies.
- *Known limit:* Codex installed through npm on Windows is `codex.cmd`, which OmniDot cannot start without a shell; the message says it is not installed. The official installer's `codex.exe` works.

## 2026-12-05 · Settings did not save (Session 15)
- **Most Settings went back to their defaults after a restart.** *Cause:* the five toggles (Suggest next steps, Quiet hours, Voice, Use this computer, Delete browser data) lived in a `useState` of the Settings screen, and four dropdowns were uncontrolled (`defaultValue` or none), so nothing was written. Only name, look, tone and language were real preferences. *Fix:* `SavedToggle`/`SavedSelect` write `omnidot.setting.<key>` and read it back with `savedPref`. *Guard:* browser check flipped every row, reloaded, all kept.
- **Routines were preview data.** "New routine" did nothing and routines lived in a screen `useState`. *Fix:* saved routines with a runner (see [[Architecture]]).

## 2026-12-06 · Bot settings opened the main Dot (Session 17)
- **The settings button in a specialist's chat (e.g. ExamBot) opened the main Dot's settings.** *Cause:* the Details panel button called `go('settings')` without the bot id, and Settings always edits `bots[0]`. *Fix:* specialists go to `#/team/<id>`, which opens that bot's Edit bot dialog; the main Dot still goes to Settings. *Guard:* browser check (seeded bot → chat → Dot settings → Edit bot shows that bot). No UI test framework yet.
