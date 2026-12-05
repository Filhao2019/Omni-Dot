# Omni-Dot
Bring your own AI subscriptions and switch between any LLM on the fly. OmniDot (WIP) blends Grok-inspired features with ChatGPT-style "dots" in one clean, unified workspace.

## Status: UI preview
Every screen is built, using preview data from `src/data.ts`. **Nothing connects to a model or a real service yet**: chat replies are a labelled placeholder, and buttons like Connect or Approve only change local state.

Screens: Welcome, Home, Chat (with model picker, task cards, handoffs, memory notes, voice bar), Projects, Agent team, Activity, Cloud computer (takeover and teach-by-showing), Routines, Memory, Connections, Approvals, Models, Settings, and a Stop-all control. Phones get a bottom tab bar.

## Run it
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build
```
Smoke check: with the dev server running, paste `scripts/smoke-routes.js` into the browser console. It visits every screen and fails on errors or blank screens.

## Layout
| Path | What |
|---|---|
| `src/data.ts` | All preview data and types |
| `src/store.ts` | App state and hash router (`#/chat/omni`) |
| `src/ui.tsx` | Shared pieces, including the `Dot` mascot |
| `src/Shell.tsx` | Sidebar, mobile tabs, stop-all dialog, voice bar |
| `src/screens/` | One file per screen |
| `OmniDot Vault/` | Obsidian vault: session notes, features, design, roadmap, graphify code graph |
| `graphify-out/` | graphify knowledge graph of the code |

## Design
Figma captures: https://www.figma.com/design/2Po6CdkkowoLi7hJcsSd8U

The Dot mascots and branding are original. UI references were used for inspiration only and are not in this repo.

## Next
See `OmniDot Vault/Roadmap.md`. Phase 1 is real chat with one model provider, saved projects and tasks, and stop controls that really stop work.
