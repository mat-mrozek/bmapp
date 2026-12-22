/**
 * Requirement (appearance): "The interface uses the design system's palette,
 * type and spacing", measured in the browser. The literal-value scenario is a
 * unit test (src/styles/designSystem.test.ts).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { en } from '../src/i18n/en';
import { organizationToday } from '../src/features/board/organizationDate';
import { THEME_ATTRIBUTE } from '../src/theme/themes';
import { ADMIN_EMAIL, signInAs } from './auth';
import { addDays, apiAs, uniqueSuffix } from './api';

const resolved = JSON.parse(
  readFileSync(resolve(process.cwd(), 'vendor/psei-ds/resolved/tokens.desktop.json'), 'utf8'),
) as { medium: Record<string, string>; dark: Record<string, string> };

/** A design-system colour token as the browser reports a computed colour. */
function dsColour(theme: 'light' | 'dark', name: string): string {
  const hex = (theme === 'dark' ? resolved.dark[name] : undefined) ?? resolved.medium[name] ?? '';
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}

/** The typeface families the page has actually loaded. */
async function loadedFamilies(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family.replaceAll('"', ''));
  });
}

test("Text is set in the design system's typefaces", async ({ page, request }) => {
  // A team's projects, where a project's code is an identifier.
  const admin = await apiAs(request, ADMIN_EMAIL);
  const name = `E2E Typefaces ${uniqueSuffix()}`;
  const team = await admin.registerTeam(name, `e2e.typefaces.${uniqueSuffix()}@example.com`);
  const { code } = await admin.addProject(team.id, {
    code: `TF-${uniqueSuffix()}`,
    name: 'Typefaces',
    manager_email: ADMIN_EMAIL,
    start_date: organizationToday(),
    end_date: addDays(organizationToday(), 30),
  });
  await signInAs(page);
  await page.goto(`/teams/${team.id}/projects-and-products`);
  await expect(page.getByText(code)).toHaveCSS('font-family', /^"?JetBrains Mono/);

  const fonts = await page.evaluate(() => {
    const families = [...document.querySelectorAll('body *')]
      .filter((element) => element.childElementCount === 0 && element.textContent?.trim())
      .map((element) => getComputedStyle(element).fontFamily.split(',')[0]!.replaceAll('"', ''));
    return { body: getComputedStyle(document.body).fontFamily, used: [...new Set(families)] };
  });

  expect(fonts.body.split(',')[0]?.replaceAll('"', '')).toBe('Plus Jakarta Sans');
  // Identifiers alone are monospace.
  expect(fonts.used.sort()).toEqual(['JetBrains Mono', 'Plus Jakarta Sans']);
  const loaded = await loadedFamilies(page);
  expect(loaded).toContain('Plus Jakarta Sans');
  expect(loaded).toContain('JetBrains Mono');
  expect(loaded.filter((family) => family.startsWith('IBM Plex'))).toEqual([]);
});

test('A filter on the page background stays visible', async ({ page, request }) => {
  const suffix = uniqueSuffix();
  const admin = await apiAs(request, ADMIN_EMAIL);
  const team = await admin.registerTeam(`E2E Filter ${suffix}`, `e2e.filter.${suffix}@example.com`);
  await admin.addMetric(team.id, { name: 'Uptime', direction: 'higher_is_better' });
  await admin.openMeeting(team.id, addDays(organizationToday(), 3));
  await page.emulateMedia({ colorScheme: 'dark' });
  await signInAs(page);
  await page.goto(`/teams/${team.id}`);

  const filter = page.getByRole('group', { name: en.overview.filterLabel });
  await expect(filter).toBeVisible();
  const [selected, other] = await filter.getByRole('button').evaluateAll((nodes) =>
    nodes.map((node) => {
      const { backgroundColor, borderTopColor } = getComputedStyle(node);
      return { background: backgroundColor, border: borderTopColor };
    }),
  );
  const transparent = 'rgba(0, 0, 0, 0)';
  expect(selected!.background).not.toBe(transparent);
  expect(selected!.background).not.toBe(dsColour('dark', '--ds-surface-page'));
  expect(selected!.background).not.toBe(other!.background);
  // The unselected segment has an outline to be seen by.
  expect(other!.border).not.toBe(transparent);
});

for (const theme of ['light', 'dark'] as const) {
  test(`Both themes come from the design system (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await signInAs(page);
    await page.goto('/');
    await expect(page.locator('[aria-controls="account-menu"]')).toBeVisible();

    await expect(page.locator('html')).toHaveAttribute(THEME_ATTRIBUTE, theme);
    const painted = await page.evaluate(() => ({
      page: getComputedStyle(document.body).backgroundColor,
      scheme: getComputedStyle(document.documentElement).colorScheme,
    }));
    expect(painted.page).toBe(dsColour(theme, '--ds-surface-page'));
    expect(painted.scheme).toBe(theme);
  });
}

/*
 * Requirement: an open dialog dims the page. The backdrop is composed over the
 * page's colour and the two are compared by relative luminance.
 */
for (const theme of ['light', 'dark'] as const) {
  test(`The page is dimmed in either theme (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await signInAs(page);
    await page.goto('/');
    await page.getByTestId('declarations-strip').click();
    await expect(page.getByRole('dialog')).toBeVisible();

    const { seen, behind } = await page.evaluate(() => {
      /** [r, g, b, a] in 0–1 from `rgb()`, `rgba()` or `color(srgb …)`. */
      const parse = (colour: string): number[] => {
        const numbers = (colour.match(/[\d.]+/g) ?? []).map(Number);
        const [r = 0, g = 0, b = 0, a = 1] = numbers;
        const scale = colour.startsWith('color(') ? 1 : 255;
        return [r / scale, g / scale, b / scale, a];
      };
      const luminance = ([r = 0, g = 0, b = 0]: number[]) => {
        const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
        return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      };
      const backdrop = document.querySelector('.MuiBackdrop-root:not(.MuiBackdrop-invisible)')!;
      const pageColour = parse(getComputedStyle(document.body).backgroundColor);
      const scrim = parse(getComputedStyle(backdrop).backgroundColor);
      const alpha = scrim[3] ?? 0;
      const composed = [0, 1, 2].map((i) => scrim[i]! * alpha + pageColour[i]! * (1 - alpha));
      return { seen: luminance(composed), behind: luminance(pageColour) };
    });

    expect(seen).toBeLessThan(behind);
  });
}

/*
 * A MUI button that leads somewhere is an <a>, which the older pages' global
 * link rule used to recolour under the pointer.
 */
test('A button that is a link keeps its colour when hovered', async ({ page, request }) => {
  const admin = await apiAs(request, ADMIN_EMAIL);
  const leader = `e2e.hover.${uniqueSuffix()}@example.com`;
  const team = await admin.registerTeam(`E2E Hover ${uniqueSuffix()}`, leader);
  await admin.openMeeting(team.id, addDays(new Date().toISOString().slice(0, 10), 2));
  await signInAs(page, leader);
  await page.goto('/');

  const links = page.locator('main a.MuiButton-root');
  await expect(links.first()).toBeVisible();
  for (const link of await links.all()) {
    const colour = () => link.evaluate((element) => getComputedStyle(element).color);
    await page.mouse.move(0, 0);
    const atRest = await colour();
    await link.hover();
    // Past the longest transition, so a colour on its way is not read as kept.
    await page.waitForTimeout(400);
    expect(await colour()).toBe(atRest);
  }
});

test("The account menu's captions stand clear of their icons", async ({ page }) => {
  await signInAs(page);
  await page.goto('/');
  await page.locator('[aria-controls="account-menu"]').click();
  await expect(page.getByRole('menu')).toBeVisible();

  const rows = await page.locator('#account-menu .MuiMenuItem-root').evaluateAll((items) =>
    items.map((item) => ({
      iconEnd: item.querySelector('svg, img')!.getBoundingClientRect().right,
      textStart: item.querySelector('.MuiListItemText-root')!.getBoundingClientRect().left,
    })),
  );
  expect(rows.length).toBeGreaterThan(2);
  for (const row of rows) expect(row.textStart).toBeGreaterThanOrEqual(row.iconEnd);
  // One line for every caption, whatever stands before it.
  expect(new Set(rows.map((row) => Math.round(row.textStart))).size).toBe(1);
});
