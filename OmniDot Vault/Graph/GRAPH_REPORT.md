# Graph Report - OmniDot  (2026-12-04)

## Corpus Check
- 27 files · ~14,541 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .css 1)

## Summary
- 205 nodes · 591 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c3bc5fd2`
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
- react
- OmniDot: session rules
- main.cjs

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
10. `Empty()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Layout` --references--> `Dot()`  [INFERRED]
  README.md → src/ui.tsx
- `Sidebar()` --calls--> `AgentDot()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx
- `Sidebar()` --calls--> `Btn()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx
- `DeleteBotDialog()` --calls--> `AgentDot()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx
- `DeleteBotDialog()` --calls--> `Btn()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx

## Import Cycles
- None detected.

## Communities (11 total, 1 thin omitted)

### Community 0 - "data.ts"
Cohesion: 0.11
Nodes (28): AGENTS, Approval, APPROVALS, Connection, CONNECTIONS, Goal, GOALS, Hue (+20 more)

### Community 1 - "package.json"
Cohesion: 0.08
Nodes (33): author, description, devDependencies, electron@^45.6.1, electron-builder@^26.18.0, tailwindcss@^4.3.5, @tailwindcss/vite@^4.3.5, @types/react@^19.3.3 (+25 more)

### Community 2 - "build"
Cohesion: 0.15
Nodes (13): build, appId, directories, files, nsis, productName, win, output (+5 more)

### Community 3 - "AgentDot"
Cohesion: 0.17
Nodes (38): lucide-react, Agent, agent(), Event, EVENTS, PROJECTS, STATE_LABEL, TASKS (+30 more)

### Community 4 - "App.tsx"
Cohesion: 0.18
Nodes (25): App(), SCREENS, ROUTINES, THREADS, Chat(), ContextPanel(), MiniBrowser(), ModelPicker() (+17 more)

### Community 5 - "Omni-Dot"
Cohesion: 0.22
Nodes (8): Connect your AI, Design, Install on Windows, Layout, Next, Omni-Dot, Run it, Status: UI preview

### Community 6 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, jsx, lib, module, moduleResolution, noEmit, noUnusedLocals, noUnusedParameters (+5 more)

### Community 7 - "react"
Cohesion: 0.20
Nodes (9): dependencies, lucide-react@^1.87.0, react@^19.3.1, react-dom@^19.3.1, react, react-dom, MEMORIES, Memory (+1 more)

### Community 9 - "OmniDot: session rules"
Cohesion: 0.50
Nodes (3): At the start of every session (before any other work), Before ending every session, OmniDot: session rules

### Community 10 - "main.cjs"
Cohesion: 0.25
Nodes (6): { app, BrowserWindow, shell }, createWindow(), http, path, startMcpServer(), TOOLS

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `data.ts`, `package.json`, `AgentDot`, `App.tsx`?**
  _High betweenness centrality (0.236) - this node is a cross-community bridge._
- **Should `data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11174242424242424 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AgentDot` to `data.ts`, `package.json`, `App.tsx`, `react`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07563025210084033 - nodes in this community are weakly interconnected._
- **Why does `build` connect `build` to `package.json`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._