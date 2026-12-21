# Proposal

## Why

BMAPP draws its interface from its own tokens (`theme.css`), its own buttons
(`controls.module.css`) and about 3,400 lines of CSS Modules. The organization
has a design system for this, the PSEI design system, kept in Figma and shipped
to code as the `psei-ds` package (tokens plus an MUI adapter). The redesign of
BMAPP (UX audit of 16.12.2026, screens in the Figma file "BM-app") is drawn
entirely on that design system, in a light and a dark theme. Building it on the
current hand-made scheme would mean drawing everything twice and drifting from
the screens that were agreed.

Three rules of the `appearance` capability contradict the design system and the
agreed screens: actions must be outlined and never filled, the solid accent
marks only a control that is on, and a first-time visitor always gets the dark
theme. They have to change before any redesigned page is built.

## What Changes

- **The interface is built on the PSEI design system.** Colours, type, spacing,
  radii, elevation and component styling come from the `psei-ds` package
  (tokens and the MUI theme it ships). The application keeps no palette of its
  own. Anything the package does not yet cover is overridden in one place and
  recorded with an owner and a target release.
- **BREAKING (appearance): one filled primary action per page.** A page marks
  its main action as a filled button in the primary colour; every other action
  is outlined or text-only. Replaces "Actions are outlined buttons" and "The
  default action of a group is marked lightly".
- **BREAKING (appearance): the selected state follows the design system.** A
  chosen segment or pressed toggle is shown with the design system's selected
  surface and its state exposed to assistive technology, not with the solid
  accent fill. Replaces "The solid accent marks a control that is on".
- **BREAKING (appearance): the first visit follows the system setting.** A
  visitor who has not chosen a theme gets the theme their operating system or
  browser asks for (`prefers-color-scheme`): dark when it asks for dark,
  light otherwise. A
  choice made with the theme control is remembered and wins, as today. The
  account menu offers "Follow the system" to drop a remembered choice.
- **Typefaces change** from IBM Plex Sans / Mono to Plus Jakarta Sans and
  JetBrains Mono, still self-hosted.
- **Unchanged:** two themes, the theme control in the header, the remembered
  choice applied before first paint, contrast thresholds, navigation drawn as
  links, the page behind a dialog staying still.
- Pages move to the design system one at a time (dashboard first). Until a page
  moves, it keeps its current look; both schemes run side by side and the old
  one is removed when the last page has moved.

## Capabilities

### New Capabilities

None. The design-system rules are requirements on how the interface looks, so
they belong to `appearance`.

### Modified Capabilities

- `appearance`: the default theme follows the system setting; actions get one
  filled primary per page; the selected state follows the design system; a
  "Follow the system" choice is added; new requirements that the interface's
  colours, type and spacing come from the design system's tokens and that every
  local deviation is recorded.

## Impact

- **Frontend dependencies (new):** `@mui/material` with `@emotion/react` and
  `@emotion/styled` (required by the `psei-ds` MUI adapter),
  `@mui/icons-material` (Material Icons Rounded, the design system's icon set),
  `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono` (design.md
  decision 10).
  They replace `controls.module.css`, the hand-made `Modal.tsx`, the IBM Plex
  fonts and, by the end of the redesign, `theme.css` and the page CSS Modules.
- **Vendored package:** `psei-ds` 0.14.0 or later, copied read-only into
  `frontend/vendor/psei-ds/`. 0.14.0 is the first release with the dark theme.
- **Tests:** `contrast.test.ts` audits the design system's tokens in both
  themes instead of `theme.css`; `controls.test.ts` is replaced by a check that
  no stylesheet or component sets its own colour, font size or spacing outside
  `frontend/src/ds/`; `ThemeToggle.test.tsx`, `theme/detect.test.ts` and
  `theme/noFlash.test.ts` gain the system-default cases; Playwright specs that
  assert outlined actions change with the pages they cover.
- **CLAUDE.md:** the Styling and "Overlays use the platform" conventions change
  (see design.md).
- **No backend, API or database change.**
- **Documentation added with this change:** `docs/interfejs.md` (the interface
  norm in numbers, taken from the Figma screens), `docs/ui/` (reference
  renders of the Figma frames and the local components), `docs/ds-odstepstwa.md`
  (the register of local deviations from the design system).
