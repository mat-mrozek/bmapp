/**
 * Requirement: a team page's back link (specs/dashboard/spec.md). The board
 * carries none: its tabs and the application's header lead on, while the pages
 * opened from it lead back to it, on the meeting it showed.
 *
 * The origin travels in the router's location state, which only a real
 * browser history exercises end to end.
 */
import { expect, test, type Page } from '@playwright/test';
import { en } from '../src/i18n/en';
import { organizationToday } from '../src/features/board/organizationDate';
import { ADMIN_EMAIL, displayName, signInAs } from './auth';
import { boardHeading } from './board';
import { addDays, apiAs, uniqueSuffix } from './api';

test('a page opened from the board leads back to it, on the same meeting', async ({
  page,
  request,
}) => {
  const suffix = uniqueSuffix();
  const teamName = `E2E Back ${suffix}`;
  const member = `e2e.back.member.${suffix}@example.com`;
  const admin = await apiAs(request, ADMIN_EMAIL);
  const team = await admin.registerTeam(teamName, `e2e.back.lead.${suffix}@example.com`);
  await admin.addMember(team.id, member);
  const meeting = await admin.openMeeting(team.id, addDays(organizationToday(), 2));

  await signInAs(page, member);
  await page.goto('/');
  const board = boardHeading(page, teamName);

  // Opened from My meetings, which keeps its address outside the header.
  await page.goto('/my-meetings');
  await page
    .getByRole('region', { name: en.meetings.upcomingHeading })
    .getByRole('link')
    .filter({ hasText: teamName })
    .click();
  await expect(board).toBeVisible();

  await expect(page).toHaveURL(new RegExp(`meeting=${meeting.id}$`));
  await expect(page.getByRole('main').getByRole('link', { name: /^Back to/ })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: en.topBar.teams })).toHaveAttribute(
    'aria-selected',
    'true',
  );

  // The board's own views are its tabs, and stay on the meeting.
  await page.getByRole('tab', { name: /^Pulse Check/ }).click();
  await expect(page).toHaveURL(new RegExp(`meeting=${meeting.id}&view=pulse$`));
  await page.getByRole('tab', { name: en.teamHeader.board, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`meeting=${meeting.id}$`));

  await page.getByRole('tab', { name: en.teamHeader.meetings }).click();
  await expect(page).toHaveURL(new RegExp(`/teams/${team.id}/meetings$`));
  await page.getByRole('link', { name: en.back.board }).click();
  await expect(board).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/teams/${team.id}\\?meeting=${meeting.id}$`));
});

/*
 * Requirement: the Teams and account menus close the way people expect. Both
 * are MUI menus; closing on an outside click, on Escape and on a change of
 * page, and drawing above the page, is proved in a browser.
 */

/** The Teams tab and its menu, on a signed-in page. */
async function teamsMenuOn(page: Page, path = '/') {
  await signInAs(page, ADMIN_EMAIL);
  await page.goto(path);
  const tab = page.getByRole('tab', { name: en.topBar.teams });
  return { tab, allTeams: page.getByRole('menuitem', { name: en.topBar.allTeams }) };
}

test('A click outside closes the Teams menu', async ({ page }) => {
  const { tab, allTeams } = await teamsMenuOn(page);
  await tab.click();
  await expect(allTeams).toBeVisible();

  await page.mouse.click(700, 600);

  await expect(allTeams).toBeHidden();
  await expect(tab).toHaveAttribute('aria-expanded', 'false');
});

test('Escape closes the Teams menu', async ({ page }) => {
  const { tab, allTeams } = await teamsMenuOn(page);
  await tab.click();
  await expect(allTeams).toBeVisible();

  await page.keyboard.press('Escape');

  await expect(allTeams).toBeHidden();
  await expect(tab).toBeFocused();
});

test('A change of page closes the Teams menu', async ({ page }) => {
  await signInAs(page, ADMIN_EMAIL);
  await page.goto('/');
  await page.goto('/teams');
  const tab = page.getByRole('tab', { name: en.topBar.teams });
  await tab.click();
  const allTeams = page.getByRole('menuitem', { name: en.topBar.allTeams });
  await expect(allTeams).toBeVisible();

  await page.goBack();

  await expect(page.getByRole('heading', { level: 1, name: /^Hello, / })).toBeVisible();
  await expect(allTeams).toBeHidden();
  await expect(tab).toHaveAttribute('aria-expanded', 'false');
});

test('Opening one menu closes the other', async ({ page }) => {
  const { tab, allTeams } = await teamsMenuOn(page);
  const accountMenu = page.getByRole('banner').getByRole('button', {
    name: en.auth.accountLabel.replace('{{name}}', displayName(ADMIN_EMAIL)),
  });
  const box = (await accountMenu.boundingBox())!;
  const centre = [box.x + box.width / 2, box.y + box.height / 2] as const;
  await tab.click();
  await expect(allTeams).toBeVisible();

  // The first click closes the Teams menu, the next opens the account menu:
  // the two are never open together. While a menu is open it hides the page
  // from assistive technology, so the click goes to the control's place.
  await page.mouse.click(...centre);
  await expect(allTeams).toBeHidden();
  // The closed menu's invisible backdrop leaves with it.
  await expect(page.locator('.MuiPopover-root')).toHaveCount(0);
  await page.mouse.click(...centre);

  await expect(page.getByRole('menuitem', { name: en.auth.signOut })).toBeVisible();
  await expect(allTeams).toBeHidden();
  // The open menu hides the header from assistive technology; its controls
  // still say which menu is open.
  await expect(page.locator('[aria-controls="account-menu"]')).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(page.locator('[aria-controls="teams-menu"]')).toHaveAttribute(
    'aria-expanded',
    'false',
  );
});
