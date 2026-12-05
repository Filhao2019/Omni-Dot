# Graph Report - OmniDot  (2026-12-05)

## Corpus Check
- 36 files · ~21,309 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .css 1)

## Summary
- 381 nodes · 879 edges · 14 communities (13 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d658e5a`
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
- check-desktop.cjs
- Settings.tsx
- env
- App.tsx

## God Nodes (most connected - your core abstractions)
1. `Btn()` - 29 edges
2. `AgentDot()` - 27 edges
3. `useApp()` - 24 edges
4. `Page()` - 21 edges
5. `react` - 21 edges
6. `Section()` - 19 edges
7. `Chip()` - 17 edges
8. `agent()` - 15 edges
9. `lucide-react` - 15 edges
10. `Dot()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Layout` --references--> `Dot()`  [INFERRED]
  README.md → src/ui.tsx
- `Settings()` --calls--> `useApp()`  [EXTRACTED]
  src/screens/Settings.tsx → src/store.ts
- `Settings()` --calls--> `Btn()`  [EXTRACTED]
  src/screens/Settings.tsx → src/ui.tsx
- `Settings()` --calls--> `Dot()`  [EXTRACTED]
  src/screens/Settings.tsx → src/ui.tsx
- `Settings()` --calls--> `Page()`  [EXTRACTED]
  src/screens/Settings.tsx → src/ui.tsx

## Import Cycles
- None detected.

## Communities (14 total, 1 thin omitted)

### Community 0 - "build"
Cohesion: 0.07
Nodes (28): name, runs-on, strategy, timeout-minutes, concurrency, cancel-in-progress, group, args (+20 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (45): { contextBridge, ipcRenderer }, author, dependencies, electron-updater@^6.8.11, lucide-react@^1.87.0, react@^19.3.1, react-dom@^19.3.1, description (+37 more)

### Community 2 - "build"
Cohesion: 0.06
Nodes (31): build, appId, deb, directories, dmg, files, icon, linux (+23 more)

### Community 3 - "AgentDot"
Cohesion: 0.17
Nodes (39): lucide-react, react, Agent, agent(), GOALS, HUES, PROJECTS, TaskState (+31 more)

### Community 4 - "data.ts"
Cohesion: 0.09
Nodes (30): Approval, APPROVALS, Connection, CONNECTIONS, Event, EVENTS, Goal, Hue (+22 more)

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

### Community 10 - "check-desktop.cjs"
Cohesion: 0.05
Nodes (39): { app, BrowserWindow, shell }, createWindow(), http, path, { randomUUID }, startMcpServer(), TOOLS, { app, ipcMain, shell } (+31 more)

### Community 11 - "Settings.tsx"
Cohesion: 0.27
Nodes (13): Row(), Settings(), SHAPES, TONES, DownloadProgress(), OFFER, UpdateActions(), UpdateBanner() (+5 more)

### Community 12 - "env"
Cohesion: 0.10
Nodes (25): steps, APPLE_APP_SPECIFIC_PASSWORD, APPLE_ID, APPLE_TEAM_ID, CSC_FOR_PULL_REQUEST, GH_TOKEN, MAC_CSC_KEY_PASSWORD, MAC_CSC_LINK (+17 more)

### Community 13 - "App.tsx"
Cohesion: 0.17
Nodes (26): App(), SCREENS, AGENTS, ROUTINES, TASKS, THREADS, Chat(), ContextPanel() (+18 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `AgentDot` to `package.json`, `Settings.tsx`, `data.ts`, `App.tsx`?**
  _High betweenness centrality (0.219) - this node is a cross-community bridge._
- **Should `build` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `build` connect `build` to `package.json`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05319148936170213 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AgentDot` to `package.json`, `data.ts`, `App.tsx`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Should `build` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Should `data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09411764705882353 - nodes in this community are weakly interconnected._