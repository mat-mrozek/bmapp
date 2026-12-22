/** Taking a page's picture for the review, once it stands still. */
import { expect, type Page } from '@playwright/test';

export const THEMES = ['light', 'dark'] as const;

export async function settle(page: Page, network = true, account = true) {
  // An assertion, not a wait: the sign-in handler answers the login window
  // only before an action or an assertion, never before a screenshot.
  await expect(
    account
      ? page.locator('button[aria-controls="account-menu"]')
      : page.getByRole('button', { name: 'Zakończ prezentację' }),
  ).toBeVisible();
  if (network) await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
}

export async function shoot(page: Page, theme: string, name: string, fullPage = true) {
  // No row left hovered by an earlier click: the pointer rests in an empty corner.
  const { width, height } = page.viewportSize() ?? { width: 1440, height: 900 };
  await page.mouse.move(width - 1, height - 1);
  // A sticky bar is drawn where the page is scrolled to, so a whole page starts at its top.
  if (fullPage) await page.evaluate(() => window.scrollTo(0, 0));
  // Overlays are taken at rest, not halfway through their fade.
  await page.screenshot({
    path: `test-results/visual/${theme}/${name}.png`,
    fullPage,
    animations: 'disabled',
  });
}
