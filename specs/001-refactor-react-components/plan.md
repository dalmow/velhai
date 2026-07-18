# Implementation Plan: Incremental Component Refactoring

**Branch**: `001-refactor-react-components` | **Date**: 2026-07-18 | **Spec**:
[spec.md](./spec.md)

**Input**: Feature specification from `specs/001-refactor-react-components/spec.md`

## Summary

Refactor the single application shell into focused presentation components while retaining it as the
owner of the current screen selection and local gameplay state. Preserve existing visual classes,
CSS tokens, manual routing, localStorage keys, Supabase contracts, and player-visible behavior.
Start with stateless visual sections, then isolate only the online subscription and turn-timer effect
lifecycles that have a concrete readability and testability benefit. Add a minimal test foundation
before changing production behavior, then validate every checkpoint independently.

## Technical Context

**Language/Version**: TypeScript 7, React 19, Vite 8; Node.js 22+

**Primary Dependencies**: React, React DOM, Supabase JavaScript client, QR code renderer; no runtime
dependency additions planned

**Storage**: Browser localStorage for language/theme; Supabase-backed temporary rooms for online
state; no new storage

**Testing**: Add Vitest, jsdom, and React Testing Library as focused development-only dependencies;
run unit, component, hook, and integration-style tests through `pnpm test`

**Target Platform**: Modern desktop and mobile browsers deployed as a Vercel single-page application

**Project Type**: Single React SPA with browser-to-Supabase integration

**Performance Goals**: Preserve existing interaction responsiveness and the current 15-second online
turn experience; refactoring adds no extra network requests, subscriptions, or persistent state

**Constraints**: Preserve `/` and `/room/:inviteCode`, Supabase RPC/Realtime contracts, room data
shape, theme/language storage keys, translations, CSS classes/tokens, ARIA semantics, and all current
local and online game behavior; no redesign or new player-facing feature

**Scale/Scope**: One application shell of 494 lines; visual extraction plus narrowly scoped effect
hooks; no router, global store, provider, or service migration

**Behavior Baseline**: Local moves, wins, draws, scores, names, room creation/joining, invite
sharing, realtime updates, timer, rematch, leaving, errors, themes, languages, keyboard access,
focus, live regions, reduced motion, and responsive layout remain unchanged.

**API/Integration Contract Impact**: None. Existing Supabase authentication, RPC functions, Realtime
subscriptions, presence behavior, invitation format, routes, environment variables, and room shape
remain unchanged.

**Visual Impact**: None. Existing DOM semantics, class names, CSS cascade, tokens, layout, spacing,
typography, colors, motion, and responsive rules remain the visual source of truth.

**Dependency Changes**: Development-only Vitest, jsdom, and React Testing Library are justified by
the mandatory automated coverage requirement and the absence of any existing runner. They provide
Vite-aligned TypeScript execution, browser-like DOM rendering, and accessible interaction queries.
Alternatives rejected: no runner cannot meet the constitution; Node's built-in test runner lacks the
required browser rendering support; end-to-end-only tooling is heavier and slower for this component
refactoring. No production dependency is added.

**Verification Commands**: `pnpm lint`, `pnpm exec tsc -b`, `pnpm test`, `pnpm build`; manual
browser validation from [quickstart.md](./quickstart.md) after each checkpoint

## Constitution Check

*GATE: Passed before research. Re-checked after Phase 1 design.*

- [x] Existing visual, functional, accessibility, realtime, timing, route, translation, theme, and
      persistence behavior is documented and preserved unless explicitly changed by the spec.
- [x] API and integration contracts are unchanged; their compatibility baseline is documented in
      [integration-compatibility.md](./contracts/integration-compatibility.md).
- [x] Every proposed component has one clear, limited responsibility and a narrow prop surface,
      documented in [ui-boundaries.md](./contracts/ui-boundaries.md).
- [x] Effect hooks are limited to subscription and turn-timer lifecycles, which have concrete
      cleanup and testability needs; existing domain and integration modules remain in place.
- [x] No speculative abstraction, generic component framework, router, global store, provider, or
      broad service layer is introduced.
- [x] Presentation components receive display models and callbacks; game rules and Supabase calls
      remain outside them where that improves readability.
- [x] Test dependencies are justified above; no other dependency is planned.
- [x] Migration is ordered into independent, behavior-preserving checkpoints with validation after
      every checkpoint.
- [x] CSS classes, tokens, markup semantics, text, routes, contracts, and visual behavior remain
      unchanged except for structural file movement.
- [x] The plan adds characterization and critical behavior coverage plus lint, type-check, tests,
      build, and manual browser validation.

## Project Structure

### Documentation (this feature)

```text
specs/001-refactor-react-components/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── integration-compatibility.md
│   └── ui-boundaries.md
└── tasks.md                 # Created by /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── App.tsx                         # Composition root; retains screen/local game state initially
├── App.css                         # Existing classes and cascade remain intact
├── index.css                       # Existing global tokens and themes remain intact
├── components/
│   └── shared/
│       ├── HeaderControls.tsx       # Theme and language controls
│       └── Intro.tsx                # Repeated heading and subtitle block
├── features/
│   ├── game/
│   │   └── components/
│   │       ├── GameActions.tsx      # Local/online action area
│   │       ├── GameBoard.tsx        # Board grid and square interaction rendering
│   │       ├── Scoreboard.tsx       # Player names, marks, and scores
│   │       └── TurnStatus.tsx       # Turn/result text and optional timer
│   └── room/
│       ├── components/
│       │   ├── ModeChoice.tsx       # Local versus online choice
│       │   ├── RoomForm.tsx          # Shared create/join form
│       │   └── WaitingRoom.tsx       # Invite copy and QR waiting state
│       └── hooks/
│           ├── useRoomSubscription.ts
│           └── useTurnCountdown.ts
├── lib/
│   ├── game.ts                      # Existing pure rules and domain types
│   ├── logger.ts                    # Existing logging boundary
│   └── online-game.ts               # Existing Supabase service boundary
├── test/
│   └── setup.ts                     # Test environment setup only
└── types/
    └── app.ts                       # Shared Theme, Language, and Screen unions when reused
```

Tests remain colocated beside the production file they cover using `*.test.ts` or `*.test.tsx`.
`src/test/setup.ts` is the only central test file because it configures the test environment.

**Structure Decision**: Adapt the preferred structure rather than adopting it wholesale. Add
`components/shared` for shell visuals and `features/game`/`features/room` for concrete product
areas with multiple extracted children. Do not add `components/ui`: the current button and spinner
styles are CSS primitives, and wrapping them in configurable React components has no demonstrated
consumer need. Do not add `pages`: current screens are state-selected rather than route-owned, and
thin page wrappers would not reduce responsibility. Do not add a top-level `hooks` directory:
the two effect hooks belong to the room feature. Do not add `services`: `src/lib/online-game.ts`
already is the stable Supabase client boundary, so moving it is churn without a behavior or
testability gain. Add `types/app.ts` only when its unions are shared by the composition root and
more than one extracted component; otherwise keep a type colocated with its single consumer.

## Component and Module Design

| Unit | Responsibility | Main props/types or interface | Migration checkpoint |
|---|---|---|---|
| `HeaderControls` | Render language selector and theme toggle only | Current `Language`/`Theme`, localized labels, `onLanguageChange`, `onThemeToggle` | 1 |
| `Intro` | Render eyebrow, title, and subtitle only | `eyebrow?`, `title`, `subtitle` | 1 |
| `ModeChoice` | Render local/online mode selection | Display labels, `onStartLocal`, `onStartOnline` | 1 |
| `RoomForm` | Render the shared create/join name form | Labels, name value, pending state, error, `onNameChange`, `onSubmit`, `onBack` | 2 |
| `Scoreboard` | Render the two score entries and editable/read-only names | Two `ScorePlayer` display models and optional local-name callback | 2 |
| `TurnStatus` | Render token, localized status, optional timer, and winner styling | `token`, `message`, `timer?`, `winner?` | 2 |
| `GameBoard` | Render squares and expose square activation only | Array of `BoardSquare` display models, `onSquareActivate` | 2 |
| `GameActions` | Render actions for local reset/new-round or online leave/rematch | Explicit action descriptors/callbacks; no mode flag matrix | 3 |
| `WaitingRoom` | Render invitation status, copy action, and QR code | Invite URL, copied state, labels, `onCopy` | 3 |
| `useRoomSubscription` | Subscribe/unsubscribe to room updates and opponent leave | Room/user identity, room-change callback, opponent-leave callback; returns only lifecycle effects | 4 |
| `useTurnCountdown` | Derive remaining time and request a single expiry for an active turn | Room identity/status/start time, expiry callback; returns `secondsLeft` | 4 |

`App` remains the composition root. It retains the current `screen`, local board, local score,
player names, language, theme, online view state, derived display state, and action handlers until a
later consumer proves a broader state boundary. It prepares small display models for presentation
components so they do not import Supabase clients, translations, or game rules. `GameBoard` receives
already-derived enabled/disabled, winning, loading, symbol, and accessible-label values; this keeps
its contract presentational and avoids a mode flag matrix.

`ScorePlayer` and `BoardSquare` are feature-local display types. `Player`, `Square`, `OnlineRoom`,
and other existing domain/integration types remain in their current `src/lib` modules. No new global
context, provider, reducer, router, or generic UI framework is introduced.

## Services and External Integration

`src/lib/online-game.ts` remains the sole client boundary for Supabase configuration, anonymous
identity, room RPC calls, Realtime subscription, presence tracking, and invitation URL creation.
No RPC names, arguments, return shape, subscription filter, presence behavior, environment variable,
or SQL migration changes are planned. `src/lib/logger.ts` remains the logging boundary and
`src/lib/game.ts` remains the pure game-rule boundary.

Presentation components MUST NOT invoke `online-game.ts` directly. `App` initially keeps command
orchestration; checkpoint 4 moves only the stable subscription and timer effects to feature hooks.
The hooks call existing injected callbacks or the existing service boundary without changing client
authority, sequencing, errors, or room state ownership. No HTTP client is added because the current
external integration is the Supabase SDK, not direct HTTP calls.

## Migration Order and Regression Strategy

1. **Test foundation and characterization**: add the justified development test setup, test pure
   rules, and characterize critical local and online presentation/action behavior with mocked service
   boundaries. Record the manual baseline in `quickstart.md`. No component extraction yet.
2. **Low-risk shell extraction**: move `Intro`, `HeaderControls`, and `ModeChoice` while retaining
   existing class names, event handlers, translations, state, and DOM semantics. Verify every shell
   route/state manually.
3. **Game and room presentation extraction**: move `RoomForm`, `Scoreboard`, `TurnStatus`,
   `GameBoard`, `GameActions`, and `WaitingRoom` in individually reviewable commits. Pass explicit
   display data and callbacks; preserve inputs, disabled logic, QR code, ARIA, and classes.
4. **Effect lifecycle extraction**: move only subscription cleanup and countdown/one-time expiry
   behavior to `useRoomSubscription` and `useTurnCountdown`. Keep command sequencing and current
   state ownership in `App`; use fake timers and mocked subscriptions to characterize cleanup.
5. **Verified duplication cleanup**: remove only duplication exposed by the extracted boundaries,
   such as repeated display markup with identical semantics. Reject generic mode components or
   abstractions whose consumers diverge.
6. **Final regression pass**: compare contracts, routes, storage values, class/ARIA behavior, and
   manual local/online journeys. Remove no known quirks unless separately specified.

At the end of every checkpoint, run `pnpm lint`, `pnpm exec tsc -b`, focused `pnpm test`, and
`pnpm build`; then run the relevant section of `quickstart.md`. Stop and resolve any behavior,
visual, contract, accessibility, subscription, timer, or test regression before the next checkpoint.

## Complexity Tracking

No constitution violation is planned. The only new dependencies are development-only test tooling,
required to satisfy the explicit automated-coverage gate; their alternatives and scope are recorded
in [research.md](./research.md).

## Final Validation Record

**Automated validation (2026-07-18)**

- `pnpm test --run`: passed (17 tests).
- `pnpm lint`: passed.
- `pnpm exec tsc -b`: passed.
- `pnpm build`: passed.
- Supabase import boundary: verified; only `src/lib/online-game.ts` imports the SDK.

**Manual preservation validation (reported 2026-07-18)**: completed with distinct player sessions.
Local gameplay and online rooms continued to work as expected, including the existing player flows.
No regression was observed during this validation.

**Manual-validation evidence by scenario (confirmed 2026-07-18)**

| Scenario | Environment / sessions | Result | Evidence status |
|---|---|---|---|
| Local gameplay | Local development environment | Completed as expected. | Reported by the project owner. |
| Online gameplay | Local development environment; two distinct player sessions | Completed as expected, with no observed regression. | Reported by the project owner. |
| Light and dark themes | Local development environment | Completed as expected. | Confirmed by the project owner. |
| English, Brazilian Portuguese, and Spanish | Local development environment | Completed as expected. | Confirmed by the project owner. |
| Desktop and narrow viewports | Local development environment | Completed as expected. | Confirmed by the project owner. |
| Reduced-motion behavior | Local development environment | Completed as expected. | Confirmed by the project owner. |
| Clipboard failure | Local development environment | Completed as expected. | Confirmed by the project owner. |
| Presence and Realtime edge cases | Local development environment; two distinct player sessions | Completed as expected. | Confirmed by the project owner. |
