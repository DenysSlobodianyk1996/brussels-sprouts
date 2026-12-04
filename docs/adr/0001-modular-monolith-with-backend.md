# 1. Modular monolith with a backend and thin clients

- **Status:** Superseded by [ADR-0002](0002-offline-react-app-with-capacitor-android.md)
- **Date:** 2026-12-04

## Context

The repo was empty and the product undefined. Two platforms (web primary, Android) were declared, so the main risk was duplicated or divergent logic across clients.

## Decision

Modular monolith with a single backend, a contract-first API (OpenAPI in `packages/api-contract`), and thin web and Android clients. Language, framework, database and hosting were left TBD pending the product definition.

## Consequences

- Provisional rules may be partly revised once the product is defined.
- Contract-first adds upfront discipline in exchange for consistency across two clients.
- Native Android means two UI codebases rather than one shared one.

## Rejected alternatives

- Microservices: no team or scale to justify the operational cost.
- Cross-platform single UI codebase (React Native, Flutter): not ruled out, but not chosen without knowing the product's native-capability needs.
- Full-stack lock-in: premature with no product definition.
