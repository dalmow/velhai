# Research: Incremental Component Refactoring

## Decision: Keep the existing React and TypeScript stack

**Decision**: Retain the current application stack, build configuration, linting configuration, CSS,
Supabase client, and manual routing model.

**Rationale**: The existing Vite, React, TypeScript, Oxlint, and Supabase setup already supports the
application. The feature is structural, and changing the stack would enlarge the regression surface
without serving a player or maintainer need.

**Alternatives considered**:

- Add a router: rejected because existing routes and state-selected screens work and routing change
  is explicitly out of scope.
- Add a global state store or context providers: rejected because the current state owner can remain
  intact while presentation and effect boundaries are extracted.
- Replace global CSS with a styling library or CSS modules: rejected because existing tokens,
  classes, cascade, and appearance must be preserved.

## Decision: Adapt the preferred directory structure

**Decision**: Add only `components/shared`, `features/game`, `features/room`, feature-local hooks,
and shared app types when multiple consumers require them. Keep `App.tsx`, `App.css`, `index.css`,
and `src/lib` in place.

**Rationale**: The research baseline identifies concrete visual and lifecycle boundaries but no
route-owned pages, generic UI component consumers, or replacement service layer. The adapted
structure makes feature ownership visible while avoiding empty folders and import churn.

**Alternatives considered**:

- Adopt every preferred folder immediately: rejected because `pages`, `components/ui`, top-level
  `hooks`, and `services` have no concrete initial consumer.
- Keep all extracted components in one flat directory: rejected because room and game sections have
  distinct behavior and multiple components.
- Move `src/lib/online-game.ts` to `src/services`: rejected because it is already the integration
  boundary and a path-only move does not improve responsibility or testing.

## Decision: Preserve state ownership and extract only stable effect lifecycles

**Decision**: Keep state ownership and action orchestration in `App` during the visual migrations.
Extract only room subscription and turn countdown/expiry effects after presentation components are
stable.

**Rationale**: The online state, derived board state, and command order are high-risk because they
coordinate local state, Realtime updates, timers, and room operations. Subscription cleanup and
countdown logic each have a bounded lifecycle and can be tested independently without introducing a
new global state model.

**Alternatives considered**:

- Move all local and online state into one feature hook immediately: rejected as a broad rewrite
  that would conceal state sequencing regressions.
- Add a reducer/store/provider: rejected because no cross-tree consumer requires it.
- Leave all effects in `App`: rejected because subscription and timer lifecycles are explicit,
  high-risk boundaries whose focused tests improve maintainability.

## Decision: Use focused test tooling

**Decision**: Add Vitest, jsdom, and React Testing Library as development-only tooling, configure a
`pnpm test` command, and use mocks for Supabase service boundaries.

**Rationale**: The constitution and feature require automated coverage, but the repository has no
runner. The selected tools support TypeScript, Vite-aligned execution, DOM rendering, accessibility
queries, component interaction, mocked modules, and fake timers. They add no runtime bundle cost.

**Alternatives considered**:

- Do not add tests: rejected by the constitution and feature requirements.
- Use only the built-in Node test runner: rejected because it does not provide the browser-like DOM
  environment required for component and accessibility behavior.
- Add end-to-end tooling first: rejected because it is heavier than needed for characterizing small
  component and hook boundaries; manual browser validation remains required for realtime flows.

## Decision: Preserve CSS and DOM contracts during extraction

**Decision**: Keep the existing stylesheet files, class names, CSS custom properties, DOM semantics,
and accessible labels while moving JSX into components.

**Rationale**: The visual system is already expressed through global tokens and class-based styles.
Changing class names or styling architecture would conflate structural movement with redesign and
make equivalence difficult to validate.

**Alternatives considered**:

- Create generic design-system components: rejected because current controls do not have enough
  identical consumers to justify a configurable abstraction.
- Move styles into component-local systems: rejected because it changes the cascade and visual
  source of truth during a behavior-preserving refactoring.

## Decision: Test by behavior, not file movement

**Decision**: Characterize pure rules, accessible presentation, disabled states, local game flows,
and effect cleanup with automated tests. Validate room creation, Realtime, presence, clipboard,
routes, responsiveness, and visual equivalence manually with configured environments.

**Rationale**: File extraction itself is not a meaningful outcome. Tests must protect player-visible
behavior and high-risk lifecycle boundaries, while manual validation covers external service and
browser behavior that cannot be fully reproduced in isolated tests.

**Alternatives considered**:

- Test every extracted file only through snapshots: rejected because snapshots do not prove
  interaction, accessible names, disabled states, or lifecycle cleanup.
- Test external rooms against a live service in every unit run: rejected because it is slower,
  environment-dependent, and unnecessary for component characterization.
