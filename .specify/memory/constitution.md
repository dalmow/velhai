<!--
Sync Impact Report
- Version change: template → 1.0.0
- Modified principles: none (initial adoption)
- Added sections: Current Architecture Constraints; Refactoring Workflow
- Removed sections: none
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md
  - ✅ .specify/templates/spec-template.md
  - ✅ .specify/templates/tasks-template.md
  - ✅ AGENTS.md
- Follow-up TODOs:
  - ⚠ No automated test runner or `test` script exists yet. The first code-changing spec MUST
    select and justify the smallest suitable test setup and add it as an explicit scoped task.
-->
# Velhai Constitution

## Core Principles

### I. Behavioral Fidelity
Refactoring MUST preserve the existing visual and functional behavior unless an approved
specification explicitly identifies a behavior change. The baseline includes local and online game
flows, responsive layout, themes, translations, accessibility semantics, loading and error states,
timers, score and rematch behavior, and direct room links. Before implementation, each refactoring
spec MUST state how affected behavior will be characterized and compared. Refactoring is structural
work, not implicit product redesign.

### II. Explicit API Contracts
No API or integration contract MAY change without an explicit specification of the old contract,
new contract, compatibility impact, and migration or rollout strategy. Contracts include Supabase
RPC names and arguments, returned room shape, database enums and policies, Realtime events,
environment variables, invite URLs, localStorage keys, and browser-facing behavior relied upon by
the UI. Client-side refactoring MUST preserve server authority for game validation.

### III. Focused Component Responsibility
Every component MUST have a clear, limited responsibility expressible in one concise sentence.
Components MUST NOT combine unrelated navigation, domain orchestration, side effects, and visual
rendering when a stable boundary can separate them. Splitting MUST improve comprehension or change
isolation; file size alone is not sufficient justification.

### IV. Appropriate Reusable Logic Boundaries
Logic used by multiple components or representing a stable side-effect lifecycle MUST be extracted
to a hook or service when extraction improves reuse, testability, or readability. Pure domain rules
MUST remain framework-independent where practical. Hooks own React state and effect lifecycles;
services own external integrations; neither MUST be introduced merely to relocate code.

### V. Concrete Need Before Abstraction
An abstraction MUST solve a demonstrated need in the current specification or remove verified
duplication with the same semantics. Anticipated future reuse is not sufficient. Each new abstraction
MUST document its concrete consumers and why direct code would be less clear. Existing simple code
MUST remain simple until evidence justifies another layer.

### VI. Narrow Components Over Configuration Frameworks
Components MUST expose the smallest prop surface required by their concrete use cases. Generic
components with numerous variants, flags, render callbacks, or mode-dependent branches MUST NOT be
created when two focused components are clearer. Shared visual primitives are permitted only when
their semantics and styling are genuinely consistent across existing consumers.

### VII. Presentation and Domain Separation
Presentation components MUST receive explicit display data and event callbacks without knowing
integration details when that separation improves testability and readability. Domain rules,
Supabase coordination, timers, and persistence MUST remain outside purely presentational components.
Separation MUST be incremental and MUST NOT obscure a straightforward one-component interaction.

### VIII. Dependency Restraint
No library MAY be added without a technical justification recorded in the specification or plan.
The justification MUST identify the requirement, alternatives considered, bundle and maintenance
cost, and why the existing React, TypeScript, browser, CSS, or Supabase capabilities are insufficient.
Dependencies introduced only to avoid small, clear local code are prohibited.

### IX. Complete Verification Gates
All altered code MUST pass lint, standalone type-check, production build, and relevant automated
tests before completion. For this repository the minimum gates are `pnpm lint`, `pnpm exec tsc -b`,
`pnpm build`, and the test command defined by the implementation plan. Altered behavior MUST have
appropriate automated coverage, plus manual browser validation for visual, accessibility, realtime,
or timing behavior that automated tests do not adequately prove. A missing test runner is a setup
gap to resolve in the first code-changing plan, not permission to skip tests.

### X. Incremental, Reviewable Refactoring
Refactoring MUST be divided into independently reviewable steps that keep the application working
and preserve behavior after each step. A step MUST have one primary structural goal, explicit files,
focused verification, and a safe stopping point. Broad rewrites, mixed architectural migrations, and
large batches that prevent attribution of regressions are prohibited.

### XI. Visual Scope Discipline
Refactoring MUST NOT include unrelated changes to layout, spacing, typography, colors, motion,
responsive behavior, wording, DOM semantics, or accessibility attributes. Any intentional visual or
content change MUST be separately specified and validated with before/after evidence. Existing CSS
tokens, theme behavior, focus styles, reduced-motion handling, and class semantics MUST be preserved
during structural extraction.

### XII. Existing Conventions by Default
Code MUST follow the repository's established structure, TypeScript and React patterns, naming,
formatting, translation catalog, logging conventions, CSS organization, package manager, and commit
style. A specification MAY replace a convention only when it names the convention, explains the
benefit and migration scope, and includes corresponding documentation and validation updates.

## Current Architecture Constraints

`docs/codebase-research.md` is the baseline inventory for refactoring decisions. Velhai is a small
React 19 and TypeScript SPA built with Vite. `App.tsx` currently owns navigation, local and online
state, translations, effects, commands, and rendering; `src/lib/game.ts`, `logger.ts`, and
`online-game.ts` already provide stable domain and integration boundaries. Refactoring MUST evolve
these boundaries without replacing the application wholesale.

The current contracts include manual routes `/` and `/room/:inviteCode`, Vercel SPA rewrites,
Supabase anonymous authentication, RPC and Realtime behavior, authoritative SQL game validation,
the `OnlineRoom` shape, 15-second turns, ephemeral two-player rooms, English/Brazilian
Portuguese/Spanish translations, light and dark themes, accessibility labels and live regions, and
the `tic-tac-toe-theme` and `tic-tac-toe-language` storage keys. Changes affecting any of these are
contract or product changes and require explicit scope beyond a structural refactoring.

The project MUST remain small and understandable. New folders, providers, global stores, routers,
design-system layers, hooks, services, and dependencies require the same concrete-need test as any
other abstraction. Extracting presentational components while keeping state ownership in `App` is
the preferred first step when it provides an independently verifiable boundary.

## Refactoring Workflow

Every refactoring specification MUST identify the behavior baseline, affected contracts, visual
scope, current conventions, concrete extraction boundaries, dependency impact, and regression risks.
The plan MUST order work from the lowest-risk extraction to higher-risk state or effect changes and
define a verification checkpoint after every step. API and visual changes MUST be excluded unless
separately approved.

Tasks MUST be small, dependency-ordered, and mapped to one structural goal. Tests that characterize
affected behavior MUST precede or accompany the corresponding refactoring. Each completed step MUST
run its focused tests and relevant manual checks; final completion MUST run all gates in Principle IX.
Review MUST confirm that props remain narrow, component responsibilities are clear, reusable logic
is placed appropriately, and no speculative abstraction or dependency was introduced.

## Governance

This constitution supersedes conflicting informal practices, plans, and task lists. Amendments MUST
state their rationale, identify affected principles, update dependent templates and runtime guidance,
and receive project-owner approval. Versioning follows semantic versioning: MAJOR for incompatible
principle removals or redefinitions, MINOR for new principles or materially expanded requirements,
and PATCH for non-semantic clarification.

Every specification, plan, task list, and review MUST demonstrate compliance with applicable MUST
and MUST NOT rules. Any exception MUST be documented in the plan's Complexity Tracking section with
the violated principle, concrete necessity, rejected simpler alternative, scope, and approval.
Constitution compliance MUST be checked before implementation and again after design and completion.

**Version**: 1.0.0 | **Ratified**: 2026-07-18 | **Last Amended**: 2026-07-18
