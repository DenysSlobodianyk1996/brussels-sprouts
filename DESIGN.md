## 1. Vision & Voice

- **Product type:** other
- **Visual direction:** Sprout Signal
- **Personality:** vivid, quick, a little cheeky — never corporate
- **Audience:** People who want to get things done fast and feel a small hit of progress each time; they should feel brisk and rewarded, not managed.
- **Voice:** Short, second-person sentences with no exclamation marks except on completion; lowercase-friendly verbs, zero jargon.
- **Sounds like:**
  - CTA: "Plant it"
  - Error: "That didn't take. Check your connection and try again."
  - Empty: "Nothing growing yet. Add the first one."
- **Signature moves:** A 4px leaf-green left rule on any active or selected row, card or list item; Status chips are solid-filled saturated pills (green = done, coral = needs attention, yellow = pending) with dark text o; A sprout glyph that grows through three stages as the progress indicator, replacing generic bars; Large 40px numerals in JetBrains Mono for key counts
- **Never:** No purple or blue gradients, no gradient backgrounds at all; No mascots or cartoon illustration; No exclamation-mark cheerleading in error or neutral copy; No full-screen color fills; saturation only on signals

## 2. Tokens

### 2.1 Palette

| Token | Value |
|-------|-------|
| `bg` | `#F7FAF4` |
| `fg` | `#14210F` |
| `accent` | `#1E8E3E` |
| `surface` | `#FFFFFF` |
| `muted` | `#5B6B52` |
| `accent-2` | `#FF5A4F` |
| `accent-3` | `#FFC83D` |
- Usage: accent: Primary actions, selected state and 'done' status · accent-2: Needs-attention states, errors and destructive confirmations · accent-3: Pending, in-progress and highlight-of-the-day states only

### 2.2 Typography

- Families: `Inter, system-ui, sans-serif`; `JetBrains Mono, monospace`
- Scale: compact (14px body, 12px meta, 20/28/40 headings)

### 2.3 Spacing & Layout

- Unit: 8px
- Scale: 4, 8, 16, 24, 32, 48

### 2.4 Radii

- Default: 10px
- Chip: 6px
- Round: 9999px

### 2.5 Motion

- Durations (ms): 100, 180, 280
- Easings: `cubic-bezier(0.3, 0, 0.1, 1)`; `ease-out`

### 2.6 Shadows

_Not yet defined — set in the Design tab._

## 3. Component Library

<!-- constructor-seed: Sprout Signal -->
**Direction: Sprout Signal**
Inspired by Duolingo's saturated, playful color confidence, Linear's disciplined information density, and Notion Calendar's crisp chips. It takes the product name literally as a bold, green-forward identity: a vivid chartreuse-to-leaf green system with a hot coral and a sunny yellow as supporting hues, so the product reads as alive and energetic on both web and Android. What makes it NOT Duolingo is that the saturation is confined to signals (status, progress, actions) on a near-white, cool-tinted canvas with tight, tool-like density, instead of mascots and whole-screen color fills. Since the product is undefined, the palette and voice stay domain-neutral and work for any task-or-content tool.

Precedents: Duolingo, Linear, Notion Calendar

### 3.1 Primitives

_To be filled in as the project evolves._

### 3.2 Composites

_To be filled in as the project evolves._

## 4. Screens & Patterns

<!-- constructor-composition: Sprout Signal -->
**Composition**
- Web page grid: 12 columns, max width 1200px, 24px gutters, left-aligned text throughout
- Hero is a split 7/5: copy and single CTA left, framed product screenshot right; never centered
- Section rhythm: image alternates sides each section; exactly one full-bleed green band (--accent) per page for the closing CTA
- Media is real product screenshots in a 10px-radius frame with a 1px border; no illustration
- Lists render as cards below 5 rows and flip to a dense table at 5 or more rows
- Forms are single column, labels above fields, max width 420px, primary action left-aligned
- Web app chrome: 240px left sidebar collapsing to icons under 1024px; Android uses a bottom nav with 4 items max
- Centered layout only for single-action empty states
- Detail views use a main column plus a 320px right rail for metadata
- Android mirrors web spacing on the 8px unit; touch targets minimum 48dp

- Welcome (hero)
- Rules walkthrough (steps)
- Settings
- Game (board)
- Game result (sheet)
- Language switcher

## 5. Principles & Do/Don't

**Principles**

- Color means state, never decoration
- Dense by default, airy only at moments of completion
- Same rules on web and Android: one token set, two surfaces

**Do / Don't**

- Don't: No purple or blue gradients, no gradient backgrounds at all
- Don't: No mascots or cartoon illustration
- Don't: No exclamation-mark cheerleading in error or neutral copy
- Don't: No full-screen color fills; saturation only on signals

## 6. Roadmap Status

### Designed

### Implemented

### Shipped
