# Design: Chalk Garden

**Status:** approved (2026-12-04): concept and all 16 screens.
**Canvas:** [Brussels Sprouts — design directions](https://claude.ai/artifact/K356MBDbrxmKxDs4HcDgqT), sources versioned in [`design/canvas/`](design/canvas/) (A · Chalk Garden, A · Flows and the "All screens" boards are the chosen direction; B and C are rejected options kept for reference).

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
- Motion: 100 / 180 / 280 ms (`--motion-fast` / `--motion-base` / `--motion-slow`), `cubic-bezier(0.3, 0, 0.1, 1)` (`--ease-chalk`). Curves "draw in" with a stroke-dash animation over 480 ms (`--motion-draw`). Everything respects `prefers-reduced-motion`.
- Top bar: the Game screen's top bar is `--bar-height` (44 px) tall; the status line sits `--space-3` below it.

## 3. Screens & structure

Flow: **Welcome → New game sheet → Game → Result sheet**. Pages: `/` Welcome, `/new` New game sheet (over an empty board), `/game`, `/history`, `/rules`; the info panel, language menu and dialogs are overlays. Android back closes an overlay first, then the sheet or page; on Welcome it exits. Welcome is shown once: from the next launch the app opens on the New game sheet, unless a game is in progress (then Welcome, with Resume). Leaving a game, finished or not, lands on the New game sheet.

Numbers match the canvas's "All screens" boards.

1. **Welcome, first visit:** title, pitch, How to play with a tab per Game (starting on the Game selected for New game; no Full rules link), Start; language and info buttons top-right.
2. **Welcome, returning:** the unfinished game as a card with Resume; New game below.
3. **New game sheet, two players:** Game toggle (Sprouts / Brussels Sprouts), Opponent toggle (Friend / Computer), names with chalk colours, starting dots/crosses stepper, Play; History accordion at the foot. A header over the board has Home (back to Welcome) top-left and the language and info buttons top-right; info opens on the Game selected on the sheet.
4. **New game sheet, vs computer** (the default opponent): player 2 becomes a fixed "Computer" row. In Sprouts a Difficulty toggle (easy / normal, default normal) sits under it; in Brussels Sprouts it is hidden and a one-line teaser about the trick shows instead.
5. **History open:** last 20 finished games, newest first; an opened entry shows the final board, game, n, moves, who started, date. No clear button.
6. **Game, your turn:** full-bleed board, top bar (menu, "Sprouts · move 3", info), free dots ringed in `--hint`, turn pill. The first move shows a coin-toss note ("Olena goes first").
7. **Game, drawing (legal):** dashed line follows the finger in the player's colour; valid targets ringed.
8. **Game, drawing (illegal):** the line turns `--error`, a status line says why, nothing is placed.
9. **Game, computer thinking:** board locked, computer's line drawn in `--chalk-dim`, pill "Computer is thinking…".
10. **Result sheet:** winner in their colour (the one exclamation mark the voice allows), how it ended, Rematch, Change settings. Brussels Sprouts adds the reveal of the trick.
11. **Info panel:** slides in from the right; Game tabs; the How to play component; link to full rules.
12. **Full rules:** one scrolling page per game, from `docs/brussels-sprouts/rules.md`.
13. **Language menu:** six languages by native name; applies immediately.
14. **Game menu + leave confirmation:** New game, Language, How to play, Leave game; leaving always asks "Leave this game?" and warns that unfinished games don't go into history.
15. **Tablet / landscape:** board left, 300 px rail right with turn pill, players and an always-open How to play.
16. **History:** the New game sheet's accordion shows only the last 3 games and an "All games" link to the `/history` page, which lists all 20 newest first; entries open to the final board, game, n, moves, opponent/difficulty, date.

## 4. Components

- **How to play:** animated board stepping through five rules of the selected game (Sprouts: dots and lives, joining, the new dot, no crossing, last mover wins; Brussels Sprouts: the same with crosses and strokes), with the numbered steps listed beside it. Auto-plays; tapping a step takes control. One component, used on Welcome and in the info panel, both times under the same Game tabs.
- **Bottom sheet:** handle, Caveat title, content; drags down to dismiss.
- **History accordion:** last 20 finished games: players (in their colours) and winner; an opened entry shows the final board, game, n, moves, who started, date and time. No clear button.
- **Turn pill:** player colour dot + Caveat line.
- **Colour swatch row:** eight chalk dots, radio-group semantics.

## 5. Never

- Gradients, glows, full-screen colour fills.
- Mascots, cartoon illustration, emoji.
- Exclamation marks in errors or neutral copy.
- Anything that copies the Dots and Boxes app's cream/coral/teal palette or icon-heavy header.
