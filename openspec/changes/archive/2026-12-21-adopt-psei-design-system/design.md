# Design

## Context

See proposal.md for why. The constraints that shape the approach:

- The screens to build are already drawn and agreed in the Figma file "BM-app"
  (`gEpLoQiSiqSWu5WlVhamaq`) on the PSEI design system (`9QacDwhimRKFB3KenbBS3G`):
  dashboard, board, recording view, presentation mode and team list, each in a
  light and a dark theme.
- The design system ships to code as the `psei-ds` package: CSS custom
  properties (`--ds-*`), DTCG tokens and an MUI adapter (`dsTheme`) checked
  against Figma by a contract test. There is no npm registry for it yet; it is
  released as a zip.
- 0.13.1, the current release, has no dark theme and predates the type scale
  the screens use. 0.14.0 adds both. This change cannot be applied before
  0.14.0 is out.
- An earlier adoption of `psei-ds` in another application failed. The causes
  that apply here: defaults taken over without checking them against the
  screens, no way to deviate without access to Figma, no one looking at the
  screens until every module was built, and an interface norm that named
  components instead of numbers. The decisions below answer each of them.
- The work is done by an agent; the person who owns the design system reviews
  screenshots, not code.

## Goals / Non-Goals

**Goals:**

- One source for every colour, type size and spacing: the design system.
- A legal, visible way to deviate when the package is missing something,
  without waiting for a release and without access to Figma.
- Pages move one at a time, and the application works at every step.
- Every migrated page is compared against its Figma frame before the next one
  starts.

**Non-Goals:**

- Redesigning page content or behaviour. Each page's redesign is its own
  change (`redesign-dashboard`, `redesign-recording-view`, ...).
- Narrow screens. The phone layout waits for a design-system decision on web
  apps on phones.
- Charts. Recharts stays; chart colours come later from the design system.

## Decisions

### 1. MUI with the package's adapter, not the tokens alone

Pages are built from MUI components themed by `dsTheme`.

- **Why:** the adapter is what the contract test checks against Figma. Sizes,
  states, focus rings and dark-theme behaviour come with it. Tokens alone would
  leave every control to be rebuilt by hand in CSS Modules, which is the work
  the redesign is trying to stop.
- **Alternative rejected:** `--ds-*` variables in place of `theme.css`, keeping
  the CSS Modules. It gives the colours and nothing of the components, and the
  next redesign would throw it away.
- MUI's major version is the one the package's contract test runs on, as
  stated in the package README. Pinned to `~9.5.0` (the package was tested on
  9.5.0); an upgrade goes with a package release that names the new version.

### 2. The package is vendored read-only

`psei-ds` is copied into `frontend/vendor/psei-ds/` exactly as released, with
its version in `frontend/vendor/psei-ds/VERSION`. Nothing in that folder is
edited.

- **Why:** there is no registry; a copy keeps builds reproducible on-premise and
  makes an upgrade one reviewable diff.
- **Alternatives rejected:** a git submodule (the package is not in a
  repository the application can reach), copying single files out of it (loses
  track of what came from where).

### 3. Deviations live in one folder and one register

Anything the package does not yet provide, or provides wrongly, is overridden
only in `frontend/src/ds/`: theme overrides, local tokens (such as chart
colours and the declarations accent), local components drawn in the BM-app
file. Each deviation has a row in `docs/ds-odstepstwa.md`: what, why, the
Figma "DS Gaps" entry, owner, and the package release expected to make it
unnecessary.

- **Why:** the earlier adoption had prohibitions and no exit, so agents picked
  what was "compliant" over what was right, and `TODO(DS)` comments piled up
  with no owner. Here the exit is allowed, cheap, and visible in review.
- A lint check fails when a colour, type size or spacing is written as a
  literal outside `frontend/src/ds/` and `frontend/vendor/`.

### 4. Overlays come from MUI

Dialogs, menus, popovers, tooltips and snackbars are MUI components. This
replaces the convention "Overlays use the platform" and `components/Modal.tsx`.

- **Why:** the adapter styles them, and MUI's modal already keeps the page
  behind still and traps focus, which the `appearance` requirement asks for.
  Styling native `popover` and `<dialog>` to match would duplicate the adapter.
- **Cost:** MUI portals and z-index return. They are MUI's, not hand-rolled, so
  the original concern (outside-click and z-index code written by hand) still
  holds for application code.

### 5. The theme follows the system until the user chooses

The stored key stays `bmapp.theme` with values `dark` and `light`; no stored
value means "follow the system". The script that applies the theme before
first paint reads `prefers-color-scheme` when nothing is stored, and the
application listens to its change. "Follow the system" removes the key.

- **Why:** a visitor who chose a theme keeps it; nothing is migrated.
- **Implementation (settled when applying):** MUI keeps the mode. The
  application is wrapped in MUI's `ThemeProvider` with the package's dark-aware
  theme (`withDsDark`, see `src/ds/theme.ts`), `defaultMode="system"`,
  `modeStorageKey="bmapp.theme"` and a storage manager of the application's
  own (`themeStorage` in `src/theme/detect.ts`). The storage manager is what
  keeps the stored values to `dark` and `light`: MUI on its own would store
  `system` for "follow the system", take any other stored string as a mode,
  and keep two more keys for scheme names this application does not have.
- **One attribute, `data-ds-theme`.** MUI sets it on `<html>`, and it switches
  both the MUI palette and the `--ds-*` tokens. `theme.css` selects on the same
  attribute instead of `data-theme`, so the old and the new styling cannot
  disagree about the theme in effect.
- **The pre-paint script stays hand-written in `index.html`, not MUI's
  `InitColorSchemeScript`.** That component emits its script only during a
  server render, so in a client-rendered Vite application it never runs, and
  its script, like the provider, accepts any stored value as a mode.
  `noFlash.test.ts` runs the script and compares it with `resolveTheme()`.
- **No preference means light.** MUI decides the system theme from
  `(prefers-color-scheme: dark)` alone. Browsers always report light or dark,
  so the earlier "dark when the system states none" could not be observed and
  would have needed a second detection beside MUI's; the scenario was dropped
  from the spec.
- **No `CssBaseline` yet.** It restyles `<body>` (font size, colour,
  background), which would change every page not yet moved. It arrives with
  the first page built from MUI components (`redesign-dashboard`), which also
  needs it for the adapter's `tone` rules.

### 6. Local components are application components named as in Figma

The BM-app file has local components the design system does not have yet:
`topBar`, `declarationsStrip`, `metricCardContent`, `recordingRow`,
`teamSummaryRow`, `pdcaStage`, `sparkline`, `presentationBar`. They are built in
`frontend/src/ds/local/` from MUI and design-system tokens, with the same
properties as in Figma, and described in `docs/ui/komponenty-lokalne.md`.
Once proven in code, they move into the design system and out of the
application.

### 7. Old and new pages run side by side

`theme.css` and the CSS Modules stay until the last page has moved. This
change brings the design system's typefaces, page background and theme to
every page; the new header and declarations strip arrive with
`redesign-dashboard`, because they change the dashboard and navigation
requirements. A page's own content keeps its old styling until its redesign
lands.

- **Why:** a big-bang rewrite would leave the application broken for weeks and
  make each review enormous.

### 8. Screens are compared, not only tested

A Playwright script (`frontend/e2e/visual/`, `npm run screenshots`) renders
every route at 1440 × 900 in both themes, in Polish, on the sample team drawn
in Figma, and saves the screenshots. Its dates are relative to the day of the
run (the next meeting five days ahead, as in Figma), because the server, not
the browser, decides what is past and overdue. They are reviewed side by side with the Figma renders in
`docs/ui/figma/`. It is not a pixel-diff gate: fonts and data differ by a few
pixels and a gate would be switched off within a week. What must hold exactly
is written in `docs/interfejs.md` and checked by measurement in the e2e specs
(type size, row height, the token a colour comes from).

### 9. Tests that guarded the old scheme are replaced, not deleted

- `contrast.test.ts` reads the design system's tokens from the vendored
  package, for both themes, and keeps its thresholds.
- `controls.test.ts` becomes the literal-value check from decision 3.
- The theme tests gain the system-default cases.
- **Settled when applying:**
  - Design-system pairs below a threshold today (for example `text/success`
    and `warning/main` on the light page, `border/strong` on the page) are
    listed in the test as known shortfalls, recorded as deviation O-08 and
    raised with the design system. The test fails when one starts to pass, so
    the list cannot outlive the fix. No local colour corrects them.
  - `theme.css` is still audited, now on the design system's page background,
    because the pages not yet moved are drawn with it. The test of the removed
    scenario "The default action is legible in both themes" is gone.
  - The literal-value check (`designSystem.test.ts`) counts the literals in
    each file of the pages not yet moved; those counts must match exactly, a
    file can only leave the list, and any other file must have none. The
    "No page draws a link as a button" test moved there from
    `controls.test.ts`.
  - The typeface and page-background scenarios are measured in the browser
    (`e2e/appearance.spec.ts`): computed font families and loaded font faces,
    and the body's background against `surface/page` in each theme.

### 10. Plus Jakarta Sans from the static package

`@fontsource/plus-jakarta-sans` (400, 500, 600, 700) instead of the variable
package named in the proposal.

- **Why:** the design system's `--ds-fontFamily` names "Plus Jakarta Sans";
  the variable package registers "Plus Jakarta Sans Variable", which would need
  a local override of a design-system token. JetBrains Mono also loads 500 and
  600, because the pages not yet moved set their monospace labels bold.

## Risks / Trade-offs

- **[0.14.0 is not out yet]** → Tasks are ordered so that documentation and
  test scaffolding come first; nothing that needs the dark theme starts before
  the package is vendored.
- **[A design-system token fails a contrast threshold in one theme]** → The
  contrast test reports it; it is recorded in the register and raised for the
  next package release. It is not fixed by a local colour unless the owner
  agrees.
- **[Bundle grows by MUI and emotion]** → Acceptable for an intranet
  application; `@mui/icons-material` is imported per icon, never whole.
- **[Upstream changes the same files]** → The fork is synced before each page
  change; the backend is not touched.
- **[MUI overlays differ from the native ones in tests]** →
  `src/test/popoverStub.ts` goes when the last native overlay goes; unit tests
  use MUI's own test patterns.

## Migration Plan

1. Vendor `psei-ds` 0.14.0, add the dependencies, wrap the application in the
   design-system theme, switch the theme logic to the system default.
2. Move pages one by one in their own changes, starting with
   `redesign-dashboard` (which also brings the new header and declarations
   strip), each reviewed against its Figma frame.
3. When no page uses them, remove `theme.css`, `controls.module.css`, the page
   CSS Modules, `Modal.tsx` and the IBM Plex fonts.

Rollback at any step is reverting that step's pull request; the stored theme
value stays valid in both directions.
