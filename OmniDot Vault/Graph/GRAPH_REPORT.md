# Graph Report - OmniDot  (2026-12-05)

## Corpus Check
- 39 files · ~31,333 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 5, .css 1)

## Summary
- 472 nodes · 1125 edges · 19 communities (18 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 47 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c751c6d`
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
- with
- steps
- on
- concurrency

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
- `Sidebar()` --calls--> `threadsFor()`  [EXTRACTED]
  src/Shell.tsx → src/data.ts
- `useSetting()` --calls--> `savedPref()`  [EXTRACTED]
  src/screens/Settings.tsx → src/data.ts
- `useAppState()` --indirect_call--> `readRoutines()`  [INFERRED]
  src/store.ts → src/data.ts
- `Home()` --calls--> `when()`  [EXTRACTED]
  src/screens/Home.tsx → src/data.ts

## Import Cycles
- None detected.

## Communities (19 total, 1 thin omitted)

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
Nodes (61): lucide-react, react, App(), SCREENS, Agent, agent(), GOALS, Hue (+53 more)

### Community 4 - "data.ts"
Cohesion: 0.05
Nodes (73): AiProvidersState, canChat(), ChatMessageParam, ChatReply, DesktopAiApi, FALLBACK_STATE, formatIpcError(), isDesktopAiAvailable (+65 more)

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
Nodes (44): callProviderApi(), callProviderCli(), CLI_ENV, cliMissing(), cliSignedIn(), CODEX_OFF, createCredentialStore(), decryptSecret() (+36 more)

### Community 15 - "updater.cjs"
Cohesion: 0.05
Nodes (39): { app, BrowserWindow, shell }, createWindow(), http, path, { randomUUID }, startMcpServer(), TOOLS, { app, ipcMain, shell } (+31 more)

### Community 18 - "release"
Cohesion: 0.22
Nodes (9): jobs, release, name, permissions, contents, name, needs, permissions (+1 more)

### Community 20 - "with"
Cohesion: 0.25
Nodes (8): with, cache, if-no-files-found, merge-multiple, name, node-version, path, retention-days

### Community 21 - "steps"
Cohesion: 0.43
Nodes (7): steps, steps, if, name, run, shell, uses

### Community 22 - "on"
Cohesion: 0.40
Nodes (5): on, pull_request, push, workflow_dispatch, tags

### Community 24 - "concurrency"
Cohesion: 0.67
Nodes (3): concurrency, cancel-in-progress, group

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `AgentDot` to `package.json`, `Settings.tsx`, `data.ts`?**
  _High betweenness centrality (0.254) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05319148936170213 - nodes in this community are weakly interconnected._
- **Why does `electron` connect `package.json` to `ai-providers.cjs`, `updater.cjs`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Should `build` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AgentDot` to `package.json`, `data.ts`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `AgentDot` be split into smaller, more focused modules?**
  _Cohesion score 0.11859649122807017 - nodes in this community are weakly interconnected._
- **Should `data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05063291139240506 - nodes in this community are weakly interconnected._