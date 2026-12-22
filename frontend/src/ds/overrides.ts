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

/** The outline Figma gives the dark outlined button; the adapter takes dark/border. */
const DARK_OUTLINE = 'var(--ds-borderWidth-sm) solid var(--ds-dark-main)';

export const dsOverrides: Components<Omit<Theme, 'components'>> = {
  MuiButton: {
    styleOverrides: {
      // ds-odstepstwa: O-13 - the adapter outlines style=dark in dark/border,
      // nearly black in the light theme; the Figma component uses dark/main.
      root: ({ ownerState }) =>
        ownerState.color !== 'dark' || ownerState.variant !== 'outlined'
          ? {}
          : {
              border: DARK_OUTLINE,
              '&:hover': { backgroundColor: 'var(--ds-dark-opacity-8)', border: DARK_OUTLINE },
              '&.Mui-disabled': {
                opacity: 'var(--ds-opacity-36)',
                color: 'var(--ds-dark-main)',
                border: DARK_OUTLINE,
              },
            },
    },
  },
  MuiFormControlLabel: {
    styleOverrides: {
      // ds-odstepstwa: O-13 - switchWithLabel size=small has a labelSmall
      // caption in Figma; the adapter scales only the checkbox's and the radio's.
      root: {
        '&:has(.MuiSwitch-sizeSmall) .MuiFormControlLabel-label': {
          fontSize: 'var(--ds-typographySize-labelSmall)',
          letterSpacing: 'var(--ds-letterSpacing-none)',
        },
      },
    },
  },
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
};
