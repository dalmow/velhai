# Feature Specification: [FEATURE NAME]

**Feature Branch**: `[###-feature-name]`

**Created**: [DATE]

**Status**: Draft

**Input**: User description: "$ARGUMENTS"

## Refactoring Baseline *(mandatory for refactoring)*

<!--
  Use docs/codebase-research.md as the starting inventory. Describe facts, not desired architecture.
  Any intentional product, visual, accessibility, API, route, storage, or integration change MUST be
  called out explicitly; otherwise the current behavior and contract are requirements to preserve.
-->

### Behavior to Preserve

- **Visual behavior**: [layout, themes, responsive behavior, motion, loading/error states]
- **Functional behavior**: [affected local and online player journeys]
- **Accessibility behavior**: [keyboard, focus, labels, live regions, reduced motion]
- **Timing and realtime behavior**: [timers, subscriptions, presence, cleanup, pending states]

### Contracts and Compatibility

- **API/integration contracts**: [None changed, or explicit old/new contract and migration]
- **Routes and links**: [affected URLs and direct-load behavior]
- **Persisted values**: [localStorage keys, environment variables, database/room shape]
- **Existing conventions**: [conventions that remain in force or explicit replacement requested]

### Refactoring Boundaries

- **Responsibilities being separated**: [current responsibility → target focused boundary]
- **Concrete reuse need**: [existing consumers/duplication, or N/A]
- **Out of scope**: [unrelated visual, product, API, dependency, and architecture changes]
- **Incremental checkpoints**: [independently reviewable and verifiable steps]

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.

  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - [Brief Title] (Priority: P1)

[Describe this user journey in plain language]

**Why this priority**: [Explain the value and why it has this priority level]

**Independent Test**: [Describe how this can be tested independently - e.g., "Can be fully tested by [specific action] and delivers [specific value]"]

**Acceptance Scenarios**:

1. **Given** [initial state], **When** [action], **Then** [expected outcome]
2. **Given** [initial state], **When** [action], **Then** [expected outcome]

---

### User Story 2 - [Brief Title] (Priority: P2)

[Describe this user journey in plain language]

**Why this priority**: [Explain the value and why it has this priority level]

**Independent Test**: [Describe how this can be tested independently]

**Acceptance Scenarios**:

1. **Given** [initial state], **When** [action], **Then** [expected outcome]

---

### User Story 3 - [Brief Title] (Priority: P3)

[Describe this user journey in plain language]

**Why this priority**: [Explain the value and why it has this priority level]

**Independent Test**: [Describe how this can be tested independently]

**Acceptance Scenarios**:

1. **Given** [initial state], **When** [action], **Then** [expected outcome]

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right edge cases.
-->

- What happens when [boundary condition]?
- How does system handle [error scenario]?

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: System MUST [specific capability, e.g., "allow users to create accounts"]
- **FR-002**: System MUST [specific capability, e.g., "validate email addresses"]
- **FR-003**: Users MUST be able to [key interaction, e.g., "reset their password"]
- **FR-004**: System MUST [data requirement, e.g., "persist user preferences"]
- **FR-005**: System MUST [behavior, e.g., "log all security events"]

*Example of marking unclear requirements:*

- **FR-006**: System MUST authenticate users via [NEEDS CLARIFICATION: auth method not specified - email/password, SSO, OAuth?]
- **FR-007**: System MUST retain user data for [NEEDS CLARIFICATION: retention period not specified]

### Refactoring Requirements *(include for structural work)*

- **RR-001**: Refactoring MUST preserve the behavior baseline above.
- **RR-002**: Components MUST have clear, limited responsibilities and narrow prop surfaces.
- **RR-003**: Reusable logic MUST move to hooks or services only when a concrete need and improved
  readability or testability are documented.
- **RR-004**: The implementation MUST NOT introduce speculative abstractions, excessively generic
  components, unjustified dependencies, or unrelated visual changes.
- **RR-005**: API and integration contracts MUST remain unchanged unless this specification
  explicitly defines and approves the change.
- **RR-006**: The work MUST be deliverable and verifiable in incremental steps.

### Key Entities *(include if feature involves data)*

- **[Entity 1]**: [What it represents, key attributes without implementation]
- **[Entity 2]**: [What it represents, relationships to other entities]

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: [Measurable metric, e.g., "Users can complete account creation in under 2 minutes"]
- **SC-002**: [Measurable metric, e.g., "System handles 1000 concurrent users without degradation"]
- **SC-003**: [User satisfaction metric, e.g., "90% of users successfully complete primary task on first attempt"]
- **SC-004**: [Business metric, e.g., "Reduce support tickets related to [X] by 50%"]

## Assumptions

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right assumptions based on reasonable defaults
  chosen when the feature description did not specify certain details.
-->

- [Assumption about target users, e.g., "Users have stable internet connectivity"]
- [Assumption about scope boundaries, e.g., "Mobile support is out of scope for v1"]
- [Assumption about data/environment, e.g., "Existing authentication system will be reused"]
- [Dependency on existing system/service, e.g., "Requires access to the existing user profile API"]
