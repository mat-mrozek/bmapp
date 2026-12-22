# Design

## Context

See proposal.md for why. The frames are in the Figma file "BM-app" (`gEpLoQiSiqSWu5WlVhamaq`): the
board 23:606 / 34:1457, the presentation mode's metrics 72:3676 / 74:6795, needs attention
72:4415 / 74:7107, problems and tasks 72:4735 / 74:7308, pulse check 74:4502 / 74:7698; local
components `metricCardContent` 8:199, `sparkline` 6:1566, `pdcaStage` 6:1565, `presentationBar`
71:3851. PNGs are in `docs/ui/figma/`, the numbers in `docs/interfejs.md`. The patterns of the pilot
(`redesign-dashboard`: sticky bars, local components, screenshot states derived from data) are reused.
What the frames do not show was settled with the design system's owner on 22.12.2026 (decisions 6–9).

## Goals / Non-Goals

**Goals:** the board and the presentation mode match their frames in both themes; one set of
components draws both; the board's files leave the legacy list.

**Non-Goals:** the recording view (stage 5), "All teams" (stage 6), the pulse check tab with its form,
the archive, the problem and task dialog, the meetings and settings pages (stage 7), the phone (stage 8).
Those keep their old look under the new header.

## Decisions

### 1. The presentation mode is a route outside the application's layout

`/teams/:teamId/presentation?meeting=…&view=items|pulse`, behind the same session gate and beside
the layout route that draws the header. **Why:** the mode has a bar of its own; hiding the header by a
flag in the layout would make every page know about it. An address keeps the meeting and the view
over a reload, as the board's does.

- "Hide names" travels to the presentation and back in the router's location state and is taken out
  of the history entry once read, as `mine` is: the switch must not be remembered over a reload.
- Escape ends the presentation unless a dialog or a menu is open, which it closes first.
- No full screen: it gets in the way of sharing a window, and F11 does it (22.12.2026).

### 2. The board and the presentation share their content components

`MetricsOverview` (status chips, filter, groups of tiles), `ItemLists`, `MetricDetail` and the pulse
results take a `presentation` flag or a size, not a copy each. **Why:** a room looks at the same data;
two copies would drift.

### 3. Local components

`MetricCardContent`, `Sparkline`, `StatusChip` and `PresentationBar` in `src/ds/local/`, O-01, with
Figma's property names. `StatusChip` is not a Figma component: it is the one place a status becomes a
chip colour, icon and word, used by the tile, the summary, the detail and the pulse check.
`SectionHeader` gains `actions` for "Only mine" and "Add".

### 4. Chart colours (O-02)

`--bmapp-chart-line`, `--bmapp-chart-grid`, `--bmapp-chart-axis`, `--bmapp-chart-area` in
`src/ds/tokens.css`, each an alias of a design-system token; status points take `{role}/main`. The
line is `neutral/main`, as the placeholder in Figma. Dark follows from the aliases.

- The tile's sparkline marks only the last value with its status, as drawn, instead of every point.
  It is a picture beside words that say the same, so it is hidden from assistive technology.

### 5. The tile is one button

MUI `Card` with `CardActionArea`. Its text is its accessible name. **Why:** the frame makes the
whole tile clickable, and a control inside a control is invalid, so the badge's tooltip and the source
icon go; what the tooltip said opens the detail. Better or worse is visually hidden text beside the
neutral arrow: the frame draws the arrow without colour, since the chip already carries the status.

- The target reads with the side it is met on ("Cel ≥ 99,50 %"), built from the metric's direction
  and the version's target value; a version without one reads its green boundary as before.
- Differences of a metric in % are percentage points ("pp"), as drawn.

### 6. The metric's detail keeps its content (settled 22.12.2026)

No frame exists. The same content moves into MUI `Dialog` with design-system type, table and chart
colours, because the old window is nearly black in the dark theme and would stand over a redrawn page.
A frame for it stays a candidate for stage 7.

### 7. Readiness as one line (settled 22.12.2026)

An `Accordion` under the meeting bar, collapsed to "4 people have not handed in their data yet". It
keeps its address, which "Check readiness" on the dashboard opens. Stage 5 moves it to the recording view.

### 8. States without frames (settled 22.12.2026)

Loading: placeholders for tiles and lists, header and bars at once where known. Failure: an error
alert with "Try again". No meeting, no metrics, empty lists and an empty filter: a sentence in a card.
No presentation and no recording without a meeting. An old meeting: "List of values" or, for an
administrator, "Correct values", outlined.

### 9. Stages change from a menu, without undo (settled 22.12.2026)

The entry's menu has "Change stage" and "Edit", like the dashboard's. Undo existed because a click
on the symbol moved the stage; choosing a stage by name is deliberate and the same menu reverts it.
Closing still asks, since it is for good.

### 10. The API is unchanged

`previous_4`, `change_4` and `improvement_4` stay in the board's response without a reader here.
**Why:** removing them makes this a backend change for no visible gain, and the owner of the upstream
application has not yet agreed to dropping the second indicator (plan, D7). Remove them once he has.

### 11. No back link on the board

The frame has none. The header leads to the dashboard and the teams, and the board's own pages still
lead back to the board. Origins recorded in the location state keep working for those pages.

### 12. Where the implementation departs from the frames

- The status row in 23:606 is 100 px tall only because of an empty spacer frame of the default size.
  The row is 40 and stands 24 from its neighbours, as the presentation frame draws it.
- Group title to tiles is 8 in both places, as the norm says; the presentation frames draw 12.
- A metric group's tiles share the row's width equally instead of 288 fixed, so no strip is left over.

## Risks / Trade-offs

- **[The old problem dialog opens over the presentation]** → Accepted until stage 7; it works.
- **[The meetings' menu grows by 50 entries a year]** → It scrolls, latest first.
- **[Upstream changes the board meanwhile (`add-aggregate-metrics`)]** → Merging is checked in each stage.

## Migration Plan

One pull request, frontend only. Rollback is reverting it.

## Open Questions

None that change what is built.
