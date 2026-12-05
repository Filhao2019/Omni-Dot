# Architecture (UI phase)

```
index.html → src/main.tsx → src/App.tsx
src/store.ts     app state (context) + hash router (#/chat/omni, or ?r=chat/omni)
src/data.ts      data and types. Fresh install: Omni only and empty projects, memories, tasks, goals, routines, approvals, events; connections all off. JOB_SIZES maps job size → model. `threadsFor(bots)` = one chat per Dot. `savedPref(key, fallback, allowed)` reads a validated preference.
                 User bots load from localStorage `omnidot.bots`; the store updates AGENTS in place (shortcut).
src/ui.tsx       primitives: Dot, Btn, Chip, StateBadge, Toggle, Page, Section, Empty
src/Updates.tsx  update state hook, New Update banner, shared update actions (desktop only)
src/Shell.tsx    Sidebar, MobileBar, StopAllDialog, DeleteBotDialog, PausedBanner, VoiceBar
src/screens/*    one file per screen
scripts/smoke-routes.js  console smoke check for every route
```

- Stack: Vite 8, React 19, TypeScript 7, Tailwind 4, lucide-react icons. No router or state library: hash routing + one context.
- `npm run dev` to run, `npm run build` to typecheck and build.
- Home and Welcome put the first goal in the shared chat draft. It survives navigation within the current page. Each Dot's chat is saved in `omnidot.chat.<botId>` (last 200 messages, text only; deleting the bot deletes it). Chat uses the Dot's own model (Omni: `omnidot.omniModel`; the old `omnidot.chatModel` is read once as a fallback). Preferences: `omnidot.name`, `.shape`, `.hue`, `.tone`, `.language`; tokens today: `omnidot.usage`.
- Specialist IDs stay stable through profile edits. Team edits reuse the creation form and read the job size from the saved role, including Session 5 profiles. Pause and resume update the same record read by Models and MCP. Chat and coordinator model preferences use `omnidot.chatModel` and `omnidot.omniModel`.
- Both Team and MCP call `removeBot(id)`. The store allows one pending deletion. A native HTML dialog is mounted above the current route, including Welcome. Confirmation saves the list before reporting success. A failed write leaves the dialog open. Cancel or Escape keeps the profile.
- The store loads and validates the specialist list once. An invalid list remains in storage byte-for-byte and blocks specialist writes. The parsed profiles and the stale-write comparison come from the same read.
- Each specialist write takes an origin-wide Web Lock before checking the saved list, applying its change, and updating React and `AGENTS`. Plain HTTP previews without Web Locks use an exclusive IndexedDB transaction for the lock. Profile data stays in localStorage. An open editor also checks the original profile object before saving over a same-window MCP change.
- Each desktop deletion gets a private request token. Closing its HTTP response early cancels the matching pending confirmation, including a confirmation waiting on the storage lock.
- Regression commands use Chrome and an externally installed `playwright-core`. Set `PLAYWRIGHT_CORE` to its module directory if it is outside Node's search path. Run `node scripts/check-specialists.cjs` with Vite running, or set `OMNIDOT_URL` to the preview server. It runs `scripts/smoke-routes.js` at both widths. On Windows, run `npm run build` then `node scripts/check-desktop.cjs` with port 7457 free. The scripts create disposable profiles.

## Desktop app (Windows, macOS, Linux)
Electron wraps the same built web app; there is no separate desktop code path.
- `electron/main.cjs`: opens a window on `dist/index.html`; outside links go to the default browser. `electron/icon.png` is the logo at 1024 px (rendered from `public/favicon.svg`; macOS needs ≥512 px), set as `build.icon` for every platform. Closing the window quits on every OS, macOS included, because the MCP server and updater belong to the one window.
- Targets (`package.json` `build`): Windows NSIS x64 `OmniDot-Setup-<v>.exe`; macOS `dmg` + `zip` for x64 and arm64 `OmniDot-<v>-mac-<arch>.{dmg,zip}` (zip feeds the updater); Linux `AppImage`, `deb`, `rpm` for x64 and arm64 (`OmniDot-<v>-linux-<x86_64|arm64>.AppImage`, `omnidot_<v>_<amd64|arm64>.deb`, `omnidot-<v>.<x86_64|aarch64>.rpm`). Feeds: `latest.yml`, `latest-mac.yml` (both mac archs), `latest-linux.yml`, `latest-linux-arm64.yml`. The full list lives in `scripts/release-assets.cjs`.
- `npm run dist:mac` / `dist:linux` write to `release/` (git-ignored); they need a Mac / Linux machine. `npm run test:release` runs `scripts/release.test.cjs`.
- **Release pipeline** (`.github/workflows/release.yml`): build matrix `windows-latest` (`--win --x64`), `macos-latest` (`--mac --x64 --arm64`), `ubuntu-24.04` (`--linux --x64`), `ubuntu-24.04-arm` (`--linux --arm64`, native so fpm/rpm run natively). Every run (PRs too) checks the merged file set with `scripts/release-assets.cjs`. A `v*` tag must equal `package.json` version; the release job drafts a release with every file, then publishes it. The tag message is the notes, with SHA-256 for every file appended. Signing secrets (optional): `WIN_CSC_LINK`/`WIN_CSC_KEY_PASSWORD`, `MAC_CSC_LINK`/`MAC_CSC_KEY_PASSWORD`, `APPLE_ID`/`APPLE_APP_SPECIFIC_PASSWORD`/`APPLE_TEAM_ID`. Without a mac cert the build is ad-hoc signed (`-c.mac.identity=- -c.mac.hardenedRuntime=false`) so Apple Silicon runs it.
- Saved data: Windows `%APPDATA%\OmniDot`, macOS `~/Library/Application Support/OmniDot`, Linux `~/.config/OmniDot`.
- `vite.config.ts` uses `base: './'` so the build loads from `file://`.
- `npm run desktop`: build and open the desktop app.
- **Updates** (`electron/updater.cjs`, `electron/preload.cjs`, `src/Updates.tsx`): electron-updater checks the GitHub releases in `build.publish` on every launch, and every 4 hours (`OMNIDOT_UPDATE_CHECK_MS` overrides) while "Update automatically" is on. `autoDownload` is off: downloads start from Update now, or automatically when auto is on. A download installs only after its sha512 matches `latest.yml`. "Restart and install" runs `quitAndInstall(true, true)`. Otherwise it installs on normal exit (`autoInstallOnAppQuit`). The NSIS installer runs with `--updated /S` into the existing folder and Installed Apps entry. Preference: `%APPDATA%\OmniDot\updates.json`. The preload exposes only `window.omnidotUpdates`, and IPC answers only the app's window. Unpackaged runs report `unsupported`. Per platform (`manualHint` in `updater.cjs`): Windows NSIS, Linux AppImage (`APPIMAGE` env) and macOS with a Developer ID signature (`codesign -dv` shows a TeamIdentifier) self-update. Unsigned/ad-hoc macOS (Squirrel.Mac refuses them), `.deb` and `.rpm` (`resources/package-type`) get `state.manual`: the check still runs, but **Download** opens `releases/tag/v<version>` and Settings replaces the auto toggle with the reason.
- `npm run dist:win`: build the installer `%LOCALAPPDATA%\OmniDot-release\OmniDot Setup <version>.exe` (`directories.output` is `${env.LOCALAPPDATA}/OmniDot-release`, outside OneDrive; see [[Bugs and Fixes]]). Unsigned, so Windows SmartScreen warns on first install ("More info" → "Run anyway"); every new version starts with zero reputation.
- Releases (from v1.0.6): `npm version <x.y.z> --no-git-tag-version`, commit, push, then `git tag -a v<x.y.z> -m "<notes>"` and `git push origin v<x.y.z>`. CI builds and publishes every platform (see Release pipeline above). The old manual Windows-only path (`npm run dist:win`, `gh release create` with `.exe`, `.blockmap`, `latest.yml`) still works for a hotfix but would publish a release without macOS/Linux feeds.
- Test updates locally: build with a copy of the `build` config that changes `appId`, `productName`, `extraMetadata.name` and `publish` (generic, local URL), and launch through Explorer (see [[Bugs and Fixes]]).
- Check a build: `MpCmdRun.exe -Scan -ScanType 3 -File <exe> -DisableRemediation` (copy to `%TEMP%` first; scans under `%LOCALAPPDATA%\OmniDot-release` fail with 0x80508023).
- **MCP server** (`electron/main.cjs`): `http://127.0.0.1:7457/mcp` (JSON-RPC over HTTP POST: initialize, tools/list, tools/call, ping), guide at `/` and `/llms.txt`. Tools `get_status`, `create_bot`, `set_bot_model`, `delete_bot`, `stop_all` run in the page through `window.omnidot.call` (defined in `src/store.ts`, which checks the inputs). Rejects any request with an `Origin` header or a Host other than 127.0.0.1/localhost:7457. Port must match `MCP_URL` in `src/screens/Connections.tsx`.
- **AI providers** (`electron/ai-providers.cjs`, `electron/preload.cjs`, `src/ai.ts`, `src/screens/Models.tsx`, `src/screens/Chat.tsx`): supports Anthropic (Claude), OpenAI (ChatGPT/GPT), xAI (Grok), Google (Gemini), DeepSeek, and local Ollama. API keys are encrypted at rest in `<userData>/ai-providers.json` using Electron's `safeStorage` (never returned in plaintext to the renderer). Subscription sign-ins open the provider's official web login page in an isolated Electron session partition (`persist:ai-<provider>`) so OmniDot never asks for or stores passwords. Chat routes messages through `window.omnidotAI.chat(...)` in the main process; Stop All calls `abortAll()`. Unit tests live in `scripts/ai-providers.test.cjs` (run by `npm run test:release`).
- **Plan chat (v1.1.5, idea from FolioNotebook):** Anthropic and OpenAI have a `cli` entry. **Use my plan** checks `claude auth status` (JSON `loggedIn`) or `codex login status` ("ChatGPT"); if signed out it starts `claude auth login --claudeai` / `codex login` (browser sign-in, killed after 10 min) and marks the plan connected when that exits signed in. Chat with no API key but a plan runs `callProviderCli`: `claude -p --output-format json --model <opus|sonnet|haiku> [--effort] --system-prompt … --tools "" --strict-mcp-config --disable-slash-commands --setting-sources "" --no-session-persistence`, or `codex exec --json --ephemeral --ignore-user-config --ignore-rules --sandbox read-only -c <CODEX_OFF features off> -`. Prompt via stdin as a plain transcript; cwd `<userData>/cli-workspace` (empty). PATH gets `~/.local/bin`, `/opt/homebrew/bin`, `/usr/local/bin` for GUI launches. No shell, so npm `.cmd` shims on Windows are not found (official installers ship `.exe`). An API key wins over a plan. Public state adds `planChat`, `cliName`; `canChat(p)` in `src/ai.ts` is the one "can reply" check.
- Fonts load from Google Fonts, so offline the app falls back to system fonts.

## Token use (v1.1.0)
- `trimMessages` in `electron/ai-providers.cjs` sends the newest turns only (24 messages / 32,000 characters, latest message always whole), joins same-role neighbours and drops leading assistant turns.
- Anthropic: top-level `cache_control: {type: 'ephemeral'}`, `max_tokens: 16000` (thinking counts toward it), `output_config.effort` per model (Haiku `low`, Sonnet `medium`, Opus default), server-side refusal fallback (`fallbacks: 'default'`, beta `server-side-fallback-2026-07-01`) for Opus/Sonnet on the default base URL only.
- System prompt is one short, stable line (name, job, tone, language, "lead with the answer"). Chat replies return normalized `usage {input, output}`.
- Model ID override applies only to providers with one catalog model (never Anthropic, whose models follow job size).
- MCP: `initialize` instructions are one line (tool descriptions come with tools/list), tool results are compact JSON, `get_status` no longer repeats job sizes.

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
