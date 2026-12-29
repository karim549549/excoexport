# Feature Specification: Bundle Builder

**Created**: 2026-12-29 | **Status**: In progress
**Source**: EcomExperts front-end take-home and its Figma file (desktop, tablet and phone frames)

## User stories

1. **Build a system (P1).** A shopper opens a step, picks colours and quantities, and moves on with
   the Next button.
2. **See the result live (P1).** The review panel shows every chosen item and the total as they change.
3. **Come back later (P2).** "Save my system for later" keeps the system for the next visit.

## Requirements

- **FR-001** Four accordion steps; step 1 is open on load. Each header shows "N selected", counting
  distinct products.
- **FR-002** Each colour has its own quantity. The card stepper edits the active colour only.
- **FR-003** Every colour above zero is its own review line.
- **FR-004** Card and review steppers stay in sync, and the total recalculates.
- **FR-005** Products without colours have no selector.
- **FR-006** The first load looks exactly like the design, including items with no add-control.
- **FR-007** Save, reload, and everything is back: quantities, active colours and the open step.
- **FR-008** Desktop matches Figma; smaller screens stay usable down to a phone.
- **FR-009** Checkout shows a simple confirmation.

## Decisions

- The design shows Cam Pan v3 at $34.98 on the card but $47.98 for two in the review. The data keeps
  both: `price` for the card and `bundlePrice` for the review.
- Shipping ($5.99, free) is not part of the struck-through total, as in the design.
- The monthly financing amount keeps the design's ratio to the total ($19.19 of $187.89).
- The Sense Hub is required, so its quantity stays at 1.
- When two colours of one product are chosen, the review adds the colour to the name.

## Open

- Steps 2 to 4 have no expanded design. They reuse the step 1 cards.
