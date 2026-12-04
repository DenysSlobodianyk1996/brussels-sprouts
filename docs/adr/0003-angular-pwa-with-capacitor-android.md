# 3. Angular PWA, Capacitor Android shell, one root project

- **Status:** Accepted
- **Date:** 2026-12-04
- **Supersedes:** [ADR-0002](0002-offline-react-app-with-capacitor-android.md) (React, `apps/*` + `packages/*` layout, HashRouter, versioned settings store). Still holds from ADR-0002: offline, no backend, one codebase for web and Android, Capacitor for Android.

## Context

The owner prefers Angular. The app is a sister of an existing Dots and Boxes app (Vue + Capacitor) whose page flow and approaches it follows, without sharing code. Research: [`docs/research/angular-pwa-capacitor.md`](../research/angular-pwa-capacitor.md).

## Decision

- **Angular 22.3** (standalone, zoneless, signals, esbuild), **Node 24**, **TypeScript ~6.0** (pinned; Angular 22 rejects TS 7).
- **One Angular CLI project at the repo root**; Capacitor's `android/` beside it. The game engine lives in `src/app/engine/` as pure TypeScript with no Angular imports.
- **PWA** via `@angular/service-worker`; all assets incl. self-hosted fonts prefetched. The service worker is **disabled inside the Android app** (`!Capacitor.isNativePlatform()`).
- **Capacitor 9** (minSdk 26, JDK 21), `webDir: dist/<project>/browser`, app id `app.brusselssprouts`, name "Brussels Sprouts", orientation unlocked.
- **Routing:** Angular Router with path URLs (no hash). Android back: `Location.back()` when possible, else `App.exitApp()`.
- **Settings:** plain `localStorage` keys; unreadable values fall back to defaults (no schema versioning).
- **i18n:** ngx-translate 18, runtime switching, six languages (en, uk, de, fr, it, es) as TS objects typed against `en`, with a key-parity test.
- **Styling:** Tailwind 4.3 on plain CSS; design tokens as CSS variables (no Sass).
- **Tests:** Vitest for engine and components; Playwright for end-to-end flows and screenshots.
- **CI/CD:** GitHub Actions lint/test/build on PRs; deploy the PWA to GitHub Pages on merge to `main` **only when app code changes** (docs-only changes don't deploy). Android workflow exists but runs only on manual dispatch, building a debug APK.

## Consequences

- Very fresh versions (Capacitor 9 was 4 days old at decision time): expect early bugs; the Android workflow stays off meanwhile.
- No code reuse from the Dots and Boxes app: its Vue components, composables and i18n wiring are rewritten.
- One project means no workspace tooling; the engine's purity is a lint/test rule, not a package boundary.

## Rejected alternatives

- React (ADR-0002): owner preference for Angular.
- Vue, to copy the Dots and Boxes app: the owner wants an independent app.
- `@angular/localize`: one build per language; no runtime switching in a single APK.
- Transloco: next major still in alpha at decision time.
- Capacitor 8: proven but one major behind for a new, long-lived app.
