# Proposal

## Why

The board was redrawn in the Figma file "BM-app" (`gEpLoQiSiqSWu5WlVhamaq`, frames 23:606 and
34:1457) on the PSEI design system, together with a presentation mode for the meeting room (72:3676,
72:4415, 72:4735, 74:4502 and their dark frames). The UX audit of 16.12.2026 counted 39 controls on
today's board, 14 of them before any content, no primary action, a status told by colour alone and a
stage moved by an accidental click. It is stage 4 of the design-system adoption, after the dashboard
pilot (`redesign-dashboard`).

## What Changes

- **Team header and tabs.** The team's name, its leader, size and schedule; "Presentation mode",
  one filled action "Record values" and a "More" menu; tabs Board, Pulse Check · n/n, Archive · n,
  Meetings, Team settings. The board loses its back link: the header and the tabs lead on.
- **Meeting bar.** Previous, the chosen meeting (a menu), next, the meeting's state in one sentence
  and "Hide names". For a coming meeting a collapsed line under it says how many people still owe data.
- **Statuses summed up, and a filter.** Chips count the tiles per status; "All · n / Needs
  attention · n" leaves only red and amber tiles.
- **Metric tile.** Status in words, the value, the target, one change since the previous meeting and
  a sparkline; the whole tile opens the metric's detail. **BREAKING** for behaviour: the change since
  four meetings earlier, the target badge with its tooltip and the source icon leave the tile.
- **Metric detail** keeps its content in the design system's dialog, and gains what the tooltip held.
- **Problems and tasks.** A title over each card with the count, "Only mine" and "Add"; the stage is
  shown as a chip and changed from the entry's menu, never by a click on it. "Undo" goes.
- **Presentation mode**, a page of its own without the application's header: the presentation bar,
  the metrics with their comments, problems and tasks in two columns, the pulse check's results.
- States the frames do not draw, agreed on 22.12.2026: loading, failure, no meeting, no metrics,
  empty lists, an empty filter.

## Capabilities

### New Capabilities

- `presentation-mode`: showing a team's board to a room, one meeting at a time.

### Modified Capabilities

- `metric-values`: the board page, the meeting navigator, the tile, the detail.
- `metrics`: a metric's source is shown on the settings page only.
- `problems-and-tasks`: the lists' look, "Only mine" per list, the stage changed from a menu, no undo.
- `pulse-check`: hidden names carry into the presentation mode and back.
- `meeting-readiness`: the collapsed panel says how many people owe data.
- `dashboard`: the board carries no back link.
- `appearance`: the board's steps drawn as buttons; tabs.

## Impact

- Frontend only: `src/ds/local/` (metricCardContent, sparkline, presentationBar), `src/features/board/`
  on MUI, a route `teams/:teamId/presentation`, `src/ds/tokens.css` (chart colours, O-02). The board's
  files leave the legacy list of `designSystem.test.ts`; the recording view, the pulse check tab, the
  archive and the problem dialog keep their old look until stages 5 and 7.
- No backend change, no migration, no new dependency. The API still returns the change since four
  meetings earlier.
