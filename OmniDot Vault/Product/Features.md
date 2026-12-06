# Features → screens

Source: research doc in project root. ✅ = UI built. Fresh installs start empty (v1.1.0: no sample memories, projects or accounts).

| Feature | From | Screen | Status |
|---|---|---|---|
| Persistent assistant, goals, next steps | Dots | Home, Chat | ✅ UI |
| Personalization (name, look, tone, language) | Dots | Welcome, Settings | Saved (v1.1.0); tone and language shape every reply |
| Onboarding, explain access, first goal | Dots | Welcome (`#/welcome`) | ✅ UI |
| Chat with task cards, choices, artifacts, handoffs | Both | Chat | Live replies on desktop. One saved chat per Dot, each with its own model (v1.1.0). Clear chat button. |
| First goal (§6.1–6.2) | Dots | Welcome, Home, Chat | Editable draft carried into chat. Send produces a preview reply. |
| Multiple specialists + coordinator | Grok Bot | Agent team | ✅ UI. Fresh install: Omni only, idle |
| Create bot, model picked by job size (light = Haiku, medium = Sonnet, heavy = Opus), override | OmniDot | Agent team, Models | ✅ saved locally (`omnidot.bots`) |
| Manage specialist profiles and pause state (§6.2–6.3, §9) | Both | Agent team, Chat | The settings button in a bot's chat opens its Edit bot dialog (`#/team/<id>`, Session 17, v1.3.1). Create, edit, pause, resume and confirmed deletion persist locally. Conflicting edits retain the saved profile. Canceling in the app or disconnecting a desktop deletion client keeps the bot while confirmation is pending. |
| Connect your AI: local MCP server, copy-paste prompt | OmniDot | Connections, README | ✅ desktop app only |
| Bot collaboration / handoffs with scoped context | Grok Bot | Chat, Agent team | ✅ UI |
| Team Bots, shared workspace, private boundary | Grok Bot | Planned | Shared workspaces require membership and access controls. |
| Projects: goals, task tree, files, results, access | Both | Projects | ✅ UI, pause/resume/cancel work locally |
| Task states (queued … cancelled) | Spec | Projects, Activity | ✅ UI |
| Activity timeline, blocked prompt injection | Dots | Activity | ✅ UI |
| Cloud computer, live view, redaction | Both | Cloud computer, Chat panel | ✅ UI |
| Human takeover | Dots | Cloud computer | ✅ UI |
| Teach by demonstration | Grok Bot | Cloud computer, Routines | ✅ UI (simulated recording) |
| Routines: schedule a bot (day, hour, minute, once or weekly), history | Both | Routines, Home, Chat details | ✅ Works in the desktop app (Session 15): the bot's reply lands in its chat. Runs only while OmniDot is open; missed runs run on next open. Steps and test runs removed |
| Long-term memory with scope, source, confidence | Both | Memory, Chat note | ✅ UI |
| Connected apps, scopes, health, disconnect | Both | Connections | ✅ UI |
| Slack / Teams / Meetings channels | Grok Bot | Connections | ✅ UI |
| MCP tools (output untrusted) | Spec | Connections | ✅ UI |
| Terminal commands: bot suggests, user presses Run, output goes back | OmniDot | Chat, Settings | ✅ Desktop app (Session 16, v1.3.0), off by default. Every provider. Not from Routines |
| Optional local computer (off by default) | Dots | Cloud computer, Connections, Settings | ✅ UI |
| Settings toggles and dropdowns saved | OmniDot | Settings | ✅ Saved on the device (Session 15); most are still not enforced (quiet hours, limits, notifications) |
| Approvals: exact preview, action hash, expiry | Both | Approvals, Home | ✅ UI |
| Rules (always ask before sending/buying/deleting) | Dots | Approvals | ✅ UI |
| Stop all, with "already done" list | Dots | Sidebar, dialog | ✅ UI |
| Budget / spending | Spec | Home, Settings, Agent team | Home shows tokens used today (v1.1.0); dollar limits are UI only |
| Voice conversation with notice | Both | Voice bar (Chat) | ✅ UI |
| Model preferences and provider connections (§8) | OmniDot | Models, Connections, Chat | ✅ Desktop: API keys (OS-keychain encrypted via `safeStorage`) + isolated subscription web sign-in windows for Anthropic, OpenAI, xAI, Google Gemini, DeepSeek, plus local Ollama; live chat wired for connected API/local providers. v1.1.5: Claude and ChatGPT plans chat without an API key through Claude Code / Codex on the computer (**Use my plan**); Grok, Gemini, DeepSeek subscriptions stay web-only. |
| Mobile: chat, progress, results, approvals | Spec | Bottom tab bar | ✅ UI |
| In-app updates (desktop) | OmniDot | New Update banner, Settings → Updates | ✅ Self-updates on Windows (Session 9) and Linux AppImage (Session 10, configured, not tested on a real install). Unsigned macOS, .deb and .rpm check and open the download page (manual mode, Session 10). Browser preview shows a note. |
| Desktop app on Windows, macOS and Linux | OmniDot | Releases page, README | Session 10: Windows x64; macOS x64 + arm64 (.dmg); Linux x64 + arm64 (AppImage, .deb, .rpm), all built by CI on every tag. |

Related: [[Design System]], [[Roadmap]]
