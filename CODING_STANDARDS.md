# Coding Standards

Rules every change must follow; `/code-review` checks diffs against this file. The reasoning behind them lives in [`docs/adr/`](docs/adr/) (current architecture: [ADR-0002](docs/adr/0002-offline-react-app-with-capacitor-android.md)).

## Project structure

```
brussels-sprouts/
├── package.json            # npm workspaces: apps/*, packages/*
├── apps/
│   ├── web/                # React + TS app (primary surface, all UI + logic)
│   │   └── src/{app,features,platform,styles,copy}/
│   └── android/            # Capacitor host: capacitor.config.ts + generated android/ project
├── packages/
│   └── game-engine/        # pure-TS rules engine (created when it lands)
└── docs/                   # product, design, ADRs, research, agent config
```

Create directories only when the first real code needs them.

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

## Rules

### Stack
- ✅ TypeScript in `strict` mode everywhere. No Kotlin application code; the generated Capacitor Android host is the only native code.
- ✅ Tests use Vitest + React Testing Library.
- ❌ No backend, `apps/api` or API-contract package unless a new ADR approves one.

### Boundaries
- ✅ One codebase: all UI and business rules live in `apps/web` (and `packages/game-engine`). `apps/android` holds only Capacitor config + the generated native host.
- ✅ Features (`src/features/<name>/`) expose a public `index.ts`; other features import only from it, never from internal files.
- ✅ Anything native or browser-environment specific (Capacitor plugins, `localStorage`, back button) is wrapped in `src/platform/` behind a small typed interface, no-op on plain web (`Capacitor.isNativePlatform()`), and mocked in tests.
- ✅ The rules engine is pure TypeScript in `packages/game-engine`: no React, DOM or Capacitor imports. UI renders state and sends intents.
- ❌ No business logic in React components beyond presentation state.

### Platform behaviour
- ✅ Persisted state goes through a typed, versioned store (key `sprouts.settings.v1`): validate on read, fall back to defaults on missing/corrupt/unavailable storage, keep a slot for the language preference.
- ✅ Routing is `HashRouter` with Vite `base: './'` so the bundle works from the Capacitor WebView with no server. Android hardware back = `navigate(-1)` when router history index > 0 (`window.history.state.idx`), otherwise `App.exitApp()`. Do not rely on the event's `canGoBack`.
- ❌ No network access: no `fetch`/XHR/WebSocket, CDN links, analytics or remote fonts. The Android manifest must not declare `INTERNET`.

### Styling
- ✅ Use only the tokens from [`docs/design.md`](docs/design.md), defined once in `src/styles/tokens.css` (`--bg --fg --accent --surface --muted --accent-2 --accent-3`, `--space-4…--space-48`, radii, motion).
- ✅ Fonts (Inter, JetBrains Mono) are bundled via `@fontsource*`; touch targets ≥ 48dp.

### Build & repo hygiene
- ❌ No secrets or machine paths committed (`local.properties`, signing keys, `.env`).
- ✅ Builds reproduce from a clean checkout: `npm ci` → `build:web` → `cap sync` → `gradlew assembleDebug`.

### Scope
- ✅ Any feature states its effect on both web and Android, or records why one is excluded.
- ✅ Feature work follows the approved scope in [`docs/product.md`](docs/product.md); do not infer features from the project name.
