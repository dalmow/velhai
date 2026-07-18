# Integration Compatibility Contract

## No External Contract Change

The refactoring MUST preserve the existing external contracts. No external endpoint, room operation,
event, persistent value, route, or environment configuration is added, removed, renamed, or changed.

## Compatibility Baseline

| Area | Contract to preserve | Refactoring rule |
|---|---|---|
| Authentication | Existing anonymous session reuse and creation behavior | Presentation components do not access authentication |
| Room operations | Create, join, move, confirm round, expire turn, close room | Existing service remains the single integration boundary |
| Realtime | Existing room update subscription and presence departure behavior | Lifecycle hooks preserve filter, cleanup, and callbacks |
| Room state | Existing shared room fields, status values, turn data, scores, and readiness | Presentation receives derived data only |
| Invitation links | Existing room path format and browser history behavior | No routing migration or link-format change |
| Preferences | Existing theme and language keys and supported values | No rename, migration, or new persistence layer |
| Configuration | Existing public configuration variable names and absent-configuration behavior | No configuration change |
| Logging | Existing event naming and error reporting behavior | Extracted orchestration continues to use the current logger |

## Failure and Authority Rules

- The external room contract remains authoritative for player identity, valid turns, occupied
  positions, result calculation, score updates, and room lifecycle.
- Client-side checks remain a fast interaction guard only; refactoring MUST NOT move authority to
  the presentation layer.
- Existing user-visible error messages and current intentional error suppression in lifecycle paths
  remain unchanged unless separately specified.
