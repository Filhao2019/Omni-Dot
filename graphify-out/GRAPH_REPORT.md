# Graph Report - OmniDot  (2026-12-04)

## Corpus Check
- 27 files · ~13,709 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .css 1)

## Summary
- 199 nodes · 579 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f9b229e4`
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
- Chat.tsx
- OmniDot: session rules

## God Nodes (most connected - your core abstractions)
1. `AgentDot()` - 27 edges
2. `Btn()` - 26 edges
3. `Chip()` - 21 edges
4. `Page()` - 21 edges
5. `react` - 20 edges
6. `useApp()` - 20 edges
7. `Section()` - 19 edges
8. `agent()` - 16 edges
9. `lucide-react` - 15 edges
10. `Dot()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Layout` --references--> `Dot()`  [INFERRED]
  README.md → src/ui.tsx
- `App()` --calls--> `go()`  [EXTRACTED]
  src/App.tsx → src/store.ts
- `Sidebar()` --calls--> `go()`  [EXTRACTED]
  src/Shell.tsx → src/store.ts
- `Sidebar()` --calls--> `AgentDot()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx
- `Sidebar()` --calls--> `Btn()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx

## Import Cycles
- None detected.

## Communities (10 total, 1 thin omitted)

### Community 0 - "data.ts"
Cohesion: 0.12
Nodes (20): Agent, Connection, CONNECTIONS, Event, EVENTS, Goal, GOALS, MEMORIES (+12 more)

### Community 1 - "package.json"
Cohesion: 0.06
Nodes (40): { app, BrowserWindow, shell }, path, author, dependencies, lucide-react@^1.87.0, react@^19.3.1, react-dom@^19.3.1, description (+32 more)

### Community 2 - "build"
Cohesion: 0.15
Nodes (13): build, appId, directories, files, nsis, productName, win, output (+5 more)

### Community 3 - "AgentDot"
Cohesion: 0.19
Nodes (28): lucide-react, react, Hue, HUES, Shape, Approvals(), RULES, Computer() (+20 more)

### Community 4 - "App.tsx"
Cohesion: 0.16
Nodes (22): App(), SCREENS, AGENTS, Approval, APPROVALS, THREADS, FLOAT, SHAPES (+14 more)

### Community 5 - "Omni-Dot"
Cohesion: 0.25
Nodes (7): Design, Install on Windows, Layout, Next, Omni-Dot, Run it, Status: UI preview

### Community 6 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, jsx, lib, module, moduleResolution, noEmit, noUnusedLocals, noUnusedParameters (+5 more)

### Community 7 - "Chat.tsx"
Cohesion: 0.21
Nodes (24): agent(), ROUTINES, Activity(), Artifact(), Chat(), Choice(), ContextPanel(), Handoff() (+16 more)

### Community 9 - "OmniDot: session rules"
Cohesion: 0.50
Nodes (3): At the start of every session (before any other work), Before ending every session, OmniDot: session rules

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `AgentDot` to `data.ts`, `package.json`, `App.tsx`, `Chat.tsx`?**
  _High betweenness centrality (0.228) - this node is a cross-community bridge._
- **Should `data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AgentDot` to `data.ts`, `package.json`, `App.tsx`, `Chat.tsx`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05656565656565657 - nodes in this community are weakly interconnected._
- **Why does `build` connect `build` to `package.json`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._