/**
 * Requirement (appearance): "The interface uses the design system's palette,
 * type and spacing", measured in the browser. The literal-value scenario is a
 * unit test (src/styles/designSystem.test.ts).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { THEME_ATTRIBUTE } from '../src/theme/themes';
import { signInAs } from './auth';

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

test("Text is set in the design system's typefaces", async ({ page }) => {
  await signInAs(page);
  await page.goto('/');
  await expect(page.locator('[aria-controls="account-menu"]')).toBeVisible();

  const fonts = await page.evaluate(() => {
    const families = [...document.querySelectorAll('body *')]
      .filter((element) => element.childElementCount === 0 && element.textContent?.trim())
      .map((element) => getComputedStyle(element).fontFamily.split(',')[0]!.replaceAll('"', ''));
    return { body: getComputedStyle(document.body).fontFamily, used: [...new Set(families)] };
  });

  expect(fonts.body.split(',')[0]?.replaceAll('"', '')).toBe('Plus Jakarta Sans');
  // Code-like values (identifiers, figures in the old labels) are monospace.
  expect(fonts.used.sort()).toEqual(['JetBrains Mono', 'Plus Jakarta Sans']);
  const loaded = await loadedFamilies(page);
  expect(loaded).toContain('Plus Jakarta Sans');
  expect(loaded).toContain('JetBrains Mono');
  expect(loaded.filter((family) => family.startsWith('IBM Plex'))).toEqual([]);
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
