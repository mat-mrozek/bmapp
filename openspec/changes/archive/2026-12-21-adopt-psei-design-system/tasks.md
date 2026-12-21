# Tasks

The reference material (`docs/interfejs.md`, `docs/ui/`, `docs/ds-odstepstwa.md`) and the screenshot script in `frontend/e2e/visual/` are added with this proposal, before implementation, so that every task below can be checked against them.

## 1. Package and dependencies (needs psei-ds 0.14.0)

- [x] 1.1 Vendor `psei-ds` 0.14.0 into `frontend/vendor/psei-ds/` with `VERSION`
- [x] 1.2 Add `@mui/material`, `@emotion/react`, `@emotion/styled`, `@mui/icons-material`, `@fontsource/plus-jakarta-sans` (static, design.md decision 10), `@fontsource/jetbrains-mono`; name them in the PR
- [x] 1.3 Wrap the application in the design-system theme (`dsTheme` for the active mode) and load the `--ds-*` stylesheet
- [x] 1.4 Create `frontend/src/ds/` with an overrides module and the local-token stylesheet, empty but wired

## 2. Theme follows the system

- [x] 2.1 Theme detection: no stored value means "follow the system"; read `prefers-color-scheme`, fall back to dark; listen to its change
- [x] 2.2 Pre-paint script applies the system theme when nothing is stored, and sets the design system's theme attribute next to `data-theme`
- [x] 2.3 Account menu: "Follow the system" removes the stored choice (both languages)
- [x] 2.4 Tests for the scenarios of "A first-time visitor gets the system's theme", "A user can go back to following the system" and "The chosen theme is remembered"

## 3. Guarding the design system

- [x] 3.1 Rewrite `contrast.test.ts` to audit the vendored tokens in both themes
- [x] 3.2 Replace `controls.test.ts` with the literal-value check (colour, type size, spacing outside `frontend/src/ds/` and `frontend/vendor/`)
- [x] 3.3 Typeface test for "The interface uses the design system's palette, type and spacing"
- [x] 3.4 Switch the typefaces to Plus Jakarta Sans and JetBrains Mono; remove the IBM Plex packages

## 4. Conventions

- [x] 4.1 Update CLAUDE.md: Styling (design system, `frontend/src/ds/`, the register), overlays from MUI, the screenshot review before a page change is merged
- [x] 4.2 Run the full gates (`npm run test`, `npm run lint`, `npm run typecheck`, Playwright) and the screenshot script; attach the screenshots to the PR

## Workflow follow-up

- The requirements "A page has one primary action" and "A selected control is shown in the design system's selected state" are met page by page by the redesign changes that follow; their tests land with those pages.
- Archive this change when tasks 1–4 are done.
