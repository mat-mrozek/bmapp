/**
 * The application's overrides of the design system's MUI theme.
 *
 * The one place where a component's styling may differ from the vendored
 * psei-ds adapter (design decision 3 of adopt-psei-design-system). Every entry
 * needs a row in docs/ds-odstepstwa.md and a comment naming that row.
 */
import type { Components, Theme } from '@mui/material/styles';

/** The chip colours the adapter draws, with the token of each one's outline. */
const OUTLINE: Record<string, string> = {
  neutral: 'var(--ds-neutral-border)',
  primary: 'var(--ds-primary-border)',
  info: 'var(--ds-info-border)',
  success: 'var(--ds-success-border)',
  warning: 'var(--ds-warning-border)',
  error: 'var(--ds-error-border)',
};

export const dsOverrides: Components<Omit<Theme, 'components'>> = {
  MuiChip: {
    styleOverrides: {
      // ds-odstepstwa: O-04 - every soft chip in BM-app has an outline in its
      // role's border colour, as the soft alert has; without it a neutral chip
      // is lost on a paper. Only the outline is added: the adapter keeps the
      // tint, the size and the states.
      root: ({ ownerState }) => {
        if (ownerState.variant !== 'soft') return {};
        const colour =
          ownerState.color === 'default' || !ownerState.color ? 'neutral' : ownerState.color;
        const outline = OUTLINE[colour];
        return outline ? { border: `var(--ds-borderWidth-sm) solid ${outline}` } : {};
      },
    },
  },
  MuiBackdrop: {
    styleOverrides: {
      // ds-odstepstwa: O-09 - the design system dims with dark/opacity/36, and
      // its dark theme turns the "dark" role light, so in Dark the scrim lit the
      // page instead of dimming it. --bmapp-scrim keeps the light theme's value
      // and dims in Dark too.
      root: { '&:not(.MuiBackdrop-invisible)': { backgroundColor: 'var(--bmapp-scrim)' } },
    },
  },
};
