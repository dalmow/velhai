<!--
Sync Impact Report
- Version change: template → 1.0.0
- Modified principles: none (initial adoption)
- Added sections: Product Constraints; Development Workflow
- Removed sections: none
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md
  - ✅ .specify/templates/spec-template.md
  - ✅ .specify/templates/tasks-template.md
- Follow-up TODOs: none
-->
# Velhai Constitution

## Core Principles

### I. Accessible, Localized Player Experience
Every player-facing change MUST preserve keyboard operation, visible focus treatment, and meaningful
accessible labels. New UI text MUST be added to the shared translation catalog in English,
Brazilian Portuguese, and Spanish; JSX MUST NOT embed new player-facing strings. Light and dark
themes MUST remain usable, and the existing `tic-tac-toe-theme` and `tic-tac-toe-language`
localStorage keys MUST remain compatible. This keeps the game usable and coherent for every
supported player.

### II. Correct, Fair Game State
Game rules and turn progression MUST be deterministic and enforce standard tic-tac-toe behavior.
Local and online modes MUST prevent invalid moves, preserve correct win and draw detection, and
keep scores and round transitions internally consistent. Online rooms MUST admit no more than two
players, enforce the configured turn limit, and close cleanly when a participant leaves or loses
their connection. Fair, predictable outcomes are the product's core promise.

### III. Ephemeral Multiplayer and Safe Configuration
Online games MUST treat the server-backed room as the shared authority while a room is active and
MUST NOT create game-history persistence. Supabase URLs, anonymous keys, and other environment
configuration MUST remain outside committed local environment files. Client errors that affect an
online action MUST be surfaced in the interface and recorded through the project's logging helper.
This limits retention, protects configuration, and makes live-game failures diagnosable.

### IV. Small, Typed, Maintainable Changes
Production code MUST use TypeScript domain types for game and online-room concepts, and reusable
game or transport logic MUST live outside presentation components when that keeps the UI focused.
Changes MUST preserve the Vite/React application structure and avoid new dependencies or
abstractions unless they directly serve a documented requirement. Keeping the app simple makes
gameplay behavior easier to reason about and maintain.

### V. Verified Player-Facing Quality
Every behavior change MUST pass `pnpm lint` and `pnpm build` before completion. The implementer
MUST manually verify the affected user journey; when relevant, this includes moves, wins, draws,
score resets, theme persistence, language switching, keyboard access, and both local and online
room flows. Automated tests MAY be added when they provide durable coverage, but the absence of a
test framework does not waive manual verification. The quality gate protects a small application
whose value is directly experienced in the browser.

## Product Constraints

Velhai is a Vite-powered React 19 TypeScript single-page application. It supports two-player
tic-tac-toe on one device and temporary two-player online rooms backed by Supabase Auth, Postgres
RPC, and Realtime. The online experience targets a 15-second turn limit and a p90 move-update goal
of 100 ms for players near the selected Supabase region. Static source assets belong in `src/assets/`
and unchanged public files belong in `public/`; generated `dist/` output and local environment files
MUST NOT be committed.

## Development Workflow

Feature specifications MUST state affected player journeys, acceptance scenarios, accessibility and
localization implications, online-room or data-lifecycle implications when applicable, and measurable
success criteria. Plans MUST pass the Constitution Check before implementation and document any
exception in Complexity Tracking. Tasks MUST include explicit validation work for every affected
principle. Before review, contributors MUST run the required quality gates and record the manual
verification performed. Commits MUST use the repository's Conventional Commit convention.

## Governance

This constitution supersedes conflicting feature specifications, plans, task lists, and informal
development practices. Any amendment MUST document its rationale, update dependent templates and
runtime guidance in the same change, and receive project-owner approval. Versioning follows semantic
rules: MAJOR for incompatible principle or governance changes, MINOR for added or materially expanded
requirements, and PATCH for clarifications that preserve the existing rules. Every plan, task list,
and code review MUST verify applicable MUST requirements; exceptions require a documented rationale
in the plan's Complexity Tracking section and project-owner approval.

**Version**: 1.0.0 | **Ratified**: 2026-07-18 | **Last Amended**: 2026-07-18
