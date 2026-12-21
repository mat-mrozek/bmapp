/**
 * The application's overrides of the design system's MUI theme.
 *
 * The one place where a component's styling may differ from the vendored
 * psei-ds adapter (design decision 3 of adopt-psei-design-system). Every entry
 * needs a row in docs/ds-odstepstwa.md and a comment naming that row
 * (`// ds-odstepstwa: O-04`). Empty until the first redesigned page needs one.
 */
import type { Components, Theme } from '@mui/material/styles';

export const dsOverrides: Components<Omit<Theme, 'components'>> = {};
