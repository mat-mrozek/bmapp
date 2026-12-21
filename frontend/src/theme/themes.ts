/**
 * The themes the interface is available in.
 *
 * A visitor who has not chosen one gets the theme their system asks for
 * (`prefers-color-scheme`); an explicit choice is remembered and wins. The
 * design system ships both themes and switches its tokens on the attribute
 * below, which MUI sets on <html> for the active colour scheme.
 */
export const SUPPORTED_THEMES = ['dark', 'light'] as const;

export type Theme = (typeof SUPPORTED_THEMES)[number];

/** A remembered theme, or none: then the interface follows the system. */
export type ThemeMode = Theme | 'system';

/** Where an explicit choice is remembered between visits. No value: follow the system. */
export const THEME_STORAGE_KEY = 'bmapp.theme';

/**
 * The attribute the design system's tokens (and theme.css, until the last page
 * moves) select on. The vendored MUI theme names the same one.
 */
export const THEME_ATTRIBUTE = 'data-ds-theme';

/** The media query MUI watches to decide the system's theme. */
export const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

export function isSupportedTheme(value: unknown): value is Theme {
  return SUPPORTED_THEMES.includes(value as Theme);
}

/** The theme the toggle would switch to from here. */
export function otherTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark';
}
