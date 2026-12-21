/**
 * Screenshots of every page, for the review against the Figma frames in
 * docs/ui/figma/. Not a test of behaviour and not a pixel-diff gate: it saves
 * what each page looks like at 1440 × 900 in both themes, and a person compares.
 *
 * Run with `npm run screenshots` against the running stack. The pictures land in
 * test-results/visual/<theme>/, which git ignores.
 */
import { expect, test, type Page } from '@playwright/test';
import { signInAs } from '../auth';
import { LEADER, seedSampleTeam } from './seed';

const THEMES = ['light', 'dark'] as const;

let teamId = '';

test.beforeAll(async ({ request }) => {
  teamId = await seedSampleTeam(request);
});

function pages(): [string, string][] {
  return [
    ['pulpit', '/'],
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

async function settle(page: Page) {
  // An assertion, not a wait: the sign-in handler answers the login window
  // only before an action or an assertion, never before a screenshot.
  await expect(page.locator('button[aria-controls="account-menu"]')).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
}

for (const theme of THEMES) {
  test(`every page in the ${theme} theme`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    // Polish, as the Figma frames are; the theme under review.
    await page.addInitScript((value) => {
      window.localStorage.setItem('bmapp.language', 'pl');
      window.localStorage.setItem('bmapp.theme', value);
    }, theme);
    await signInAs(page, LEADER);
    for (const [name, path] of pages()) {
      await page.goto(path);
      await settle(page);
      await page.screenshot({ path: `test-results/visual/${theme}/${name}.png`, fullPage: true });
    }
  });
}
