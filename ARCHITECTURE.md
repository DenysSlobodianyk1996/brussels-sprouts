# Architecture: Offline React + TypeScript app, Capacitor Android shell

## Overview
brussels-sprouts is an offline game of Brussels Sprouts (see PRODUCT.md for the approved scope). This document holds the structural rules every change must follow; the reasoning behind them lives in the ADRs.

The system ships two client surfaces: **web (primary)** and **Android**. There is no backend. One React + TypeScript codebase (`apps/web`) owns all logic and UI and runs in the browser; `apps/android` wraps that same build in a Capacitor shell (ADR-0002).

## Tech Stack
- **Language:** TypeScript (strict) everywhere. No Kotlin application code; the generated Capacitor Android host is the only native code.
- **Framework:** React + Vite + React Router (`HashRouter`) for `apps/web`; Capacitor (`@capacitor/core`, `@capacitor/app`) wrapping the web build in `apps/android`. Tests: Vitest + React Testing Library.
- **Database:** None. No server. Last-used settings persist in `localStorage` behind a typed, versioned store.
- **Also:** Fonts (Inter, JetBrains Mono) are bundled locally; no CDN, no network calls. The OpenAPI contract and `apps/api` are dropped (ADR-0002) and return only if a backend is ever approved.
- **Deployment:** Web: static `dist/` bundle. Android: debug APK built from that bundle via Capacitor + Gradle. Play Store signing, iOS and any backend are out of scope.

## Project Structure
```
brussels-sprouts/
├── PRODUCT.md              # product definition (owner-maintained)
├── ARCHITECTURE.md         # this contract
├── package.json            # npm workspaces: apps/*, packages/*
├── apps/
│   ├── web/                # React + TS app (primary surface, all UI + logic)
│   │   └── src/{app,features,platform,styles,copy}/
│   └── android/            # Capacitor host: capacitor.config.ts + generated android/ project
├── packages/               # created when the rules engine lands (packages/game-engine: pure TS)
└── .gitignore
```
Create directories only when the first real code needs them. `apps/api` and `packages/api-contract` are removed from the target layout (ADR-0002).

## Conventions & Rules
```mermaid
flowchart LR
  main[main.tsx] --> app
  app --> features
  features --> platform
  features --> copy
  features --> styles
  features -.-> engine[packages/game-engine]
  android[apps/android host] -. wraps dist .-> main
```
- ✅ One codebase: all UI and business rules live in `apps/web`. `apps/android` holds only Capacitor config + the generated native host; it contains no app logic.
- ✅ Features (`src/features/<name>/`) expose a public `index.ts`; other features import only from it, never from internal files.
- ✅ Anything native or browser-environment specific (Capacitor plugins, `localStorage`, back button) is wrapped in `src/platform/` behind a small typed interface, no-op on plain web (`Capacitor.isNativePlatform()`), and mocked in tests.
- ✅ Persisted state goes through a typed, versioned store (key `sprouts.settings.v1`): validate on read, fall back to defaults on missing/corrupt/unavailable storage, keep a slot for the language preference.
- ✅ Routing is `HashRouter` with Vite `base: './'` so the bundle works from the Capacitor WebView with no server. Android hardware back = `navigate(-1)` when router history index > 0 (`window.history.state.idx`), otherwise `App.exitApp()`. Do not rely on the event's `canGoBack`.
- ✅ Styling uses only DESIGN.md tokens, defined once in `src/styles/tokens.css` (`--bg --fg --accent --surface --muted --accent-2 --accent-3`, `--space-4…--space-48`, radii, motion). Fonts are bundled via `@fontsource*`; touch targets ≥ 48dp.
- ✅ The rules engine, when it lands, is pure TypeScript in `packages/game-engine` (no React, DOM or Capacitor imports); UI renders state and sends intents.
- ❌ No network access: no `fetch`/XHR/WebSocket, CDN links, analytics or remote fonts. The Android manifest must not declare `INTERNET`.
- ❌ No business logic in React components beyond presentation state.
- ❌ No secrets or machine paths committed (`local.properties`, signing keys, `.env`). Builds reproduce from a clean checkout: `npm ci` → `build:web` → `cap sync` → `gradlew assembleDebug`.
- ✅ Any feature must state its effect on both web and Android, or record why one is excluded.
- ✅ Scope guard: feature work follows the approved scope list in PRODUCT.md (sections 1–4 remain owner-owned); do not infer features from the project name.

## Decisions

Architectural decisions live as ADRs in [`docs/adr/`](docs/adr/). Current: [ADR-0002 Offline React app with Capacitor Android](docs/adr/0002-offline-react-app-with-capacitor-android.md) (supersedes ADR-0001).
