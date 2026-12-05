# Architecture (UI phase)

```
index.html → src/main.tsx → src/App.tsx
src/store.ts     app state (context) + hash router (#/chat/omni, or ?r=chat/omni)
src/data.ts      ALL preview data and types. Fresh install: Omni only, no tasks/goals/routines/approvals/events. JOB_SIZES maps job size → model.
                 User bots load from localStorage `omnidot.bots`; the store updates AGENTS in place (shortcut).
src/ui.tsx       primitives: Dot, Btn, Chip, StateBadge, Toggle, Page, Section, Empty
src/Shell.tsx    Sidebar, MobileBar, StopAllDialog, DeleteBotDialog, PausedBanner, VoiceBar
src/screens/*    one file per screen
scripts/smoke-routes.js  console smoke check for every route
```

- Stack: Vite 8, React 19, TypeScript 7, Tailwind 4, lucide-react icons. No router or state library: hash routing + one context.
- `npm run dev` to run, `npm run build` to typecheck and build.
- Home and Welcome put the first goal in the shared chat draft. It survives navigation within the current page. Chat messages still live in screen state.
- Specialist IDs stay stable through profile edits. Team edits reuse the creation form and read the job size from the saved role, including Session 5 profiles. Pause and resume update the same record read by Models and MCP. Chat and coordinator model preferences use `omnidot.chatModel` and `omnidot.omniModel`.
- Both Team and MCP call `removeBot(id)`. The store allows one pending deletion. A native HTML dialog is mounted above the current route, including Welcome. Confirmation saves the list before reporting success. A failed write leaves the dialog open. Cancel or Escape keeps the profile.

## Desktop app (Windows)
Electron wraps the same built web app; there is no separate desktop code path.
- `electron/main.cjs`: opens a window on `dist/index.html`; outside links go to the default browser. `electron/icon.png` is the logo.
- `vite.config.ts` uses `base: './'` so the build loads from `file://`.
- `npm run desktop`: build and open the desktop app.
- `npm run dist:win`: build the installer `%LOCALAPPDATA%\OmniDot-release\OmniDot Setup <version>.exe` (`directories.output` is `${env.LOCALAPPDATA}/OmniDot-release`, outside OneDrive; see [[Bugs and Fixes]]). Unsigned, so Windows SmartScreen warns on first install ("More info" → "Run anyway"); every new version starts with zero reputation.
- Releases: bump `version` in `package.json`, `npm run dist:win`, then `gh release create v<version>` with the `.exe`, `.blockmap` and `latest.yml`, and put the installer's SHA-256 in the notes.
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
