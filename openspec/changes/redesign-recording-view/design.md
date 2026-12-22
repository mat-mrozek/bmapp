# Design

## Context

See proposal.md for why. The behaviour the frames cannot show was settled with the design system's owner on 16.12.2026 (project note, "Runda 2"). PNGs are in `docs/ui/figma/`.

## Goals / Non-Goals

**Goals:** the page matches its frames in both themes; nothing typed is lost silently.

**Non-Goals:** the phone's cards (69:3727, step K7); until then a narrow window stacks each row, as before.

## Decisions

### 1. A route, not a mode of the board

The frames replace the team's header and tabs with breadcrumbs, so the board would have had to hide most of itself. The presentation mode set the precedent. "Hide names" travels in the location state, as it does there.

### 2. The filter keeps what it listed

"Missing" would drop a row the moment its value is saved, from under the hand that is filling it in. The list is taken when the filter is chosen. A row that is saving or holds something unsaved stays whatever is chosen, since its text is nowhere else.

### 3. "Done" waits, and does not leave an unsaved row

A click on "Done" is also what leaves the last field, so its save has only just started. "Done" waits for every save, then either puts the focus on the first row that was not saved or returns to the board. It counts the metrics given a value in this visit; with none it says nothing.

### 4. A colour without its comment is held back

The API refuses it. The row used to send it and show the refusal; now it says beforehand what is missing, for a colour set by hand as well as for a RAG status. A RAG status waits quietly until the comment has been passed by, as drawn.

### 5. The amber boundary is rounded for reading

A tolerance of 5% on 99.5 gives 94.525. It is shown with two decimals at most, or the metric's own if it has more. Judging stays on the server, on the exact number.

### 6. Local components (O-05, O-06)

`CellField`, a field without a visible label, and `StatusMenuChip`, a chip that opens a menu, in `src/ds/local/`. Neither exists in the design system.

### 7. Where the implementation departs from the frames

- With a derived metric on the board the value column is 256 instead of 192: the frames draw no "Derive", and it covered the status.
- The strip is shown at the held meeting that still takes values too; the frames draw only the coming one.
- The rows follow the board's own order.

## Risks / Trade-offs

- **[Leaving by a link loses an unsaved row]** → As before; only "Done" checks. The row says it was not saved.
- **[The snackbar's action is unreadable in the dark theme]** → The design system's `inverse` on a light `surface/inverse`; the owner decides (see the PR).

## Migration Plan

One pull request, frontend only. Rollback is reverting it.

## Open Questions

The snackbar's action in the dark theme.
