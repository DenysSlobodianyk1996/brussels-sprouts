# Product

## 1. Vision

brussels-sprouts is an offline app for two pencil-and-paper topology games. **Sprouts** (the default) is a real contest: players join dots with curves that never cross, each move adds a dot, and the last player able to move wins. **Brussels Sprouts**, its namesake sibling, looks the same with crosses instead of dots, but every game lasts exactly 5n − 2 moves, so the winner is fixed from the start; discovering that is the fun. Full rules: [`brussels-sprouts/rules.md`](brussels-sprouts/rules.md). It runs on the web and on Android from one codebase.

## 2. Problem & Audience

Casual players of classic pen-and-paper games, on a phone or in a browser, with no account and no network. Two ways to play: two people taking turns on one device, or one person against the computer.

## 3. Core Product & Scope

**Approved scope** (roadmap, in rough build order):

- Offline app shell with Android build
- Rules engine for both games (Sprouts and Brussels Sprouts)
- Game page with freehand drawing
- Two players on one device
- Play vs computer (the default opponent): a search-based opponent in Sprouts with difficulty easy / strong / perfect; any legal move in Brussels Sprouts
- Settings sheet: game (Sprouts default), opponent, difficulty, names, chalk colours, starting dots/crosses
- History: last 20 finished games with their final board
- Welcome page and info panel with the animated How to play; full rules page
- Localization: English, Ukrainian, German, French, Italian, Spanish

Each item goes through the main flow (`/grill-with-docs` → `/to-spec` → `/to-tickets` → `/implement`) before it is built.

## 4. Principles & Non-goals

**Non-goals** (from [ADR-0002](adr/0002-offline-react-app-with-capacitor-android.md)): no backend, accounts, sync, online multiplayer or telemetry; no iOS; no Play Store release build.

Principles: _to be defined by the owner._ Do not infer features from the project name.

## 5. Success Signals

_Not yet defined by the owner._ Describe observable behaviours that would show the product delivers value; avoid numbers that don't come from real data.
