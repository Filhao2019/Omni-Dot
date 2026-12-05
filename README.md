# Omni-Dot
Bring your own AI subscriptions and switch between any LLM on the fly. OmniDot (WIP) blends Grok-inspired features with ChatGPT-style "dots" in one clean, unified workspace.

## Status: UI preview + AI provider connections
Desktop chat sends live replies through any connected AI provider (Anthropic, OpenAI, xAI, Google Gemini, DeepSeek via API key, or local Ollama). Claude and ChatGPT subscribers can chat on their plan with no API key: OmniDot runs Claude Code or Codex on this computer (install it, then press **Use my plan** in Models). Other subscriptions open in an isolated sign-in window. Omni and every specialist have their own chat, saved on this device, and each uses its own model (light jobs get Claude Haiku, so they cost little). Your Dot's look, tone and reply language are saved and used in every reply. Home counts the tokens used today. Agent team supports creating, editing, pausing, resuming and deleting specialists. Fresh installs start empty: no sample projects, memories or accounts.

Token use is kept low without hurting answers: each message sends only the recent conversation (up to 24 turns), Claude requests cache the conversation so follow-ups re-read it at a tenth of the price, thinking effort follows the job size, and replies are asked to lead with the answer.

Screens: Welcome, Home, Chat (with model picker, task cards, handoffs, memory notes, voice bar), Projects, Agent team, Activity, Cloud computer (takeover and teach-by-showing), Routines, Memory, Connections, Approvals, Models, Settings, and a Stop-all control. Phones get a bottom tab bar.

## Install
Download from [Releases](https://github.com/Filhao2019/Omni-Dot/releases). Every file's SHA-256 hash is in the release notes.

| Platform | Architectures | File | Updates |
|---|---|---|---|
| Windows 10/11 | x64 (Arm PCs run it under emulation) | `OmniDot-Setup-<version>.exe` | In the app, automatic |
| macOS 12+ | Apple Silicon (arm64), Intel (x64) | `OmniDot-<version>-mac-arm64.dmg` / `-mac-x64.dmg` | Manual download (see below) |
| Linux, any distribution | x86_64, arm64 | `OmniDot-<version>-linux-x86_64.AppImage` / `-linux-arm64.AppImage` | In the app, automatic |
| Debian, Ubuntu, Mint, Pop!_OS | amd64, arm64 | `omnidot_<version>_amd64.deb` / `_arm64.deb` | Manual: install the new `.deb` |
| Fedora, RHEL, openSUSE | x86_64, aarch64 | `omnidot-<version>.x86_64.rpm` / `.aarch64.rpm` | Manual: install the new `.rpm` |

### Windows
Run the installer. It is not code-signed yet, so Windows shows **"Windows protected your PC"** (Microsoft Defender SmartScreen, "unrecognized app"). This is a reputation warning, not a virus detection. Click **More info → Run anyway**. Check the hash first if you like: `Get-FileHash .\OmniDot-Setup-<version>.exe`.

If Defender says **"Unauthorized changes blocked"**, that is Controlled Folder Access: run the installer from `Downloads`, not from `Documents` or `Desktop`.

### macOS
Open the `.dmg` and drag OmniDot to Applications. The app is not signed with an Apple Developer ID or notarized yet, so the first launch is blocked ("Apple could not verify…"). Open **System Settings → Privacy & Security** and click **Open Anyway**, or run `xattr -dr com.apple.quarantine /Applications/OmniDot.app`.

### Linux
- **AppImage:** `chmod +x OmniDot-*.AppImage`, then run it. It needs FUSE 2 (`sudo apt install libfuse2t64` on Ubuntu 24.04, `libfuse2` on older releases). On Ubuntu 24.04+, AppArmor blocks Electron's sandbox inside AppImages; if it does not start, use the `.deb`, or run it with `--no-sandbox` at your own risk.
- **.deb:** `sudo apt install ./omnidot_<version>_amd64.deb`. Start OmniDot from the app menu or run `omnidot`.
- **.rpm:** `sudo dnf install ./omnidot-<version>.x86_64.rpm` (or `sudo zypper install` on openSUSE).

### Updates
OmniDot checks the GitHub releases every time it opens and shows **New Update** when there is a newer version. **Settings → Updates** has the details.
- **Windows, AppImage:** **Update now** downloads the new version, checks its sha512 against the release feed, and installs it on restart or when you close OmniDot. **Update automatically** also checks every few hours and downloads in the background.
- **macOS, .deb, .rpm:** **Download** opens the release page; install the new file the same way as the first time. macOS can only update itself once releases are signed with a Developer ID (Apple's updater refuses unsigned apps). The `.deb` and `.rpm` packages are not in an apt/dnf repository, so your package manager does not see new versions on its own.

### Where your data lives
Windows `%APPDATA%\OmniDot`, macOS `~/Library/Application Support/OmniDot`, Linux `~/.config/OmniDot`. Uninstalling or updating keeps it.

### Known limitations
- Builds are unsigned (Windows) or ad-hoc signed and not notarized (macOS); see "Signing" below.
- No Windows arm64 build, no 32-bit builds, no Flatpak/Snap, no apt/dnf repository.
- Closing the window quits OmniDot on every platform, macOS included: the local MCP server lives with the window.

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

### Desktop builds
```bash
npm run desktop       # build and open the desktop app (no updates when unpackaged)
npm run dist:win      # Windows x64 installer, in %LOCALAPPDATA%\OmniDot-release (outside OneDrive)
npm run dist:mac      # macOS x64 + arm64 .dmg/.zip in release/ (needs a Mac)
npm run dist:linux    # Linux AppImage/.deb/.rpm in release/ (needs Linux; .rpm needs the rpm package)
npm run test:release  # release config, file-set check and update-mode tests
```

### Releasing
1. Set `version` in `package.json` (and `package-lock.json`: `npm version <x.y.z> --no-git-tag-version`), commit and push.
2. Tag and push: `git tag -a v<x.y.z> -m "<release notes>"` then `git push origin v<x.y.z>`. The tag message becomes the release notes.
3. `.github/workflows/release.yml` builds Windows, macOS and Linux on their own runners, checks that every file is there (`scripts/release-assets.cjs`), and publishes one release with all of them plus their SHA-256 hashes. If any platform fails, nothing is published; re-run the failed jobs from the Actions tab.

Pull requests run the same builds and checks without publishing; the files are kept as workflow artifacts for 14 days.

### Signing
The workflow signs when these repository secrets exist, and warns in the run summary when they don't:
- Windows: `WIN_CSC_LINK` (base64 `.pfx` or HTTPS link), `WIN_CSC_KEY_PASSWORD`.
- macOS: `MAC_CSC_LINK` (base64 Developer ID Application `.p12`), `MAC_CSC_KEY_PASSWORD`; notarization also needs `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`. With a Developer ID signature, macOS copies switch to automatic updates on their own.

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
