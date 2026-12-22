import { expect, test } from '@playwright/test';
import { en } from '../src/i18n/en';
import { organizationToday } from '../src/features/board/organizationDate';
import { ADMIN_EMAIL, signInAs } from './auth';
import { boardHeading, chooseStage, metricTile } from './board';
import { addDays, apiAs, uniqueSuffix } from './api';

/*
 * A meeting presented on a shared screen, 1920 x 1080: opened from the board,
 * its metrics under their groups, a task moved on while it is talked over, the
 * pulse check, and Escape back to the board on the same meeting.
 */
test('a meeting is presented and left with Escape', async ({ page, request }) => {
  const suffix = uniqueSuffix();
  const teamName = `E2E Presentation ${suffix}`;
  const leader = `e2e.presentation.${suffix}@example.com`;
  const task = `Extend the rota ${suffix}`;
  const admin = await apiAs(request, ADMIN_EMAIL);
  const team = await admin.registerTeam(teamName, leader);
  await admin.addMember(team.id, `e2e.presentation.member.${suffix}@example.com`);
  const held = await admin.openMeeting(team.id, addDays(organizationToday(), -7));
  const next = await admin.openMeeting(team.id, addDays(organizationToday(), 3));
  for (const [group, metrics] of [
    ['Delivery', ['Uptime', 'Coverage', 'Velocity']],
    ['Quality', ['Bugs', 'Escapes']],
    ['Projects', ['Budget', 'Scope']],
  ] as const) {
    const { id } = await admin.addGroup(team.id, group);
    for (const name of metrics) {
      const metric = await admin.addMetric(team.id, {
        name,
        direction: 'higher_is_better',
        group_id: id,
      });
      await admin.recordValue(team.id, next.id, metric.id, '10');
    }
  }
  await admin.raiseTask(team.id, { summary: task });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await signInAs(page, leader);
  await page.goto(`/teams/${team.id}`);

  await page.getByRole('link', { name: en.teamHeader.present }).click();

  await expect(page).toHaveURL(new RegExp(`/presentation\\?meeting=${next.id}$`));
  await expect(boardHeading(page, teamName)).toBeVisible();
  await expect(page.getByRole('tab', { name: en.topBar.dashboard })).toHaveCount(0);

  await test.step('Four tiles fit in a row', async () => {
    const place = async (name: string) => (await metricTile(page, name).boundingBox())!;
    const first = await Promise.all(['Uptime', 'Coverage', 'Velocity'].map(place));
    const second = await Promise.all(['Bugs', 'Escapes', 'Budget', 'Scope'].map(place));
    expect(new Set(first.map(({ y }) => Math.round(y))).size).toBe(1);
    expect(new Set(second.map(({ y }) => Math.round(y))).size).toBe(1);
    expect(second[0]!.y).toBeGreaterThan(first[0]!.y + first[0]!.height);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  await page.getByRole('tab', { name: 'Problems and tasks · 1' }).click();
  await chooseStage(page, en, task, 'do');
  await expect(page.getByRole('listitem').filter({ hasText: task })).toContainText(en.pdca.do);

  await page.getByRole('tab', { name: 'Pulse Check · 0/2' }).click();
  await expect(page.getByText(en.pulse.empty)).toBeVisible();

  // Another meeting stays in the same view, and Escape leaves on that meeting.
  await page.getByRole('button', { name: en.board.previousMeeting }).click();
  await expect(page).toHaveURL(new RegExp(`meeting=${held.id}&view=pulse$`));
  await expect(page.getByTestId('presented-meeting')).toContainText(
    addDays(organizationToday(), -7).split('-').reverse().join('.'),
  );
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(new RegExp(`/teams/${team.id}\\?meeting=${held.id}$`));
  await expect(page.getByRole('tab', { name: en.teamHeader.board, exact: true })).toBeVisible();
});
