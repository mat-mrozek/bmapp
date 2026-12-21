/**
 * Requirements (appearance): "A first-time visitor gets the system's theme"
 * and "The chosen theme is remembered", as the running application applies
 * them. The pre-paint half is in noFlash.test.ts.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithLanguage } from '../test/render';
import { setSystemTheme, switchSystemTheme } from '../test/matchMediaStub';
import { en } from '../i18n/en';
import { ThemeToggle } from '../components/ThemeToggle';
import { THEME_ATTRIBUTE, THEME_STORAGE_KEY } from './themes';

afterEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute(THEME_ATTRIBUTE);
  vi.restoreAllMocks();
});

const themeOf = () => document.documentElement.getAttribute(THEME_ATTRIBUTE);

describe('a first-time visitor gets the system theme', () => {
  it('The system asks for the light theme', async () => {
    setSystemTheme('light');

    await renderWithLanguage(<ThemeToggle />, 'en');

    expect(themeOf()).toBe('light');
    expect(screen.getByRole('button', { name: en.theme.switchToDark })).toBeInTheDocument();
  });

  it('The system asks for the dark theme', async () => {
    setSystemTheme('dark');

    await renderWithLanguage(<ThemeToggle />, 'en');

    expect(themeOf()).toBe('dark');
    expect(screen.getByRole('button', { name: en.theme.switchToLight })).toBeInTheDocument();
  });

  it('The system setting changes while the application is open', async () => {
    setSystemTheme('light');
    await renderWithLanguage(<ThemeToggle />, 'en');

    switchSystemTheme('dark');

    expect(themeOf()).toBe('dark');
    expect(screen.getByRole('button', { name: en.theme.switchToLight })).toBeInTheDocument();
  });

  it('An unusable remembered value is ignored', async () => {
    setSystemTheme('dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'solarized');

    await renderWithLanguage(<ThemeToggle />, 'en');

    expect(themeOf()).toBe('dark');
  });

  it('starts normally when the store cannot be read', async () => {
    setSystemTheme('dark');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('site data is blocked');
    });

    await renderWithLanguage(<ThemeToggle />, 'en');

    expect(themeOf()).toBe('dark');
  });
});

describe('the chosen theme is remembered', () => {
  it('A remembered choice is applied on a later visit', async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');

    await renderWithLanguage(<ThemeToggle />, 'en');

    expect(themeOf()).toBe('light');
  });

  it('A remembered choice wins over the system', async () => {
    setSystemTheme('dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');

    await renderWithLanguage(<ThemeToggle />, 'en');

    expect(themeOf()).toBe('light');
  });

  it('does not follow a system change once a theme is chosen', async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    await renderWithLanguage(<ThemeToggle />, 'en');

    switchSystemTheme('dark');

    expect(themeOf()).toBe('light');
  });
});
