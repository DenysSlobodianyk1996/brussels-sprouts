# Product

## 1. Vision

brussels-sprouts is an offline digital version of *Brussels Sprouts*, the pencil-and-paper topological game: players take turns drawing curves between crosses on a board, and the last player able to move wins. It runs on the web and on Android from one codebase.

_The owner still needs to sharpen this (why this game, why now). Use `/grill-with-docs`._

## 2. Problem & Audience

_Not yet defined by the owner._ Name one specific person (role, context) and what they want from this game that pen and paper or existing apps don't give them.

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

**Non-goals** (from [ADR-0002](docs/adr/0002-offline-react-app-with-capacitor-android.md)): no backend, accounts, sync, online multiplayer or telemetry; no iOS; no Play Store release build.

Principles: _to be defined by the owner._ Do not infer features from the project name.

## 5. Success Signals

_Not yet defined by the owner._ Describe observable behaviours that would show the product delivers value; avoid numbers that don't come from real data.
