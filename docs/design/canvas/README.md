# Design canvas sources

A versioned copy of the [design canvas](https://claude.ai/artifact/K356MBDbrxmKxDs4HcDgqT), so the approved mockups live in the repo too. Snapshot of canvas version `1796648970-75e7` (2026-12-07; screens approved 2026-12-04, How to play step controls removed since).

| File | What |
|---|---|
| `canvas.json` | Canvas layout: which board sits where |
| `Main.dc.html` | Direction A · Chalk Garden (chosen) |
| `InkBotanical.dc.html`, `NightSignal.dc.html` | Directions B and C (rejected, kept for reference) |
| `Flows.dc.html` | How to play, chalk colours, History |
| `HowTo.dc.html` | The How to play component (both games) |
| `Screens*.dc.html` | Screens 1–16 (start, game, help, history, tablet) |
| `build_screens.py`, `build_history.py` | Generate the `Screens*` files from shared parts |
| `add_board.py` | Adds a board entry to `canvas.json` |

`.dc.html` files are Design Component pages: they render only inside the canvas, not as plain HTML in a browser. To look at the design, open the canvas link. To change a generated screen, edit the generator, run it, and publish the result to the canvas; keep this copy and the canvas in step.

Written design spec (tokens, screens, components): [`../../design.md`](../../design.md).
