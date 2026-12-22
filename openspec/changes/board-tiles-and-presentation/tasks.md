# Tasks

## 1. Components

- [x] 1.1 `src/ds/tokens.css` chart tokens (O-02) and register rows; `contrast.test.ts` and `designSystem.test.ts` green
- [x] 1.2 `StatusChip`, `Sparkline`, `MetricCardContent`, `PresentationBar` in `src/ds/local/`; `SectionHeader` with actions; unit tests for the tile's scenarios (chip, target, change, no value, RAG)

## 2. Board

- [x] 2.1 Team header, "More" menu and tabs; tests for "The team's header and tabs"
- [x] 2.2 Meeting bar with its menu and state sentence; readiness as an accordion
- [x] 2.3 `MetricsOverview`: status chips, filter, groups and tiles; loading, failure, no metrics, no meeting
- [x] 2.4 `MetricDetail` in a MUI dialog with the status and what it is judged by
- [x] 2.5 `ItemLists` on MUI: "Only mine" per list, menu with stages, confirmation, busy, focus after a close; undo and `PdcaBall` removed
- [x] 2.6 Old styles removed from `board.module.css` and `items.module.css`; board files off the legacy list

## 3. Presentation mode

- [x] 3.1 Route, `PresentationPage`, bar, views, Escape, "Hide names" there and back
- [x] 3.2 Metrics, problems and tasks with the overdue filter, pulse results

## 4. End to end and screenshots

- [x] 4.1 e2e specs follow the new board; `e2e/presentation-mode.spec.ts`; full Playwright green
- [x] 4.2 Seed and derived states as in the frames; `npm run screenshots` of the board and the four presentation views, light and dark, with the states without frames
- [x] 4.3 Compare with `docs/ui/figma/` and `docs/interfejs.md`; differences and reasons in the PR

## 5. Gates

- [x] 5.1 Backend: pytest, ruff, ruff format, mypy
- [x] 5.2 Frontend: test, lint, typecheck
- [ ] 5.3 PR to `main` of the fork, CI green

## Workflow follow-up

- After the screenshots are accepted: patterns into `docs/interfejs.md`, archive the change, project note and plan.
