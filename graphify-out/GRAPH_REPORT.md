# Graph Report - OmniDot  (2026-12-04)

## Corpus Check
- 24 files · ~12,882 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .css 1)

## Summary
- 160 nodes · 539 edges · 7 communities (6 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- data.ts
- package.json
- AgentDot
- App.tsx
- compilerOptions
- Chat.tsx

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
10. `Home()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `go()`  [EXTRACTED]
  src/App.tsx → src/store.ts
- `Sidebar()` --calls--> `go()`  [EXTRACTED]
  src/Shell.tsx → src/store.ts
- `Sidebar()` --calls--> `AgentDot()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx
- `Sidebar()` --calls--> `Btn()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx
- `Sidebar()` --calls--> `IconBtn()`  [EXTRACTED]
  src/Shell.tsx → src/ui.tsx

## Import Cycles
- None detected.

## Communities (7 total, 1 thin omitted)

### Community 0 - "data.ts"
Cohesion: 0.10
Nodes (30): AGENTS, Connection, CONNECTIONS, Event, EVENTS, Goal, GOALS, Hue (+22 more)

### Community 1 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, lucide-react@^1.87.0, react@^19.3.1, react-dom@^19.3.1, devDependencies, tailwindcss@^4.3.5, @tailwindcss/vite@^4.3.5, @types/react@^19.3.3 (+22 more)

### Community 3 - "AgentDot"
Cohesion: 0.26
Nodes (20): lucide-react, MEMORIES, Memory, Activity(), Approvals(), RULES, Computer(), STEPS (+12 more)

### Community 4 - "App.tsx"
Cohesion: 0.18
Nodes (19): App(), SCREENS, Approval, APPROVALS, THREADS, Welcome(), MobileBar(), NAV (+11 more)

### Community 6 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, jsx, lib, module, moduleResolution, noEmit, noUnusedLocals, noUnusedParameters (+5 more)

### Community 7 - "Chat.tsx"
Cohesion: 0.21
Nodes (24): Agent, agent(), PROJECTS, ROUTINES, Artifact(), Chat(), Choice(), ContextPanel() (+16 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `package.json` to `data.ts`, `AgentDot`, `App.tsx`, `Chat.tsx`?**
  _High betweenness centrality (0.181) - this node is a cross-community bridge._
- **Should `data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0990990990990991 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AgentDot` to `data.ts`, `package.json`, `App.tsx`, `Chat.tsx`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0846774193548387 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._