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
`Dot` in `src/ui.tsx`. Shapes: orb, squircle, flower, pebble, clover, capsule. Two round white eye-dots that blink (off under reduced motion). Logo = four overlapping dots.

## Layout
Sidebar (nav + chats grouped Personal/Projects/Team) → main → collapsible Details panel in chat. Phones get a bottom tab bar and a drawer.

## Figma
File: https://www.figma.com/design/2Po6CdkkowoLi7hJcsSd8U (captures of Home, Chat v1/v2, Agent team, Approvals).
Polish from review: Details panel header aligned with chat header; "Live" chip moved off the browser chrome; agent stacks no longer overlap; approval titles read as sentences.

Related: [[Features]]
