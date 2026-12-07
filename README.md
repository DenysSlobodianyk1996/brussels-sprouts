# Brussels Sprouts

Two offline pencil-and-paper topology games for the web and Android:

- **Sprouts** (default): join dots with curves that never cross; each move adds a dot; the last player able to move wins. A real contest.
- **Brussels Sprouts**: the same with crosses, except every game lasts exactly 5n − 2 moves, so the winner is fixed from the start. Finding out why is the fun.

Play against the computer (easy / strong / perfect in Sprouts) or a friend on the same device, in English, Ukrainian, German, French, Italian or Spanish. No account, no network.

## Design

**Chalk Garden**: a dark slate chalkboard, hand-drawn curves in chalk colours, Caveat and Rubik.

- Design canvas with all 16 approved screens: https://claude.ai/artifact/K356MBDbrxmKxDs4HcDgqT
- Tokens, screens and components: [`docs/design.md`](docs/design.md)
- Canvas sources (versioned copy of the mockups): [`docs/design/canvas/`](docs/design/canvas/)

## Docs

| What | Where |
|---|---|
| Product vision and scope | [`docs/product.md`](docs/product.md) |
| Game rules (the rulebook) | [`docs/brussels-sprouts/rules.md`](docs/brussels-sprouts/rules.md) |
| Domain terms | [`GLOSSARY.md`](GLOSSARY.md) |
| Architecture decisions | [`docs/adr/`](docs/adr/) (current: ADR-0003) |
| Research notes | [`docs/research/`](docs/research/) |
| Agent setup (issues, labels) | [`CLAUDE.md`](CLAUDE.md), [`docs/agents/`](docs/agents/) |

## Stack

Angular 22 PWA, wrapped for Android with Capacitor 9; Tailwind, ngx-translate, Vitest. See [ADR-0003](docs/adr/0003-angular-pwa-with-capacitor-android.md).

## Android debug APK

Needs Node 24, JDK 21 and the Android SDK (platform 37), with `ANDROID_HOME` set (or `android/local.properties` with `sdk.dir=...`, which is gitignored).

```sh
npm ci
npm run android:apk   # web build → cap sync android → gradlew assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk
```

In CI, start the **Android debug APK** workflow by hand (Actions → Run workflow); it uploads the APK as an artifact. It never runs on its own.

## Status

Design and rules approved; the app-shell spec is [issue #5](https://github.com/DenysSlobodianyk1996/brussels-sprouts/issues/5). No code yet.
