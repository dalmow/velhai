# Tasks: Refactor React Components

**Input**: Design documents from `/Users/dalmazo/dev/velhai/specs/001-refactor-react-components/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Automated tests are required by the feature specification and project constitution. Add the test foundation before changing production behavior, then use characterization and unit tests to preserve existing local and online game flows.

**Organization**: Tasks are grouped by user story so each story can be implemented, checked, and reviewed incrementally. Do not change routes, visual styles, localStorage keys, Supabase contracts, or user-visible copy unless explicitly covered by a task.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: May run in parallel with other tasks in the same phase when files do not overlap.
- **[US#]**: Maps the task to the corresponding user story in `spec.md`.
- Every task includes its exact target file path.

## Phase 1: Test foundation and baseline

**Purpose**: Establish the required test runner without adding production dependencies or changing application behavior.

- [X] T001 Add Vitest, jsdom, React Testing Library, and the `test` script in `/Users/dalmazo/dev/velhai/package.json`.
- [X] T002 Update resolved development dependencies for the test stack in `/Users/dalmazo/dev/velhai/pnpm-lock.yaml`.
- [X] T003 Create the jsdom test configuration in `/Users/dalmazo/dev/velhai/vitest.config.ts`.
- [X] T004 Create shared test initialization in `/Users/dalmazo/dev/velhai/src/test/setup.ts`.
- [X] T005 Update TypeScript configuration to include the Vitest config in `/Users/dalmazo/dev/velhai/tsconfig.node.json`.
- [X] T006 [P] Add characterization tests for pure game rules and player transitions in `/Users/dalmazo/dev/velhai/src/lib/game.test.ts`.
- [X] T007 Add a minimal rendered-app smoke test in `/Users/dalmazo/dev/velhai/src/App.test.tsx`.

**Checkpoint**: Run `pnpm test --run`, `pnpm lint`, `pnpm exec tsc -b`, and `pnpm build` from `/Users/dalmazo/dev/velhai/`.

---

## Phase 2: Shared refactoring boundaries

**Purpose**: Add small, project-specific type boundaries used by the extracted presentation components. This phase must complete before user-story component extraction begins.

- [X] T008 Define shared screen, theme, language, and translated-label prop types in `/Users/dalmazo/dev/velhai/src/types/app.ts`.
- [X] T009 Define game presentation props and display-oriented types in `/Users/dalmazo/dev/velhai/src/features/game/types.ts`.
- [X] T010 Extend the rendered-app characterization coverage for language and persisted theme behavior in `/Users/dalmazo/dev/velhai/src/App.test.tsx`.

**Checkpoint**: Run `pnpm test --run`, `pnpm lint`, `pnpm exec tsc -b`, and `pnpm build` from `/Users/dalmazo/dev/velhai/`.

---

## Phase 3: User Story 1 — Continue playing without visual or functional changes (Priority: P1)

**Goal**: Extract independently understandable presentation sections while preserving the existing local and online game experience, appearance, routes/screens, accessibility labels, and API calls.

**Independent Test**: Start a local game, play a win and a draw, reset score and round, switch language and theme, create or join an online room, and verify the same visible states and controls as before the refactor.

### Tests for User Story 1

- [X] T011 [P] [US1] Add interaction tests for shared header controls and intro navigation in `/Users/dalmazo/dev/velhai/src/components/shared/HeaderControls.test.tsx`.
- [X] T012 [P] [US1] Add rendering and interaction tests for the game board, status, scoreboard, and actions in `/Users/dalmazo/dev/velhai/src/features/game/components/GameBoard.test.tsx`.
- [X] T013 [P] [US1] Add rendering and interaction tests for room mode selection, room form, and waiting state in `/Users/dalmazo/dev/velhai/src/features/room/components/RoomForm.test.tsx`.

### Implementation for User Story 1

- [X] T014 [P] [US1] Extract theme and language controls into `/Users/dalmazo/dev/velhai/src/components/shared/HeaderControls.tsx` using the shared app types and existing CSS class names.
- [X] T015 [P] [US1] Extract the landing content and mode entry actions into `/Users/dalmazo/dev/velhai/src/components/shared/Intro.tsx` without moving translated copy out of the existing translation source.
- [X] T016 [P] [US1] Extract local/online mode selection into `/Users/dalmazo/dev/velhai/src/features/room/components/ModeChoice.tsx`.
- [X] T017 [P] [US1] Extract score display markup into `/Users/dalmazo/dev/velhai/src/features/game/components/Scoreboard.tsx`.
- [X] T018 [P] [US1] Extract turn, winner, and draw status markup into `/Users/dalmazo/dev/velhai/src/features/game/components/TurnStatus.tsx`.
- [X] T019 [P] [US1] Extract the accessible tic-tac-toe grid into `/Users/dalmazo/dev/velhai/src/features/game/components/GameBoard.tsx`.
- [X] T020 [P] [US1] Extract round and score actions into `/Users/dalmazo/dev/velhai/src/features/game/components/GameActions.tsx`.
- [X] T021 [P] [US1] Extract room-code entry and validation presentation into `/Users/dalmazo/dev/velhai/src/features/room/components/RoomForm.tsx`.
- [X] T022 [P] [US1] Extract the online waiting-room presentation into `/Users/dalmazo/dev/velhai/src/features/room/components/WaitingRoom.tsx`.
- [X] T023 [US1] Replace the corresponding JSX sections in `/Users/dalmazo/dev/velhai/src/App.tsx` with the extracted components while retaining all current state, handlers, translations, effects, CSS classes, and calls to `/Users/dalmazo/dev/velhai/src/lib/online-game.ts`.
- [X] T024 [US1] Update the application characterization scenarios for local win, draw, reset, and score reset flows in `/Users/dalmazo/dev/velhai/src/App.test.tsx`.
- [X] T025 [US1] Update the application characterization scenarios for create room, join room, waiting, and online move flows using mocks of `/Users/dalmazo/dev/velhai/src/lib/online-game.ts` in `/Users/dalmazo/dev/velhai/src/App.test.tsx`.

**Checkpoint**: Run `pnpm test --run`, `pnpm lint`, `pnpm exec tsc -b`, and `pnpm build` from `/Users/dalmazo/dev/velhai/`; manually check theme persistence, language switching, keyboard grid access, local win/draw/reset, and both online room entry paths.

---

## Phase 4: User Story 2 — Maintain focused, testable behavior units (Priority: P2)

**Goal**: Move reusable effect lifecycle logic out of `App` only where it has a clear responsibility, while keeping `App` as the orchestrator of current state and preserving the existing Supabase client boundary.

**Independent Test**: Mount the hooks with mocked room subscriptions and fake timers; verify subscription cleanup, incoming room updates, countdown updates, and cleanup on state changes without rendering the full game screen.

### Tests for User Story 2

- [X] T026 [P] [US2] Add isolated subscription lifecycle tests with a mocked room channel in `/Users/dalmazo/dev/velhai/src/features/room/hooks/useRoomSubscription.test.ts`.
- [X] T027 [P] [US2] Add fake-timer countdown lifecycle tests in `/Users/dalmazo/dev/velhai/src/features/room/hooks/useTurnCountdown.test.ts`.

### Implementation for User Story 2

- [X] T028 [US2] Extract the online room subscription, update callback, error handling, and unsubscribe cleanup into `/Users/dalmazo/dev/velhai/src/features/room/hooks/useRoomSubscription.ts` without changing the public functions in `/Users/dalmazo/dev/velhai/src/lib/online-game.ts`.
- [X] T029 [US2] Extract online-turn countdown interval setup and cleanup into `/Users/dalmazo/dev/velhai/src/features/room/hooks/useTurnCountdown.ts` while preserving the current countdown values and expiration behavior.
- [X] T030 [US2] Replace the matching subscription and timer effects in `/Users/dalmazo/dev/velhai/src/App.tsx` with the feature hooks, retaining state ownership and user-flow handlers in `App`.
- [X] T031 [US2] Extend online-flow characterization coverage for subscription-driven updates and timer expiration in `/Users/dalmazo/dev/velhai/src/App.test.tsx`.

**Checkpoint**: Run `pnpm test --run`, `pnpm lint`, `pnpm exec tsc -b`, and `pnpm build` from `/Users/dalmazo/dev/velhai/`; manually verify a room updates after remote changes and the displayed online turn timer still expires as before.

---

## Phase 5: User Story 3 — Review refactoring safely in small increments (Priority: P3)

**Goal**: Make the final boundaries and regression checks clear enough for reviewers to verify preservation without a redesign or API migration.

**Independent Test**: Review component props and hook interfaces, then run the full automated suite and manual preservation checklist against the extracted application.

### Tests and review safeguards for User Story 3

- [X] T032 [P] [US3] Add explicit mocked-client assertions that preserve create, join, move, reset, and leave call arguments in `/Users/dalmazo/dev/velhai/src/App.test.tsx`.
- [X] T033 [P] [US3] Add accessibility regression assertions for board cells and existing labeled controls in `/Users/dalmazo/dev/velhai/src/App.test.tsx`.
- [X] T034 [US3] Review extracted component props and remove only verified duplicated presentation code in `/Users/dalmazo/dev/velhai/src/App.tsx` without introducing generic UI wrappers or changing CSS selectors.
- [X] T035 [US3] Update the post-refactor module map, state ownership notes, and regression risks in `/Users/dalmazo/dev/velhai/docs/codebase-research.md`.

**Checkpoint**: Run `pnpm test --run`, `pnpm lint`, `pnpm exec tsc -b`, and `pnpm build` from `/Users/dalmazo/dev/velhai/`; perform the full manual behavior checklist in `/Users/dalmazo/dev/velhai/specs/001-refactor-react-components/quickstart.md`.

---

## Phase 6: Polish and cross-cutting validation

**Purpose**: Finish only evidence-based cleanup and record validation; do not make unrelated visual, routing, API, dependency, or architecture changes.

- [X] T036 Verify that no component imports Supabase directly outside `/Users/dalmazo/dev/velhai/src/lib/online-game.ts` and correct any violation in `/Users/dalmazo/dev/velhai/src/App.tsx`.
- [X] T037 Verify the final source tree and validation commands in `/Users/dalmazo/dev/velhai/specs/001-refactor-react-components/quickstart.md`.
- [X] T038 Run and record the final lint, type-check, test, build, and manual-preservation results in `/Users/dalmazo/dev/velhai/specs/001-refactor-react-components/plan.md`.

**Final validation**: Run `pnpm lint`, `pnpm exec tsc -b`, `pnpm test --run`, and `pnpm build` from `/Users/dalmazo/dev/velhai/`, then complete the manual verification checklist in `specs/001-refactor-react-components/quickstart.md`.

---

## Dependencies and execution order

```text
Phase 1: Test foundation
  └── Phase 2: Shared refactoring boundaries
        ├── Phase 3: US1 presentation extraction (P1 / MVP)
        └── Phase 4: US2 behavior hooks (P2)
              └── Phase 5: US3 regression safeguards (P3)
                    └── Phase 6: Final validation
```

- Complete T001–T007 before modifying production code.
- Complete T008–T010 before beginning the extracted components and shared props.
- Complete T011–T025 as the first independently releasable refactoring increment.
- T026–T031 depend on the test foundation; perform them after US1 to minimize simultaneous changes to `App.tsx`.
- T032–T035 follow the final `App.tsx` integration from US1 and US2.
- T036–T038 run only after all selected user stories are complete.

## Parallel execution examples

Within Phase 3, after T008–T010 are complete, the following files can be implemented in parallel: T014–T022. Integrate them centrally in T023.

Within Phase 4, T026 and T027 may run in parallel; implement and integrate T028–T031 sequentially because they each touch the online lifecycle in `App.tsx`.

Within Phase 5, T032 and T033 may run in parallel because they add distinct assertions to the same test suite only if coordinated; otherwise complete them sequentially to avoid merge conflicts.

## MVP scope

The MVP is Phase 1 through Phase 3 (T001–T025): a testable presentation-component extraction that preserves all existing game and room flows. It intentionally leaves lifecycle hook extraction for the next, separately reviewable increment.

## Implementation strategy

1. Establish tests and characterize behavior before production edits.
2. Introduce only types needed by concrete component boundaries.
3. Extract low-risk presentation components while `App` retains existing state, effects, translations, handlers, styles, and HTTP/service calls.
4. Extract the two effect lifecycles only after the visual extraction is stable.
5. Add contract/accessibility assertions, update the research document, and run all required gates after every phase.

## Phase 7: Convergence

- [X] T039 Restore `docs/multiplayer-setup.md` and `docs/features/multiplayer-game.md`, or record and obtain approval for their removal in a separate scoped artifact, per FR-012, SC-007, Constitution X–XI, and R-001 (unrequested).
- [X] T040 Remove the unused `mode` prop and `RoomFormMode` type from `src/features/room/components/RoomForm.tsx`, `src/App.tsx`, and `src/features/room/components/RoomForm.test.tsx`; verify the related tests, type-check, lint, and build, per FR-006, RR-002, SC-004, and R-002 (partial).
- [X] T041 Add rerender coverage for changes to `roomId` and `userId` in `src/features/room/hooks/useRoomSubscription.test.ts` and ensure stale callbacks are ignored in `src/features/room/hooks/useRoomSubscription.ts`; verify the related tests and all quality gates, per FR-007, FR-010, RR-003, SC-003, and R-003 (partial).
- [X] T042 Record reproducible manual-validation results by theme, all three languages, desktop and narrow viewports, reduced motion, clipboard failure, presence, and Realtime behavior in `specs/001-refactor-react-components/quickstart.md` and `specs/001-refactor-react-components/plan.md`, per FR-002, FR-011, SC-001, SC-002, and R-004 (partial).
- [X] T043 Update the completion status in `specs/001-refactor-react-components/spec.md` and align the documented `TurnStatus` props in `specs/001-refactor-react-components/plan.md` with `src/features/game/components/TurnStatus.tsx`, per FR-015 and R-005 (partial).

## Phase 8: Convergence

- [X] T044 Record the project-owner-approved, intentional removal of `docs/multiplayer-setup.md` and `docs/features/multiplayer-game.md` in `specs/001-refactor-react-components/validation/remediation.md`, including its scope decision, per FR-012, SC-007, Constitution X–XI, and R-001 (unrequested).
- [X] T045 Perform and record the manual validation results for both themes, all three languages, desktop and narrow viewports, reduced motion, clipboard failure, presence, and individual Realtime scenarios in `specs/001-refactor-react-components/quickstart.md` and `specs/001-refactor-react-components/plan.md`, including environment, sessions, and observed outcome, per FR-002, FR-011, SC-001, SC-002, and R-004 (partial).
