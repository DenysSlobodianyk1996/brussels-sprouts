# 4. Geometry is the truth; the Region model is derived; the Computer plans on Regions

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

Spec #17 makes both **Games** playable. A **Move** is a free-hand drag, so the engine must judge curves a player actually drew (C2, C3), place the new mark on them, and later let the **Computer** both choose a good Move and draw one the engine accepts. Two representations are possible: the drawn polylines, or a combinatorial model of the board (which **Regions** exist and which **Dots** or **Arms** face each). Each is good at different things: geometry answers "does this curve cross anything?", the combinatorial model answers "which Moves exist?" fast enough to search a game tree.

## Decision

- **Geometry is the truth.** The engine (`src/app/engine/`, pure TypeScript, ADR-0003) keeps every **Curve** as its polyline in board units on a fixed square board. Legality is checked on that geometry: the ends (Lives or Free ends), no crossing of the curve itself, other curves or marks (C2), and the same-Region rule (C3). The new mark goes at the curve's arc-length midpoint.
- **The Region model is derived** from the geometry, never edited on its own. C3 and the Computer read it; nothing writes it except the engine rebuilding it from the curves.
- **The Computer plans on the Region model and routes in geometry, in a Web Worker.** It picks a Move on the Region model (random for easy, a game-tree search for normal), then routes a polyline through the free space of the chosen Region and hands it to the engine like any player's curve. If routing fails it falls back to another legal Move.
- **The screen converts, the engine never sees pixels.** The board maps pointer positions to board units, so a game survives resizing and rotation.

## Consequences

- One source of truth: what a player sees drawn is exactly what is judged, saved and shown in History (`BoardSnapshot`).
- The Region model has to be rebuilt correctly from polylines (faces of a planar drawing), which is the hardest geometry in the app; it is tested through C3 and the Computer's Moves rather than on its own.
- Routing a Computer curve is the riskiest piece; the engine's own check guards it, so a bad route is refused rather than played.
- The Computer's search never touches geometry, so it stays fast enough for a worker with a ~2 s budget.

## Rejected alternatives

- **Combinatorial model as the truth**, with geometry only for display: a drawn curve would have to be translated into the model and back, and any mismatch would show a board that disagrees with the rules.
- **Snapping curves to a grid or graph**: unnatural to draw, and does not match pencil-and-paper play.
- **The Computer searching on geometry**: far too slow for a game-tree search.
