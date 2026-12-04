# brussels-sprouts

An offline game of Brussels Sprouts: an Angular 22 PWA for the web, wrapped for Android with Capacitor 9. One codebase, no backend (ADR-0003).

- **What & scope:** `docs/product.md`
- **Game rules:** `docs/brussels-sprouts/rules.md` (terms: `GLOSSARY.md`)
- **Visual design & tokens:** `docs/design.md` (canvas: https://claude.ai/artifact/K356MBDbrxmKxDs4HcDgqT)
- **Research notes:** `docs/research/`

## Agent skills

### Issue tracker

Issues, specs and tickets live in GitHub Issues for `DenysSlobodianyk1996/brussels-sprouts` (via `gh`). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root (the glossary is created lazily by `/domain-modeling`). See `docs/agents/domain.md`.
