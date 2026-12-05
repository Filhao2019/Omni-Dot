# Design system

Inspired by the Grok Bot references (light, calm, 3-pane, playful mascots). Original shapes and branding, not a copy.

## Color
| Token | Hex | Use |
|---|---|---|
| canvas | `#F3F4F6` | app background |
| side | `#F7F7F8` | sidebar |
| bubble | `#EEEFF1` | assistant bubbles, soft buttons |
| ink | `#17181C` | text |
| muted / faint | `#5F636C` / `#80848D` | secondary text |
| Dot palette | mint `#10C483`, tangerine `#FF8A1F`, cherry `#FF3B5C`, cobalt `#2F6BFF`, magenta `#EE3FB0`, lemon `#FFC21A`, violet `#8B5CF6` | one per agent |

User bubbles and primary buttons are solid black pills.

## Type
Figtree for everything (friendly geometric). JetBrains Mono only for inline code.

## The Dot mascots
`Dot` in `src/ui.tsx`. Shapes: orb, squircle, flower, pebble, clover, capsule. Two round white eye-dots that blink (off under reduced motion). Logo = four overlapping dots. App icon: `electron/icon.png`, the same four dots from `public/favicon.svg` at 1024×1024 on transparent, used for Windows, macOS and Linux.

## Layout
Sidebar (nav + chats grouped Personal/Projects/Team) → main → collapsible Details panel in chat. Phones get a bottom tab bar and a drawer.

## Update banner
A full-width strip above everything (`bg-cobalt/10`, bottom border): bold "New Update" heading, one muted status line, progress bar with percent while downloading, one black primary pill (Update now → Downloading… → Try again / Restart and install) and an outline Cancel. Wraps under the text at 375px. Installs that can't update themselves (unsigned macOS, .deb, .rpm) show the same strip with one **Download** pill and the install instruction appended to the status line.

## AI provider cards (Models, PR #6)
Same card as Connections: rounded-3xl border, 44 px letter tile in a Dot hue when connected (Anthropic tangerine, OpenAI violet, xAI cherry, Google cobalt, DeepSeek magenta, Ollama mint), grey `#c9ccd3` when off. Status chip: Connected (good), Web session (info, subscription only), Needs attention (bad), Off (plain). Connections lists providers as plain chips in a normal Section. The model picker shows a mint dot for models that can reply.

## Figma
File: https://www.figma.com/design/2Po6CdkkowoLi7hJcsSd8U (captures of Home, Chat v1/v2, Agent team, Approvals).
Polish from review: Details panel header aligned with chat header; "Live" chip moved off the browser chrome; agent stacks no longer overlap; approval titles read as sentences.

## Chat (v1.1.0)
Sidebar lists one chat per Dot: Omni under Personal, specialists under Team. Chat header: model picker (sets that Dot's model), Clear chat (eraser icon) once there are messages. An empty chat shows the Dot's greeting as a bubble that is not saved. Team cards get a black **Chat** pill first. Home's last card is **Tokens today** (gauge icon, total, sent · received line).

Related: [[Features]]
