# 2. Offline React + TypeScript app, Capacitor Android shell

- **Status:** Superseded by [ADR-0003](0003-angular-pwa-with-capacitor-android.md) for framework, layout, routing and settings storage
- **Date:** 2026-12-04
- **Supersedes:** [ADR-0001](0001-modular-monolith-with-backend.md) (backend, contract-first API, native Android)

## Context

The approved scope ([product](../product.md)) defines a fully offline game on web and Android. ADR-0001 assumed a backend with a contract-first API and native Kotlin clients, which conflicts with that: there is no server, no accounts, and one shared UI is wanted.

## Decision

- A single React + Vite + TypeScript app (`apps/web`, `HashRouter`, npm workspaces) holds all UI and logic.
- `apps/android` is a Capacitor host wrapping `apps/web/dist` (`webDir: '../web/dist'`), producing a debug APK via `gradlew assembleDebug`.
- Settings persist in versioned `localStorage`.
- Hardware back is wired to router history through a `platform/` adapter (see [research](../research/capacitor-back-button.md)).
- `apps/api`, `packages/api-contract` and native Kotlin are removed from the target layout.
- Capacitor is pinned to the major that matches the local JDK (6.x for JDK 17; 7+ needs JDK 21); verify before building.

## Consequences

- One UI codebase for both platforms, at the cost of WebView performance and limited native access; the drawing board must be validated on-device.
- No server means no sync, accounts or telemetry; reintroducing a backend needs a new ADR and a contract package.
- Debug-only APK; Play Store signing and iOS are out of scope.
- The first Gradle build needs network for dependencies; the shipped app does not.

## Rejected alternatives

- Native Kotlin + backend (ADR-0001): contradicts the offline, single-codebase brief.
- Capacitor config inside `apps/web`: violates the `apps/android` requirement.
- Ionic React: opinionated styling conflicts with the [design](../design.md) tokens.
- React Native / Flutter: not needed once a web build is primary.
