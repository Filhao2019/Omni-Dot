# Graph Report - OmniDot  (2026-12-05)

## Corpus Check
- 32 files · ~18,423 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .css 1)

## Summary
- 272 nodes · 748 edges · 12 communities (11 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6a562e02`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- data.ts
- package.json
- build
- AgentDot
- App.tsx
- Omni-Dot
- compilerOptions
- check-specialists.cjs
- OmniDot: session rules
- check-desktop.cjs
- Settings.tsx

## God Nodes (most connected - your core abstractions)
1. `Btn()` - 29 edges
2. `AgentDot()` - 27 edges
3. `useApp()` - 24 edges
4. `react` - 21 edges
5. `Page()` - 21 edges
6. `Section()` - 19 edges
7. `Chip()` - 17 edges
8. `lucide-react` - 15 edges
9. `agent()` - 15 edges
10. `run()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Layout` --references--> `Dot()`  [INFERRED]
  README.md → src/ui.tsx
- `App()` --calls--> `useAppState()`  [EXTRACTED]
  src/App.tsx → src/store.ts
- `App()` --calls--> `UpdateBanner()`  [EXTRACTED]
  src/App.tsx → src/Updates.tsx
- `Sidebar()` --calls--> `AgentDot()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx
- `Sidebar()` --calls--> `Btn()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx

## Import Cycles
- None detected.

## Communities (12 total, 1 thin omitted)

### Community 0 - "data.ts"
Cohesion: 0.10
Nodes (29): AGENTS, Approval, APPROVALS, Connection, CONNECTIONS, Event, EVENTS, Goal (+21 more)

### Community 1 - "package.json"
Cohesion: 0.07
Nodes (38): author, dependencies, electron-updater@^6.8.11, lucide-react@^1.87.0, react@^19.3.1, react-dom@^19.3.1, description, devDependencies (+30 more)

### Community 2 - "build"
Cohesion: 0.14
Nodes (14): build, appId, directories, files, nsis, productName, publish, win (+6 more)

### Community 3 - "AgentDot"
Cohesion: 0.17
Nodes (39): lucide-react, react, Agent, agent(), GOALS, HUES, PROJECTS, TASKS (+31 more)

### Community 4 - "App.tsx"
Cohesion: 0.16
Nodes (27): App(), SCREENS, ROUTINES, THREADS, Chat(), ContextPanel(), MiniBrowser(), ModelPicker() (+19 more)

### Community 5 - "Omni-Dot"
Cohesion: 0.22
Nodes (8): Connect your AI, Design, Install on Windows, Layout, Next, Omni-Dot, Run it, Status: UI preview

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
Cohesion: 0.07
Nodes (25): { app, BrowserWindow, shell }, createWindow(), http, path, { randomUUID }, startMcpServer(), TOOLS, { contextBridge, ipcRenderer } (+17 more)

### Community 11 - "Settings.tsx"
Cohesion: 0.27
Nodes (13): Row(), Settings(), SHAPES, TONES, DownloadProgress(), OFFER, UpdateActions(), UpdateBanner() (+5 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `electron` connect `check-desktop.cjs` to `package.json`?**
  _High betweenness centrality (0.294) - this node is a cross-community bridge._
- **Should `data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09848484848484848 - nodes in this community are weakly interconnected._
- **Why does `react` connect `AgentDot` to `data.ts`, `package.json`, `Settings.tsx`, `App.tsx`?**
  _High betweenness centrality (0.291) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06538461538461539 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AgentDot` to `data.ts`, `package.json`, `App.tsx`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **Should `build` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._