# Architecture: Modular Monolith (provisional, pre-product)

## Overview
brussels-sprouts has no application code, manifests, or product definition yet (see PRODUCT.md, which is empty of decisions). This document therefore fixes only the structural rules that are safe to commit to before the product is defined. It does not choose features or domain boundaries. Anything marked **TBD** must be decided by the owner and recorded in the Decision Record before implementation starts.

The system ships two client surfaces: **web (primary)** and **Android**. Both are in scope. The working assumption is one backend that owns all business logic, exposed through a single versioned API, with a web client and an Android client as thin consumers. If the product turns out to be offline-first, or to need no backend, revisit this document.

## Tech Stack
- **Language:** TBD. Proposed: TypeScript for backend and web, Kotlin for Android.
- **Framework:** TBD. Proposed: a mainstream Node.js HTTP framework for the API, a React-based web app, and native Android with Jetpack Compose.
- **Database:** TBD. Proposed: PostgreSQL, but only if the product needs persistent server-side data.
- **Also:** An API contract (OpenAPI) as the single source of truth shared by both clients. It is generated, never hand-duplicated.
- **Deployment:** TBD. Web and API as containers; Android as a signed APK/AAB. Agent scratch dirs (`.morning-*`, `.kanban-*`) are git-ignored and never part of a build.

## Project Structure
```
brussels-sprouts/
├── PRODUCT.md              # product definition (owner-maintained)
├── ARCHITECTURE.md         # this contract
├── apps/
│   ├── api/                # backend: modules/<feature>/{domain,app,infra,http}
│   ├── web/                # web client (primary surface)
│   └── android/            # Android client
├── packages/
│   └── api-contract/       # OpenAPI spec + generated client types
└── .gitignore
```
Create directories only when the first real code needs them. This layout is a target, not scaffolding to generate up front.

## Conventions & Rules
```mermaid
flowchart LR
  web --> contract[api-contract]
  android --> contract
  contract --> api
  api --> http --> app --> domain
  app --> infra
  infra --> domain
```
- ✅ All business rules live in `apps/api` domain/app code. Clients only render state and send intents.
- ✅ Each backend feature is a module with an explicit public interface. Modules talk to each other only through that interface.
- ✅ Web and Android consume the backend only via `packages/api-contract`. Any API change updates the contract in the same change.
- ❌ No business logic in controllers/handlers, UI components, or Android ViewModels beyond presentation state.
- ❌ `domain` must not import from `infra`, `http`, or any framework.
- ❌ Modules must not read each other's database tables or internal files.
- ❌ No feature work before PRODUCT.md sections 1–4 are filled in. Do not infer features from the project name.
- ✅ Any feature must state its effect on both web and Android, or explicitly record why one is excluded.
- ✅ Secrets come from the environment and are never committed. Builds must be reproducible from a clean checkout.

## Decision Record
<!-- ADR-style: Context / Decision / Consequences. Append new records below; never rewrite history. -->
- **Status:** accepted (2026-12-04), provisional on stack choice
- **Context:** The repo is empty and the product is undefined. Two platforms (web primary, Android) are declared, so the main risk is duplicated or divergent logic across clients.
- **Decision:** Modular monolith with a single backend, a contract-first API, and thin web and Android clients. Language, framework, database and hosting are deliberately left TBD, with proposals above, pending the owner's product definition and team familiarity.
- **Consequences (accepted tradeoffs):**
  - Provisional rules may be partly revised once the product is defined.
  - Contract-first adds upfront discipline in exchange for consistency across two clients.
  - Native Android means two UI codebases rather than one shared one.
- **Rejected alternatives:**
  - Microservices: no team or scale to justify the operational cost.
  - Cross-platform single UI codebase (e.g. React Native or Flutter): not ruled out, but not chosen without knowing the product's native-capability needs.
  - Full-stack lock-in now: premature with no product definition.