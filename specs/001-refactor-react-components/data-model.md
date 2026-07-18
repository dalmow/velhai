# Refactoring State Model

## Purpose

This refactoring does not add entities or persist new data. It documents the existing state and
display boundaries that must remain compatible as responsibilities move into focused components.

## Existing Domain State

| Concept | Current owner | Required preservation |
|---|---|---|
| Local board | Application shell | Nine positions, valid move blocking, win and draw detection |
| Local turn and score | Application shell | X/O turn order, score increment, reset, and new-round behavior |
| Player names | Application shell or room snapshot | Editable locally; read-only when supplied by an online room |
| Screen | Application shell | Mode choice, local game, create, join, and online display states |
| Theme and language | Application shell plus browser storage | Existing values, storage keys, document attributes, and translated text |
| Online room | Application shell plus external room snapshot | Room status, board, turn, players, scores, winner, rematch readiness, and timing |
| Pending UI state | Application shell | Room submission, pending move, copied invite, error, timer, and confetti feedback |

## Presentation Models

Presentation components consume derived display models rather than external clients or mutable room
state. These are in-memory boundaries only; they do not create new persisted entities.

| Model | Fields | Source | Consumer |
|---|---|---|---|
| `ScorePlayer` | symbol, display name, score, name editability | Local state or room snapshot | Scoreboard |
| `BoardSquare` | index, symbol, accessible label, disabled, winning, pending | Active board and derived game state | GameBoard |
| `TurnPresentation` | token symbol, message, optional timer text, result flags | Derived local/online outcome | TurnStatus |
| `ActionPresentation` | label, action, emphasis, disabled state | Current local or online state | GameActions |
| `RoomFormPresentation` | mode, labels, name, pending state, error | Current screen and form state | RoomForm |

The composition root derives these models from the existing state. Components MUST NOT mutate room
state or recreate gameplay rules from a presentation model.

## Lifecycle Boundaries

| Lifecycle | Trigger | Required transition | Owner after refactoring |
|---|---|---|---|
| Room subscription | Room and user identity become available | Subscribe once; update room; react to opponent departure; unsubscribe on change/unmount | `useRoomSubscription` |
| Online turn countdown | Active room with a turn start time | Recompute remaining seconds; request one expiry at zero; clear interval on change/unmount | `useTurnCountdown` |
| Theme/language persistence | Preference changes | Apply document value and preserve storage key/value | Application shell |
| Confetti feedback | Winner changes | Show then hide on the current duration | Application shell unless a later concrete reuse need appears |

## Validation Rules

- Existing game validation remains in the pure game module and authoritative external room contract.
- A board square display model MUST preserve the current occupied, game-over, pending, and
  opponent-turn disabled conditions.
- A score player MUST preserve local editability and online read-only behavior.
- Lifecycle hooks MUST not alter subscription filters, presence handling, expiry semantics, or
  cleanup behavior.
