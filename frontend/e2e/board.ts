import type { Locator, Page } from '@playwright/test';
import type { en } from '../src/i18n/en';

/** What the flows share about a team's board. */

/** A metric's tile, by the exact name on it; `data-status` is its status. */
export function metricTile(page: Page, name: string): Locator {
  return page.locator('[data-status]').filter({ has: page.getByText(name, { exact: true }) });
}

export function boardHeading(page: Page, teamName: string): Locator {
  return page.getByRole('heading', { name: teamName, level: 1, exact: true });
}

/** The board's sentence on how the meeting stands, its counts included. */
export function meetingState(page: Page): Locator {
  return page.getByTestId('meeting-state');
}

/** Moves an item to a stage from its menu on the board's lists. */
export async function chooseStage(
  page: Page,
  words: { items: { menu: string }; pdca: Record<keyof typeof en.pdca, string> },
  summary: string,
  stage: keyof typeof en.pdca,
) {
  await page
    .getByRole('button', { name: words.items.menu.replace('{{summary}}', summary) })
    .click();
  await page.getByRole('menuitem', { name: words.pdca[stage] }).click();
}
