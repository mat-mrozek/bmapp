/**
 * The MUI theme the application runs on: the design system's, in a light and
 * a dark colour scheme, with the application's overrides on top.
 *
 * Built from the vendored adapter's options rather than by extending its
 * ready-made `dsThemeWithDark`, so the overrides are merged into the same
 * `components` block the adapter fills and an override replaces exactly the
 * slot it names.
 */
import { createTheme } from '@mui/material/styles';
import { dsThemeOptions, withDsDark } from '../../vendor/psei-ds/adapters/mui/dsMuiTheme';
import { dsOverrides } from './overrides';

export const appTheme = createTheme(
  withDsDark({
    ...dsThemeOptions,
    components: { ...dsThemeOptions?.components, ...dsOverrides },
  }),
);
