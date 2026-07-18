# Validation Guide: Incremental Component Refactoring

## Prerequisites

- Node.js 22 or later and pnpm installed.
- Project dependencies installed with `pnpm install`.
- For online manual validation, configured Supabase environment values and two browser sessions.
- After the first migration checkpoint, the planned automated test dependencies and `pnpm test`
  command are available.

## Commands at Every Checkpoint

Run the following commands after the focused tests for the checkpoint:

```bash
pnpm lint
pnpm exec tsc -b
pnpm test
pnpm build
```

All commands must succeed before moving to the next checkpoint. Use the development server for the
manual journeys below.

```bash
pnpm dev
```

## Automated Validation Scope

- Pure game rules: winning lines, next player, and result-related guards.
- Presentation components: accessible labels, visible content, name editability, disabled squares,
  status/timer output, action availability, and form pending/error states.
- Effect hooks: subscription cleanup, room update forwarding, one-time expiry request, and timer
  cleanup using mocks and controlled time.
- Composition behavior: local mode actions and online presentation/action guards with integration
  boundaries mocked.

## Final Source Tree

```text
src/
├── components/shared/              # HeaderControls and Intro
├── features/
│   ├── game/components/            # Scoreboard, TurnStatus, GameBoard, GameActions
│   └── room/
│       ├── components/             # ModeChoice, RoomForm, WaitingRoom
│       └── hooks/                  # useRoomSubscription, useTurnCountdown
├── lib/                            # Game rules, logger, Supabase service boundary
├── test/setup.ts                   # jsdom cleanup
├── types/app.ts                    # Shared app unions and translated labels
└── App.tsx                         # State, effects orchestration, routes, and translations
```

Tests are colocated with the modules they characterize. Only `src/lib/online-game.ts` imports the
Supabase SDK; presentation components receive data and callbacks from `App`.

## Manual Regression Journeys

### Shell and preferences

1. Visit `/`; choose local and online modes and return to the mode choice.
2. Change language through all supported choices; verify labels, alerts, and accessible names.
3. Toggle theme, reload, and verify the stored theme and document behavior.
4. Verify keyboard focus, visible focus styles, reduced motion, and narrow-screen layout.

### Local gameplay

1. Enter names, play a win for each symbol, and verify score and winning state.
2. Play a draw, start a new round, and reset scores.
3. Verify filled, game-over, and disabled squares cannot be activated.

### Online room flow

1. Create a room, copy the invitation, inspect the QR code, and open the direct link in a second
   session.
2. Join the room, play alternating turns, and verify updates in both sessions.
3. Verify turn countdown, timeout result, rematch request/confirmation, and score behavior.
4. Leave or disconnect one participant and verify the existing opponent-departure behavior.
5. Verify missing configuration and failed room action messages remain unchanged.

## Compatibility Review

Before final completion, compare the implementation with
[ui-boundaries.md](./contracts/ui-boundaries.md) and
[integration-compatibility.md](./contracts/integration-compatibility.md). Confirm that existing
routes, invitation links, storage values, integration contracts, class names, ARIA behavior, and
CSS tokens are unchanged.

## Manual Validation Record

The following results were confirmed by the project owner on 2026-07-18 in the local development
environment. Online scenarios used two distinct player sessions.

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
