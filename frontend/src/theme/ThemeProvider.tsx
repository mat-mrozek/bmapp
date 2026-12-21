/**
 * The design system's theme around the application, and the controls that
 * change it.
 *
 * MUI's provider keeps the mode (light, dark or following the system), listens
 * to the system setting, and sets `data-ds-theme` on <html>, which switches
 * both the MUI palette and the design system's `--ds-*` tokens. index.html
 * sets the same attribute before the bundle loads so a remembered theme does
 * not flash the other one first; this takes over from there.
 */
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider as MuiThemeProvider, useColorScheme } from '@mui/material/styles';
import { appTheme } from '../ds/theme';
import { resolveTheme, themeStorage } from './detect';
import { THEME_STORAGE_KEY, otherTheme, type Theme } from './themes';

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <MuiThemeProvider
      theme={appTheme}
      defaultMode="system"
      modeStorageKey={THEME_STORAGE_KEY}
      storageManager={themeStorage}
      // A client-rendered application: the mode is known on the first render.
      noSsr
      disableTransitionOnChange
    >
      {/* The body's type, colour and background from the design system, and
          its tone rules (redesign-dashboard decision 7). */}
      <CssBaseline />
      {children}
    </MuiThemeProvider>
  );
}

interface ThemeControls {
  /** The theme in effect. */
  theme: Theme;
  /** The theme using the toggle would switch to. */
  next: Theme;
  /** Whether no theme is remembered, so the interface follows the system. */
  followsSystem: boolean;
  /** Switch to the other theme and remember the choice. */
  toggle: () => void;
  /** Forget the remembered theme and follow the system. */
  followSystem: () => void;
  /** Keep the theme in effect, but as an explicit, remembered choice. */
  keepCurrent: () => void;
}

export function useTheme(): ThemeControls {
  const { mode, systemMode, setMode } = useColorScheme();
  return useMemo(() => {
    const theme: Theme = (mode === 'system' ? systemMode : mode) ?? resolveTheme();
    return {
      theme,
      next: otherTheme(theme),
      followsSystem: mode === 'system',
      toggle: () => setMode(otherTheme(theme)),
      followSystem: () => setMode('system'),
      keepCurrent: () => setMode(theme),
    };
  }, [mode, systemMode, setMode]);
}
