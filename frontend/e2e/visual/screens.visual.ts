/**
 * Screenshots of every page, for the review against the Figma frames in
 * docs/ui/figma/. Not a test of behaviour and not a pixel-diff gate: it saves
 * what each page looks like at 1440 × 900 in both themes, and a person compares.
 *
 * The dashboard is taken in every state drawn in Figma and in the states
 * agreed without a frame. The basic state, the open Teams menu and the
 * declarations window come from the seeded server; the others answer the
 * dashboard's one request with the real summary changed to that state
 * (redesign-dashboard design decision 8): the server decides what is today,
 * and a database cannot be rewound between screenshots.
 *
 * Run with `npm run screenshots` against the running stack. The pictures land in
 * test-results/visual/<theme>/, which git ignores.
 */
import { expect, test, type Page, type Route } from '@playwright/test';
import type { DashboardMeeting, DashboardSummary } from '../../src/api/dashboard';
import { signInAs } from '../auth';
import { addDays } from '../api';
import { LEADER, seedSampleTeam } from './seed';

const THEMES = ['light', 'dark'] as const;

let teamId = '';

test.beforeAll(async ({ request }) => {
  teamId = await seedSampleTeam(request);
});

function pages(): [string, string][] {
  return [
    ['moje-zespoly', '/my-teams'],
    ['moje-spotkania', '/my-meetings'],
    ['moj-pulse-check', '/my-pulse'],
    ['zespoly', '/teams'],
    ['tablica', `/teams/${teamId}`],
    ['czlonkowie', `/teams/${teamId}/members`],
    ['spotkania', `/teams/${teamId}/meetings`],
    ['ustawienia-wskaznikow', `/teams/${teamId}/metrics`],
    ['projekty-i-produkty', `/teams/${teamId}/projects-and-products`],
    ['wskazniki-zespolow', '/team-metrics'],
    ['typy-wskaznikow', '/metric-types'],
  ];
}

/** Today on the organization's clock, as the server reckons it. */
function warsawToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw' }).format(new Date());
}

/** The first opened meeting, which the dashboard treats as the nearest. */
function nearest(summary: DashboardSummary): DashboardMeeting {
  const found = summary.meetings.find((meeting) => meeting.meeting_id !== null);
  if (!found) throw new Error('The seeded summary has no opened meeting');
  return found;
}

/** The states the Figma frames draw beyond the basic one, from the real summary. */
const STATES: Record<string, (summary: DashboardSummary) => DashboardSummary> = {
  // 124:7252: the RAG status recorded and the pulse check answered by the viewer.
  'pulpit-wszystko-zrobione': (summary) => {
    const meeting = nearest(summary);
    const owed = meeting.own_metrics.filter((metric) => !metric.recorded).length;
    Object.assign(meeting, {
      own_metrics: meeting.own_metrics.map((metric) => ({ ...metric, recorded: true })),
      recorded: (meeting.recorded ?? 0) + owed,
      pulse_answered: true,
      pulse_answers: (meeting.pulse_answers ?? 0) + 1,
      owing: Math.max((meeting.owing ?? 1) - 1, 0),
    });
    return summary;
  },
  // 150:9701: the meeting is today; six of seven values and three answers are in.
  'pulpit-dzien-spotkania': (summary) => {
    const meeting = nearest(summary);
    const today = warsawToday();
    Object.assign(meeting, {
      date: today,
      starts_at: `${today}T08:30:00Z`,
      today: true,
      own_metrics: meeting.own_metrics.map((metric) => ({ ...metric, recorded: true })),
      recorded: 6,
      pulse_answers: 3,
      owing: 1,
    });
    return summary;
  },
  // 150:10030: a second team, where the viewer is a member owing three values.
  'pulpit-kilka-spotkan': (summary) => {
    const meeting = nearest(summary);
    const date = addDays(meeting.date, 1);
    const second: DashboardMeeting = {
      ...meeting,
      team_id: 'zespol-danych',
      team: 'Zespół Danych i Raportowania',
      meeting_id: 'meeting-zespol-danych',
      date,
      start_time: '10:00',
      starts_at: `${date}T09:00:00Z`,
      today: false,
      host: 'ewa.nowak@example.com',
      host_display_name: 'Ewa Nowak',
      recorded: 3,
      total: 9,
      pulse_answered: false,
      pulse_answers: 1,
      members: 6,
      owing: 5,
      own_metrics: ['Czas generowania raportów', 'Kompletność danych', 'Liczba incydentów'].map(
        (name, index) => ({
          id: `metric-zdr-${index}`,
          name,
          project_code: null,
          product_name: null,
          value_domain: 'number' as const,
          recorded: false,
        }),
      ),
    };
    const proposed: DashboardMeeting = {
      ...second,
      meeting_id: null,
      date: addDays(date, 7),
      starts_at: `${addDays(date, 7)}T09:00:00Z`,
      host: null,
      host_display_name: null,
      recorded: null,
      total: null,
      pulse_answers: null,
      members: null,
      owing: null,
      own_metrics: [],
    };
    summary.meetings = [...summary.meetings, second, proposed].sort((a, b) =>
      a.starts_at.localeCompare(b.starts_at),
    );
    summary.teams = [
      ...summary.teams,
      {
        id: 'zespol-danych',
        name: 'Zespół Danych i Raportowania',
        initials: 'ZD',
        role: 'member',
        schedule: { weekday: 2, start_time: '10:00' },
        next_meeting_at: second.starts_at,
        members: 6,
        items: { not_started: 1, in_progress: 2, overdue: 1, closed: 5 },
      },
    ];
    return summary;
  },
  // Agreed 21.12.2026 without a frame.
  'pulpit-bez-zespolu': (summary) => ({ ...summary, teams: [], meetings: [], assigned_items: [] }),
  'pulpit-bez-spotkan': (summary) => ({ ...summary, meetings: [] }),
  'pulpit-nic-przypisanego': (summary) => ({ ...summary, assigned_items: [] }),
};

async function settle(page: Page, network = true) {
  // An assertion, not a wait: the sign-in handler answers the login window
  // only before an action or an assertion, never before a screenshot.
  await expect(page.locator('button[aria-controls="account-menu"]')).toBeVisible();
  if (network) await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
}

async function shoot(page: Page, theme: string, name: string, fullPage = true) {
  // No row left hovered by an earlier click: the pointer rests in an empty corner.
  await page.mouse.move(1439, 899);
  // Overlays are taken at rest, not halfway through their fade.
  await page.screenshot({
    path: `test-results/visual/${theme}/${name}.png`,
    fullPage,
    animations: 'disabled',
  });
}

for (const theme of THEMES) {
  test(`every page in the ${theme} theme`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    // Polish, as the Figma frames are; the theme under review.
    await page.addInitScript((value) => {
      window.localStorage.setItem('bmapp.language', 'pl');
      window.localStorage.setItem('bmapp.theme', value);
    }, theme);
    await signInAs(page, LEADER);

    // The basic state, the Teams menu and the declarations window, as seeded.
    await page.goto('/');
    await settle(page);
    await shoot(page, theme, 'pulpit');
    await page.getByRole('tab', { name: 'Zespoły' }).click();
    await expect(page.getByRole('menu')).toBeVisible();
    await shoot(page, theme, 'pulpit-menu-zespoly', false);
    await page.keyboard.press('Escape');
    await page.getByTestId('declarations-strip').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await shoot(page, theme, 'deklaracje-okno', false);
    await page.keyboard.press('Escape');

    // The other states: the real summary, changed.
    for (const [name, change] of Object.entries(STATES)) {
      const answer = async (route: Route) => {
        const response = await route.fetch();
        const summary = (await response.json()) as DashboardSummary;
        await route.fulfill({ response, json: change(summary) });
      };
      await page.route('**/api/dashboard', answer);
      await page.goto('/');
      await settle(page);
      await shoot(page, theme, name);
      await page.unroute('**/api/dashboard', answer);
    }

    // Loading: the request never answers. Failure: the server refuses.
    const hold = () => new Promise<void>(() => undefined);
    await page.route('**/api/dashboard', hold);
    await page.goto('/');
    await settle(page, false);
    await shoot(page, theme, 'pulpit-ladowanie');
    await page.unroute('**/api/dashboard', hold);
    const fail = (route: Route) => route.fulfill({ status: 500, json: { detail: 'down' } });
    await page.route('**/api/dashboard', fail);
    await page.goto('/');
    await settle(page);
    // The query retries three times before it reports the failure.
    await expect(page.getByRole('alert')).toBeVisible({ timeout: 20_000 });
    await shoot(page, theme, 'pulpit-blad');
    await page.unroute('**/api/dashboard', fail);

    for (const [name, path] of pages()) {
      await page.goto(path);
      await settle(page);
      await shoot(page, theme, name);
    }
  });
}
