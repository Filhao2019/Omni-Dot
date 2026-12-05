# Features → screens

Source: research doc in project root. ✅ = UI built (preview data). Nothing is wired to a backend yet.

| Feature | From | Screen | Status |
|---|---|---|---|
| Persistent assistant, goals, next steps | Dots | Home, Chat | ✅ UI |
| Personalization (name, look, tone, language) | Dots | Welcome, Settings | ✅ UI |
| Onboarding, explain access, first goal | Dots | Welcome (`#/welcome`) | ✅ UI |
| Chat with task cards, choices, artifacts, handoffs | Both | Chat | ✅ UI, placeholder replies |
| Multiple specialists + coordinator | Grok Bot | Agent team | ✅ UI. Fresh install: Omni only, idle |
| Create bot, model picked by job size (light = Haiku, medium = Sonnet, heavy = Opus), override | OmniDot | Agent team, Models | ✅ saved locally (`omnidot.bots`) |
| Connect your AI: local MCP server, copy-paste prompt | OmniDot | Connections, README | ✅ desktop app only |
| Bot collaboration / handoffs with scoped context | Grok Bot | Chat, Agent team | ✅ UI |
| Team Bots, shared workspace, private boundary | Grok Bot | Agent team | ✅ UI |
| Projects: goals, task tree, files, results, access | Both | Projects | ✅ UI, pause/resume/cancel work locally |
| Task states (queued … cancelled) | Spec | Projects, Activity | ✅ UI |
| Activity timeline, blocked prompt injection | Dots | Activity | ✅ UI |
| Cloud computer, live view, redaction | Both | Cloud computer, Chat panel | ✅ UI |
| Human takeover | Dots | Cloud computer | ✅ UI |
| Teach by demonstration | Grok Bot | Cloud computer, Routines | ✅ UI (simulated recording) |
| Routines: schedule, steps, test run, history | Both | Routines | ✅ UI |
| Long-term memory with scope, source, confidence | Both | Memory, Chat note | ✅ UI |
| Connected apps, scopes, health, disconnect | Both | Connections | ✅ UI |
| Slack / Teams / Meetings channels | Grok Bot | Connections | ✅ UI |
| MCP tools (output untrusted) | Spec | Connections | ✅ UI |
| Optional local computer (off by default) | Dots | Cloud computer, Connections, Settings | ✅ UI |
| Approvals: exact preview, action hash, expiry | Both | Approvals, Home | ✅ UI |
| Rules (always ask before sending/buying/deleting) | Dots | Approvals | ✅ UI |
| Stop all, with "already done" list | Dots | Sidebar, dialog | ✅ UI |
| Budget / spending | Spec | Home, Settings, Agent team | ✅ UI |
| Voice conversation with notice | Both | Voice bar (Chat) | ✅ UI |
| Any AI model, per-Dot model, API keys | OmniDot | Models, Chat model picker | ✅ UI |
| Mobile: chat, progress, results, approvals | Spec | Bottom tab bar | ✅ UI |

Related: [[Design System]], [[Roadmap]]
