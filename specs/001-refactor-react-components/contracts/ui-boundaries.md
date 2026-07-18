# UI Boundary Contracts

## Purpose

These contracts define the intended narrow interfaces for extracted presentation components. They
preserve current DOM, CSS, accessibility, and action behavior while preventing presentation units
from coupling to integration clients or application state ownership.

## Shared Shell

| Component | Inputs | Events | Exclusions |
|---|---|---|---|
| Header controls | Current theme/language and localized labels | Change language; toggle theme | Storage access and document mutation |
| Intro | Optional eyebrow, title, subtitle | None | Navigation and state derivation |
| Mode choice | Localized choice labels | Start local mode; start online creation | Route or room mutation |

## Room and Game Presentation

| Component | Inputs | Events | Exclusions |
|---|---|---|---|
| Room form | Create/join mode, labels, name, pending state, error | Change name; submit; go back | Authentication and room calls |
| Scoreboard | Two score player display models | Local name edit only when enabled | Score calculation and room mutation |
| Turn status | Token, localized message, optional timer | None | Winner/draw/timeout calculation |
| Game board | Nine board square display models | Activate square by index | Rule calculation, room calls, and mode selection |
| Game actions | Explicit current actions and labels | Invoke supplied action | Local/online branch calculation |
| Waiting room | Invitation URL, copy state, labels | Copy invite | Clipboard error formatting and room state |

## Interface Rules

- Display components receive data and callbacks only; they do not import the Supabase client, room
  service, logger, or browser persistence APIs.
- Props MUST represent current concrete consumers. Do not add variant flags, render callbacks, or
  configuration options for hypothetical consumers.
- Existing class names, element semantics, labels, disabled behavior, and visual ordering are part
  of the compatibility contract.
- Shared types move to `src/types/app.ts` or a feature-local type file only when two or more
  components actually consume them. Existing domain types remain in their current modules.
