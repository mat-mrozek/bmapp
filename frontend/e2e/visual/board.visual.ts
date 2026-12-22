/**
 * Screenshots of a team's board and its presentation mode, for the review
 * against the Figma frames 23:606, 72:3676, 72:4415, 72:4735 and 74:4502 in
 * docs/ui/figma/ (see screens.visual.ts for what the review is).
 *
 * The board is drawn on the last held meeting and the presentation on the next
 * one with everything in. The seeded server has the first; the second, and
 * the states agreed without a frame, answer the page's own requests with the
 * real responses changed (board-tiles-and-presentation task 4.2): the server
 * decides which meeting an item was raised at and what is overdue today.
 */
import { expect, test, type Page, type Route } from '@playwright/test';
import type { ProblemRead, TaskRead } from '../../src/api/items';
import type { BoardMetric, MeetingBoard } from '../../src/api/metrics';
import type { Meeting } from '../../src/api/meetings';
import type { PulseAnswerRead, PulseResults } from '../../src/api/pulse';
import { ADMIN_EMAIL, devSignIn, signInAs } from '../auth';
import { addDays } from '../api';
import { LEADER, seedSampleTeam } from './seed';
import { settle, shoot, THEMES } from './shoot';

let teamId = '';
/** The last held meeting and the next one. */
let held: Meeting;
let next: Meeting;

test.beforeAll(async ({ request }) => {
  teamId = await seedSampleTeam(request);
  const token = await devSignIn(request, ADMIN_EMAIL);
  const response = await request.get(`/api/teams/${teamId}/meetings`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const { meetings } = (await response.json()) as { meetings: Meeting[] };
  [held, next] = meetings.slice(-2) as [Meeting, Meeting];
});

/** Answers one of the page's requests with the real response, changed. */
async function change<T>(page: Page, url: string | RegExp, by: (real: T) => T) {
  await page.route(url, async (route: Route) => {
    const response = await route.fetch();
    await route.fulfill({ response, json: by((await response.json()) as T) });
  });
}

/** What the frames of 21.12 show for each metric at the next meeting. */
const PRESENTED: Record<string, Partial<BoardMetric>> = {
  'Dostępność systemu': {
    value: '99.70',
    status: 'green',
    change: '0.30',
    improvement: true,
    comment: null,
  },
  'Czas obsługi zgłoszeń': { value: '7.2', status: 'green', change: '1.1', improvement: false },
  'Otwarte błędy krytyczne': { value: '1', status: 'green', change: '1', improvement: false },
  'Pokrycie testami': {
    value: '78.5',
    status: 'amber',
    change: '-3.5',
    improvement: false,
    comment: 'Nowy moduł płatności bez testów',
  },
  'Wdrożenia na produkcję': {
    value: '2',
    status: 'red',
    change: '-3',
    improvement: false,
    comment: 'Zamrożenie zmian przed świętami',
  },
  'Status projektu': {
    rag: 'amber',
    status: 'amber',
    previous_rag: 'amber',
    improvement: null,
    comment: 'Dostawca opóźnia dostawę o 2 tygodnie',
  },
  'Zgłoszenia od klientów': { value: '14', status: 'no_threshold', change: null },
};

function presented(board: MeetingBoard): MeetingBoard {
  return {
    ...board,
    completeness: { ...board.completeness, recorded: 7, total: 7, missing: [], owing: 0 },
    metrics: board.metrics.map((entry) => {
      const shown = { ...entry, ...PRESENTED[entry.metric.name] };
      const last = { value: shown.value, rag: shown.rag, status: shown.status };
      return {
        ...shown,
        sparkline: entry.sparkline.map((point, index, all) =>
          index === all.length - 1 ? { ...point, ...last } : point,
        ),
      };
    }),
  };
}

const TEXTS = [
  ['Wdrożenie bez incydentów', 'Dużo spotkań w czwartek', 'Mniej spotkań w czwartki', 4],
  ['Dyżur sobotni zadziałał', 'Zgłoszenia z portalu w piątek', 'Grafik dyżurów wcześniej', 3],
  ['', 'Błędy po wdrożeniu', 'Testy regresji przed wdrożeniem', 3],
  ['Alerty bazy działają', '', '', 5],
] as const;

/** The next meeting's pulse check with all four in, and a trend behind it. */
function answered(pulse: PulseResults): PulseResults {
  const people = ['Adam Walek', 'Ewa Nowak', 'Jan Kowalski', 'Ola Zielińska'];
  const averages = ['3.75', '3.25', '4.00', '4.25', '3.75', '3.50', '3.75'];
  return {
    ...pulse,
    answered: 4,
    members: 4,
    average: '3.75',
    status: 'amber',
    change: '0.25',
    previous: { meeting_id: held.id, date: held.date, average: '3.50' },
    distribution: { 1: 0, 2: 0, 3: 2, 4: 1, 5: 1 },
    missing: [],
    missing_count: 0,
    answers: TEXTS.map(([positive, negative, better, rating], index): PulseAnswerRead => ({
      employee_id: `person-${index}`,
      email: `person.${index}@example.com`,
      display_name: people[index]!,
      rating,
      status: rating > 3 ? 'green' : 'amber',
      positive,
      negative,
      better,
      updated_at: next.starts_at,
    })),
    trend: averages.map((average, index) => ({
      meeting_id: `trend-${index}`,
      date: addDays(next.date, 7 * (index - averages.length + 1)),
      average,
      status: Number(average) >= 4 ? 'green' : 'amber',
      answered: index % 3 === 0 ? 4 : 3,
    })),
  };
}

/** Raised and closed as the frames say, not all on the day the sample was made. */
async function itemsAsDrawn(page: Page, onBoard: boolean) {
  const here = onBoard ? held : next;
  const dated = <T extends ProblemRead | TaskRead>(items: T[]): T[] =>
    items.map((item, index) => ({
      ...item,
      // The board's frame is of a day on which nothing was overdue yet.
      overdue: !onBoard && item.overdue,
      raised_meeting:
        onBoard && 'problem' in item && item.summary.startsWith('Przygotować')
          ? { id: held.id, date: held.date }
          : null,
      closed_meeting: item.closed_at && index === 0 ? { id: here.id, date: here.date } : null,
    }));
  await change<ProblemRead[]>(page, /\/problems\?state=/, dated);
  await change<TaskRead[]>(page, /\/tasks\?state=/, dated);
}

const boardOf = (meeting: Meeting) => `/teams/${teamId}?meeting=${meeting.id}`;
const presentationOf = (view?: string) =>
  `/teams/${teamId}/presentation?meeting=${next.id}${view ? `&view=${view}` : ''}`;

for (const theme of THEMES) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      test.setTimeout(180_000);
      await page.addInitScript((value) => {
        window.localStorage.setItem('bmapp.language', 'pl');
        window.localStorage.setItem('bmapp.theme', value);
      }, theme);
      await signInAs(page, LEADER);
    });

    test('the board', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await itemsAsDrawn(page, true);
      await page.goto(boardOf(held));
      await settle(page);
      await shoot(page, theme, 'tablica');

      await page.getByRole('button', { name: /^Wymaga uwagi/ }).click();
      await shoot(page, theme, 'tablica-wymaga-uwagi');
      await page.getByRole('button', { name: /^Wszystkie ·/ }).click();
      await page.getByRole('button', { name: /^Zmień etap i więcej: Dodać testy/ }).click();
      await expect(page.getByRole('menu')).toBeVisible();
      await shoot(page, theme, 'tablica-menu-etapu', false);
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'Więcej', exact: true }).click();
      await expect(page.getByRole('menu')).toBeVisible();
      await shoot(page, theme, 'tablica-wiecej', false);
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: /^Dostępność systemu/ }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.waitForLoadState('networkidle');
      await shoot(page, theme, 'tablica-szczegoly', false);
    });

    test("the board's other states", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`${boardOf(next)}#readiness`);
      await settle(page);
      await shoot(page, theme, 'tablica-nadchodzace-gotowosc');
      await page.goto(boardOf(held) + '&view=pulse');
      await settle(page);
      await shoot(page, theme, 'tablica-pulse-check');
      await page.goto(boardOf(held) + '&mode=record');
      await settle(page);
      await shoot(page, theme, 'tablica-wpisz-wyniki');

      const boards = '**/api/teams/*/meetings/*/board';
      const hold = () => new Promise<void>(() => undefined);
      await page.route(boards, hold);
      await page.goto(boardOf(held));
      await settle(page, false);
      await shoot(page, theme, 'tablica-ladowanie');
      await page.unroute(boards, hold);
      const fail = (route: Route) => route.fulfill({ status: 500, json: { detail: 'down' } });
      await page.route(boards, fail);
      await page.goto(boardOf(held));
      await settle(page);
      // The query retries three times before it reports the failure.
      await expect(page.getByRole('alert')).toBeVisible({ timeout: 20_000 });
      await shoot(page, theme, 'tablica-blad');
      await page.unroute(boards, fail);

      await change<MeetingBoard>(page, boards, (board) => ({
        ...board,
        metrics: [],
        completeness: { ...board.completeness, recorded: 0, total: 0, missing: [] },
      }));
      await page.route(/\/(problems|tasks)\?state=/, (route) => route.fulfill({ json: [] }));
      await page.goto(boardOf(held));
      await settle(page);
      await shoot(page, theme, 'tablica-bez-wskaznikow');
      await change<{ meetings: Meeting[] }>(page, `**/api/teams/${teamId}/meetings`, (list) => ({
        ...list,
        meetings: [],
      }));
      await page.goto(`/teams/${teamId}`);
      await settle(page);
      await shoot(page, theme, 'tablica-bez-spotkan');
    });

    test('the presentation mode', async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });
      await change(page, '**/api/teams/*/meetings/*/board', presented);
      await change(page, `**/api/teams/*/meetings/${next.id}/pulse`, answered);
      await itemsAsDrawn(page, false);
      await page.goto(presentationOf());
      await settle(page, true, false);
      await shoot(page, theme, 'prezentacja-wskazniki', false);
      await page.getByRole('button', { name: /^Wymaga uwagi/ }).click();
      await shoot(page, theme, 'prezentacja-wymaga-uwagi', false);
      await page.goto(presentationOf('items'));
      await settle(page, true, false);
      await shoot(page, theme, 'prezentacja-problemy-zadania', false);
      await page.goto(presentationOf('pulse'));
      await settle(page, true, false);
      await shoot(page, theme, 'prezentacja-pulse-check', false);
    });
  });
}
