# Architecture (UI phase)

```
index.html → src/main.tsx → src/App.tsx
src/store.ts     app state (context) + hash router (#/chat/omni, or ?r=chat/omni)
src/data.ts      ALL preview data and types. Replace with API calls later.
src/ui.tsx       primitives: Dot, Btn, Chip, StateBadge, Toggle, Page, Section, Empty
src/Shell.tsx    Sidebar, MobileBar, StopAllDialog, PausedBanner, VoiceBar
src/screens/*    one file per screen
scripts/smoke-routes.js  console smoke check for every route
```

- Stack: Vite 8, React 19, TypeScript 7, Tailwind 4, lucide-react icons. No router or state library: hash routing + one context.
- `npm run dev` to run, `npm run build` to typecheck and build.

## Not built yet (from research §8)
API, orchestrator, model gateway, workers, policy engine, scheduler, memory store, connector gateway. See [[Roadmap]].

## Graphify
Code graph lives in `Graph/` in this vault. Rebuild after code changes from the project root:
```
graphify update .
graphify export obsidian --dir "OmniDot Vault/Graph"
cp graphify-out/GRAPH_REPORT.md "OmniDot Vault/Graph/"
```

Related: [[Bugs and Fixes]]
