/**
 * Screenshots of the recording view, for the review against the Figma frames
 * 64:1955, 65:2986, 66:2697, 67:3674 and 67:4502 in docs/ui/figma/ (see
 * screens.visual.ts for what the review is). What a frame shows half-typed is
 * typed here, with the saves held back, so the seeded meeting stays as it was.
 */
import { expect, test, type Page, type Route } from '@playwright/test';
import type { MeetingBoard } from '../../src/api/metrics';
import type { Meeting } from '../../src/api/meetings';
import type { PulseResults } from '../../src/api/pulse';
import { ADMIN_EMAIL, devSignIn, signInAs } from '../auth';
import { LEADER, seedSampleTeam } from './seed';
import { settle, shoot, THEMES } from './shoot';

let teamId = '';
let frozen: Meeting;
let next: Meeting;

test.beforeAll(async ({ request }) => {
  teamId = await seedSampleTeam(request);
  const token = await devSignIn(request, ADMIN_EMAIL);
  const response = await request.get(`/api/teams/${teamId}/meetings`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const { meetings } = (await response.json()) as { meetings: Meeting[] };
  frozen = meetings.at(-3)!;
  next = meetings.at(-1)!;
});

const BOARDS = '**/api/teams/*/meetings/*/board';
const addressOf = (meeting: Meeting) => `/teams/${teamId}/recording?meeting=${meeting.id}`;

async function change<T>(page: Page, url: string, by: (real: T) => T) {
  await page.route(url, async (route: Route) => {
    const response = await route.fetch();
    await route.fulfill({ response, json: by((await response.json()) as T) });
  });
}

const all = (page: Page) => page.getByRole('button', { name: /^Wszystkie ·/ });
const value = (page: Page, name: string) =>
  page.getByRole('textbox', { name: `Wartość: ${name}`, exact: true });

for (const theme of THEMES) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.addInitScript((chosen) => {
        window.localStorage.setItem('bmapp.language', 'pl');
        window.localStorage.setItem('bmapp.theme', chosen);
      }, theme);
    });

    test('before the meeting', async ({ page }) => {
      await signInAs(page, LEADER);
      await page.goto(addressOf(next));
      await settle(page);
      await shoot(page, theme, 'wpisz-wyniki-moje');

      await page.route('**/values/*', () => new Promise<void>(() => undefined));
      await all(page).click();
      await value(page, 'Otwarte błędy krytyczne').fill('dwa');
      await value(page, 'Pokrycie testami').fill('78,5');
      await page.getByRole('button', { name: /^Status: Pokrycie testami/ }).click();
      await expect(page.getByRole('menu')).toBeVisible();
      await shoot(page, theme, 'wpisz-wyniki-menu-statusu', false);
      await page.getByRole('menuitemradio', { name: 'Czerwony' }).click();
      await value(page, 'Portal klienta · Zgłoszenia od klientów').fill('14');
      await page.getByRole('button', { name: 'Żółty' }).click();
      await shoot(page, theme, 'wpisz-wyniki');
    });

    test('everything in, and nothing to record', async ({ page }) => {
      await signInAs(page, LEADER);
      await change<MeetingBoard>(page, BOARDS, (board) => ({
        ...board,
        completeness: { recorded: 7, total: 7, missing: [], owing: 0 },
      }));
      await change<PulseResults>(page, '**/api/teams/*/meetings/*/pulse', (pulse) => ({
        ...pulse,
        answered: 4,
        members: 4,
        missing: [],
        missing_count: 0,
      }));
      await page.goto(addressOf(next));
      await settle(page);
      await all(page).click();
      await shoot(page, theme, 'wpisz-wyniki-komplet');
      await page.unroute(BOARDS);
      await change<MeetingBoard>(page, BOARDS, (board) => ({
        ...board,
        metrics: [],
        completeness: { recorded: 0, total: 0, missing: [], owing: 0 },
      }));
      await page.goto(addressOf(next));
      await settle(page);
      await shoot(page, theme, 'wpisz-wyniki-bez-wskaznikow');
    });

    test('a frozen meeting, read and corrected', async ({ page }) => {
      await signInAs(page, LEADER);
      await page.goto(addressOf(frozen));
      await settle(page);
      await shoot(page, theme, 'wpisz-wyniki-zamrozone');
    });

    test('an administrator corrects it', async ({ page }) => {
      await signInAs(page, ADMIN_EMAIL);
      await page.goto(addressOf(frozen));
      await settle(page);
      await shoot(page, theme, 'wpisz-wyniki-korekta-bez-powodu');
      await page.route('**/values/*', (route) => route.fulfill({ json: {} }));
      await page.getByLabel('Powód korekty').fill('Błędny eksport z monitoringu');
      await value(page, 'Dostępność systemu').fill('99,6');
      await value(page, 'Czas obsługi zgłoszeń').click();
      await expect(page.getByText(/^Poprawiono: /)).toBeVisible();
      await shoot(page, theme, 'wpisz-wyniki-korekta');
    });

    test('the message on the board after Done', async ({ page }) => {
      await signInAs(page, LEADER);
      await page.route('**/values/*', (route) => route.fulfill({ json: {} }));
      await page.goto(addressOf(next));
      await settle(page);
      await value(page, 'Dostępność systemu').fill('99,8');
      await page.getByRole('button', { name: 'Gotowe' }).click();
      await expect(page.getByText(/^Wpisano 1 wynik/)).toBeVisible();
      await settle(page);
      await shoot(page, theme, 'tablica-po-gotowe', false);
    });
  });
}
