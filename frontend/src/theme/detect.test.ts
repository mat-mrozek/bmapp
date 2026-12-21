/** Resolving the theme, and surviving a storage that will not cooperate. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setSystemTheme } from '../test/matchMediaStub';
import {
  forgetTheme,
  readStoredTheme,
  resolveTheme,
  storeTheme,
  systemTheme,
  themeStorage,
} from './detect';
import { THEME_STORAGE_KEY } from './themes';

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

/** Replace localStorage with one that throws on every access. */
function breakStorage(): void {
  for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error('site data is blocked');
    });
  }
}

describe('readStoredTheme', () => {
  it('returns a remembered supported theme', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');

    expect(readStoredTheme()).toBe('light');
  });

  it('ignores a remembered theme that is not supported', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'solarized');

    expect(readStoredTheme()).toBeUndefined();
  });

  it('reports no choice when nothing is remembered', () => {
    expect(readStoredTheme()).toBeUndefined();
  });

  it('reports no choice when the store cannot be read', () => {
    breakStorage();

    expect(readStoredTheme()).toBeUndefined();
  });
});

describe('storeTheme and forgetTheme', () => {
  it('remembers an explicit choice', () => {
    storeTheme('light');

    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('forgets it again', () => {
    storeTheme('light');

    forgetTheme();

    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('does not throw when the store refuses', () => {
    breakStorage();

    expect(() => storeTheme('light')).not.toThrow();
    expect(() => forgetTheme()).not.toThrow();
  });
});

describe('systemTheme and resolveTheme', () => {
  it('takes the system theme when nothing is remembered', () => {
    setSystemTheme('dark');

    expect(systemTheme()).toBe('dark');
    expect(resolveTheme()).toBe('dark');
  });

  it('prefers a remembered choice to the system', () => {
    setSystemTheme('dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');

    expect(resolveTheme()).toBe('light');
  });

  it('takes the system theme when the store cannot be read', () => {
    setSystemTheme('dark');
    breakStorage();

    expect(resolveTheme()).toBe('dark');
  });
});

describe('themeStorage, the store MUI keeps the mode in', () => {
  const store = () => themeStorage({ key: THEME_STORAGE_KEY });

  it('reads a remembered theme, and the default for anything else', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    expect(store().get('system')).toBe('dark');

    window.localStorage.setItem(THEME_STORAGE_KEY, 'solarized');
    expect(store().get('system')).toBe('system');
  });

  it('stores light and dark, and removes the key to follow the system', () => {
    store().set('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    store().set('system');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('keeps nothing under the keys MUI uses for its scheme names', () => {
    const other = themeStorage({ key: 'bmapp.theme-dark' });

    other.set('dark');

    expect(other.get('dark')).toBe('dark');
    expect(window.localStorage.length).toBe(0);
  });

  it('passes on a choice made in another tab, and drops an unusable one', () => {
    const handler = vi.fn();
    const unsubscribe = store().subscribe(handler);

    window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'dark' }));
    window.dispatchEvent(
      new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'solarized' }),
    );
    unsubscribe();
    window.dispatchEvent(
      new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'light' }),
    );

    expect(handler.mock.calls).toEqual([['dark'], [null]]);
  });
});
