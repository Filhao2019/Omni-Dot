# Graph Report - OmniDot  (2026-12-05)

## Corpus Check
- 39 files · ~30,371 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 5, .css 1)

## Summary
- 459 nodes · 1076 edges · 24 communities (23 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 46 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d23672cc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- build
- package.json
- build
- AgentDot
- store.ts
- Omni-Dot
- compilerOptions
- check-specialists.cjs
- OmniDot: session rules
- release.test.cjs
- Settings.tsx
- env
- App.tsx
- ai-providers.cjs
- updater.cjs
- check-desktop.cjs
- createCredentialStore
- release
- ai-providers.test.cjs
- with
- steps
- on
- concurrency

## God Nodes (most connected - your core abstractions)
1. `Btn()` - 35 edges
2. `AgentDot()` - 28 edges
3. `useApp()` - 27 edges
4. `react` - 22 edges
5. `Page()` - 21 edges
6. `Chip()` - 20 edges
7. `Section()` - 20 edges
8. `go()` - 17 edges
9. `createCredentialStore()` - 15 edges
10. `lucide-react` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Layout` --references--> `Dot()`  [INFERRED]
  README.md → src/ui.tsx
- `createWindow()` --calls--> `setupAiProviders()`  [EXTRACTED]
  electron/main.cjs → electron/ai-providers.cjs
- `App()` --calls--> `useAppState()`  [EXTRACTED]
  src/App.tsx → src/store.ts
- `App()` --calls--> `useRoute()`  [EXTRACTED]
  src/App.tsx → src/store.ts
- `App()` --calls--> `UpdateBanner()`  [EXTRACTED]
  src/App.tsx → src/Updates.tsx

## Import Cycles
- None detected.

## Communities (24 total, 1 thin omitted)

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
Cohesion: 0.13
Nodes (60): lucide-react, react, App(), SCREENS, Agent, agent(), GOALS, Hue (+52 more)

### Community 4 - "store.ts"
Cohesion: 0.07
Nodes (39): useAiProviders(), AGENTS, Approval, APPROVALS, Connection, CONNECTIONS, Event, EVENTS (+31 more)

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

### Community 10 - "release.test.cjs"
Cohesion: 0.17
Nodes (10): checkFolder(), expectedAssets(), fs, path, assert, fs, os, path (+2 more)

### Community 11 - "Settings.tsx"
Cohesion: 0.33
Nodes (11): Row(), Settings(), DownloadProgress(), OFFER, UpdateActions(), UpdateBanner(), updateLine(), updates (+3 more)

### Community 12 - "env"
Cohesion: 0.20
Nodes (10): APPLE_APP_SPECIFIC_PASSWORD, APPLE_ID, APPLE_TEAM_ID, CSC_FOR_PULL_REQUEST, GH_TOKEN, MAC_CSC_KEY_PASSWORD, MAC_CSC_LINK, WIN_CSC_KEY_PASSWORD (+2 more)

### Community 13 - "App.tsx"
Cohesion: 0.13
Nodes (25): AiProvidersState, canChat(), ChatMessageParam, ChatReply, DesktopAiApi, FALLBACK_STATE, formatIpcError(), isDesktopAiAvailable (+17 more)

### Community 14 - "ai-providers.cjs"
Cohesion: 0.12
Nodes (24): callProviderApi(), callProviderCli(), CLI_ENV, cliMissing(), cliSignedIn(), CODEX_OFF, extractApiError(), findProviderForModel() (+16 more)

### Community 15 - "updater.cjs"
Cohesion: 0.13
Nodes (16): { app, BrowserWindow, shell }, createWindow(), http, path, { randomUUID }, startMcpServer(), TOOLS, { app, ipcMain, shell } (+8 more)

### Community 16 - "check-desktop.cjs"
Cohesion: 0.12
Nodes (13): assert, call(), { _electron: electron }, fs, os, path, run(), { spawn, execFileSync } (+5 more)

### Community 17 - "createCredentialStore"
Cohesion: 0.31
Nodes (13): createCredentialStore(), decryptSecret(), encryptSecret(), getApiKey(), getEntry(), listPublicState(), readRaw(), recordTestResult() (+5 more)

### Community 18 - "release"
Cohesion: 0.22
Nodes (9): jobs, release, name, permissions, contents, name, needs, permissions (+1 more)

### Community 19 - "ai-providers.test.cjs"
Cohesion: 0.25
Nodes (7): maskKey(), PROVIDERS, assert, fs, os, path, test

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

- **Why does `react` connect `AgentDot` to `package.json`, `Settings.tsx`, `store.ts`, `App.tsx`?**
  _High betweenness centrality (0.247) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05061224489795919 - nodes in this community are weakly interconnected._
- **Why does `electron` connect `package.json` to `ai-providers.cjs`, `updater.cjs`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Should `build` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AgentDot` to `package.json`, `store.ts`, `App.tsx`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `AgentDot` be split into smaller, more focused modules?**
  _Cohesion score 0.12899543378995434 - nodes in this community are weakly interconnected._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06866002214839424 - nodes in this community are weakly interconnected._