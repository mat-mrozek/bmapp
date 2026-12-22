/**
 * The dashboard against the real stack: the declarations strip, the header,
 * the meeting rows and their tasks, the assigned items and My teams
 * (specs/dashboard/spec.md, redesign-dashboard). Each test sets up the data it
 * reads, so runs do not depend on one another.
 */
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { en } from '../src/i18n/en';
import { pl } from '../src/i18n/pl';
import { LANGUAGE_STORAGE_KEY } from '../src/i18n/languages';
import { THEME_ATTRIBUTE, THEME_STORAGE_KEY } from '../src/theme/themes';
import { organizationToday } from '../src/features/board/organizationDate';
import { ADMIN_EMAIL, signInAs } from './auth';
import { boardHeading } from './board';
import { addDays, apiAs, isoWeekday, uniqueSuffix } from './api';

/**
 * Pin the language before the app boots. Seeds only when nothing is
 * remembered, so a choice the test makes in the app survives a reload.
 */
async function useLanguage(page: Page, language: 'en' | 'pl') {
  await page.addInitScript(
    ([key, value]) => {
      if (window.localStorage.getItem(key!) === null) {
        window.localStorage.setItem(key!, value!);
      }
    },
    [LANGUAGE_STORAGE_KEY, language],
  );
}

/**
 * A team of its own for the viewer, who leads it: it meets on the weekday three
 * days from today and has opened no meeting, so the dashboard proposes one.
 */
async function scene(request: APIRequestContext) {
  const suffix = uniqueSuffix();
  const viewer = `e2e.dashboard.${suffix}@example.com`;
  const today = organizationToday();
  const proposed = addDays(today, 3);
  const admin = await apiAs(request, ADMIN_EMAIL);
  const teamName = `E2E Dashboard ${suffix}`;
  const team = await admin.registerTeam(teamName, viewer);
  const leader = await apiAs(request, viewer);
  await leader.setSchedule(team.id, isoWeekday(proposed), '13:00');
  return { suffix, viewer, today, proposed, team, teamName, leader };
}

const upcoming = (page: Page) => page.getByRole('region', { name: en.upcoming.heading });
const assigned = (page: Page) => page.getByRole('region', { name: en.assigned.heading });

function meetingRow(page: Page, teamName: string) {
  return upcoming(page).getByRole('article').filter({ hasText: teamName }).first();
}

const greeting = (page: Page) => page.getByRole('heading', { level: 1, name: /^Hello, / });

test('the dashboard shows the strip, its sections and the window of declarations', async ({
  page,
  request,
}) => {
  const { viewer, teamName } = await scene(request);
  await useLanguage(page, 'en');
  await signInAs(page, viewer);

  await page.goto('/');

  await expect(greeting(page)).toBeVisible();
  const strip = page.getByTestId('declarations-strip');
  await expect(strip).toContainText(
    'MissionWe are here to change the energy sector for the better',
  );
  await expect(strip).toContainText('2030 goalsTTM ≤ 3 months · NPS 50+ · eNPS 35+');

  await expect(meetingRow(page, teamName)).toContainText(en.upcoming.proposed);
  const myTeams = page.getByRole('region', { name: en.teamRows.heading });
  await expect(myTeams.getByRole('link', { name: teamName, exact: true })).toBeVisible();
  await expect(myTeams).toContainText(`${en.teamRows.role_leader} · 1 person`);
  await expect(assigned(page).getByText(en.assigned.empty)).toBeVisible();

  await strip.click();
  const window = page.getByRole('dialog', { name: en.strip.windowTitle });
  await expect(window).toContainText('Goals by 2030');
  await page.keyboard.press('Escape');
  await expect(window).toBeHidden();
  await expect(strip).toBeFocused();
});

test('opening a proposed meeting keeps the dashboard and lists the tasks', async ({
  page,
  request,
}) => {
  const { viewer, teamName, team, leader } = await scene(request);
  const members = (await leader.team(team.id)).members;
  const me = members.find((member) => member.email === viewer)!;
  await leader.addMetric(team.id, {
    name: 'Open bugs',
    unit: 'pcs',
    decimals: 0,
    direction: 'lower_is_better',
    owner_employee_id: me.employee_id,
  });
  await useLanguage(page, 'en');
  await signInAs(page, viewer);
  await page.goto('/');

  const row = meetingRow(page, teamName);
  await row.getByRole('button', { name: en.upcoming.openMeeting }).click();

  // Opened, on the same page: the row now has its progress and the viewer's tasks.
  await expect(page).toHaveURL(/\/$/);
  await expect(row.getByRole('progressbar')).toBeVisible();
  const tasks = row.getByRole('list', { name: en.tasks.label });
  await expect(tasks).toContainText(en.tasks.recordValue);
  await expect(tasks).toContainText(`Open bugs · ${en.tasks.owner}`);
  // The first task is the page's one filled action.
  await expect(page.locator('.MuiButton-contained')).toHaveCount(1);
  await expect(tasks.getByRole('link', { name: en.tasks.recordOne })).toHaveClass(
    /MuiButton-contained/,
  );

  await tasks.getByRole('link', { name: en.tasks.recordOne }).click();
  await expect(page).toHaveURL(
    new RegExp(`/teams/${team.id}\\?meeting=[0-9a-f-]{36}&mode=record$`),
  );
  await expect(
    page.getByRole('heading', { name: en.recording.heading.split('{{')[0] }),
  ).toBeVisible();
});

test('the pulse check task opens the answer form, and is gone once answered', async ({
  page,
  request,
}) => {
  const { viewer, teamName, team, leader, proposed } = await scene(request);
  const meeting = await leader.openMeeting(team.id, proposed);
  await useLanguage(page, 'en');
  await signInAs(page, viewer);
  await page.goto('/');

  const tasks = meetingRow(page, teamName).getByRole('list', { name: en.tasks.label });
  await tasks.getByRole('link', { name: en.tasks.pulseAction }).click();

  await expect(page).toHaveURL(
    new RegExp(`/teams/${team.id}\\?meeting=${meeting.id}&view=pulse&mode=answer$`),
  );
  await expect(
    page.getByRole('heading', { name: en.pulse.formHeading.split('{{')[0] }),
  ).toBeVisible();

  await leader.answerPulse(team.id, meeting.id, { rating: 4 });
  await page.goto('/');
  const row = meetingRow(page, teamName);
  await expect(row.getByRole('alert')).toContainText(en.tasks.doneTitle);
  await expect(row.getByRole('link', { name: en.upcoming.readiness })).toHaveClass(
    /MuiButton-contained/,
  );
});

test("an assigned task leads to the board's tasks list", async ({ page, request }) => {
  const { viewer, team, leader } = await scene(request);
  const members = (await leader.team(team.id)).members;
  const me = members.find((member) => member.email === viewer)!;
  const summary = `Separate test database ${uniqueSuffix()}`;
  const raised = await leader.raiseTask(team.id, {
    summary,
    responsible_employee_id: me.employee_id,
  });
  await useLanguage(page, 'en');
  await signInAs(page, viewer);
  await page.goto('/');

  await assigned(page).getByRole('link', { name: summary }).click();

  await expect(page).toHaveURL(new RegExp(`/teams/${team.id}#task-${raised.id}$`));
  const entry = page.locator(`#task-${raised.id}`);
  await expect(entry).toBeInViewport();
  await expect(entry).toHaveAttribute('aria-current', 'true');
  await expect(entry).toContainText(en.items.askedFor);
});

test('All my items opens the board with Assigned to me on', async ({ page, request }) => {
  const { suffix, viewer, team, leader } = await scene(request);
  const colleague = `e2e.dashboard.colleague.${suffix}@example.com`;
  await leader.addMember(team.id, colleague);
  const members = (await leader.team(team.id)).members;
  const me = members.find((member) => member.email === viewer)!;
  const them = members.find((member) => member.email === colleague)!;
  for (const n of [1, 2, 3, 4, 5, 6]) {
    await leader.raiseTask(team.id, {
      summary: `Mine ${n} ${suffix}`,
      responsible_employee_id: me.employee_id,
    });
  }
  await leader.raiseTask(team.id, {
    summary: `Theirs ${suffix}`,
    responsible_employee_id: them.employee_id,
  });
  await useLanguage(page, 'en');
  await signInAs(page, viewer);
  await page.goto('/');

  await expect(assigned(page).getByRole('listitem')).toHaveCount(5);
  await expect(assigned(page)).toContainText('6 items');
  await assigned(page).getByRole('link', { name: en.assigned.all }).click();

  const mine = page.getByRole('button', { name: en.items.mineToggle_task });
  await expect(mine).toHaveAttribute('aria-pressed', 'true');
  const tasks = page.getByRole('region', { name: en.items.tasksHeading, exact: true });
  await expect(tasks.getByText(`Theirs ${suffix}`)).toHaveCount(0);

  // A reload drops it: the filter is never remembered.
  await page.reload();
  await expect(page.getByRole('button', { name: en.items.mineToggle_task })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});

test("an assigned item's stage is changed from its menu", async ({ page, request }) => {
  const { viewer, team, leader } = await scene(request);
  const members = (await leader.team(team.id)).members;
  const me = members.find((member) => member.email === viewer)!;
  const summary = `Write the runbook ${uniqueSuffix()}`;
  await leader.raiseTask(team.id, { summary, responsible_employee_id: me.employee_id });
  await useLanguage(page, 'en');
  await signInAs(page, viewer);
  await page.goto('/');

  await assigned(page)
    .getByRole('button', { name: en.assigned.menu.replace('{{summary}}', summary) })
    .click();
  await page.getByRole('menuitem', { name: en.pdca.do }).click();

  await expect(assigned(page).getByRole('listitem').filter({ hasText: summary })).toContainText(
    en.pdca.do,
  );
  await page.reload();
  await expect(assigned(page).getByRole('listitem').filter({ hasText: summary })).toContainText(
    en.pdca.do,
  );
});

test("today's meeting is started from the dashboard", async ({ page, request }) => {
  const { viewer, teamName, team, leader, today } = await scene(request);
  const meeting = await leader.openMeeting(team.id, today);
  await useLanguage(page, 'en');
  await signInAs(page, viewer);
  await page.goto('/');

  const start = meetingRow(page, teamName).getByRole('link', { name: en.upcoming.start });
  await expect(start).toHaveClass(/MuiButton-contained/);
  await start.click();

  await expect(page).toHaveURL(new RegExp(`/teams/${team.id}\\?meeting=${meeting.id}$`));
  await expect(boardHeading(page, teamName)).toBeVisible();
});

test('a team row leads to its board, and its closed figure to the archive', async ({
  page,
  request,
}) => {
  const { viewer, teamName, team } = await scene(request);
  await useLanguage(page, 'en');
  await signInAs(page, viewer);
  await page.goto('/');

  const myTeams = page.getByRole('region', { name: en.teamRows.heading });
  // A click anywhere on the row, not only on the name.
  await myTeams.getByTestId('team-summary-row').click();
  await expect(page).toHaveURL(new RegExp(`/teams/${team.id}$`));
  await expect(page.getByRole('tab', { name: en.teamHeader.board, exact: true })).toBeVisible();

  await page.goBack();
  await myTeams
    .getByRole('link', {
      name: en.teamRows.closedLabel.replace('{{team}}', teamName).replace('{{count}}', '0'),
    })
    .click();
  await expect(page).toHaveURL(new RegExp(`/teams/${team.id}\\?view=archived$`));
});

test('the dashboard reads in Polish and switches back without a reload', async ({ page }) => {
  await signInAs(page);
  await useLanguage(page, 'en');
  await page.goto('/');
  await expect(page.getByRole('tab', { name: en.topBar.dashboard })).toBeVisible();

  await page.getByRole('button', { name: /^Account/ }).click();
  await page.getByRole('menuitem', { name: en.language.switchToPl }).click();

  await expect(page.getByRole('tab', { name: pl.topBar.dashboard })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  // The declarations came from the API carrying both languages, so they follow.
  await expect(page.getByTestId('declarations-strip')).toContainText(
    'Jesteśmy po to, aby zmieniać energetykę na lepsze',
  );

  await page.getByRole('button', { name: /^Konto/ }).click();
  await page.getByRole('menuitem', { name: pl.language.switchToEn }).click();
  await expect(page.getByRole('tab', { name: en.topBar.dashboard })).toBeVisible();
});

test('the theme can be toggled and the choice is remembered', async ({ page }) => {
  // A system that asks for the dark theme, so the first visit starts dark.
  await page.emulateMedia({ colorScheme: 'dark' });
  await signInAs(page);
  await useLanguage(page, 'en');

  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute(THEME_ATTRIBUTE, 'dark');

  await page.getByRole('button', { name: en.theme.switchToLight }).click();

  await expect(page.locator('html')).toHaveAttribute(THEME_ATTRIBUTE, 'light');
  await expect(
    page.evaluate((key) => window.localStorage.getItem(key), THEME_STORAGE_KEY),
  ).resolves.toBe('light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute(THEME_ATTRIBUTE, 'light');
  await expect(page.getByRole('button', { name: en.theme.switchToDark })).toBeVisible();
});

test('the Teams menu leads to a team and to all teams', async ({ page, request }) => {
  const { viewer, teamName, team } = await scene(request);
  await useLanguage(page, 'en');
  await signInAs(page, viewer);
  await page.goto('/');

  const teams = page.getByRole('tab', { name: en.topBar.teams });
  await teams.click();
  await page.getByRole('menuitem', { name: teamName }).click();
  await expect(page).toHaveURL(new RegExp(`/teams/${team.id}$`));
  await expect(teams).toHaveAttribute('aria-current', 'page');

  await teams.click();
  await page.getByRole('menuitem', { name: en.topBar.allTeams }).click();
  await expect(page).toHaveURL(/\/teams$/);
  await expect(page.getByRole('heading', { name: en.teams.heading, exact: true })).toBeVisible();

  await page.getByRole('tab', { name: en.topBar.dashboard }).click();
  await expect(greeting(page)).toBeVisible();
});

test('the header names Dashboard and Teams, and no archive', async ({ page, request }) => {
  const { viewer } = await scene(request);
  await useLanguage(page, 'en');
  await signInAs(page, viewer);
  await page.goto('/');

  const nav = page.getByRole('navigation', { name: en.topBar.navLabel });
  await expect(nav.getByRole('tab')).toHaveText([en.topBar.dashboard, en.topBar.teams]);
  await expect(nav.getByText(/archive/i)).toHaveCount(0);

  // The personal pages keep their addresses, outside the header.
  await page.goto('/my-meetings');
  await page.reload();
  await expect(page.getByRole('heading', { name: en.personal.meetingsHeading })).toBeVisible();
});

test('The header stays while the page scrolls', async ({ page, request }) => {
  const { viewer, team } = await scene(request);
  await useLanguage(page, 'en');
  await signInAs(page, viewer);
  await page.setViewportSize({ width: 1440, height: 500 });
  await page.goto(`/teams/${team.id}`);
  await expect(page.getByRole('tab', { name: en.teamHeader.board, exact: true })).toBeVisible();

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

  await expect(page.getByTestId('declarations-strip')).toBeInViewport();
  await expect(page.getByRole('navigation', { name: en.topBar.navLabel })).toBeInViewport();
  const top = await page
    .getByTestId('declarations-strip')
    .evaluate((node) => node.getBoundingClientRect().top);
  expect(top).toBe(0);
});

test('an address nobody recognises lands on the dashboard', async ({ page }) => {
  await signInAs(page);
  await useLanguage(page, 'en');

  await page.goto('/no-such-page');

  await expect(greeting(page)).toBeVisible();
});
