/**
 * The MUI theme the application runs on: the design system's, in a light and
 * a dark colour scheme, with the application's overrides on top.
 *
 * Built from the vendored adapter's options rather than by extending its
 * ready-made `dsThemeWithDark`, so the overrides are merged into the same
 * `components` block the adapter fills. An override adds to the adapter's
 * styles of the slot it names; it does not replace them, so an outline added
 * to a chip keeps the adapter's tint, size and states.
 */
import { createTheme, type Components, type Theme } from '@mui/material/styles';
import { dsThemeOptions, withDsDark } from '../../vendor/psei-ds/adapters/mui/dsMuiTheme';
import { dsOverrides } from './overrides';

type AnyComponents = Record<string, { styleOverrides?: Record<string, unknown> } | undefined>;
type Style = unknown;

/** A slot's style, called with the component's props when it is a function. */
function resolve(style: Style, props: unknown): Record<string, unknown> {
  const value = typeof style === 'function' ? (style as (p: unknown) => unknown)(props) : style;
  return (value ?? {}) as Record<string, unknown>;
}

/** The adapter's components with each override's slots laid over its own. */
export function mergeComponents(base: AnyComponents, overrides: AnyComponents): AnyComponents {
  const merged: AnyComponents = { ...base };
  for (const [name, override] of Object.entries(overrides)) {
    const original = base[name];
    const slots = { ...(original?.styleOverrides ?? {}) };
    for (const [slot, style] of Object.entries(override?.styleOverrides ?? {})) {
      const underneath = slots[slot];
      slots[slot] =
        underneath === undefined
          ? style
          : (props: unknown) => ({ ...resolve(underneath, props), ...resolve(style, props) });
    }
    merged[name] = { ...original, ...override, styleOverrides: slots };
  }
  return merged;
}

export const appTheme = createTheme(
  withDsDark({
    ...dsThemeOptions,
    components: mergeComponents(
      (dsThemeOptions?.components ?? {}) as AnyComponents,
      dsOverrides as AnyComponents,
    ) as Components<Omit<Theme, 'components'>>,
  }),
);
