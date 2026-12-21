/**
 * Deciding which theme to start in, and remembering an explicit choice.
 *
 * Mirrors src/i18n/detect.ts, and for the same reason: the awkward cases are
 * the ones that matter. localStorage throws outright in a private window or
 * with site data blocked, and a stored value can name a theme that no longer
 * exists. Neither may stop the application starting.
 *
 * MUI keeps the active mode (`useColorScheme`), but reads and writes it only
 * through `themeStorage` below, so those cases are handled here once.
 */
import type { StorageManager } from '@mui/material/styles';
import { SYSTEM_DARK_QUERY, THEME_STORAGE_KEY, isSupportedTheme, type Theme } from './themes';

/** Read the remembered choice. An unreadable store is simply no choice. */
export function readStoredTheme(): Theme | undefined {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isSupportedTheme(stored) ? stored : undefined;
  } catch {
    return undefined;
  }
}

/** Remember an explicit choice. A store that refuses the write is not fatal. */
export function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The user keeps the theme for this visit; it just will not be remembered
    // for the next one.
  }
}

/** Forget the remembered choice, so the interface follows the system again. */
export function forgetTheme(): void {
  try {
    window.localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // Nothing was readable, so nothing is remembered either.
  }
}

/** The theme the system asks for: dark when it says so, otherwise light. */
export function systemTheme(): Theme {
  return typeof window.matchMedia === 'function' && window.matchMedia(SYSTEM_DARK_QUERY).matches
    ? 'dark'
    : 'light';
}

/** The theme to start in: an explicit choice, otherwise the system's. */
export function resolveTheme(): Theme {
  return readStoredTheme() ?? systemTheme();
}

const NOTHING_STORED: ReturnType<StorageManager> = {
  get: (defaultValue) => defaultValue,
  set: () => {},
  subscribe: () => () => {},
};

/**
 * MUI's storage for the colour scheme, restricted to what the application
 * accepts: `light` or `dark` under `bmapp.theme`, and no value for "follow
 * the system" (MUI would otherwise store `system`, and take any other stored
 * string as a mode). MUI also keeps which light and which dark scheme is in
 * use under keys of its own; there is one of each, so nothing is stored.
 */
export const themeStorage: StorageManager = ({ key }) => {
  if (key !== THEME_STORAGE_KEY) {
    return NOTHING_STORED;
  }
  return {
    get: (defaultValue) => readStoredTheme() ?? defaultValue,
    set: (value) => {
      if (isSupportedTheme(value)) {
        storeTheme(value);
      } else {
        forgetTheme();
      }
    },
    subscribe: (handler) => {
      // A choice made in another tab of the application.
      const listener = (event: StorageEvent) => {
        if (event.key === THEME_STORAGE_KEY) {
          handler(isSupportedTheme(event.newValue) ? event.newValue : null);
        }
      };
      window.addEventListener('storage', listener);
      return () => window.removeEventListener('storage', listener);
    },
  };
};
