# OmniDot: session rules

The project memory is the Obsidian vault in `OmniDot Vault/`. The code graph is in `graphify-out/` (built by graphify).

## At the start of every session (before any other work)
1. Read `OmniDot Vault/Home.md`, then the notes it links: `Roadmap.md`, `Product/Features.md`, `Product/Design System.md`, `Engineering/Architecture.md`, `Engineering/Bugs and Fixes.md`, and the newest note in `Sessions/`.
2. Read `graphify-out/GRAPH_REPORT.md` for the code map.
3. Use graphify for questions about the code: `/graphify query "<question>"`, `/graphify path "A" "B"`, `/graphify explain "X"`. Use it before reading source files one by one.
4. In one or two lines, tell the user where the project stands (last session, what's next).

## Before ending every session
Do these before your final message, even when the user doesn't ask:
1. Add a session note `OmniDot Vault/Sessions/<YYYY-MM-DD> Session <N>.md` (goal, what was done, state at the end, next ideas). Use the format of the existing notes.
2. Link the new note from the Sessions list in `OmniDot Vault/Home.md`.
3. Update any note this session changed: `Roadmap.md` (what's done/next), `Features.md` (feature status), `Architecture.md` (files, commands, stack), `Bugs and Fixes.md` (bug, cause, fix, guard), `Design System.md` (colors, type, layout).
4. If code changed, rebuild the graph from the project root:
   ```
   graphify update .
   graphify export obsidian --dir "OmniDot Vault/Graph"
   cp graphify-out/GRAPH_REPORT.md "OmniDot Vault/Graph/"
   ```
5. Tell the user which vault notes were updated.
