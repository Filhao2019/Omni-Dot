# Architecture (UI phase)

```
index.html → src/main.tsx → src/App.tsx
src/store.ts     app state (context) + hash router (#/chat/omni, or ?r=chat/omni)
src/data.ts      ALL preview data and types. Fresh install: Omni only, no tasks/goals/routines/approvals/events. JOB_SIZES maps job size → model.
                 User bots load from localStorage `omnidot.bots`; the store updates AGENTS in place (shortcut).
src/ui.tsx       primitives: Dot, Btn, Chip, StateBadge, Toggle, Page, Section, Empty
src/Updates.tsx  update state hook, New Update banner, shared update actions (desktop only)
src/Shell.tsx    Sidebar, MobileBar, StopAllDialog, DeleteBotDialog, PausedBanner, VoiceBar
src/screens/*    one file per screen
scripts/smoke-routes.js  console smoke check for every route
```

- Stack: Vite 8, React 19, TypeScript 7, Tailwind 4, lucide-react icons. No router or state library: hash routing + one context.
- `npm run dev` to run, `npm run build` to typecheck and build.
- Home and Welcome put the first goal in the shared chat draft. It survives navigation within the current page. Chat messages still live in screen state.
- Specialist IDs stay stable through profile edits. Team edits reuse the creation form and read the job size from the saved role, including Session 5 profiles. Pause and resume update the same record read by Models and MCP. Chat and coordinator model preferences use `omnidot.chatModel` and `omnidot.omniModel`.
- Both Team and MCP call `removeBot(id)`. The store allows one pending deletion. A native HTML dialog is mounted above the current route, including Welcome. Confirmation saves the list before reporting success. A failed write leaves the dialog open. Cancel or Escape keeps the profile.
- The store loads and validates the specialist list once. An invalid list remains in storage byte-for-byte and blocks specialist writes. The parsed profiles and the stale-write comparison come from the same read.
- Each specialist write takes an origin-wide Web Lock before checking the saved list, applying its change, and updating React and `AGENTS`. Plain HTTP previews without Web Locks use an exclusive IndexedDB transaction for the lock. Profile data stays in localStorage. An open editor also checks the original profile object before saving over a same-window MCP change.
- Each desktop deletion gets a private request token. Closing its HTTP response early cancels the matching pending confirmation, including a confirmation waiting on the storage lock.
- Regression commands use Chrome and an externally installed `playwright-core`. Set `PLAYWRIGHT_CORE` to its module directory if it is outside Node's search path. Run `node scripts/check-specialists.cjs` with Vite running, or set `OMNIDOT_URL` to the preview server. It runs `scripts/smoke-routes.js` at both widths. On Windows, run `npm run build` then `node scripts/check-desktop.cjs` with port 7457 free. The scripts create disposable profiles.

## Desktop app (Windows)
Electron wraps the same built web app; there is no separate desktop code path.
- `electron/main.cjs`: opens a window on `dist/index.html`; outside links go to the default browser. `electron/icon.png` is the logo.
- `vite.config.ts` uses `base: './'` so the build loads from `file://`.
- `npm run desktop`: build and open the desktop app.
- **Updates** (`electron/updater.cjs`, `electron/preload.cjs`, `src/Updates.tsx`): electron-updater checks the GitHub releases in `build.publish` on every launch, and every 4 hours (`OMNIDOT_UPDATE_CHECK_MS` overrides) while "Update automatically" is on. `autoDownload` is off: downloads start from Update now, or automatically when auto is on. A download installs only after its sha512 matches `latest.yml`. "Restart and install" runs `quitAndInstall(true, true)`. Otherwise it installs on normal exit (`autoInstallOnAppQuit`). The NSIS installer runs with `--updated /S` into the existing folder and Installed Apps entry. Preference: `%APPDATA%\OmniDot\updates.json`. The preload exposes only `window.omnidotUpdates`, and IPC answers only the app's window. Unpackaged runs report `unsupported`.
- `npm run dist:win`: build the installer `%LOCALAPPDATA%\OmniDot-release\OmniDot Setup <version>.exe` (`directories.output` is `${env.LOCALAPPDATA}/OmniDot-release`, outside OneDrive; see [[Bugs and Fixes]]). Unsigned, so Windows SmartScreen warns on first install ("More info" → "Run anyway"); every new version starts with zero reputation.
- Releases: bump `version` in `package.json`, `npm run dist:win` (`--publish never`), then `gh release create v<version>` with the `.exe`, `.blockmap` and `latest.yml` (all three are needed by the in-app updater; not a draft or prerelease), and put the installer's SHA-256 in the notes.
- Test updates locally: build with a copy of the `build` config that changes `appId`, `productName`, `extraMetadata.name` and `publish` (generic, local URL), and launch through Explorer (see [[Bugs and Fixes]]).
- Check a build: `MpCmdRun.exe -Scan -ScanType 3 -File <exe> -DisableRemediation` (copy to `%TEMP%` first; scans under `%LOCALAPPDATA%\OmniDot-release` fail with 0x80508023).
- Saved data (localStorage) lives in `%APPDATA%\OmniDot`, separate from the browser's.
- **MCP server** (`electron/main.cjs`): `http://127.0.0.1:7457/mcp` (JSON-RPC over HTTP POST: initialize, tools/list, tools/call, ping), guide at `/` and `/llms.txt`. Tools `get_status`, `create_bot`, `set_bot_model`, `delete_bot`, `stop_all` run in the page through `window.omnidot.call` (defined in `src/store.ts`, which checks the inputs). Rejects any request with an `Origin` header or a Host other than 127.0.0.1/localhost:7457. Port must match `MCP_URL` in `src/screens/Connections.tsx`.
- Fonts load from Google Fonts, so offline the app falls back to system fonts.

## Not built yet (from research §8)
API, orchestrator, model gateway, workers, policy engine, scheduler, memory store, connector gateway. See [[Roadmap]].

## Graphify
Code graph lives in `Graph/` in this vault. Rebuild after code changes from the project root:
```
graphify update .
graphify export obsidian --dir "OmniDot Vault/Graph"
cp graphify-out/GRAPH_REPORT.md "OmniDot Vault/Graph/"
```

Related: [[Bugs and Fixes]]
