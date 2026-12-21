# Proposal

## Why

The dashboard was redrawn in the Figma file "BM-app" (`gEpLoQiSiqSWu5WlVhamaq`, frames 115:6997 and
115:7775 and their states) on the PSEI design system, and the redesign was agreed with the person
who owns the design system on 16–21.12.2026. It is the pilot of the design-system adoption
(`adopt-psei-design-system`): the first page built from MUI components, reviewed against its frames
before any other page moves. Today's dashboard repeats the nearest meeting, offers every action on
every row, puts 250 px of declarations at the top of one page only and sends people through five
navigation destinations, three of which restate the dashboard.

## What Changes

- **Declarations strip on every page.** A 32 px strip above the header carries the mission, vision,
  values and goals in one line; choosing it opens a window with all four. The declarations band on
  the dashboard goes, and with it the pictograms and the strategic declaration. The goals are the
  short forms drawn in Figma ("TTM ≤ 3 miesiące").
- **New header on every page** (`topBar`): logo, "Board Meetings", the tabs Dashboard and Teams
  (a menu of the viewer's teams and "All teams"), Administration for administrators only, the theme
  button and the account menu. **BREAKING** for the navigation: My teams, My meetings, My pulse check
  and Configuration leave the header; their addresses stay. The language toggle moves into the account
  menu, beside "Follow the system".
- **The bars stay put**: the strip and the header stay in view while the page scrolls.
- **Dashboard content** as drawn: a greeting with the date; "Upcoming meetings" with rows expanded by
  what the viewer has to do (the tasks block: values they own and their pulse check), one filled action
  on the page (Start meeting on the day, else the first task, else Check readiness), relative days in
  brackets, "Open meeting" on a date the schedule proposes; "Assigned to me" with each item's stage and
  a menu to show it on the board or change its stage; "My teams" with one row per team leading to its
  board, with its problems and tasks counted (active, overdue, closed).
- **The summary carries what the page needs**: per team its member count and its problem and task
  counts (replacing the funnel across teams); per opened meeting the active metrics the viewer owns,
  each with whether it has a value. The value pictograms and the strategic declaration leave it.
- States the frames do not draw, agreed on 21.12.2026: loading placeholders, a failure message with
  "Try again", a viewer on no team, nothing coming up, nothing assigned.
- `CssBaseline` arrives (decision 5 of `adopt-psei-design-system`); pages not yet moved keep their look.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `dashboard`: declarations, header and navigation, meeting rows and their actions, the tasks block,
  assigned items with their menu, My teams, loading and failure, the summary's content.
- `localization`: the language toggle sits in the account menu instead of the header.
- `problems-and-tasks`: "Assigned to me" may start on when the board is opened from the dashboard's
  "All my items".
- `appearance`: a step of work on the dashboard is a link drawn as a button; the dashboard's list
  links are links.

## Impact

- Frontend: `src/ds/local/` (topBar, declarationsStrip, teamSummaryRow, SectionHeader, pdcaStage),
  `src/features/dashboard/` rewritten on MUI, `AppHeader`, `AccountControl`, `LanguageToggle` replaced
  by the new header and account menu; `routes.tsx` layout; `src/ds/tokens.css` (declarations accent,
  O-03), `src/ds/overrides.ts` (soft chip outline, O-04). Unit and e2e tests of the dashboard and the
  navigation rewritten; the dashboard's files leave the legacy list in `designSystem.test.ts`.
- Backend: `GET /dashboard` response (additive fields per team and per meeting; `funnel`,
  `strategy` and the value `icon` removed — the frontend is their only reader). The board meetings
  list also proposes each team's next free date after its opened meetings, as the Figma frame draws.
- Phone: the narrow-window dashboard test goes; the phone's header and dashboard are stage 8. Until
  then the header is clipped on a narrow window rather than scrolling the page sideways.
- No new dependency.
