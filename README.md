# Omni-Dot
Bring your own AI subscriptions and switch between any LLM on the fly. OmniDot (WIP) blends Grok-inspired features with ChatGPT-style "dots" in one clean, unified workspace.

## Status: UI preview
Chat returns a labeled preview reply. Goals entered on Home or Welcome open as editable chat drafts. Model choices and specialist profiles are saved locally. Agent team supports creating, editing, pausing, resuming and deleting specialists. Other screens still contain sample data.

Screens: Welcome, Home, Chat (with model picker, task cards, handoffs, memory notes, voice bar), Projects, Agent team, Activity, Cloud computer (takeover and teach-by-showing), Routines, Memory, Connections, Approvals, Models, Settings, and a Stop-all control. Phones get a bottom tab bar.

## Install on Windows
Download `OmniDot-Setup-<version>.exe` from [Releases](https://github.com/Filhao2019/Omni-Dot/releases).

The installer is not code-signed yet, so Windows shows **"Windows protected your PC"** (Microsoft Defender SmartScreen, "unrecognized app"). This is a reputation warning, not a virus detection: Defender scans of the installer find no threats. Click **More info → Run anyway**. Check the file first if you like: its SHA-256 hash is in the release notes (`Get-FileHash .\OmniDot-Setup-<version>.exe`).

If Defender says **"Unauthorized changes blocked"**, that is Controlled Folder Access: run the installer from `Downloads`, not from `Documents` or `Desktop`.

## Connect your AI
While the desktop app is open, it runs an MCP server on this computer at `http://127.0.0.1:7457/mcp`. Steps and the tool list for an AI: `http://127.0.0.1:7457/llms.txt`.
- Claude Code: `claude mcp add --transport http omnidot http://127.0.0.1:7457/mcp`
- Any MCP client: add a server named `omnidot`, type `http`, with that URL.

Tools include `get_status`, `create_bot` (size `light`/`medium`/`heavy` picks Haiku/Sonnet/Opus), `set_bot_model`, `delete_bot` and `stop_all`. Pass a specialist’s `bot_id` from `get_status` to `delete_bot`. The call waits for confirmation in OmniDot and reports cancellation. Omni is protected. The Connections screen includes the setup prompt.

## Run it
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build
```
Smoke check: with the dev server running, paste `scripts/smoke-routes.js` into the browser console. It visits every screen and fails on errors or blank screens.

## Layout
| Path | What |
|---|---|
| `src/data.ts` | All preview data and types |
| `src/store.ts` | App state and hash router (`#/chat/omni`) |
| `src/ui.tsx` | Shared pieces, including the `Dot` mascot |
| `src/Shell.tsx` | Sidebar, mobile tabs, stop-all dialog, voice bar |
| `src/screens/` | One file per screen |
| `OmniDot Vault/` | Obsidian vault: session notes, features, design, roadmap, graphify code graph |
| `graphify-out/` | graphify knowledge graph of the code |

## Design
Figma captures: https://www.figma.com/design/2Po6CdkkowoLi7hJcsSd8U

The Dot mascots and branding are original. UI references were used for inspiration only and are not in this repo.

## Next
See `OmniDot Vault/Roadmap.md`. Phase 1 is real chat with one model provider, saved projects and tasks, and stop controls that really stop work.
