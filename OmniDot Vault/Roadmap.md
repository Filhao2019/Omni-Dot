# Roadmap

Follows research §11.

- **Phase 0, UI:** ✅ all screens with preview data (Session 1).
- **v1.0.0 released** (Session 3): Phase 0 UI + Windows desktop app.
- **v1.0.1 released** (Session 4): install notes for the SmartScreen warning, build output moved out of OneDrive. Still unsigned: code signing is the open item.
- **Session 5:** fresh installs start with only Omni and nothing running; Create bot picks Haiku/Sonnet/Opus by job size; desktop app runs a local MCP server so any AI can connect.
- **Session 6.** Users can edit, pause, resume and delete local specialists. Desktop clients can request deletion with in-app confirmation. Goals reach the chat composer, and model choices survive reloads. Projects, Memory, Connections and the cloud browser still show examples.
- **Session 7.** Specialist saves detect conflicts, preserve damaged storage, and report failures. Disconnecting the desktop deletion client dismisses its pending confirmation. Keyboard navigation preserves the route.
- **v1.0.5 (Session 8).** Windows release with the specialist management and reliability changes from Sessions 5–7.
- **Session 9.** In-app updates for the Windows app (electron-updater + NSIS, GitHub releases). Released in v1.0.6: v1.0.5 users install v1.0.6 manually once.
- **v1.0.6 (Session 10).** macOS (Apple Silicon + Intel) and Linux (AppImage, .deb, .rpm; x64 + arm64) next to Windows x64, plus the Session 9 updater. Releases are now built and published by GitHub Actions from a `v*` tag. Open: Apple Developer ID + notarization and a Windows code-signing certificate (secrets listed in [[Architecture]]); apt/dnf repositories.
- **v1.1.0 (Session 13).** PR #6 AI providers plus: a saved chat per Dot on its own model, saved look/tone/language, tokens-today counter, lower token use (history budget, Claude prompt caching, effort by job size, lean MCP replies), personal sample data removed.
- **v1.1.5 (Session 14).** Chat on a Claude or ChatGPT plan with no API key, through Claude Code or Codex on the computer.
- **v1.2.0 (Session 15).** Settings save; Routines schedule a bot (date, hour, minute, weekly repeat) that runs while the app is open.
- **v1.3.0 (Session 16).** Bots can run terminal commands after the user presses Run (Settings → Terminal commands, desktop app).
- **v1.3.1 (Session 17).** Fix: the settings button in a bot's chat opens that bot's Edit bot dialog, not the main Dot's Settings.
- **Phase 1, MVP:** real chat with one model provider (streaming), projects and tasks saved in a database, downloadable Markdown results, stop controls that really stop work. Tasks keep running after the browser closes.
- **Phase 2, background:** job queue, restart recovery, schedules, notifications, budget limits, editable memory, exact-action approvals enforced in code.
- **Phase 3, specialists:** research / code / review agents, scoped handoffs, activity tree.
- **Phase 4, cloud browser and connections:** isolated browser, private sign-in, takeover, OAuth connectors.
- **Phase 5, routines and teams:** authored routines, test runs, versions, shared Dots; then demonstration recording.
- **Phase 6, expansion:** local companion, voice, Slack/Teams, meetings.

Open questions: backend stack choice, which model provider first, hosting.
