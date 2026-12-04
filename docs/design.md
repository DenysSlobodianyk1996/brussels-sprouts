# Design: Chalk Garden

**Status:** draft, awaiting owner approval. Nothing is implemented until this is approved.
**Canvas:** [Brussels Sprouts — design directions](https://claude.ai/artifact/K356MBDbrxmKxDs4HcDgqT) (A · Chalk Garden and A · Flows are the chosen direction; B and C are rejected options kept for reference).

## 1. Idea

A slate chalkboard you draw on. Hand-drawn curves in two chalk colours, one per player; nothing competes with the board. Calm, a little playful, never cute: no mascots, no confetti, no gradients.

- **Voice:** short second-person sentences, plain words. "Olena, your move." "That line crosses another one." No exclamation marks except on the win line.
- **Must feel different from the Dots and Boxes app:** dark board, handwritten titles, board-first screens, bottom sheets instead of form pages.

## 2. Tokens

### 2.1 Colour

| Token | Value | Use |
|---|---|---|
| `--ground` | `#17211B` | app background, side panel |
| `--board` | `#1F2B24` | drawing surface, cards |
| `--sheet` | `#2A3830` | bottom sheet, pills, selected step |
| `--line` | `#3A4A40` | dividers, borders |
| `--chalk` | `#EEF2E6` | text, crosses, strokes |
| `--chalk-dim` | `#C9D3C5` | secondary text |
| `--muted` | `#A9B7A6` | captions, labels |
| `--hint` | `#F2C14E` | free-end markers, hints |
| `--error` | `#FF8A7A` | illegal-curve preview, errors |

**Player colours** (each player picks one; the other player's pick is disabled): Sprout lime `#B5E655` (default player 1), Chalk pink `#F49AC1` (default player 2), Sky `#8FD3F4`, Lilac `#C3A6F2`, Peach `#F7B58A`, Mint `#7FE0C2`, Lemon `#F5E663`, Coral `#FF8A7A`. All are light chalks on the dark board; players are also told apart by name labels, never by colour alone. The computer is drawn in `--chalk-dim`.

Dark theme only for v1. A light "paper" theme is a later item.

### 2.2 Type

- **Caveat** 600/700: titles, player names in the turn pill, step numbers, counts.
- **Rubik** 400/500/700: all UI text.
- Both cover Latin and Cyrillic (all six languages). Self-hosted woff2, no CDN.
- Scale: 12 meta · 14 body · 16 buttons · 24/30/36 Caveat headings · 46+ Caveat hero.

### 2.3 Space, shape, motion

- Spacing unit 8 px; scale 4, 8, 12, 16, 24, 32, 48.
- Radius: 10 px inputs, 12 px cards, 24 px sheet top, pill (999 px) buttons and toggles.
- Touch targets ≥ 44 px (colour swatches: 26 px visual inside a 44 px hit area).
- Motion: 100 / 180 / 280 ms, `cubic-bezier(0.3, 0, 0.1, 1)`. Curves "draw in" with a stroke-dash animation. Everything respects `prefers-reduced-motion`.

## 3. Screens & structure

Flow: **Welcome → Settings → Game**, with returning players skipping Welcome and a saved game resuming.

- **Welcome:** title, one-line pitch, the **How to play** component, Start.
- **Settings (bottom sheet over the board):** mode toggle (2 players / vs computer), player names, colour swatches per player, starting crosses stepper, Play. **History** is an accordion at the foot of the sheet.
- **Game:** full-bleed board. Top: menu and info buttons, "Move 3 of 8". Bottom: turn pill in the current player's colour ("Olena, your move").
- **Info panel:** slides in from the right over any screen; contains the same How to play component plus a link to the full rules.
- **Game result:** to be designed (sheet over the finished board: winner, Rematch, Settings).

## 4. Components

- **How to play:** animated board stepping through five rules (crosses and arms, joining ends, the stroke, no crossing, last mover wins), with the numbered steps listed beside it. Auto-plays; tapping a step or prev/next takes control. One component, used on Welcome and in the info panel.
- **Bottom sheet:** handle, Caveat title, content; drags down to dismiss.
- **History accordion:** one entry per finished game: players (in their colours), winner, crosses, moves, who started, date and time. Entries expand for detail; "Clear history" at the end.
- **Turn pill:** player colour dot + Caveat line.
- **Colour swatch row:** eight chalk dots, radio-group semantics.

## 5. Never

- Gradients, glows, full-screen colour fills.
- Mascots, cartoon illustration, emoji.
- Exclamation marks in errors or neutral copy.
- Anything that copies the Dots and Boxes app's cream/coral/teal palette or icon-heavy header.
