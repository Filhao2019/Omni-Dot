# Graph Report - OmniDot  (2026-12-06)

## Corpus Check
- 40 files · ~35,984 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .css 1)

## Summary
- 527 nodes · 1184 edges · 27 communities (26 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7e3c5384`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- build
- package.json
- build
- AgentDot
- data.ts
- Omni-Dot
- compilerOptions
- check-specialists.cjs
- OmniDot: session rules
- Settings.tsx
- env
- ai-providers.cjs
- updater.cjs
- release
- ChatGPT Dots + Grok Bot: Research and Combined App Blueprint
- with
- steps
- on
- 3. ChatGPT dots: features and benefits
- concurrency
- 4. Grok Bot: features and benefits
- 12. Development roadmap and tests
- 8. Detailed feature design
- 11. Examples
- 6. Proposed combined product
- 9. Technical architecture

## God Nodes (most connected - your core abstractions)
1. `Btn()` - 35 edges
2. `useApp()` - 29 edges
3. `AgentDot()` - 28 edges
4. `react` - 22 edges
5. `Page()` - 21 edges
6. `Section()` - 20 edges
7. `Chip()` - 18 edges
8. `useAppState()` - 17 edges
9. `go()` - 17 edges
10. `Chat()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Layout` --references--> `Dot()`  [INFERRED]
  README.md → src/ui.tsx
- `createWindow()` --calls--> `setupAiProviders()`  [EXTRACTED]
  electron/main.cjs → electron/ai-providers.cjs
- `App()` --calls--> `useAppState()`  [EXTRACTED]
  src/App.tsx → src/store.ts
- `App()` --calls--> `UpdateBanner()`  [EXTRACTED]
  src/App.tsx → src/Updates.tsx
- `Sidebar()` --calls--> `threadsFor()`  [EXTRACTED]
  src/Shell.tsx → src/data.ts

## Import Cycles
- None detected.

## Communities (27 total, 1 thin omitted)

### Community 0 - "build"
Cohesion: 0.18
Nodes (11): name, runs-on, strategy, timeout-minutes, args, name, os, build (+3 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (45): { contextBridge, ipcRenderer }, author, dependencies, electron-updater@^6.8.11, lucide-react@^1.87.0, react@^19.3.1, react-dom@^19.3.1, description (+37 more)

### Community 2 - "build"
Cohesion: 0.06
Nodes (31): build, appId, deb, directories, dmg, files, icon, linux (+23 more)

### Community 3 - "AgentDot"
Cohesion: 0.12
Nodes (63): lucide-react, react, canChat(), App(), SCREENS, Agent, agent(), Hue (+55 more)

### Community 4 - "data.ts"
Cohesion: 0.05
Nodes (73): AiProvidersState, ChatMessageParam, ChatReply, DesktopAiApi, FALLBACK_STATE, formatIpcError(), isDesktopAiAvailable, isModelReadyForChat() (+65 more)

### Community 5 - "Omni-Dot"
Cohesion: 0.11
Nodes (17): Connect your AI, Design, Desktop builds, Install, Known limitations, Layout, Linux, macOS (+9 more)

### Community 6 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, jsx, lib, module, moduleResolution, noEmit, noUnusedLocals, noUnusedParameters (+5 more)

### Community 7 - "check-specialists.cjs"
Cohesion: 0.24
Nodes (23): assert, button(), { chromium }, closed(), concurrentCreates(), damaged(), dialog(), drawer() (+15 more)

### Community 9 - "OmniDot: session rules"
Cohesion: 0.50
Nodes (3): At the start of every session (before any other work), Before ending every session, OmniDot: session rules

### Community 11 - "Settings.tsx"
Cohesion: 0.28
Nodes (14): Row(), SavedSelect(), SavedToggle(), Settings(), useSetting(), DownloadProgress(), OFFER, UpdateActions() (+6 more)

### Community 12 - "env"
Cohesion: 0.20
Nodes (10): APPLE_APP_SPECIFIC_PASSWORD, APPLE_ID, APPLE_TEAM_ID, CSC_FOR_PULL_REQUEST, GH_TOKEN, MAC_CSC_KEY_PASSWORD, MAC_CSC_LINK, WIN_CSC_KEY_PASSWORD (+2 more)

### Community 14 - "ai-providers.cjs"
Cohesion: 0.08
Nodes (45): callProviderApi(), callProviderCli(), CLI_ENV, cliMissing(), cliSignedIn(), CODEX_OFF, createCredentialStore(), decryptSecret() (+37 more)

### Community 15 - "updater.cjs"
Cohesion: 0.05
Nodes (39): { app, BrowserWindow, shell }, createWindow(), http, path, { randomUUID }, startMcpServer(), TOOLS, { app, ipcMain, shell } (+31 more)

### Community 18 - "release"
Cohesion: 0.22
Nodes (9): jobs, release, name, permissions, contents, name, needs, permissions (+1 more)

### Community 19 - "ChatGPT Dots + Grok Bot: Research and Combined App Blueprint"
Cohesion: 0.22
Nodes (8): 10. Security, privacy and reliability, 13. Copyable prompt for a development agent, 14. Primary source index, 1. Executive summary, 2. Research approach, 5. Direct comparison, 7. Feature inventory and priorities, ChatGPT Dots + Grok Bot: Research and Combined App Blueprint

### Community 20 - "with"
Cohesion: 0.25
Nodes (8): with, cache, if-no-files-found, merge-multiple, name, node-version, path, retention-days

### Community 21 - "steps"
Cohesion: 0.43
Nodes (7): steps, steps, if, name, run, shell, uses

### Community 22 - "on"
Cohesion: 0.40
Nodes (5): on, pull_request, push, workflow_dispatch, tags

### Community 23 - "3. ChatGPT dots: features and benefits"
Cohesion: 0.22
Nodes (9): 3. ChatGPT dots: features and benefits, Activity, scheduling and intervention, Availability, Cloud computer and browser, Connected apps, local access and delegation, Goals and proactive research, Memory and privacy, Persistent personal assistant (+1 more)

### Community 24 - "concurrency"
Cohesion: 0.67
Nodes (3): concurrency, cancel-in-progress, group

### Community 26 - "4. Grok Bot: features and benefits"
Cohesion: 0.25
Nodes (8): 4. Grok Bot: features and benefits, Devices and plans, Integrations, skills and coding handoffs, Learn and repeat workflows, Multi-bot teamwork, Named AI teammates, Persistent cloud computer, Safety and collaboration

### Community 28 - "12. Development roadmap and tests"
Cohesion: 0.29
Nodes (7): 12. Development roadmap and tests, Continuous evaluation, Phase 0: discovery and feasibility, Phase 1: core product, Phase 2: automation, Phase 3: teams and advanced work, Phase 4: platform

### Community 29 - "8. Detailed feature design"
Cohesion: 0.29
Nodes (7): 8. Detailed feature design, Agent teamwork, Approvals without constant interruptions, Helpful proactivity, Models and portability, Teach-by-example routines, User-controlled memory

### Community 30 - "11. Examples"
Cohesion: 0.40
Nodes (5): 11. Examples, Personal organization, Roblox development, Studying, Team workflows

### Community 31 - "6. Proposed combined product"
Cohesion: 0.50
Nodes (4): 6. Proposed combined product, Main screens, User journey, Vision

### Community 32 - "9. Technical architecture"
Cohesion: 0.67
Nodes (3): 9. Technical architecture, Core data model, Task lifecycle

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `AgentDot` to `package.json`, `Settings.tsx`, `data.ts`?**
  _High betweenness centrality (0.207) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05319148936170213 - nodes in this community are weakly interconnected._
- **Why does `electron` connect `package.json` to `ai-providers.cjs`, `updater.cjs`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `build` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AgentDot` to `package.json`, `data.ts`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `AgentDot` be split into smaller, more focused modules?**
  _Cohesion score 0.11521811521811522 - nodes in this community are weakly interconnected._
- **Should `data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._