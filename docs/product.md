# Product

## 1. Vision

brussels-sprouts is an offline digital version of *Brussels Sprouts*, the pencil-and-paper topology game. Players take turns joining two free arms with a curve that crosses no existing line, then drawing a short stroke across it to make a new cross; the last player able to move wins. Every game lasts exactly 5n − 2 moves (n = starting crosses), so the winner depends only on n. Full rules: [`brussels-sprouts/rules.md`](brussels-sprouts/rules.md). It runs on the web and on Android from one codebase.

_The owner still needs to sharpen this (why this game, why now). Use `/grill-with-docs`._

## 2. Problem & Audience

Casual players of classic pen-and-paper games, on a phone or in a browser, with no account and no network. Two ways to play: two people taking turns on one device, or one person against the computer.

## 3. Core Product & Scope

**Approved scope** (roadmap, in rough build order):

- Offline app shell with Android build
- Brussels Sprouts rules engine
- Game page with drawing interaction
- Play vs computer
- Two players on one device
- Settings page
- Welcome page with visual rules
- English and Ukrainian localization

Each item goes through the main flow (`/grill-with-docs` → `/to-spec` → `/to-tickets` → `/implement`) before it is built.

## 4. Principles & Non-goals

**Non-goals** (from [ADR-0002](adr/0002-offline-react-app-with-capacitor-android.md)): no backend, accounts, sync, online multiplayer or telemetry; no iOS; no Play Store release build.

Principles: _to be defined by the owner._ Do not infer features from the project name.

## 5. Success Signals

_Not yet defined by the owner._ Describe observable behaviours that would show the product delivers value; avoid numbers that don't come from real data.
