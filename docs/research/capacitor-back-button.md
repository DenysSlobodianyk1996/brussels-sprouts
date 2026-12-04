
# Domain Dossier

## Task research — 2026-12-04 (Build offline React + TypeScript app shell with routing and )

# Domain Research

Note: only search-snippet results were read (no page fetches); claims below are cited from search result summaries of official Capacitor docs.

### Domain concepts & invariants
- Capacitor's `App` plugin `backButton` listener is Android-only. Registering any listener DISABLES the default back behaviour (the WebView no longer navigates back on its own), so the app must navigate itself, e.g. `window.history.back()`. ([App Capacitor Plugin API](https://capacitorjs.com/docs/apis/app))
- The listener event carries `canGoBack: boolean` (false when the history stack is on the first entry). Standard handler: if `canGoBack` navigate back, else `App.exitApp()`. `exitApp()` is intended only for use inside the backButton handler. ([App Capacitor Plugin API](https://capacitorjs.com/docs/apis/app))
- Config option `disableBackButtonHandler` and method `toggleBackButtonHandler(...)` exist (Android only) to turn off the built-in handler. ([App Capacitor Plugin API](https://capacitorjs.com/docs/apis/app))
- The web bundle folder is set by `webDir` in the Capacitor config; `npx cap sync` copies the already-built bundle into native projects and updates native deps. A missing/incorrect `webDir` produces a "can't find web assets directory" error. ([Development Workflow](https://capacitorjs.com/docs/basics/workflow), [Troubleshooting Android](https://capacitorjs.com/docs/android/troubleshooting))

### Standard approaches
- Build chain: web build (`npm run build`) → `npx cap sync android` → Gradle in the Android project dir (`./gradlew assembleDebug`). Capacitor has no standalone debug-build command; docs direct CI/CLI builds to Gradle. `npx cap build android` is aimed at signed APK/AAB, so it is out of scope (no Play signing). Debug APK normally lands in `android/app/build/outputs/apk/debug/` (general Gradle convention, not confirmed in fetched docs). ([cap build](https://capacitorjs.com/docs/cli/commands/build), [Development Workflow](https://capacitorjs.com/docs/basics/workflow))
- Back-button ↔ router wiring: the web `canGoBack` flag reflects the WebView history; a router-aware design should call the router's `navigate(-1)` (not raw `history.back()` where equivalent) and decide exit on router state. For testability, put the decision in a pure function `handleBack({canGoBack}) → 'back' | 'exit'` and inject `App`/`navigate` so Vitest can mock `@capacitor/app` and fire the listener. (Design recommendation derived from the above docs; not separately sourced.)
- Repo layout note: Capacitor expects the native `android/` project beside the web project's `capacitor.config`; the brief wants `apps/android`. Capacitor config `webDir` is relative to the config file, so a plan must pick where `capacitor.config.ts` lives (apps/web with `android` platform dir configurable, or apps/android) and keep `cap sync` run from there. Unverified — planner should check Capacitor `android.path`/config docs.

### Pitfalls
- Registering `backButton` without handling the `canGoBack=false` case leaves the user unable to exit the app (default behaviour is disabled). ([App API](https://capacitorjs.com/docs/apis/app))
- Calling `exitApp()` outside the back handler is discouraged by the docs. ([App API](https://capacitorjs.com/docs/apis/app))
- Listener registration is async (returns a handle with `remove()`); in React, register in `useEffect` and remove on cleanup, otherwise StrictMode double-mount stacks duplicate handlers that navigate back twice. (General React/Capacitor practice; not from a fetched source.)
- `canGoBack` reflects browser history, so a router that `replace`s routes or a deep-linked first entry can falsely report "cannot go back" or allow back into a non-app page; keep Game→Settings→Welcome as push navigation (consistent with project UX note "simple push navigation with hardware back handling").
- Offline requirement: Google Fonts (Inter/JetBrains Mono) must be bundled locally (e.g. self-hosted woff2 / @fontsource) — CDN links break the "no network calls" rule. Also avoid `server.url` live-reload config in the Capacitor config for the APK. (Reasoned from the brief; unsourced.)
- Local-storage persistence: guard `JSON.parse` of stored settings with a schema/default fallback, as WebView storage may be empty/corrupt; version the storage key. (General practice; unsourced.)
- Not found in research: Capacitor-specific guidance on routing mode (BrowserRouter vs HashRouter) — only snippets available; Capacitor serves from `https://localhost` so BrowserRouter generally works, but verify.

### Protocol References
No external API/protocol integration (offline app). Official references the later phases may read:
- **Capacitor App plugin API** — [https://capacitorjs.com/docs/apis/app](https://capacitorjs.com/docs/apis/app) — backButton, BackButtonListenerEvent, exitApp; confirmed by fetch: no (search snippet only)
- **Capacitor Development Workflow** — [https://capacitorjs.com/docs/basics/workflow](https://capacitorjs.com/docs/basics/workflow) — sync/webDir; confirmed by fetch: no

### Sources
- [App Capacitor Plugin API](https://capacitorjs.com/docs/apis/app) — backButton semantics, canGoBack, exitApp.
- [Development Workflow](https://capacitorjs.com/docs/basics/workflow) — cap sync, webDir.
- [CLI Command - cap build](https://capacitorjs.com/docs/cli/commands/build) — signed build only; Gradle recommended for CLI/CI.
- [Troubleshooting Android Issues](https://capacitorjs.com/docs/android/troubleshooting) — webDir error.

