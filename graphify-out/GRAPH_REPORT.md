# Graph Report - OmniDot  (2026-12-05)

## Corpus Check
- 29 files · ~16,988 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .css 1)

## Summary
- 249 nodes · 688 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `579e8882`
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

## God Nodes (most connected - your core abstractions)
1. `AgentDot()` - 27 edges
2. `Btn()` - 25 edges
3. `useApp()` - 24 edges
4. `Page()` - 21 edges
5. `react` - 20 edges
6. `Section()` - 19 edges
7. `Chip()` - 17 edges
8. `agent()` - 15 edges
9. `lucide-react` - 15 edges
10. `run()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Layout` --references--> `Dot()`  [INFERRED]
  README.md → src/ui.tsx
- `App()` --calls--> `useAppState()`  [EXTRACTED]
  src/App.tsx → src/store.ts
- `Sidebar()` --calls--> `AgentDot()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx
- `Sidebar()` --calls--> `Btn()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx
- `DeleteBotDialog()` --calls--> `AgentDot()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx

## Import Cycles
- None detected.

## Communities (11 total, 1 thin omitted)

### Community 0 - "data.ts"
Cohesion: 0.09
Nodes (35): AGENTS, Approval, APPROVALS, Connection, CONNECTIONS, Event, EVENTS, Goal (+27 more)

### Community 1 - "package.json"
Cohesion: 0.07
Nodes (38): author, dependencies, lucide-react@^1.87.0, react@^19.3.1, react-dom@^19.3.1, description, devDependencies, electron@^45.6.1 (+30 more)

### Community 2 - "build"
Cohesion: 0.15
Nodes (13): build, appId, directories, files, nsis, productName, win, output (+5 more)

### Community 3 - "AgentDot"
Cohesion: 0.17
Nodes (36): lucide-react, react, Agent, agent(), GOALS, PROJECTS, ROUTINES, TASKS (+28 more)

### Community 4 - "App.tsx"
Cohesion: 0.16
Nodes (28): App(), SCREENS, THREADS, Chat(), ContextPanel(), MiniBrowser(), ModelPicker(), Msg (+20 more)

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
Cohesion: 0.09
Nodes (15): { app, BrowserWindow, shell }, createWindow(), http, path, { randomUUID }, startMcpServer(), TOOLS, assert (+7 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `electron` connect `package.json` to `check-desktop.cjs`?**
  _High betweenness centrality (0.286) - this node is a cross-community bridge._
- **Should `data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08658536585365853 - nodes in this community are weakly interconnected._
- **Why does `react` connect `AgentDot` to `data.ts`, `package.json`, `App.tsx`?**
  _High betweenness centrality (0.272) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06538461538461539 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AgentDot` to `data.ts`, `package.json`, `App.tsx`?**
  _High betweenness centrality (0.149) - this node is a cross-community bridge._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Should `check-desktop.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09057971014492754 - nodes in this community are weakly interconnected._