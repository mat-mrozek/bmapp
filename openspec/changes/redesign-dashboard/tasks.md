# Tasks

## 1. Summary (backend)

- [x] 1.1 Per team `members` and `items` (`not_started`, `in_progress`, `overdue`, `closed`) in `app/services/dashboard.py` and the schema, replacing `funnel`; verified by `test_my_teams_on_the_dashboard.py` ("The problems and tasks are counted per team") and an overdue test held equal to `is_overdue`
- [x] 1.2 Per opened meeting `own_metrics` (`id`, `name`, `parent`, `value_domain`, `recorded`) from `active_placement()` and `has_value()`; verified by "The viewer's own metrics are returned per meeting"
- [x] 1.3 Declarations: goals as short forms with `year`, no `strategy`, no value `icon`; verified by the declarations and language-neutral tests
- [ ] 1.4 Backend gates green: `uv run pytest`, ruff, ruff format, mypy; coverage not lower

## 2. Frame (frontend)

- [ ] 2.1 `CssBaseline`, `src/ds/tokens.css` (O-03) and `src/ds/overrides.ts` (O-04), with register rows set to "w kodzie"; verified by `designSystem.test.ts` and `contrast.test.ts`
- [ ] 2.2 `src/ds/local/DeclarationsStrip` with the declarations window; tests for "The declarations are displayed", "…are the company's", "…are translated", "…follow a language change", "The window shows the declarations in full"
- [ ] 2.3 `src/ds/local/TopBar`: logo, tabs Dashboard / Teams (menu) / Administration, theme button, account menu with email, follow-the-system, language toggle and sign out; replaces `AppHeader`, `LanguageToggle`, `ThemeToggle`, `AccountControl`; unit tests for the navigation, Teams menu, identity and localization scenarios
- [ ] 2.4 Sticky bars in the layout route (`routes.tsx`); e2e "The header stays while the page scrolls"

## 3. Dashboard (frontend)

- [ ] 3.1 `plan.ts`: rows, nearest meeting, expansion, tasks, filled action; `plan.test.ts` covers expansion, tasks and the filled action scenarios
- [ ] 3.2 `src/ds/local/SectionHeader`, `PdcaStage`, `TeamSummaryRow`
- [ ] 3.3 Page: greeting and date, Upcoming meetings (expanded, short and proposed rows, tasks block, everything-done alert, Open meeting), Assigned to me (menu, stage change, All my items), My teams, loading / failure / no team; `DashboardPage.test.tsx` and friends named after the scenarios
- [ ] 3.4 Board: "Assigned to me" starts on with `{ mine: true }` in the location state; test "The dashboard's All my items turns it on"
- [ ] 3.5 Dashboard files leave the legacy list of `designSystem.test.ts`; old dashboard components and CSS Modules removed
- [ ] 3.6 i18n keys in `en.ts` and `pl.ts`; `npm run typecheck` green

## 4. End to end and screenshots

- [ ] 4.1 `e2e/dashboard.spec.ts` and `e2e/navigation.spec.ts` rewritten for the new header and rows; other e2e specs follow the new navigation; full Playwright green
- [ ] 4.2 Seed: project PC-2026-07 with its RAG metric owned by the leader, a product metric, seven metrics, two values in
- [ ] 4.3 `npm run screenshots`: dashboard basic, everything done, meeting day, several meetings, declarations window, Teams menu, loading, failure, no team, no meeting; every other page; light and dark
- [ ] 4.4 Compare the screenshots with `docs/ui/figma/` and the numbers of `docs/interfejs.md`; write the differences and their reasons in the PR

## 5. Gates

- [ ] 5.1 `cd backend && uv run pytest && uv run ruff check . && uv run ruff format --check . && uv run mypy app`
- [ ] 5.2 `cd frontend && npm run test && npm run lint && npm run typecheck`
- [ ] 5.3 PR to `main` of the fork with what and why, no new dependencies, link to this design.md; CI green

## Workflow follow-up

- After the screenshots are accepted: the four patterns into `docs/interfejs.md`, archive the change, update the project note and the plan's next steps.
