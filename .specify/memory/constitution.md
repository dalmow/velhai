<!--
Sync Impact Report
- Version change: 1.0.0 → 2.0.0
- Modified principles:
  - I. Accessible, Localized Player Experience → I. React, Vite, and TypeScript First
  - II. Correct, Fair Game State → II. Clean Code and Clear Organization
  - III. Ephemeral Multiplayer and Safe Configuration → III. Small, Focused Solutions
  - IV. Small, Typed, Maintainable Changes → IV. Accessible and Correct Player Experience
  - V. Verified Player-Facing Quality → V. Manual Validation Without Automated Tests
- Added sections: none
- Removed sections: none
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md
  - ✅ .specify/templates/spec-template.md
  - ✅ .specify/templates/tasks-template.md
- Follow-up TODOs: none
-->
# Velhai Constitution

## Core Principles

### I. React, Vite, and TypeScript First
Application code MUST use the existing React 19, Vite, and TypeScript stack. Components MUST remain
focused on rendering and interaction, while reusable game rules, online-room operations, and other
domain logic MUST live in appropriately named modules under `src/lib/` or another clearly justified
source location. Domain concepts MUST use explicit TypeScript types. This keeps the implementation
aligned with the current application and makes its behavior easy to find and understand.

### II. Clean Code and Clear Organization
Each module, component, function, and variable MUST have one clear responsibility and a descriptive
name. Code MUST avoid duplication, deeply nested conditionals, dead branches, and unexplained magic
values. A component or module MUST be split when doing so makes its purpose or dependencies clearer;
it MUST NOT be split merely to add layers. Files MUST follow the repository layout and existing code
style. These rules allow any contributor to understand and safely change the application.

### III. Small, Focused Solutions
The application MUST remain small and purpose-driven. A change MUST use the simplest design that
meets the approved requirement and MUST NOT introduce a dependency, framework, abstraction, or
configuration layer without a documented need. Existing utilities and patterns MUST be reused when
they fit the requirement. This limits maintenance cost and preserves a lightweight codebase.

### IV. Accessible and Correct Player Experience
Every player-facing change MUST preserve keyboard operation, visible focus treatment, and meaningful
accessible labels. New UI text MUST be added to the shared translation catalog in English,
Brazilian Portuguese, and Spanish; JSX MUST NOT embed new player-facing strings. Light and dark
themes and the existing language and theme localStorage keys MUST remain compatible. Game rules and
turn progression MUST be deterministic; local and online modes MUST prevent invalid moves and keep
wins, draws, scores, and round transitions correct. A simple application is only valuable when its
experience remains reliable for every player.

### V. Manual Validation Without Automated Tests
Every behavior change MUST pass `pnpm lint` and `pnpm build` before completion. The implementer
MUST manually verify the affected user journey; when relevant, this includes moves, wins, draws,
score resets, theme persistence, language switching, keyboard access, and both local and online
room flows. Automated test frameworks and automated test tasks MUST NOT be added while this
principle remains in force. Manual validation keeps current scope proportionate while preserving a
clear quality gate for browser behavior.

## Product Constraints

Velhai is a Vite-powered React 19 TypeScript single-page application. It supports two-player
tic-tac-toe on one device and temporary two-player online rooms backed by Supabase Auth, Postgres
RPC, and Realtime. Online rooms MUST admit no more than two players, use the server-backed room as
the shared authority while active, remain ephemeral, and close cleanly when a participant leaves or
loses connection. Supabase configuration and other environment values MUST remain outside committed
local environment files. Static source assets belong in `src/assets/` and unchanged public files
belong in `public/`; generated `dist/` output and local environment files MUST NOT be committed.

## Development Workflow

Feature specifications MUST state affected player journeys, acceptance scenarios, accessibility and
localization implications, online-room or data-lifecycle implications when applicable, and measurable
success criteria. Plans MUST pass the Constitution Check before implementation and document any
exception in Complexity Tracking. Tasks MUST include explicit validation work for every affected
principle, but MUST NOT add automated-test tasks while Principle V is in force. Before review,
contributors MUST run the required quality gates and record the manual verification performed.
Commits MUST use the repository's Conventional Commit convention.

## Governance

This constitution supersedes conflicting feature specifications, plans, task lists, and informal
development practices. Any amendment MUST document its rationale, update dependent templates and
runtime guidance in the same change, and receive project-owner approval. Versioning follows semantic
rules: MAJOR for incompatible principle or governance changes, MINOR for added or materially expanded
requirements, and PATCH for clarifications that preserve the existing rules. Every plan, task list,
and code review MUST verify applicable MUST requirements; exceptions require a documented rationale
in the plan's Complexity Tracking section and project-owner approval.

**Version**: 2.0.0 | **Ratified**: 2026-07-18 | **Last Amended**: 2026-07-18
