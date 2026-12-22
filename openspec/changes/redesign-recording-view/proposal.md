# Proposal

## Why

"Record values" was redrawn in the Figma file "BM-app" (`gEpLoQiSiqSWu5WlVhamaq`, frames 64:1955, 65:2986, 66:2697, 67:3674, 67:4502 and their dark frames 74:4864–74:6673) on the PSEI design system. Today it is a mode of the board: the team's header and tabs stay above it, every metric is listed to everyone, a status is a native list, and who still owes data is folded away on another view. It is step K3 of the plan of 22.12.2026.

## What Changes

- **A page of its own** at `/teams/:teamId/recording?meeting=…`, with breadcrumbs in place of the team's tabs. The board's earlier addresses (`?mode=record`, `#readiness`) lead to it.
- **Who owes data, person by person**, in a strip above the table, with "Copy addresses". The board's collapsed readiness line goes.
- **A filter**: Mine, Missing, All, starting on the viewer's own metrics.
- **The row**: target, amber boundary, previous value and owner in one line; the unit beside the field; the status as a chip that opens a menu; a RAG status as three buttons; saved, saving and refused as an icon.
- **"Done"**, the page's one filled action: back to the board, which says how many values were recorded and how many are missing.
- **A correction** opens its fields once a reason is typed, and says on the row what was changed.

## Capabilities

### Modified Capabilities

- `metric-values`: the recording view, its address and its fields; its filter, "Done", corrections and the way between the two meetings that take values are new.
- `meeting-readiness`: the panel moves to the recording view and names people instead of metrics.
- `rag-metrics`: buttons in place of a list.
- `problems-and-tasks`, `dashboard`, `pulse-check`, `projects-and-products`: wording that placed the recording view or the panel on the board.

## Impact

Frontend only: no API change, no migration, no new dependency.
