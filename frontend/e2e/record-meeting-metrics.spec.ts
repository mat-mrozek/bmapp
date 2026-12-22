import { expect, test, type Page } from '@playwright/test';
import { en } from '../src/i18n/en';
import { pl } from '../src/i18n/pl';
import { LANGUAGE_STORAGE_KEY } from '../src/i18n/languages';
import { organizationToday } from '../src/features/board/organizationDate';
import { ADMIN_EMAIL, signInAs } from './auth';
import { meetingState, metricTile } from './board';
import { addDays, apiAs, uniqueSuffix } from './api';

/*
 * Recording at a meeting, in Polish: a member types values in the Polish
 * format, sees each one's status with its target and its change since the
 * previous meeting, and sets a status by hand with a comment. A metric hidden on the board is
 * recorded and counted like any other, but has no tile. An older meeting is
 * read-only. Along
 * the way, the metric detail stands clear of the sticky header.
 *
 * The meetings are placed around today, since the editing window is: three and
 * two weeks ago (frozen), last week (the latest held) and in three days (next).
 */

test('a member records values in Polish and sees them judged', async ({ page, request }) => {
  const suffix = uniqueSuffix();
  const leader = `e2e.lead.${suffix}@example.com`;
  const member = `e2e.member.${suffix}@example.com`;
  const today = organizationToday();

  const admin = await apiAs(request, ADMIN_EMAIL);
  const team = await admin.registerTeam(`E2E Recording ${suffix}`, leader);
  await admin.addMember(team.id, member);
  await admin.openMeeting(team.id, addDays(today, -21));
  const older = await admin.openMeeting(team.id, addDays(today, -14));
  const held = await admin.openMeeting(team.id, addDays(today, -7));
  await admin.openMeeting(team.id, addDays(today, 3));
  const revenue = await admin.addMetric(team.id, {
    name: 'Przychód',
    unit: '%',
    decimals: 1,
    direction: 'higher_is_better',
  });
  const bugs = await admin.addMetric(team.id, {
    name: 'Otwarte błędy',
    unit: 'szt.',
    decimals: 0,
    direction: 'lower_is_better',
  });
  const staff = await admin.addMetric(team.id, {
    name: 'Zatrudnienie',
    unit: 'os.',
    decimals: 0,
    direction: 'higher_is_better',
    hidden: true,
  });
  const plan = { effective_from: '2026-01-01', reason: 'Plan' };
  // Green from 95 %, amber from 85 %: the target value 100 less 5 % and 15 %.
  await admin.addThreshold(team.id, revenue.id, {
    ...plan,
    target_value: '100',
    green_pct: '5',
    amber_pct: '15',
  });
  await admin.addThreshold(team.id, bugs.id, {
    ...plan,
    target_value: '0',
    green: '5',
    amber: '10',
  });
  await admin.addThreshold(team.id, staff.id, {
    ...plan,
    target_value: '40',
    green_pct: '0',
    amber_pct: '10',
  });
  await admin.recordValue(team.id, held.id, revenue.id, '85');
  await admin.recordValue(team.id, older.id, revenue.id, '80', 'History from the old tool');

  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key!, value!),
    [LANGUAGE_STORAGE_KEY, 'pl'],
  );
  await signInAs(page, member);
  await page.goto(`/teams/${team.id}`);

  // The board opens on the coming meeting; the member records its values.
  await page.getByRole('button', { name: pl.board.record }).click();
  await page.getByRole('textbox', { name: 'Wartość: Przychód' }).fill('95,3');
  await page.getByRole('textbox', { name: 'Komentarz: Przychód' }).click();
  await expect(page.getByText(pl.recording.saved).first()).toBeVisible();
  await page.getByRole('textbox', { name: 'Wartość: Otwarte błędy' }).fill('3');
  await page
    .getByRole('combobox', { name: 'Status: Otwarte błędy' })
    .selectOption({ label: pl.status.red });
  await page.getByRole('textbox', { name: 'Komentarz: Otwarte błędy' }).fill('Krytyczny błąd');
  // The hidden metric is listed for recording like any other.
  await page.getByRole('textbox', { name: 'Wartość: Zatrudnienie' }).fill('38');
  await page.getByRole('textbox', { name: 'Wartość: Przychód' }).click();
  await expect(
    page.getByText(
      pl.recording.completeness.replace('{{recorded}}', '3').replace('{{total}}', '3'),
    ),
  ).toBeVisible();

  // The recording view is a table: the value fields share one left edge,
  // however long each metric's name and unit.
  await page.setViewportSize({ width: 1280, height: 900 });
  const recording = page.getByRole('table');
  // Five columns in the header row; each group's heading spans them all.
  await expect(recording.locator('thead').getByRole('columnheader')).toHaveCount(5);
  const lefts = await Promise.all(
    ['Przychód', 'Otwarte błędy'].map(async (name) => {
      const box = await recording.getByRole('textbox', { name: `Wartość: ${name}` }).boundingBox();
      return box?.x ?? -1;
    }),
  );
  expect(lefts[0]).toBeGreaterThan(0);
  expect(Math.abs(lefts[0]! - lefts[1]!)).toBeLessThan(1);
  // On a phone each metric stacks as a card, and the page does not scroll sideways.
  await page.setViewportSize({ width: 375, height: 800 });
  await expect(recording.getByRole('textbox', { name: 'Wartość: Przychód' })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await page.setViewportSize({ width: 1280, height: 900 });

  // Back on the board: the statuses, the target, the change and the colour set by hand.
  await page.getByRole('button', { name: pl.board.showTiles }).click();
  const tile = (name: string) => metricTile(page, name);
  await expect(tile('Przychód')).toContainText('95,3%');
  await expect(tile('Przychód')).toContainText(pl.status.green);
  await expect(tile('Przychód')).toContainText('Cel ≥ 100,0 %');
  // Since last week's 85: up 10,3, better.
  await expect(tile('Przychód')).toContainText('+10,3 pp od poprzedniego, lepiej');
  await expect(tile('Otwarte błędy')).toContainText('Czerwony · ręcznie');
  await expect(tile('Otwarte błędy')).toContainText('Cel ≤ 5 szt. · „Krytyczny błąd”');

  // The hidden metric has no tile, yet it was recorded and is counted.
  await expect(tile('Zatrudnienie')).toHaveCount(0);
  await expect(meetingState(page)).toContainText('wpisano 3 z 3 wyników');

  // The detail opens above the sticky header, even scrolled down, and lists
  // the values as a grid dated in ISO.
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.mouse.wheel(0, 400);
  await tile('Przychód').getByRole('button').click();
  const detail = page.getByRole('dialog', { name: 'Przychód' });
  const heading = detail.getByRole('heading', { name: 'Przychód', level: 2 });
  await expect(heading).toBeVisible();
  const uncovered = await heading.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + 4, box.top + box.height / 2);
    return hit !== null && node.contains(hit);
  });
  expect(uncovered).toBe(true);
  const grid = detail.getByRole('table', { name: pl.detail.valuesHeading });
  await expect(grid.getByRole('row').nth(1)).toContainText(/^\d{4}-\d{2}-\d{2}95,3\s%/);
  await page.keyboard.press('Escape');
  await expect(detail).toBeHidden();

  // An older meeting is frozen: listed, not recorded.
  await page
    .getByRole('group', { name: pl.board.navigatorLabel })
    .locator('[aria-controls="board-meetings"]')
    .click();
  const [, month, day] = addDays(today, -14).split('-');
  await page.getByRole('menuitemradio', { name: `${day}.${month}.` }).click();
  await expect(page).toHaveURL(new RegExp(`meeting=${older.id}$`));
  await expect(meetingState(page)).toContainText(pl.meetingBar.heldReadOnly);
  await expect(page.getByRole('button', { name: pl.board.record })).toBeHidden();
  await page.getByRole('button', { name: pl.board.list }).click();
  await expect(page.getByText(pl.recording.readOnly)).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Wartość: Przychód' })).toBeHidden();
});

/*
 * A derived metric: the member records its two sources, then has "Wylicz"
 * work out their mean, which is saved and judged as a typed number would be.
 */
test('a member derives a mean from two recorded values', async ({ page, request }) => {
  const suffix = uniqueSuffix();
  const leader = `e2e.lead.${suffix}@example.com`;
  const member = `e2e.member.${suffix}@example.com`;
  const admin = await apiAs(request, ADMIN_EMAIL);
  const team = await admin.registerTeam(`E2E Derive ${suffix}`, leader);
  await admin.addMember(team.id, member);
  await admin.openMeeting(team.id, addDays(organizationToday(), 3));
  const metric = (name: string) => ({
    name,
    unit: '%',
    decimals: 1,
    direction: 'higher_is_better',
  });
  const bpw = await admin.addMetric(team.id, metric('OTIF E: BPW'));
  const ckbir = await admin.addMetric(team.id, metric('OTIF E: CKBiR'));
  const otif = await admin.addMetric(team.id, {
    ...metric('OTIF E'),
    derivation: {
      kind: 'mean',
      sources: [
        { team_id: team.id, metric_id: bpw.id },
        { team_id: team.id, metric_id: ckbir.id },
      ],
    },
  });
  // Green from 95 %, amber from 85 %: the mean of 90 and 97 is amber.
  await admin.addThreshold(team.id, otif.id, {
    effective_from: '2026-01-01',
    reason: 'Plan',
    target_value: '100',
    green_pct: '5',
    amber_pct: '15',
  });

  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key!, value!),
    [LANGUAGE_STORAGE_KEY, 'pl'],
  );
  await signInAs(page, member);
  await page.goto(`/teams/${team.id}`);
  await page.getByRole('button', { name: pl.board.record }).click();

  const field = (name: string) =>
    page.getByRole('textbox', { name: `Wartość: ${name}`, exact: true });
  const row = (name: string) => page.getByRole('row').filter({ has: field(name) });
  for (const [name, value] of [
    ['OTIF E: BPW', '90'],
    ['OTIF E: CKBiR', '97'],
  ] as const) {
    await field(name).fill(value);
    await field(name).blur();
    await expect(row(name).getByText(pl.recording.saved)).toBeVisible();
  }

  // Only the derived metric offers it.
  await expect(page.getByRole('button', { name: /^Wylicz: / })).toHaveCount(1);
  await page.getByRole('button', { name: 'Wylicz: OTIF E', exact: true }).click();
  await expect(field('OTIF E')).toHaveValue('93,5');
  // The numbers it used are the row's message, on a line of its own under it.
  await expect(page.getByText('Średnia z 2: 90 · 97')).toBeVisible();
  await expect(row('OTIF E').getByText(pl.recording.saved)).toBeVisible();

  // On the board, the derived number is a value like any other, judged by its threshold.
  await page.getByRole('button', { name: pl.board.showTiles }).click();
  const tile = metricTile(page, 'OTIF E');
  await expect(tile).toContainText('93,5%');
  await expect(tile).toHaveAttribute('data-status', 'amber');
});

/*
 * A weighted mean, in a real browser at 1280 x 800: the recording view lists
 * the metrics under their groups at the board's full width, with no problems
 * and tasks column, keeps a metric's threshold and previous number on one
 * line, and keeps "Wylicz" on the number field's line. The derived value's
 * sources are then read back in the metric detail.
 */
test('a member derives a weighted mean in the full-width recording view', async ({
  page,
  request,
}) => {
  const suffix = uniqueSuffix();
  const leader = `e2e.lead.${suffix}@example.com`;
  const member = `e2e.member.${suffix}@example.com`;
  const today = organizationToday();
  const admin = await apiAs(request, ADMIN_EMAIL);
  const team = await admin.registerTeam(`E2E Weighted ${suffix}`, leader);
  await admin.addMember(team.id, member);
  const held = await admin.openMeeting(team.id, addDays(today, -7));
  await admin.openMeeting(team.id, addDays(today, 3));
  const delivery = await admin.addGroup(team.id, 'Dostawa');
  const quality = await admin.addGroup(team.id, 'Jakość');
  const metric = (name: string, groupId: string | null) => ({
    name,
    unit: '%',
    decimals: 1,
    direction: 'higher_is_better',
    group_id: groupId,
  });
  const bpw = await admin.addMetric(team.id, metric('OTIF E: BPW', delivery.id));
  const ckbir = await admin.addMetric(team.id, metric('OTIF E: CKBiR', delivery.id));
  const otif = await admin.addMetric(team.id, {
    ...metric('OTIF E', quality.id),
    derivation: {
      kind: 'weighted_mean',
      sources: [
        { team_id: team.id, metric_id: bpw.id, weight: '2' },
        { team_id: team.id, metric_id: ckbir.id, weight: '1' },
      ],
    },
  });
  await admin.addMetric(team.id, metric('Uwagi klientów', null));
  await admin.addThreshold(team.id, otif.id, {
    effective_from: '2026-01-01',
    reason: 'Plan',
    target_value: '100',
    green_pct: '5',
    amber_pct: '15',
  });
  // A previous number, so the metric's details carry both parts.
  await admin.recordValue(team.id, held.id, otif.id, '88.5');

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key!, value!),
    [LANGUAGE_STORAGE_KEY, 'pl'],
  );
  await signInAs(page, member);
  await page.goto(`/teams/${team.id}`);
  await page.getByRole('button', { name: pl.board.record }).click();

  // The groups head their metrics, in the board's order, the ungrouped last.
  const recording = page.getByRole('table');
  await expect(recording.locator('th[scope="rowgroup"]')).toHaveText([
    'Dostawa',
    'Jakość',
    pl.board.noGroup,
  ]);
  // No problems and tasks column: the table takes the board's width.
  await expect(page.getByRole('complementary', { name: pl.items.listsLabel })).toHaveCount(0);

  const field = (name: string) =>
    page.getByRole('textbox', { name: `Wartość: ${name}`, exact: true });
  const row = (name: string) => page.getByRole('row').filter({ has: field(name) });
  for (const [name, value] of [
    ['OTIF E: BPW', '90'],
    ['OTIF E: CKBiR', '96'],
  ] as const) {
    await field(name).fill(value);
    await field(name).blur();
    await expect(row(name).getByText(pl.recording.saved)).toBeVisible();
  }

  // A metric's details stay on one line: its threshold and previous number,
  // at least 60 characters, laid out as a single line box.
  const meta = row('OTIF E').locator('[class*="_metricMeta_"]');
  expect(((await meta.textContent()) ?? '').length).toBeGreaterThanOrEqual(60);
  const lines = await meta.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
  });
  expect(lines).toBe(1);

  // "Wylicz" sits on the number field's line, not wrapped under it.
  const derive = page.getByRole('button', { name: 'Wylicz: OTIF E', exact: true });
  const middle = async (locator: typeof derive) => {
    const box = await locator.boundingBox();
    return box ? box.y + box.height / 2 : -1;
  };
  expect(Math.abs((await middle(derive)) - (await middle(field('OTIF E'))))).toBeLessThan(2);

  // (2 x 90 + 1 x 96) / 3 = 92, saved like a typed number, the weights named.
  await derive.click();
  await expect(field('OTIF E')).toHaveValue(/^92(,0+)?$/);
  await expect(page.getByText(/^Średnia ważona z 2: /)).toBeVisible();
  await expect(row('OTIF E').getByText(pl.recording.saved)).toBeVisible();

  // The detail lists the sources the value came from, with their weights.
  await page.getByRole('button', { name: pl.board.showTiles }).click();
  await metricTile(page, 'OTIF E').getByRole('button').click();
  const detail = page.getByRole('dialog', { name: 'OTIF E' });
  await detail.getByText(pl.detail.sourcesHeading, { exact: true }).click();
  const sources = detail.getByRole('table', { name: 'Źródła wskaźnika OTIF E' });
  await expect(sources.getByRole('row')).toHaveCount(3);
  const bpwSource = sources.getByRole('row').filter({ hasText: 'OTIF E: BPW' });
  await expect(bpwSource.getByRole('cell')).toContainText(['E2E Weighted', '', '90', '2']);
  await expect(detail).toContainText(/Wyliczono: 92(,0+)?\s%/);
  // The value recorded is the one its sources give now.
  await expect(detail).not.toContainText('Źródła zmieniły się');
});

/*
 * The board's layout, measured in a real browser: the navigator on one line,
 * three tiles beside the 440-pixel column of problems and tasks, and the
 * recording view across the whole page.
 */
test.describe("the board's layout", () => {
  async function openBoard(page: Page, request: Parameters<typeof apiAs>[0]) {
    const suffix = uniqueSuffix();
    const leader = `e2e.layout.${suffix}@example.com`;
    const admin = await apiAs(request, ADMIN_EMAIL);
    const team = await admin.registerTeam(`E2E Layout ${suffix}`, leader);
    const names = ['Uptime', 'Coverage', 'Velocity', 'Lead time'];
    for (const name of names) {
      await admin.addMetric(team.id, { name, direction: 'higher_is_better' });
    }
    await admin.openMeeting(team.id, addDays(organizationToday(), -7));
    await admin.openMeeting(team.id, addDays(organizationToday(), 3));
    await signInAs(page, leader);
    await page.goto(`/teams/${team.id}`);
    await expect(metricTile(page, 'Uptime')).toBeVisible();
    return names;
  }

  test('The navigator stays on one line', async ({ page, request }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBoard(page, request);

    const buttons = page
      .getByRole('group', { name: en.board.navigatorLabel })
      .locator(':scope > button');
    const boxes = await buttons.evaluateAll((nodes) =>
      nodes.map((node) => {
        const { top, height, width } = node.getBoundingClientRect();
        return { middle: top + height / 2, width };
      }),
    );
    expect(boxes).toHaveLength(3);
    const middles = boxes.map(({ middle }) => middle);
    expect(Math.max(...middles) - Math.min(...middles)).toBeLessThan(2);
    const column = (await page.locator('section', { hasText: 'Uptime' }).last().boundingBox())!;
    expect(boxes[1]!.width).toBeLessThan(column.width);
  });

  test('The lists stand beside the tiles', async ({ page, request }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const names = await openBoard(page, request);

    const tiles = await Promise.all(
      names.map(async (name) => (await metricTile(page, name).boundingBox())!),
    );
    const firstRow = tiles.filter(({ y }) => Math.abs(y - tiles[0]!.y) < 1);
    expect(firstRow).toHaveLength(3);
    const lists = (await page
      .getByRole('complementary', { name: en.items.listsLabel })
      .boundingBox())!;
    expect(lists.width).toBeCloseTo(440, 0);
    expect(lists.x).toBeGreaterThan(Math.max(...tiles.map(({ x, width }) => x + width)));
  });

  test('The recording view takes the full width', async ({ page, request }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await openBoard(page, request);

    await page.getByRole('button', { name: en.board.record }).click();

    const table = page.getByRole('table');
    await expect(table).toBeVisible();
    await expect(page.getByRole('complementary', { name: en.items.listsLabel })).toHaveCount(0);
    const [tableBox, tabsBox] = [
      (await table.boundingBox())!,
      (await page.getByRole('navigation', { name: en.teamHeader.tabsLabel }).boundingBox())!,
    ];
    // As wide as the board, the region's own padding aside.
    expect(tableBox.width).toBeGreaterThan(tabsBox.width - 64);
  });
});
