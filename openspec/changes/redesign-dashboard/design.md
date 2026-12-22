# Design

## Context

See proposal.md for why. What shapes the approach:

- The dashboard is drawn in the Figma file "BM-app" in six states, each in a light and a dark frame:
  basic (115:6997 / 115:7775), everything done (124:7252 / 124:7648), meeting day (150:9701 /
  150:10483), several meetings (150:10030 / 150:10906), the declarations window (121:7643 / 121:7668)
  and the open Teams menu (139:9795 / 139:10152). PNGs of the light frames are in `docs/ui/figma/`,
  the numbers in `docs/interfejs.md`, the local components in `docs/ui/komponenty-lokalne.md`.
- This is the first page on MUI. The foundation (`adopt-psei-design-system`, archived 21.12.2026)
  vendored psei-ds 0.14.0, wrapped the application in the design system's theme with a dark scheme and
  left `CssBaseline`, the new header and the declarations strip to this change.
- Pages not yet moved (board, recording view, members, meetings, settings, the personal pages) keep
  their CSS Modules but get the new header and strip, because both sit in the layout route.
- The person who owns the design system reviews screenshots beside the frames, not code. Behaviour
  the frames do not show was settled with them on 21.12.2026 (see Decisions 9–11).

## Goals / Non-Goals

**Goals:**

- The dashboard matches its frames in both themes at 1440 × 900: layout, spacing, type by role, colours.
- The header and the strip are the same on every page, so later pages only replace their content.
- The patterns this pilot proves (section header over a card, meeting row, tasks block, team summary
  row) are reusable components, ready to be written into the norm after review.

**Non-Goals:**

- The board, presentation mode, the recording view, "All teams" and the phone layout (stages 4–8).
- New backend behaviour: the summary only reports more of what is recorded.

## Decisions

### 1. The summary reports per team and per meeting what the rows show

`GET /dashboard` gains, per team, `members` and `items` (`not_started`, `in_progress`, `overdue`,
`closed`), and per opened meeting `own_metrics`: the active metrics the viewer owns there, each with
`id`, `name`, `project_code`, `product_name` (the part `metricLabel()` puts in front),
`value_domain` and `recorded`. A proposed meeting has none. `funnel`, `strategy` and the value `icon`
are removed, and a goal group carries its `year` instead of a horizon text.

- **Why:** the tasks block and the "everything done" message need to know which metrics the viewer
  owns and which already have a value; the team row needs the team's own figures. Asking the board
  endpoints per meeting would cost a request per row, and the dashboard requirement keeps one summary.
- `own_metrics` uses the same rules as `owing_by_meeting`: `active_placement()` and `has_value()`.
  Overdue uses `is_overdue`'s rule (due before today, not closed) as a SQL condition beside it; a test
  holds the two equal on the same items.
- The removed fields have no other reader than this frontend. A released API code is never renamed;
  these are response fields, and the frontend ships with the backend.
- **Alternative rejected:** a second endpoint for the viewer's tasks. Two requests to draw one page,
  and two places to keep in step with the board.
- The board meetings list also proposes each team's next free date after the opened meetings it
  lists (`propose_next` from the day after the latest listed date), as the frame draws an "Open
  meeting" row under an opened one. Before, a team with an opened meeting got no proposal.

### 2. Which rows expand and which action is filled is decided in one function

`planMeetings(summary, viewer)` in `src/features/dashboard/plan.ts` turns the summary's rows into
what the page draws: the first three rows, the nearest opened one, which rows are expanded, each row's
tasks (one task per metric, or one for two or more; one for the pulse check while unanswered), and
the one filled action (today → Start meeting; else the nearest's first task; else Check readiness).

- **Why:** the rules are what the person reviewing will ask about; one pure function with unit tests
  states them once. Components only draw.

### 3. The bars are sticky, the window scrolls

The strip and the header sit in one MUI `AppBar position="sticky"`. The page under them scrolls with
the window.

- **Why:** `docs/interfejs.md` asks that the bars do not move and only the content scrolls. In Figma
  that is a scrolling `main` frame; in the browser a sticky header looks the same and keeps the
  window as the scroll container, which every page not yet moved relies on (`scrollIntoView` for an
  item asked for in the address, Playwright's scrolling, the browser's find). The z-index is MUI's
  `appBar`, so menus and dialogs stay above it without code of ours.
- **Alternative rejected:** a fixed-height layout with `overflow: auto` on `main`. It matches the
  Figma frame literally but changes scrolling on eleven pages that this change does not redesign.
- The adapter draws a frame around an `AppBar`; the strip and the bar draw their own lines below, so
  the frame is switched off. On a window narrower than the bar the header is clipped rather than
  scrolling the page sideways: the phone's header is stage 8, and the narrow-window dashboard e2e
  test goes with the old header.

### 4. Local components live in `src/ds/local/`, one per Figma component

`DeclarationsStrip`, `TopBar`, `TeamSummaryRow`, `SectionHeader` and `PdcaStage`, each named as in
Figma, with the same properties (without the `Text` suffix), built from MUI and `--ds-*` tokens.
Each carries `// ds-odstepstwa: O-01` (O-07 for `SectionHeader`). They are the only files besides the
theme that may set a style the design system does not give; the page composes them with MUI.

### 5. Two deviations enter the code

- **O-03, the declarations accent:** `--bmapp-declarations-label` in `src/ds/tokens.css`: light
  `--ds-brand-primary`, dark `#E8B04A` (the BM-app collection "BMAPP Brand").
- **O-04, the soft chip's outline:** an override of `MuiChip` in `src/ds/overrides.ts` adding
  `borderWidth/sm` in `{role}/border` (neutral: `neutral/border`) to `variant="soft"`, as every
  soft chip in BM-app is drawn.

### 6. The old header goes; the account menu takes the language

`components/AppHeader`, `LanguageToggle`, `ThemeToggle` and `AccountControl` with their CSS Modules
are replaced by `TopBar` and its account menu (MUI `Menu`): name, email, "Follow the system's theme",
the language toggle, sign out. The theme stays a one-click icon button in the bar, as drawn.

- The Teams tab is a MUI `Tab` with `iconPosition="end"` opening a `Menu`, as the package's guide
  for `tab` iconEnd says. MUI's menu closes on Escape, outside click and choice, and keeps one menu
  open at a time because each is modal; a change of page closes it from a location effect.
- The Teams menu and the strip read the dashboard summary's query. Every page then requests the
  summary once per visit (the query is shared and cached); an error leaves the strip empty and the
  menu with "All teams" only. A smaller endpoint would be a second contract for the same data.
- Administration (administrators) leads to `/metric-types`; the team register stays on `/teams`,
  reached as "All teams" (decision 10).

### 7. `CssBaseline` arrives

As decided in the foundation, with the first MUI page. It sets the body's type and colour from the
design system on every page; the pages not yet moved set their own sizes on their containers, and
their screenshots are reviewed in this change too.

### 8. Screenshots: one seeded state, the others derived from it

`npm run screenshots` seeds the sample team as in Figma (now with the project PC-2026-07 and its
RAG metric owned by the leader, a product, seven metrics, two values in), takes the basic state, the
open Teams menu and the declarations window from the real server, and derives the other states by
answering `GET /dashboard` in the browser with the real summary changed (the RAG value recorded and
the pulse answered; the meeting moved to today; a second team added; no team; no meeting; a slow and
a failing request).

- **Why:** the server decides what is today and overdue, values make a meeting immovable, and a
  database cannot be rewound between screenshots. Changing the one response the page reads gives
  every state on the same run, deterministically, while the shape stays the real one (the derived
  summaries are typed by the API's types).
- The behaviour of each state is tested in unit tests (`plan.test.ts`, page tests) and against the
  real server in `e2e/dashboard.spec.ts`; the screenshots are for the eyes.

### 9. States the frames do not draw (settled 21.12.2026)

- Loading: `Skeleton` blocks in place of the three sections, a visually hidden "Loading the
  dashboard" status. The bars render at once.
- Failure: an error `Alert` in place of the sections, with "Try again" refetching.
- No team: one `Paper` saying the viewer belongs to no team yet, with a link to the team list.
- Nothing coming up / nothing assigned: a sentence inside the section's paper.
- A short opened row (not the nearest, no task for the viewer): the team, date, host and progress,
  and "Open board" as a text button. Not drawn in Figma; composed from the expanded row without its
  tasks block, shown in the review.

### 10. "All teams" until stage 6, and "All my items"

- "All teams" leads to the current team list at `/teams` (old look; administrators register teams
  there). `single-team-list` replaces it in stage 6.
- "All my items" shows only with more than five items and leads to the board of the team holding
  most of them, passing `{ mine: true }` in the location state: the "Assigned to me" toggle stays
  out of the address, as its requirement asks. The browser keeps location state across a reload,
  so the board takes `mine` out of the history entry once it has read it; a reload turns it off.

### 11. "Open meeting" stays on the dashboard

Opening a proposed date posts the meeting as the meetings page does and refetches the summary; the
row becomes an opened row with its tasks. **Why:** after opening, the next step is the viewer's own
tasks, which the row now shows; leaving for the board would hide them.

### 12. Stage changes from the assigned items menu

The menu lists the other four stages under "Change stage" and "Show on board". It saves through the
same item update the board uses, then refetches the summary; a polite live region announces the new
stage, or that the item was closed. Choosing "Act" first asks for confirmation in a dialog, with the
board's own words: closing archives the item for good. No undo: the board's undo belongs to its own
list, and the confirmation stands in for it.

### 13. Identifiers in the code typeface; a scrim that dims in Dark (22.12.2026)

- A project's code (`PC-2026-07`) is an identifier and is set in JetBrains Mono, as the appearance
  requirement on typefaces asks and as `docs/interfejs.md` says; the Figma frames had it in Plus
  Jakarta Sans and the owner chose the requirement. The summary therefore sends the project's code
  and the product's name apart (`project_code`, `product_name`) instead of one `parent` string: a
  product's name is a name, not code. The response is unreleased, so the field is replaced, not
  renamed.
- The design system's scrim was `dark/opacity/36`, and its dark theme turns the `dark` role light,
  so in Dark the backdrop lit the page and shadows glowed. The owner asked for dimming in both
  themes and dark shadows, in the design system. psei-ds 0.14.1 brings `--ds-scrim` and
  `--ds-shadow-*` (Light unchanged), and this change takes it; a local override (O-09) stood in for
  the scrim until the package arrived and is closed. A new requirement, "An open dialog dims the
  page", and its e2e test hold it, and fail on 0.14.0.

## Risks / Trade-offs

- **[Every page requests the summary]** → One indexed request of fixed statement count; shared with
  the dashboard and cached by TanStack Query. Revisit if the summary grows.
- **[CssBaseline restyles pages not yet moved]** → Their screenshots are taken in this change and
  compared before merging; a difference is fixed in that page's CSS Module or recorded.
- **[Dark frames in Figma DS: scrim and shadows glow]** → Fixed in psei-ds 0.14.1 (decision 13).
- **[Derived screenshot states could drift from the server]** → Derived summaries are typed; the
  behaviour of each state is also asserted against the real server in e2e.

## Migration Plan

One pull request: backend summary, then frontend, then tests and screenshots. Rollback is reverting
it; no schema change, no stored data changes.

## Open Questions

None that change what is built. The patterns enter `docs/interfejs.md` after the screenshots are
accepted.
