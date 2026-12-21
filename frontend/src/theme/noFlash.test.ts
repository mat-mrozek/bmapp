/**
 * The inline script in index.html has to say the same thing as this module.
 *
 * It runs before the bundle loads, so it cannot import these constants and
 * repeats them as literals instead. That duplication is the price of not
 * flashing the wrong theme; this test runs the script and is what stops the
 * two drifting.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setSystemTheme } from '../test/matchMediaStub';
import { resolveTheme } from './detect';
import { SYSTEM_DARK_QUERY, THEME_ATTRIBUTE, THEME_STORAGE_KEY } from './themes';

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '';

/** Run the script as the browser would, before any module. */
function runScript(): string | null {
  document.documentElement.removeAttribute(THEME_ATTRIBUTE);
  new Function(inlineScript)();
  return document.documentElement.getAttribute(THEME_ATTRIBUTE);
}

afterEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute(THEME_ATTRIBUTE);
  vi.restoreAllMocks();
});

describe('the no-flash script in index.html', () => {
  it('is present before the module bundle', () => {
    expect(inlineScript).not.toBe('');
    expect(html.indexOf('<script>')).toBeLessThan(html.indexOf('type="module"'));
  });

  it('names the same key, query and attribute as this module', () => {
    expect(inlineScript).toContain(`'${THEME_STORAGE_KEY}'`);
    expect(inlineScript).toContain(`'${SYSTEM_DARK_QUERY}'`);
    expect(inlineScript).toContain(`'${THEME_ATTRIBUTE}'`);
  });

  it('The remembered theme is applied without a flash', () => {
    setSystemTheme('dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');

    expect(runScript()).toBe('light');
  });

  it.each([
    ['nothing remembered, system light', null, 'light'],
    ['nothing remembered, system dark', null, 'dark'],
    ['remembered dark, system light', 'dark', 'light'],
    ['an unsupported remembered value, system dark', 'solarized', 'dark'],
  ] as const)('agrees with resolveTheme: %s', (_case, stored, system) => {
    setSystemTheme(system);
    if (stored !== null) {
      window.localStorage.setItem(THEME_STORAGE_KEY, stored);
    }

    expect(runScript()).toBe(resolveTheme());
  });

  it('starts on the system theme when site data is blocked', () => {
    setSystemTheme('dark');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('site data is blocked');
    });

    expect(runScript()).toBe('dark');
  });
});
