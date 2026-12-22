/**
 * PSEI Design System – motyw MUI 0.14.1
 * Wygenerowane z tokenów DS (psei-ds 0.14.1). Nie edytuj ręcznie, zmień tokeny i wygeneruj ponownie.
 * Przetestowane na @mui/material 9.5.0 + React 19.
 *
 * Wymaga załadowanego ds.desktop.css albo ds.mobile.css. Ten sam motyw działa na obu platformach:
 * promienie, obrys i cień kart idą przez var(--ds-*), więc platformę przełącza bundle CSS, nie motyw.
 * Paleta ma wartości hex (rozwiązane tokeny), bo MUI liczy z nich kolory pochodne i nie przyjmuje var().
 *
 * Motywy (od 0.14.0):
 *   dsTheme          – tylko jasny, zachowanie jak w 0.13.x (aplikacja bez trybu ciemnego niczego nie zmienia);
 *   dsThemeWithDark  – jasny i ciemny (MUI colorSchemes). Tryb przełącza atrybut data-ds-theme="light|dark" na <html>,
 *                      ten sam, którego używają tokeny --ds-* (ds.*.css). Tryb „zgodnie z systemem” i ręczny przełącznik:
 *                      useColorScheme() → setMode('system' | 'light' | 'dark'); <InitColorSchemeScript attribute="data-ds-theme" />
 *                      przed treścią strony usuwa mignięcie jasnego motywu. Szczegóły: adapters/mui/README.md.
 */
import { createElement } from 'react';
import { createTheme, keyframes, type Shadows } from '@mui/material/styles';
import SvgIcon from '@mui/material/SvgIcon';
import type {} from '@mui/material/themeCssVarsAugmentation';

const v = (token: string) => `var(--ds-${token})`;
const layer = (color: string) => `linear-gradient(${color}, ${color})`;

/** Rozwiązane wartości tokenów Semantic (Light). */
export const dsColors = {
  "primary": {
    "main": "#1760af",
    "dark": "#0e3969",
    "light": "#a2bfdf",
    "contrastText": "#ffffff"
  },
  "secondary": {
    "main": "#003064",
    "dark": "#001d3c",
    "light": "#ccd6e0",
    "contrastText": "#ffffff"
  },
  "tertiary": {
    "main": "#ffcd39",
    "dark": "#cc9a06",
    "light": "#fff3cd",
    "contrastText": "#664d03"
  },
  "error": {
    "main": "#de242d",
    "dark": "#b21d24",
    "light": "#f8d3d5",
    "contrastText": "#ffffff"
  },
  "warning": {
    "main": "#cb8e23",
    "dark": "#986a1a",
    "light": "#ffe0ab",
    "contrastText": "#fff8ea"
  },
  "info": {
    "main": "#6867fd",
    "dark": "#0402fc",
    "light": "#cdccfe",
    "contrastText": "#ffffff"
  },
  "success": {
    "main": "#2c903d",
    "dark": "#216c2e",
    "light": "#d7f0db",
    "contrastText": "#ffffff"
  },
  "neutral": {
    "main": "#adb4bb",
    "dark": "#45484b",
    "light": "#dee1e4",
    "contrastText": "#232425"
  },
  "dark": {
    "main": "#465667",
    "dark": "#0e1a27",
    "light": "#d1d5d9",
    "contrastText": "#ffffff"
  },
  "inverse": {
    "main": "#ffffff",
    "dark": "#182c41",
    "light": "#d1d5d9",
    "contrastText": "#182c41"
  },
  "text": {
    "primary": "#132334",
    "secondary": "#465667",
    "disabled": "#d1d5d9"
  },
  "background": {
    "default": "#e8f0f7",
    "paper": "#ffffff"
  },
  "divider": "#dee1e4",
  "action": {
    "active": "#465667",
    "hover": "#0e396914",
    "selected": "#1760af1f",
    "focus": "#0e39691f",
    "disabled": "#d1d5d9",
    "disabledBackground": "#dee1e4"
  }
} as const;

/** Rozwiązane wartości tokenów Semantic (Dark: Alias w trybie Dark). Tylko dla palety MUI; komponenty biorą var(--ds-*). */
export const dsColorsDark = {
  "primary": {
    "main": "#74a0cf",
    "dark": "#a2bfdf",
    "light": "#124c8c",
    "contrastText": "#092646"
  },
  "secondary": {
    "main": "#99acc1",
    "dark": "#ccd6e0",
    "light": "#001d3c",
    "contrastText": "#092646"
  },
  "tertiary": {
    "main": "#ffe69c",
    "dark": "#ffe69c",
    "light": "#997404",
    "contrastText": "#332701"
  },
  "error": {
    "main": "#eb7c81",
    "dark": "#f2a7ab",
    "light": "#85161b",
    "contrastText": "#2c0709"
  },
  "warning": {
    "main": "#ffe0ab",
    "dark": "#ffe0ab",
    "light": "#cb8e23",
    "contrastText": "#332309"
  },
  "info": {
    "main": "#cdccfe",
    "dark": "#9b9afe",
    "light": "#020165",
    "contrastText": "#010032"
  },
  "success": {
    "main": "#afe1b7",
    "dark": "#afe1b7",
    "light": "#216c2e",
    "contrastText": "#0b240f"
  },
  "neutral": {
    "main": "#6683a2",
    "dark": "#ccd6e0",
    "light": "#124c8c",
    "contrastText": "#051323"
  },
  "dark": {
    "main": "#a2bfdf",
    "dark": "#ffffff",
    "light": "#335983",
    "contrastText": "#092646"
  },
  "inverse": {
    "main": "#ffffff",
    "dark": "#eff0f1",
    "light": "#0a121a",
    "contrastText": "#eff0f1"
  },
  "text": {
    "primary": "#f7f8f9",
    "secondary": "#a2bfdf",
    "disabled": "#335983"
  },
  "background": {
    "default": "#092646",
    "paper": "#0e3969"
  },
  "divider": "#124c8c",
  "action": {
    "active": "#a2bfdf",
    "hover": "#ffffff14",
    "selected": "#74a0cf1f",
    "focus": "#ffffff1f",
    "disabled": "#335983",
    "disabledBackground": "#124c8c"
  }
} as const;

/** Style przycisku (oś style w Figmie). */
const BUTTON_STYLES = ['primary', 'tertiary', 'inverse', 'dark', 'error', 'success', 'info', 'warning'] as const;
type ButtonStyle = (typeof BUTTON_STYLES)[number];
const isButtonStyle = (c: unknown): c is ButtonStyle => BUTTON_STYLES.includes(c as ButtonStyle);

/** Kolory chipa (oś color w Figmie). MUI 'default' = neutral. */
const CHIP_COLORS = ['primary', 'error', 'info', 'success', 'warning', 'neutral', 'inverse', 'dark'] as const;
type ChipColor = (typeof CHIP_COLORS)[number];

/** Rozmiary przycisku z Figmy: wysokość, padding poziomy, odstęp, ikona, styl tekstu. */
const BUTTON_SIZES = {
  extraSmall: { h: 'size-control-extraSmall', px: 'spacing-0', gap: 'spacing-2', icon: 16, text: 'buttonSmall' }, // tylko icon-only
  small: { h: 'size-control-small', px: 'spacing-2', gap: 'spacing-2', icon: 20, text: 'buttonSmall' },
  medium: { h: 'size-control-medium', px: 'spacing-4', gap: 'spacing-2', icon: 24, text: 'buttonMedium' },
  large: { h: 'size-control-large', px: 'spacing-4', gap: 'spacing-3', icon: 32, text: 'buttonLarge' },
} as const;

/** Rozmiary pól (textField / select) z Figmy: te same tokeny size/control co button. */
const FIELD_SIZES = { extraSmall: 24, small: 32, medium: 40, mediumRaised: 48, large: 56 } as const;
type FieldSize = keyof typeof FIELD_SIZES;
const fieldSize = (s: unknown): FieldSize => (typeof s === 'string' && s in FIELD_SIZES ? (s as FieldSize) : 'medium');
/** extraSmall i small: etykieta nad polem (spacing/1 odstępu); od medium: etykieta w wycięciu obrysu. */
const labelAbove = (s: FieldSize) => s === 'extraSmall' || s === 'small';
const FIELD_TOKEN: Record<FieldSize, string> = { extraSmall: 'size-control-extraSmall', small: 'size-control-small', medium: 'size-control-medium', mediumRaised: 'size-control-mediumRaised', large: 'size-control-large' };

/** switch: tor, kciuk i stateLayer (= size/control small / medium / mediumRaised) z Figmy. */
const SWITCH_SIZES = { small: { w: 28, h: 16, thumb: 12, layer: 32 }, medium: { w: 36, h: 20, thumb: 16, layer: 40 }, large: { w: 44, h: 24, thumb: 20, layer: 48 } } as const;


/**
 * Style pola outlined (textField / select / pole pickera). Jedna funkcja dla MUI TextField i MUI X PickersTextField,
 * żeby oba pola nie mogły się rozjechać. c = klasy obrysu i treści danego pola.
 */
export function dsOutlinedFieldStyles(
  size: unknown,
  multiline = false,
  c: { notched: string; input: string } = { notched: 'MuiOutlinedInput-notchedOutline', input: 'MuiOutlinedInput-input' },
) {
  const z = fieldSize(size);
  return {
    height: multiline ? 'auto' : v(FIELD_TOKEN[z]),
    padding: multiline ? `${v('spacing-2')} ${v('spacing-3')}` : `0 ${v('spacing-3')}`,
    gap: v('spacing-2'),
    borderRadius: v('radius-control'),
    backgroundColor: v('surface-default'),
    color: v('text-primary'),
    fontSize: v('typographySize-bodyMedium'),
    lineHeight: 1.4,
    letterSpacing: v('letterSpacing-xs'),
    [`& .${c.input}`]: { padding: 0, height: multiline ? undefined : '100%', boxSizing: 'border-box' },
    [`& .${c.input}::placeholder`]: { color: v('text-tertiary'), opacity: 1 },
    '& .MuiSelect-select': { display: 'flex', alignItems: 'center' },
    '& .MuiSelect-icon': { right: v('spacing-3'), color: v('text-primary') },
    '& .MuiInputAdornment-root': { margin: 0, color: v('text-primary'), '& .MuiSvgIcon-root': { fontSize: z === 'extraSmall' ? 16 : z === 'small' ? 20 : 24 } },
    // obrys: enabled border/default 1 px · hover border/strong 1 px · fokus primary/border 2 px
    [`& .${c.notched}`]: {
      borderColor: v('border-default'),
      borderWidth: v('borderWidth-sm'),
      padding: '0 10px',
      '& legend': labelAbove(z) ? { maxWidth: 0 } : { fontSize: v('typographySize-labelMedium'), '& > span': { paddingLeft: 4, paddingRight: 4 } },
    },
    [`&:hover .${c.notched}`]: { borderColor: v('border-strong') },
    [`&.Mui-focused .${c.notched}`]: { borderColor: v('primary-border'), borderWidth: v('borderWidth-md') },
    '&.Mui-disabled': { color: v('text-disabled'), [`& .${c.input}`]: { WebkitTextFillColor: v('text-disabled') }, '& .MuiInputAdornment-root': { color: v('text-disabled') } },
    [`&.Mui-disabled .${c.notched}`]: { borderColor: v('border-default') },
    [`&.Mui-error .${c.notched}`]: { borderColor: v('error-main') },
  };
}

const ICON_PATHS = {"cbOff": "M18 19H6c-.55 0-1-.45-1-1V6c0-.55.45-1 1-1h12c.55 0 1 .45 1 1v12c0 .55-.45 1-1 1m1-16H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2", "cbOn": "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2m-8.29 13.29a.996.996 0 0 1-1.41 0L5.71 12.7a.996.996 0 1 1 1.41-1.41L10 14.17l6.88-6.88a.996.996 0 1 1 1.41 1.41z", "cbInd": "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2m-3 10H8c-.55 0-1-.45-1-1s.45-1 1-1h8c.55 0 1 .45 1 1s-.45 1-1 1", "rdOff": "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10s10-4.48 10-10S17.52 2 12 2m0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8s8 3.58 8 8s-3.58 8-8 8", "rdOn": "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10s10-4.48 10-10S17.52 2 12 2m0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8s8 3.58 8 8s-3.58 8-8 8 M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10", "success": "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10s10-4.48 10-10S17.52 2 12 2M9.29 16.29L5.7 12.7a.996.996 0 1 1 1.41-1.41L10 14.17l6.88-6.88a.996.996 0 1 1 1.41 1.41l-7.59 7.59a.996.996 0 0 1-1.41 0", "info": "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10s10-4.48 10-10S17.52 2 12 2m0 15c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1s1 .45 1 1v4c0 .55-.45 1-1 1m1-8h-2V7h2z", "warning": "M4.47 21h15.06c1.54 0 2.5-1.67 1.73-3L13.73 4.99c-.77-1.33-2.69-1.33-3.46 0L2.74 18c-.77 1.33.19 3 1.73 3M12 14c-.55 0-1-.45-1-1v-2c0-.55.45-1 1-1s1 .45 1 1v2c0 .55-.45 1-1 1m1 4h-2v-2h2z", "error": "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10s10-4.48 10-10S17.52 2 12 2m0 11c-.55 0-1-.45-1-1V8c0-.55.45-1 1-1s1 .45 1 1v4c0 .55-.45 1-1 1m1 4h-2v-2h2z", "close": "M18.3 5.71a.996.996 0 0 0-1.41 0L12 10.59L7.11 5.7A.996.996 0 1 0 5.7 7.11L10.59 12L5.7 16.89a.996.996 0 1 0 1.41 1.41L12 13.41l4.89 4.89a.996.996 0 1 0 1.41-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02 0-1.4"};
const roundIcon = (k: keyof typeof ICON_PATHS) => createElement(SvgIcon, { fontSize: 'inherit' }, createElement('path', { d: ICON_PATHS[k] }));

/** tone=default / onPage: kontekst tła dla komponentów z torem surface/sunken (toggleButtonGroup).
 *  Zmienne --ds-ctx-* dziedziczą się, więc wygrywa najbliższy przodek. Bez kontekstu (tło strony, surface/page) = onPage;
 *  Paper (paper, card, dialog, menu) = default; atrybut data-ds-tone="default" | "onPage" na własnych kontenerach aplikacji. */
const TONE_DEFAULT = {
  '--ds-ctx-toggleTrack': v('surface-sunken'),
  '--ds-ctx-toggleOutline': 'none',
  '--ds-ctx-toggleThumb': v('surface-raised'), // od 0.14.0 (Light: biel jak surface/default; Dark: jaśniejszy od karty)
  '--ds-ctx-toggleThumbShadow': v('elevation-level1'),
  '--ds-ctx-toggleThumbDisabled': v('surface-default'),
};
const TONE_PAGE = {
  '--ds-ctx-toggleTrack': v('surface-default'),
  '--ds-ctx-toggleOutline': `0 0 0 ${v('borderWidth-sm')} ${v('border-default')}`,
  '--ds-ctx-toggleThumb': v('primary-subtle'), // od 0.14.0 zamiast primary/opacity/12 (kryte tło, w Dark nie zlewa się z torem)
  '--ds-ctx-toggleThumbShadow': 'none',
  '--ds-ctx-toggleThumbDisabled': v('surface-sunken'),
};
const ctx = (name: keyof typeof TONE_PAGE) => `var(${name}, ${TONE_PAGE[name]})`;

/** tone=onColor: atrybut data-ds-tone="onColor" na dowolnym przodku (grupa, sidebar, baner) przełącza poddrzewo na kolory ciemnego tła. */
const ON_COLOR = '[data-ds-tone="onColor"] &';

/** checkbox / radio: glif 16 / 20 / 24, nakładka stanu 32 / 40 / 48 poza obrysem (nie zmienia wymiarów kontrolki). */
const CHOICE_SIZES = { small: { icon: 16, layer: 32 }, medium: { icon: 20, layer: 40 }, large: { icon: 24, layer: 48 } } as const;
const CHOICE_COLORS = ['neutral', 'primary', 'info', 'error', 'warning', 'success', 'dark', 'inverse'] as const;
type ChoiceColor = (typeof CHOICE_COLORS)[number];
const choiceStyles = (ownerState: { size?: string; color?: string }) => {
  const z = CHOICE_SIZES[(ownerState.size as keyof typeof CHOICE_SIZES) ?? 'medium'] ?? CHOICE_SIZES.medium;
  const c: ChoiceColor = CHOICE_COLORS.includes(ownerState.color as ChoiceColor) ? (ownerState.color as ChoiceColor) : 'neutral';
  const pad = (z.layer - z.icon) / 2;
  return {
    padding: pad,
    margin: -pad, // nakładka wystaje poza kontrolkę; odstęp do etykiety liczy się od glifu
    borderRadius: '50%',
    color: v('neutral-main'), // pusta kontrolka zawsze neutralna
    '& .MuiSvgIcon-root': { fontSize: z.icon },
    // inverse (ciemne tło): nakładka inverse/opacity/* także dla niezaznaczonej (surface/states/* jest na ciemnym tle niewidoczne)
    '&:hover': { backgroundColor: c === 'inverse' ? v('inverse-opacity-8') : v('surface-states-hover') },
    '&:active': { backgroundColor: c === 'inverse' ? v('inverse-opacity-12') : v('surface-states-pressed') },
    '&.Mui-checked, &.MuiCheckbox-indeterminate': {
      color: v(`${c}-main`),
      '&:hover': { backgroundColor: c === 'neutral' ? v('surface-states-hover') : v(`${c}-opacity-8`) },
      '&:active': { backgroundColor: c === 'neutral' ? v('surface-states-pressed') : v(`${c}-opacity-12`) },
    },
    '&.Mui-disabled': { color: c === 'inverse' ? v('text-inverseDisabled') : v('text-disabled') },
    // tone=onColor: glif zawsze jak color=inverse
    [ON_COLOR]: {
      '&:hover': { backgroundColor: v('inverse-opacity-8') },
      '&:active': { backgroundColor: v('inverse-opacity-12') },
      '&.Mui-checked, &.MuiCheckbox-indeterminate': {
        color: v('inverse-main'),
        '&:hover': { backgroundColor: v('inverse-opacity-8') },
        '&:active': { backgroundColor: v('inverse-opacity-12') },
      },
      '&.Mui-disabled': { color: v('text-inverseDisabled') },
    },
  };
};

// pagination first / last: ic:round-keyboard-double-arrow-left / -right (jak w Figmie; MUI domyślnie FirstPage / LastPage)
const dsLinkSpin = keyframes`to { transform: rotate(360deg); }`;
const iconComponent = (paths: string[]) => (props: object) => createElement(SvgIcon, props, ...paths.map((d) => createElement('path', { d, key: d.slice(0, 12) })));
const DsFirstPageIcon = iconComponent(['M18.29 17.29C18.3827 17.1975 18.4562 17.0876 18.5064 16.9666C18.5566 16.8456 18.5824 16.716 18.5824 16.585C18.5824 16.454 18.5566 16.3243 18.5064 16.2034C18.4562 16.0824 18.3827 15.9725 18.29 15.88L14.42 12L18.3 8.11999C18.3926 8.02741 18.466 7.9175 18.5161 7.79653C18.5662 7.67557 18.592 7.54592 18.592 7.41499C18.592 7.28406 18.5662 7.15441 18.5161 7.03345C18.466 6.91248 18.3926 6.80257 18.3 6.70999C18.2074 6.61741 18.0975 6.54397 17.9765 6.49386C17.8556 6.44376 17.7259 6.41797 17.595 6.41797C17.4641 6.41797 17.3344 6.44376 17.2134 6.49386C17.0925 6.54397 16.9826 6.61741 16.89 6.70999L12.3 11.3C12.2073 11.3925 12.1337 11.5024 12.0836 11.6234C12.0334 11.7443 12.0075 11.874 12.0075 12.005C12.0075 12.136 12.0334 12.2656 12.0836 12.3866C12.1337 12.5076 12.2073 12.6175 12.3 12.71L16.89 17.3C17.27 17.68 17.9 17.68 18.29 17.29Z', 'M11.7 17.29C11.7927 17.1975 11.8662 17.0876 11.9164 16.9666C11.9666 16.8456 11.9924 16.716 11.9924 16.585C11.9924 16.454 11.9666 16.3243 11.9164 16.2034C11.8662 16.0824 11.7927 15.9725 11.7 15.88L7.82999 12L11.71 8.11999C11.897 7.93301 12.002 7.67942 12.002 7.41499C12.002 7.15056 11.897 6.89697 11.71 6.70999C11.523 6.52301 11.2694 6.41797 11.005 6.41797C10.7406 6.41797 10.487 6.52301 10.3 6.70999L5.70999 11.3C5.61728 11.3925 5.54373 11.5024 5.49355 11.6234C5.44337 11.7443 5.41754 11.874 5.41754 12.005C5.41754 12.136 5.44337 12.2656 5.49355 12.3866C5.54373 12.5076 5.61728 12.6175 5.70999 12.71L10.3 17.3C10.68 17.68 11.31 17.68 11.7 17.29Z']);
const DsLastPageIcon = iconComponent(['M5.70001 6.71002C5.6073 6.80254 5.53375 6.91242 5.48357 7.0334C5.43339 7.15437 5.40756 7.28405 5.40756 7.41502C5.40756 7.54599 5.43339 7.67567 5.48357 7.79665C5.53375 7.91762 5.6073 8.02751 5.70001 8.12002L9.58001 12L5.70001 15.88C5.60742 15.9726 5.53398 16.0825 5.48388 16.2035C5.43377 16.3244 5.40799 16.4541 5.40799 16.585C5.40799 16.716 5.43377 16.8456 5.48388 16.9666C5.53398 17.0875 5.60742 17.1974 5.70001 17.29C5.79259 17.3826 5.9025 17.456 6.02346 17.5061C6.14443 17.5563 6.27408 17.582 6.40501 17.582C6.53594 17.582 6.66559 17.5563 6.78655 17.5061C6.90751 17.456 7.01742 17.3826 7.11001 17.29L11.7 12.7C11.7927 12.6075 11.8663 12.4976 11.9164 12.3766C11.9666 12.2557 11.9925 12.126 11.9925 11.995C11.9925 11.8641 11.9666 11.7344 11.9164 11.6134C11.8663 11.4924 11.7927 11.3825 11.7 11.29L7.12001 6.71002C6.73001 6.32002 6.09001 6.32002 5.70001 6.71002Z', 'M12.29 6.71002C12.1973 6.80254 12.1238 6.91242 12.0736 7.0334C12.0234 7.15437 11.9976 7.28405 11.9976 7.41502C11.9976 7.54599 12.0234 7.67567 12.0736 7.79665C12.1238 7.91762 12.1973 8.02751 12.29 8.12002L16.17 12L12.29 15.88C12.103 16.067 11.998 16.3206 11.998 16.585C11.998 16.8494 12.103 17.103 12.29 17.29C12.477 17.477 12.7306 17.582 12.995 17.582C13.2594 17.582 13.513 17.477 13.7 17.29L18.29 12.7C18.3827 12.6075 18.4563 12.4976 18.5064 12.3766C18.5566 12.2557 18.5824 12.126 18.5824 11.995C18.5824 11.8641 18.5566 11.7344 18.5064 11.6134C18.4563 11.4924 18.3827 11.3825 18.29 11.29L13.7 6.70002C13.32 6.32002 12.68 6.32002 12.29 6.71002Z']);
const chevronRight = createElement(SvgIcon, { sx: { fontSize: 16 } }, createElement('path', { d: 'M9.29 6.71a.996.996 0 0 0 0 1.41L13.17 12l-3.88 3.88a.996.996 0 1 0 1.41 1.41l4.59-4.59a.996.996 0 0 0 0-1.41L10.7 6.7c-.38-.38-1.02-.38-1.41.01' }));

const font = `${v('fontFamily')}, system-ui, sans-serif`;
const fontCode = `${v('fontFamilyCode')}, ui-monospace, monospace`;
const ts = (size: string, weight: string, lineHeight: number, letterSpacing: string, family = font) => ({
  fontFamily: family,
  fontSize: v(`typographySize-${size}`),
  fontWeight: v(`fontWeight-${weight}`),
  lineHeight,
  letterSpacing: v(letterSpacing),
});

/** elevation/level0–4 rozpisane na 25 poziomów MUI. level0 to cień karty z Platform (Desktop: brak). */
const elevation = (n: number) => (n === 0 ? 'none' : v(`elevation-level${n <= 2 ? 1 : n <= 5 ? 2 : n <= 11 ? 3 : 4}`));
const shadows = Array.from({ length: 25 }, (_, i) => elevation(i)) as Shadows;

const focusRing = {
  outline: `${v('focusRing-width')} solid ${v('border-focus')}`,
  outlineOffset: v('focusRing-offset'),
};

declare module '@mui/material/styles' {
  interface Palette { tertiary: Palette['primary']; neutral: Palette['primary']; dark: Palette['primary']; inverse: Palette['primary'] }
  interface PaletteOptions { tertiary?: PaletteOptions['primary']; neutral?: PaletteOptions['primary']; dark?: PaletteOptions['primary']; inverse?: PaletteOptions['primary'] }
  interface TypographyVariants { display: React.CSSProperties; bodyLarge: React.CSSProperties; bodyCompact: React.CSSProperties; bodyCompactStrong: React.CSSProperties; labelLarge: React.CSSProperties; labelMedium: React.CSSProperties; labelSmall: React.CSSProperties; helperText: React.CSSProperties; code: React.CSSProperties }
  interface TypographyVariantsOptions { display?: React.CSSProperties; bodyLarge?: React.CSSProperties; bodyCompact?: React.CSSProperties; bodyCompactStrong?: React.CSSProperties; labelLarge?: React.CSSProperties; labelMedium?: React.CSSProperties; labelSmall?: React.CSSProperties; helperText?: React.CSSProperties; code?: React.CSSProperties }
}
declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides { display: true; bodyLarge: true; bodyCompact: true; bodyCompactStrong: true; labelLarge: true; labelMedium: true; labelSmall: true; helperText: true; code: true }
}
declare module '@mui/material/Button' {
  interface ButtonPropsColorOverrides { tertiary: true; dark: true; inverse: true }
  interface ButtonPropsSizeOverrides { extraSmall: true }
}
declare module '@mui/material/TextField' {
  interface TextFieldPropsSizeOverrides { extraSmall: true; mediumRaised: true; large: true }
}
declare module '@mui/material/FormControl' {
  interface FormControlPropsSizeOverrides { extraSmall: true; mediumRaised: true; large: true }
}
declare module '@mui/material/InputBase' {
  interface InputBasePropsSizeOverrides { extraSmall: true; mediumRaised: true; large: true }
}
declare module '@mui/material/Checkbox' {
  interface CheckboxPropsColorOverrides { neutral: true; dark: true; inverse: true }
  interface CheckboxPropsSizeOverrides { large: true }
}
declare module '@mui/material/Radio' {
  interface RadioPropsColorOverrides { neutral: true; dark: true; inverse: true }
  interface RadioPropsSizeOverrides { large: true }
}
declare module '@mui/material/ToggleButtonGroup' {
  interface ToggleButtonGroupPropsSizeOverrides { large: true }
}
declare module '@mui/material/Switch' {
  interface SwitchPropsSizeOverrides { large: true }
}
declare module '@mui/material/Paper' {
  // card tone=highlight: <Card variant="highlight"> (Card dziedziczy variant po Paper)
  interface PaperPropsVariantOverrides { highlight: true }
}
declare module '@mui/material/Chip' {
  interface ChipPropsVariantOverrides { soft: true }
  interface ChipPropsColorOverrides { neutral: true; dark: true; inverse: true }
}
declare module '@mui/material/Badge' {
  interface BadgePropsColorOverrides { neutral: true }
}

export const dsThemeOptions: Parameters<typeof createTheme>[0] = {
  cssVariables: true,
  palette: {
    mode: 'light',
    primary: dsColors.primary,
    // secondary nie występuje w komponentach DS; tylko fallback dla MUI
    secondary: dsColors.secondary,
    tertiary: dsColors.tertiary, // wyłącznie button filled
    neutral: dsColors.neutral,
    dark: dsColors.dark,
    inverse: dsColors.inverse,
    error: dsColors.error,
    warning: dsColors.warning,
    info: dsColors.info,
    success: dsColors.success,
    text: dsColors.text,
    background: dsColors.background,
    divider: dsColors.divider, // border/subtle: dzielniki na kartach; na tle strony użyj border/default
    action: {
      ...dsColors.action,
      hoverOpacity: 0.08, // states: hover 8 · pressed 12 · selected na ciemnym 16
      selectedOpacity: 0.12,
      focusOpacity: 0.12,
      activatedOpacity: 0.12,
      disabledOpacity: 0.36,
    },
  },
  // Bazowa jednostka MUI zostaje 8 px: komponenty MUI liczą z niej wewnętrzne paddingi.
  // theme.spacing(n) = n × 8; tokeny DS spacing/N (N × 4) używaj jako var(--ds-spacing-N).
  spacing: 8,
  // Promień bazowy = borderRadius/sm. Komponenty biorą promienie z Platform przez overrides poniżej.
  shape: { borderRadius: 4 },
  shadows,
  typography: {
    fontFamily: font,
    // Skala od 0.14.0: display 32 + h1–h6 24 / 20 / 18 / 16 / 14 / 12, wszystkie SemiBold, interlinia 140 %, h2 letterSpacing sm.
    // Nagłówek wybieraj według roli: tytuł ekranu h1, tytuł okna / paska h2, tytuł sekcji w karcie h3; display = duża liczba / tytuł okładki.
    display: ts('display', 'semiBold', 1.4, 'letterSpacing-xs'),
    h1: ts('h1', 'semiBold', 1.4, 'letterSpacing-xs'),
    h2: ts('h2', 'semiBold', 1.4, 'letterSpacing-sm'),
    h3: ts('h3', 'semiBold', 1.4, 'letterSpacing-xs'),
    h4: ts('h4', 'semiBold', 1.4, 'letterSpacing-xs'),
    h5: ts('h5', 'semiBold', 1.4, 'letterSpacing-xs'),
    h6: ts('h6', 'semiBold', 1.4, 'letterSpacing-xs'),
    subtitle1: ts('bodyLarge', 'semiBold', 1.6, 'letterSpacing-xs'), // body/largeStrong
    subtitle2: ts('bodyMedium', 'semiBold', 1.4, 'letterSpacing-xs'), // body/mediumStrong
    body1: ts('bodyMedium', 'regular', 1.4, 'letterSpacing-xs'), // body/medium
    body2: ts('bodySmall', 'regular', 1.4, 'letterSpacing-none'), // body/small
    button: { ...ts('buttonMedium', 'semiBold', 1.5, 'letterSpacing-xs'), textTransform: 'none' },
    caption: ts('caption', 'regular', 1.6, 'letterSpacing-xs'),
    overline: { ...ts('overline', 'semiBold', 1.5, 'letterSpacing-sm'), textTransform: 'uppercase' },
    bodyLarge: ts('bodyLarge', 'regular', 1.6, 'letterSpacing-xs'),
    bodyCompact: ts('bodyCompact', 'regular', 1.4, 'letterSpacing-xs'), // body/compact 14: gęste listy (listItem size=small)
    bodyCompactStrong: ts('bodyCompact', 'semiBold', 1.4, 'letterSpacing-xs'), // body/compactStrong
    labelLarge: ts('labelLarge', 'medium', 1.4, 'letterSpacing-xs'),
    labelMedium: ts('labelMedium', 'medium', 1.3, 'letterSpacing-xs'),
    labelSmall: ts('labelSmall', 'medium', 1.3, 'letterSpacing-none'),
    helperText: ts('helper', 'regular', 1.6, 'letterSpacing-xs'),
    code: ts('codeMedium', 'regular', 1.75, 'letterSpacing-none', fontCode),
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: v('surface-page'), color: v('text-primary') },
        // Kontekst tła (tone): atrybut na własnych kontenerach aplikacji; Paper ustawia default sam
        '[data-ds-tone="default"]': TONE_DEFAULT,
        '[data-ds-tone="onPage"]': TONE_PAGE,
        // Globalny focus ring: tylko :focus-visible, nigdy wariant komponentu
        '*:focus-visible': focusRing,
      },
    },
    MuiTypography: {
      // nowe warianty (display, bodyCompact*) jako akapit, jak body1 / body2; semantykę nagłówka daj przez component="h1" itd.
      defaultProps: { variantMapping: { display: 'p', bodyCompact: 'p', bodyCompactStrong: 'p', bodyLarge: 'p' } },
    },
    MuiButtonBase: {
      // Bez ripple: stany to nakładki (hover 8 %, pressed 12 %), prototyp bez animacji
      defaultProps: { disableRipple: true },
      styleOverrides: { root: { '&.Mui-focusVisible': focusRing } },
    },
    MuiButton: {
      // appearance filled / outlined / ghost = variant contained / outlined / text. Domyślnie size=small (jak w Figmie).
      // Icon-only (label=off): komponent DsIconButton.
      defaultProps: { disableElevation: true, size: 'small' },
      styleOverrides: {
        root: ({ ownerState }) => {
          const z = BUTTON_SIZES[(ownerState.size ?? 'small') as keyof typeof BUTTON_SIZES] ?? BUTTON_SIZES.small;
          const base = {
            textTransform: 'none' as const,
            boxShadow: 'none',
            minWidth: 0,
            whiteSpace: 'nowrap' as const,
            minHeight: v(z.h),
            height: v(z.h),
            padding: `0 ${v(z.px)}`,
            gap: v(z.gap),
            borderRadius: v('radius-control'),
            fontSize: v(`typographySize-${z.text}`),
            '& .MuiButton-startIcon, & .MuiButton-endIcon': { margin: 0 },
            '& .MuiButton-startIcon > svg, & .MuiButton-endIcon > svg, & .MuiButton-startIcon > .MuiSvgIcon-root, & .MuiButton-endIcon > .MuiSvgIcon-root': { fontSize: z.icon, width: z.icon, height: z.icon },
            // disabled: krycie całego przycisku 36 %, kolory bez zmian (receptura opacity/36)
            '&.Mui-disabled': { opacity: 0.36 },
          };
          const c = ownerState.color ?? 'primary';
          if (!isButtonStyle(c)) return base;
          if (ownerState.variant === 'contained') {
            // stateLayer: nakładka w kolorze treści (filled: {style}/states/onMain/*), tło się nie zmienia
            return {
              ...base,
              backgroundColor: v(`${c}-main`),
              color: v(`${c}-contrastText`),
              '&:hover': { backgroundColor: v(`${c}-main`), backgroundImage: layer(v(`${c}-states-onMain-hover`)), boxShadow: 'none' },
              '&:active': { backgroundImage: layer(v(`${c}-states-onMain-pressed`)) },
              '&.Mui-disabled': { opacity: 0.36, backgroundColor: v(`${c}-main`), color: v(`${c}-contrastText`) },
              // inverse filled (jasny przycisk na ciemnym tle) jedyny ma cień: enabled / pressed / loading level1, hover level2, disabled bez cienia
              ...(c === 'inverse'
                ? {
                    boxShadow: v('elevation-level1'),
                    '&:hover': { backgroundColor: v(`${c}-main`), backgroundImage: layer(v(`${c}-states-onMain-hover`)), boxShadow: v('elevation-level2') },
                    '&:active': { backgroundImage: layer(v(`${c}-states-onMain-pressed`)), boxShadow: v('elevation-level1') },
                    '&.Mui-disabled': { opacity: 0.36, backgroundColor: v(`${c}-main`), color: v(`${c}-contrastText`), boxShadow: 'none' },
                    '&.MuiButton-loading': { boxShadow: v('elevation-level1') },
                  }
                : {}),
            };
          }
          const outlined = ownerState.variant === 'outlined';
          return {
            ...base,
            color: v(`${c}-main`),
            border: outlined ? `${v('borderWidth-sm')} solid ${v(`${c}-border`)}` : 'none',
            '&:hover': { backgroundColor: v(`${c}-opacity-8`), border: outlined ? `${v('borderWidth-sm')} solid ${v(`${c}-border`)}` : 'none' },
            '&:active': { backgroundColor: v(`${c}-opacity-12`) },
            '&.Mui-disabled': { opacity: 0.36, color: v(`${c}-main`), border: outlined ? `${v('borderWidth-sm')} solid ${v(`${c}-border`)}` : 'none' },
          };
        },
      },
    },
    MuiTextField: {
      // textField / select appearance=outlined. Rozmiary nazwane jak w DS: medium = 40 px (w MUI domyślnie 56).
      defaultProps: { variant: 'outlined', size: 'medium' },
    },
    MuiFormControl: { defaultProps: { size: 'medium' } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ ownerState }) => dsOutlinedFieldStyles(ownerState.size, Boolean(ownerState.multiline)),
      },
    },
    MuiInputLabel: {
      // labelText: labelMedium (12 px) także w pustym polu; w MUI etykieta jest 16 px i skaluje się do 12
      styleOverrides: {
        root: ({ ownerState }) => {
          const z = fieldSize(ownerState.size);
          const h = FIELD_SIZES[z];
          const above = labelAbove(z);
          return {
            fontSize: v('typographySize-labelMedium'),
            fontWeight: v('fontWeight-medium'),
            lineHeight: '16px',
            letterSpacing: v('letterSpacing-xs'),
            color: v('text-secondary'),
            maxWidth: 'calc(100% - 24px)',
            transform: above ? 'translate(0, -20px) scale(1)' : `translate(12px, ${(h - 16) / 2}px) scale(1)`,
            '&.MuiInputLabel-shrink': { transform: above ? 'translate(0, -20px) scale(1)' : 'translate(14px, -8px) scale(1)', maxWidth: 'calc(100% - 28px)' },
            '&.Mui-focused': { color: v('primary-main') },
            '&.Mui-error': { color: v('text-error') },
            '&.Mui-disabled': { color: v('text-disabled') },
          };
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          margin: `${v('spacing-1')} ${v('spacing-3')} 0`,
          fontSize: v('typographySize-helper'),
          lineHeight: 1.6,
          letterSpacing: v('letterSpacing-xs'),
          color: v('text-secondary'),
          '&.Mui-disabled': { color: v('text-disabled') },
          '&.Mui-error': { color: v('text-error') },
          [ON_COLOR]: {
            color: v('text-inverseSecondary'),
            '&.Mui-disabled': { color: v('text-inverseDisabled') },
            '&.Mui-error': { color: v('text-inverseError') },
          },
        },
      },
    },
    // ---------- menu: paper level3 (radius/card), lista bez paddingu i odstępów ----------
    MuiMenu: {
      styleOverrides: {
        paper: { borderRadius: v('radius-card'), boxShadow: v('elevation-level3'), backgroundColor: v('surface-default') },
        list: { padding: 0, gap: 0 },
      },
    },
    MuiMenuItem: {
      // menuItem: size=medium 40 px (body/medium, ikona 24), size=small = dense 32 px (body/small, ikona 20); padding spacing/2, odstęp spacing/1.
      // selected = selectedLayer primary/opacity/12 + treść primary/dark; hover / pressed = nakładka na wierzchu (stackuje się z selected);
      // disabled = text/disabled (bez krycia), disabled + selected = neutral/opacity/12
      styleOverrides: {
        root: {
          // MUI od breakpointu sm ustawia minHeight: auto w media query, więc wysokość idzie przez height
          minHeight: v('size-control-medium'),
          height: v('size-control-medium'),
          padding: `0 ${v('spacing-2')}`,
          gap: v('spacing-1'),
          fontSize: v('typographySize-bodyMedium'),
          lineHeight: 1.4,
          letterSpacing: v('letterSpacing-xs'),
          color: v('text-primary'),
          '& .MuiListItemIcon-root': { minWidth: 0, color: 'inherit', '& .MuiSvgIcon-root': { fontSize: 24 } },
          '& .MuiListItemText-root': { margin: 0 },
          '&:hover': { backgroundColor: 'transparent', backgroundImage: layer(v('surface-states-hover')) },
          '&:active': { backgroundImage: layer(v('surface-states-pressed')) },
          '&.Mui-focusVisible': { backgroundColor: 'transparent', backgroundImage: layer(v('surface-states-hover')), outlineOffset: `calc(-1 * ${v('focusRing-width')})` },
          '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': { backgroundColor: v('primary-opacity-12'), color: v('primary-dark') },
          '&.Mui-disabled': { opacity: 1, color: v('text-disabled') },
          '&.Mui-disabled.Mui-selected': { backgroundColor: v('neutral-opacity-12') },
          '&.MuiMenuItem-dense, .MuiList-dense > &': {
            minHeight: v('size-control-small'), height: v('size-control-small'),
            fontSize: v('typographySize-bodySmall'), letterSpacing: v('letterSpacing-none'),
            '& .MuiListItemIcon-root .MuiSvgIcon-root': { fontSize: 20 },
          },
        },
      },
    },
    // ---------- tooltip: surface/inverse, borderRadius/sm, padding 4 × 8, min. 24, max. 300, labelMedium, bez cienia; odstęp 8 (ze strzałką od jej wierzchołka) ----------
    // tone=onColor (na ciemnym tle): slotProps={{ tooltip: { className: 'DsTooltip-onColor' } }}
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: v('surface-inverse'),
          color: v('text-inverse'),
          borderRadius: v('borderRadius-sm'),
          padding: `${v('spacing-1')} ${v('spacing-2')}`,
          minHeight: v('size-control-extraSmall'),
          boxSizing: 'border-box',
          maxWidth: 300,
          fontFamily: v('fontFamily'),
          fontSize: v('typographySize-labelMedium'),
          fontWeight: v('fontWeight-medium'),
          lineHeight: 1.3,
          letterSpacing: v('letterSpacing-xs'),
          boxShadow: 'none',
          '&.DsTooltip-onColor': { backgroundColor: v('surface-default'), color: v('text-primary'), '& .MuiTooltip-arrow': { color: v('surface-default') } },
          '.MuiTooltip-popper[data-popper-placement*="top"] &': { marginBottom: `${v('spacing-2')} !important` },
          '.MuiTooltip-popper[data-popper-placement*="bottom"] &': { marginTop: `${v('spacing-2')} !important` },
          '.MuiTooltip-popper[data-popper-placement*="left"] &': { marginRight: `${v('spacing-2')} !important` },
          '.MuiTooltip-popper[data-popper-placement*="right"] &': { marginLeft: `${v('spacing-2')} !important` },
          '.MuiTooltip-popper[data-popper-placement*="top"] &.MuiTooltip-tooltipArrow': { marginBottom: `calc(${v('spacing-2')} + 8px) !important` },
          '.MuiTooltip-popper[data-popper-placement*="bottom"] &.MuiTooltip-tooltipArrow': { marginTop: `calc(${v('spacing-2')} + 8px) !important` },
          '.MuiTooltip-popper[data-popper-placement*="left"] &.MuiTooltip-tooltipArrow': { marginRight: `calc(${v('spacing-2')} + 8px) !important` },
          '.MuiTooltip-popper[data-popper-placement*="right"] &.MuiTooltip-tooltipArrow': { marginLeft: `calc(${v('spacing-2')} + 8px) !important` },
        },
        // strzałka 16 × 8 w kolorze kontenera
        arrow: { color: v('surface-inverse'), fontSize: 16 },
      },
    },
    MuiSwitch: {
      // tor neutral/main → primary/main, kciuk surface/default + elevation/level1, stateLayer jako cień wokół kciuka
      styleOverrides: {
        root: ({ ownerState }) => {
          const z = SWITCH_SIZES[(ownerState.size as keyof typeof SWITCH_SIZES) ?? 'medium'] ?? SWITCH_SIZES.medium;
          const spread = (z.layer - z.thumb) / 2;
          const ring = (c: string) => `${v('elevation-level1')}, 0 0 0 ${spread}px ${c}`;
          return {
            width: z.w,
            height: z.h,
            padding: 0,
            overflow: 'visible',
            '& .MuiSwitch-switchBase': {
              padding: 2,
              '&:hover': { backgroundColor: 'transparent', '& .MuiSwitch-thumb': { boxShadow: ring(v('surface-states-hover')) } },
              '&:active .MuiSwitch-thumb': { boxShadow: ring(v('surface-states-pressed')) },
              '&.Mui-checked': {
                transform: `translateX(${z.w - z.h}px)`,
                color: v('surface-default'),
                '& + .MuiSwitch-track': { backgroundColor: v('primary-main'), opacity: 1 },
                '&:hover .MuiSwitch-thumb': { boxShadow: ring(v('primary-opacity-8')) },
                '&:active .MuiSwitch-thumb': { boxShadow: ring(v('primary-opacity-12')) },
              },
              '&.Mui-disabled + .MuiSwitch-track': { opacity: 1 },
              '&.Mui-disabled .MuiSwitch-thumb': { color: v('surface-default') },
            },
            '& .MuiSwitch-thumb': { width: z.thumb, height: z.thumb, color: v('surface-default'), boxShadow: v('elevation-level1') },
            '& .MuiSwitch-track': { borderRadius: v('borderRadius-full'), backgroundColor: v('neutral-main'), opacity: 1 },
            // disabled: krycie całości 36 % (receptura button)
            '&:has(.Mui-disabled)': { opacity: 0.36 },
            // tone=onColor: tor on inverse/main, kciuk inverse/contrastText w obu stanach (stan pokazuje tylko tor), nakładka inverse/opacity/*
            [ON_COLOR]: {
              '& .MuiSwitch-thumb, & .MuiSwitch-switchBase.Mui-disabled .MuiSwitch-thumb': { color: v('inverse-contrastText') },
              '& .MuiSwitch-switchBase': {
                '&:hover .MuiSwitch-thumb': { boxShadow: ring(v('inverse-opacity-8')) },
                '&:active .MuiSwitch-thumb': { boxShadow: ring(v('inverse-opacity-12')) },
                '&.Mui-checked': {
                  '& + .MuiSwitch-track': { backgroundColor: v('inverse-main') },
                  '&:hover .MuiSwitch-thumb': { boxShadow: ring(v('inverse-opacity-8')) },
                  '&:active .MuiSwitch-thumb': { boxShadow: ring(v('inverse-opacity-12')) },
                },
              },
            },
          };
        },
      },
    },
    MuiFormControlLabel: {
      // checkboxWithLabel / radioWithLabel / switchWithLabel: odstęp spacing/2 od glifu;
      // etykieta skaluje się z kontrolką: small labelSmall (10), medium labelMedium (12), large labelLarge (14)
      styleOverrides: {
        root: {
          marginLeft: 0,
          marginRight: 0,
          gap: v('spacing-2'),
          '&:has(.MuiCheckbox-sizeSmall, .MuiRadio-sizeSmall) .MuiFormControlLabel-label': { fontSize: v('typographySize-labelSmall'), letterSpacing: v('letterSpacing-none') },
          '&:has(.MuiCheckbox-sizeLarge, .MuiRadio-sizeLarge) .MuiFormControlLabel-label': { fontSize: v('typographySize-labelLarge'), lineHeight: 1.4 },
        },
        label: {
          fontSize: v('typographySize-labelMedium'),
          fontWeight: v('fontWeight-medium'),
          lineHeight: 1.3,
          letterSpacing: v('letterSpacing-xs'),
          color: v('text-primary'),
          '&.Mui-disabled': { color: v('text-disabled') },
          [ON_COLOR]: { color: v('text-inverse'), '&.Mui-disabled': { color: v('text-inverseDisabled') } },
        },
        labelPlacementStart: { flexDirection: 'row-reverse' },
        labelPlacementTop: { flexDirection: 'column-reverse' },
        labelPlacementBottom: { flexDirection: 'column' },
      },
    },
    // ---------- checkbox / radio: domyślnie color=neutral, size=medium (zalecany w formularzach), glify Material Rounded ----------
    MuiCheckbox: {
      defaultProps: {
        color: 'neutral',
        size: 'medium',
        icon: roundIcon('cbOff'),
        checkedIcon: roundIcon('cbOn'),
        indeterminateIcon: roundIcon('cbInd'),
      },
      styleOverrides: { root: ({ ownerState }) => choiceStyles(ownerState) },
    },
    MuiRadio: {
      defaultProps: { color: 'neutral', size: 'medium', icon: roundIcon('rdOff'), checkedIcon: roundIcon('rdOn') },
      styleOverrides: { root: ({ ownerState }) => choiceStyles(ownerState) },
    },
    // ---------- checkboxGroup / radioGroup: FormControl + FormLabel + FormGroup / RadioGroup + FormHelperText ----------
    MuiFormLabel: {
      // nagłówek grupy: labelMediumStrong, text/primary; error i disabled malują tylko nagłówek i helper
      styleOverrides: {
        root: {
          fontSize: v('typographySize-labelMedium'),
          fontWeight: v('fontWeight-semiBold'),
          lineHeight: 1.3,
          letterSpacing: v('letterSpacing-xs'),
          color: v('text-primary'),
          marginBottom: v('spacing-1'),
          '&.Mui-focused': { color: v('text-primary') },
          '&.Mui-error': { color: v('text-error') },
          '&.Mui-disabled': { color: v('text-disabled') },
          [ON_COLOR]: {
            color: v('text-inverse'),
            '&.Mui-focused': { color: v('text-inverse') },
            '&.Mui-error': { color: v('text-inverseError') },
            '&.Mui-disabled': { color: v('text-inverseDisabled') },
          },
        },
      },
    },
    MuiFormGroup: {
      styleOverrides: {
        root: {
          gap: v('spacing-1'),
          // marginesy = nakładka stanu; odstęp między opcjami spacing/1 liczony od glifów
          '& .MuiFormControlLabel-root': { minHeight: 0 },
          '& ~ .MuiFormHelperText-root': { marginLeft: 0, marginRight: 0 },
        },
      },
    },
    // ---------- toggleButtonGroup: tor surface/sunken (radius/control, padding i odstęp spacing/1), kciuk = wybrany segment ----------
    MuiToggleButtonGroup: {
      defaultProps: { size: 'small', exclusive: true },
      styleOverrides: {
        root: {
          // tone: tor surface/sunken (default) albo surface/default z obrysem border/default (onPage), z kontekstu tła
          backgroundColor: ctx('--ds-ctx-toggleTrack'),
          boxShadow: ctx('--ds-ctx-toggleOutline'),
          borderRadius: v('radius-control'),
          padding: v('spacing-1'),
          gap: v('spacing-1'),
          '& .MuiToggleButtonGroup-grouped': { margin: 0, border: 0, borderRadius: v('radius-controlInner') },
          '& .MuiToggleButtonGroup-grouped:not(:first-of-type), & .MuiToggleButtonGroup-grouped:not(:last-of-type)': { borderRadius: v('radius-controlInner'), marginLeft: 0, borderLeft: 0 },
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: ({ ownerState }) => {
          const z = {
            small: { h: 'size-control-extraSmall', p: `${v('spacing-1')}`, icon: 16, text: 'labelSmall' },
            medium: { h: 'size-control-small', p: `${v('spacing-1')} ${v('spacing-2')}`, icon: 24, text: 'labelMedium' },
            large: { h: 'size-control-mediumRaised', p: `${v('spacing-2')} ${v('spacing-3')}`, icon: 32, text: 'labelLarge' },
          }[(ownerState.size as 'small' | 'medium' | 'large') ?? 'medium'] ?? { h: 'size-control-small', p: v('spacing-1'), icon: 24, text: 'labelMedium' };
          return {
            height: v(z.h),
            padding: z.p,
            gap: v('spacing-1'),
            border: 0,
            borderRadius: v('radius-controlInner'),
            textTransform: 'none' as const,
            fontSize: v(`typographySize-${z.text}`),
            fontWeight: v('fontWeight-medium'),
            lineHeight: 1.3,
            letterSpacing: v('letterSpacing-xs'),
            color: v('text-secondary'),
            '& .MuiSvgIcon-root': { fontSize: z.icon },
            '&:hover': { backgroundColor: v('surface-states-hover') },
            '&:active': { backgroundColor: v('surface-states-pressed') },
            // kciuk: default surface/raised + elevation/level1; onPage soft primary/subtle bez cienia (z kontekstu tła)
            '&.Mui-selected, &.Mui-selected:hover': {
              color: v('primary-dark'),
              backgroundColor: ctx('--ds-ctx-toggleThumb'),
              boxShadow: ctx('--ds-ctx-toggleThumbShadow'),
            },
            '&.Mui-selected:hover': { backgroundImage: layer(v('surface-states-hover')) },
            '&.Mui-disabled': { color: v('text-disabled'), border: 0 },
            // iconStyle success / warning / error = <Ikona color="success" /> (kolor {rola}/main także przy selected); disabled: text/disabled
            '&.Mui-disabled .MuiSvgIcon-root': { color: v('text-disabled') },
            '&.Mui-selected.Mui-disabled': { backgroundColor: ctx('--ds-ctx-toggleThumbDisabled'), boxShadow: 'none' },
          };
        },
      },
    },
    MuiChip: {
      // variant filled / soft / outlined, size medium (32, pigułka) / small (24, radius/chip)
      styleOverrides: {
        root: ({ ownerState }) => {
          const c: ChipColor = ownerState.color === 'default' || !ownerState.color ? 'neutral' : (ownerState.color as ChipColor);
          const small = ownerState.size === 'small';
          const variant = ownerState.variant ?? 'filled';
          const isNeutral = c === 'neutral';
          const label = variant === 'filled' ? v(`${c}-contrastText`) : isNeutral ? v('text-primary') : v(`${c}-main`);
          // soft (poza inverse): nieprzezroczysta podkładka surface/default pod tintem {rola}/opacity/12 — wygląda jak soft na białym na każdym tle
          const underlay = variant === 'soft' && c !== 'inverse';
          // dark filled = primary/dark (zaznaczenie w rodzinie primary, jak w Figmie; nie dark/main)
          const surface =
            variant === 'filled' ? (c === 'dark' ? v('primary-dark') : v(`${c}-main`)) : underlay ? v('surface-default') : variant === 'soft' ? v('inverse-opacity-12') : 'transparent';
          const tint = underlay ? layer(v(`${c}-opacity-12`)) : 'none';
          const withTint = (overlay: string) => (underlay ? `${layer(overlay)}, ${tint}` : layer(overlay));
          const stroke = isNeutral ? v('neutral-border') : c === 'inverse' ? v('border-inverse') : v(`${c}-main`);
          const overlayRole = isNeutral ? 'dark' : c;
          const hover = variant === 'filled' && !isNeutral ? v(`${c}-states-onMain-hover`) : v(`${overlayRole}-opacity-8`);
          const pressed = variant === 'filled' && !isNeutral ? v(`${c}-states-onMain-pressed`) : v(`${overlayRole}-opacity-12`);
          return {
            height: v(small ? 'size-control-extraSmall' : 'size-control-small'),
            padding: `0 ${v(small ? 'spacing-2' : 'spacing-3')}`,
            gap: v(small ? 'spacing-1' : 'spacing-2'),
            borderRadius: small ? v('radius-chip') : v('borderRadius-full'),
            backgroundColor: surface,
            backgroundImage: tint,
            color: label,
            border: variant === 'outlined' ? `${v('borderWidth-sm')} solid ${stroke}` : 'none',
            ...(small
              ? { fontSize: v('typographySize-labelSmall'), fontWeight: v('fontWeight-medium'), lineHeight: 1.3 }
              : { fontSize: v('typographySize-labelMedium'), fontWeight: v('fontWeight-medium'), lineHeight: 1.3 }),
            letterSpacing: v(small ? 'letterSpacing-none' : 'letterSpacing-xs'),
            '& .MuiChip-label': { padding: 0 },
            '& .MuiChip-icon, & .MuiChip-deleteIcon': { margin: 0, fontSize: 16, color: 'inherit' },
            '&.MuiChip-clickable:hover': { backgroundColor: surface, backgroundImage: withTint(hover) },
            '&.MuiChip-clickable:active': { backgroundImage: withTint(pressed) },
            // disabled: filled = krycie 36 %; soft / outlined = recolor treści
            '&.Mui-disabled':
              variant === 'filled'
                ? { opacity: 0.36 }
                : { opacity: 1, color: isNeutral ? v('text-disabled') : v(`${c}-opacity-36`), ...(variant === 'outlined' ? { borderColor: isNeutral ? v('neutral-opacity-36') : v(`${c}-opacity-36`) } : {}) },
          };
        },
      },
    },
    MuiPaper: {
      // paper: radius/card na wszystkich poziomach. level0 (elevation 0) = karta treści:
      // obrys border/default o grubości borderWidth/card + elevation/level0 (Desktop: obrys, Mobile: cień bez obrysu).
      // paper jest nieklikalny; wszystko klikalne to Card.
      defaultProps: { elevation: 0 },
      // Nesting: powierzchnia w treści paper / card / dialog (każdy z nich to Paper) dostaje tryb nested, czyli
      // --ds-radius-surface = radius/inset. Nadpisanie na potomkach, nie na kontenerze: Alert sam jest Paper.
      styleOverrides: { root: { backgroundImage: 'none', borderRadius: v('radius-card'), ...TONE_DEFAULT, '& .MuiPaper-root': { '--ds-radius-surface': v('radius-inset') } } },
      variants: [
        { props: { elevation: 0 }, style: { border: `${v('borderWidth-card')} solid ${v('border-default')}`, boxShadow: v('elevation-level0') } },
      ],
    },
    // ---------- card: klikalna karta = Card + CardActionArea (cała karta jednym celem) ----------
    // tone=default: surface/default, obrys border/default (borderWidth/card), elevation/level0; hover / pressed dark/opacity/8 | 12 nad treścią.
    // tone=highlight: <Card variant="highlight">: primary/dark bez obrysu, treść text/inverse, nakładka primary/states/onMain/*.
    // Fokus: pierścień wokół całej karty (CardActionArea jest przycięta do promienia karty).
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: v('radius-card'),
          border: `${v('borderWidth-card')} solid ${v('border-default')}`,
          boxShadow: v('elevation-level0'), // Desktop: przezroczysty, Mobile: cień zamiast obrysu
          backgroundColor: v('surface-default'),
          '&:has(.MuiCardActionArea-root.Mui-focusVisible)': { outline: `${v('focusRing-width')} solid ${v('border-focus')}`, outlineOffset: v('focusRing-offset') },
        },
      },
      variants: [
        {
          props: { variant: 'highlight' },
          style: {
            backgroundColor: v('primary-dark'),
            color: v('text-inverse'),
            border: 'none',
            '& .MuiCardActionArea-root:hover .MuiCardActionArea-focusHighlight': { backgroundColor: v('primary-states-onMain-hover') },
            '& .MuiCardActionArea-root:active .MuiCardActionArea-focusHighlight': { backgroundColor: v('primary-states-onMain-pressed') },
          },
        },
      ],
    },
    MuiCardActionArea: {
      styleOverrides: {
        root: {
          fontFamily: 'inherit', fontSize: 'inherit', lineHeight: 'inherit', letterSpacing: 'inherit', color: 'inherit', textAlign: 'inherit',
          '&.Mui-focusVisible': { outline: 'none' },
          '&:hover .MuiCardActionArea-focusHighlight': { opacity: 1, backgroundColor: v('dark-opacity-8') },
          '&:active .MuiCardActionArea-focusHighlight': { opacity: 1, backgroundColor: v('dark-opacity-12') },
          '&.Mui-focusVisible .MuiCardActionArea-focusHighlight': { opacity: 0 },
        },
        focusHighlight: { transition: 'none', backgroundColor: 'transparent' },
      },
    },
    MuiList: {
      // listy nawigacji: odstęp spacing/1; menuList (role menu / listbox: Menu, Select, MenuList) bez paddingu i odstępów
      styleOverrides: { root: { display: 'flex', flexDirection: 'column', gap: v('spacing-1'), '&[role="menu"], &[role="listbox"]': { padding: 0, gap: 0 } } },
    },
    // ---------- listItem: ListItem (padding spacing/2 × spacing/4, odstęp spacing/4); klikalny wiersz = <ListItem disablePadding><ListItemButton> ----------
    // lines: oneLine min. 48 (size/control/mediumRaised), twoLine (ListItemText z secondary) 64 (spacing/16), threeLine (className="DsListItem-threeLine") 88 (spacing/22), zawsze wyśrodkowane;
    // headline body/medium text/primary (zawija się), supportingText body/small text/secondary, leading / trailing 24 text/secondary;
    // selected = tylko warstwa primary/opacity/12 (treść bez zmiany koloru), disabled = krycie opacity/36; divider wcięty 16 od lewej (border/default)
    MuiListItem: {
      styleOverrides: {
        root: {
          gap: v('spacing-4'),
          color: v('text-primary'),
          '&.MuiListItem-padding': {
            minHeight: v('size-control-mediumRaised'), paddingTop: v('spacing-2'), paddingBottom: v('spacing-2'),
            '&:has(> .MuiListItemText-multiline)': { minHeight: v('spacing-16') },
            '&.DsListItem-threeLine': { minHeight: v('spacing-22'), paddingTop: v('spacing-3'), paddingBottom: v('spacing-3') },
            // size=small (<ListItem dense> albo <List dense>): 40 / 56 / 72, padding pionowy spacing/1 (threeLine spacing/2)
            '&.MuiListItem-dense': {
              minHeight: v('size-control-medium'), paddingTop: v('spacing-1'), paddingBottom: v('spacing-1'),
              '&:has(> .MuiListItemText-multiline)': { minHeight: v('spacing-14') },
              '&.DsListItem-threeLine': { minHeight: v('spacing-18'), paddingTop: v('spacing-2'), paddingBottom: v('spacing-2') },
            },
          },
          // size=small: headline body/compact 14 (supportingText bez zmian, body/small)
          '&.MuiListItem-dense .MuiListItemText-primary': { fontSize: v('typographySize-bodyCompact') },
          '& > .MuiListItemIcon-root, & > .MuiListItemAvatar-root': { minWidth: 0, color: v('text-secondary'), '& .MuiSvgIcon-root': { fontSize: 24 } },
          '& > .MuiListItemText-root': { margin: 0 },
          '& .MuiListItemText-primary': { fontSize: v('typographySize-bodyMedium'), fontWeight: v('fontWeight-regular'), lineHeight: 1.4, letterSpacing: v('letterSpacing-xs') },
          '& .MuiListItemText-secondary': { fontSize: v('typographySize-bodySmall'), lineHeight: 1.4, letterSpacing: v('letterSpacing-none'), color: v('text-secondary') },
          '& .MuiListItemSecondaryAction-root': { right: v('spacing-4'), color: v('text-secondary') },
          '&.MuiListItem-divider': {
            borderBottom: 0,
            '&::after': { content: '""', position: 'absolute', left: v('spacing-4'), right: 0, bottom: 0, borderBottom: `${v('borderWidth-sm')} solid ${v('border-default')}`, pointerEvents: 'none' },
          },
        },
      },
    },
    MuiListItemButton: {
      // navItem: wysokość mediumRaised (48), padding 12, odstęp 8, labelLarge, ikona 24, promień radius/control.
      // tone=default poza sidebarem; tone=onColor wewnątrz Drawer permanent (patrz MuiDrawer).
      // Wzorzec warstw: selectedLayer (receptura soft) pod spodem, hover nakłada się na zaznaczenie.
      styleOverrides: {
        root: {
          minHeight: v('size-control-mediumRaised'),
          padding: v('spacing-3'),
          gap: v('spacing-2'),
          borderRadius: v('radius-control'),
          color: v('text-primary'),
          '&:hover': { backgroundColor: 'transparent', backgroundImage: layer(v('surface-states-hover')) },
          '&:active': { backgroundImage: layer(v('surface-states-pressed')) },
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: v('primary-opacity-12'), color: v('primary-dark') },
          '& .MuiListItemIcon-root': { minWidth: 0, color: 'inherit', '& .MuiSvgIcon-root': { fontSize: 24 } },
          '& .MuiListItemText-root': { margin: 0 },
          '& .MuiListItemText-primary': { fontSize: v('typographySize-labelLarge'), fontWeight: v('fontWeight-medium'), lineHeight: 1.4, letterSpacing: v('letterSpacing-xs') },
          // navGroup: pozycja drugiego poziomu (indent=on, bez ikony) = etykieta w linii etykiety nagłówka: 12 + 24 + 8
          '.DsNavGroup-items &': { paddingLeft: `calc(${v('spacing-3')} + 24px + ${v('spacing-2')})` },
          '& .DsNavGroup-chevron': { fontSize: 20, flexShrink: 0 },
          // listItem (wiersz listy w treści) = ListItemButton w ListItem disablePadding; navItem = ListItemButton bezpośrednio w List
          '.MuiListItem-root > &': {
            minHeight: v('size-control-mediumRaised'), padding: `${v('spacing-2')} ${v('spacing-4')}`, gap: v('spacing-4'), borderRadius: 0,
            '&:has(> .MuiListItemText-multiline)': { minHeight: v('spacing-16') },
            '& .MuiListItemIcon-root, & > .MuiSvgIcon-root': { color: v('text-secondary') },  // leading i trailing (ikona za tekstem)
            '& .MuiListItemText-primary': { fontSize: v('typographySize-bodyMedium'), fontWeight: v('fontWeight-regular') },
            '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': { backgroundColor: v('primary-opacity-12'), color: v('text-primary') },
            '&.Mui-focusVisible': { backgroundColor: 'transparent', backgroundImage: layer(v('surface-states-hover')), outlineOffset: `calc(-1 * ${v('focusRing-width')})` },
            '&.Mui-disabled': { opacity: v('opacity-36') },
          },
          '.DsListItem-threeLine.MuiListItem-root > &': { minHeight: v('spacing-22'), paddingTop: v('spacing-3'), paddingBottom: v('spacing-3') },
          // listItem size=small (dense): 40 / 56 / 72, padding pionowy spacing/1 (threeLine spacing/2), headline body/compact
          '.MuiListItem-root > &.MuiListItemButton-dense': {
            minHeight: v('size-control-medium'), paddingTop: v('spacing-1'), paddingBottom: v('spacing-1'),
            '&:has(> .MuiListItemText-multiline)': { minHeight: v('spacing-14') },
            '& .MuiListItemText-primary': { fontSize: v('typographySize-bodyCompact') },
          },
          '.DsListItem-threeLine.MuiListItem-root > &.MuiListItemButton-dense': { minHeight: v('spacing-18'), paddingTop: v('spacing-2'), paddingBottom: v('spacing-2') },
        },
      },
    },
    // ---------- pagination / paginationItem: odstęp spacing/1, pozycje okrągłe (borderRadius/full) small 32 / medium 40 (domyślny) / large 48 ----------
    // page: padding spacing/3, labelMedium (small) / labelLarge; selected = primary/opacity/12 + primary/dark (bez zmiany grubości);
    // hover / pressed = nakładka; disabled = text/disabled; ikony 20 (small) / 24
    // ---------- badge: kropka 8 (spacing/2) albo licznik 16 (spacing/4, padding spacing/1, labelSmallStrong); pierścień 2 px surface/default na zewnątrz ----------
    // kolory: color="error" (domyślny w DS — podawaj jawnie, MUI ma default) / primary / success / warning / info / neutral; max 99 → „99+” (domyślne w MUI)
    MuiBadge: {
      defaultProps: { color: 'error' },
      styleOverrides: {
        badge: {
          height: v('spacing-4'), minWidth: v('spacing-4'), padding: `0 ${v('spacing-1')}`, borderRadius: v('borderRadius-full'),
          fontFamily: v('fontFamily'), fontSize: v('typographySize-labelSmall'), fontWeight: v('fontWeight-semiBold'), letterSpacing: v('letterSpacing-none'), lineHeight: 1.3,
          boxShadow: `0 0 0 ${v('borderWidth-md')} ${v('surface-default')}`,
          // avatar rounded: badge w prawym dolnym rogu wystaje 1 px poza avatar (jak w Figmie), a nie środkiem na rogu
          '.MuiAvatar-rounded ~ &.MuiBadge-anchorOriginBottomRightRectangular': { right: 3, bottom: 3 },
        },
        dot: { height: v('spacing-2'), minWidth: v('spacing-2'), width: v('spacing-2'), padding: 0 },
      },
    },
    // ---------- avatar: primary/opacity/12 + primary/main (receptura soft), domyślnie 40 (size/control/medium), rounded = borderRadius/md ----------
    // rozmiary, inicjały i fallback daje DsAvatar (adapters/mui/DsAvatar.tsx)
    MuiAvatar: {
      styleOverrides: {
        root: {
          width: v('size-control-medium'), height: v('size-control-medium'),
          fontFamily: v('fontFamily'), fontSize: v('typographySize-labelLarge'), fontWeight: v('fontWeight-semiBold'), letterSpacing: v('letterSpacing-xs'), lineHeight: 1.4,
        },
        colorDefault: { backgroundColor: v('primary-opacity-12'), color: v('primary-main') },
        rounded: { borderRadius: v('borderRadius-md') },
        img: { backgroundColor: v('neutral-light') },
      },
    },
    // ---------- linearProgress: tor primary/opacity/12, 4 px (spacing/1), borderRadius/full; pasek primary/main z zaokrąglonym końcem ----------
    MuiLinearProgress: {
      styleOverrides: {
        root: { height: v('spacing-1'), borderRadius: v('borderRadius-full'), backgroundColor: v('primary-opacity-12') },
        colorPrimary: { backgroundColor: v('primary-opacity-12') },
        bar: { borderRadius: v('borderRadius-full'), backgroundColor: v('primary-main') },
      },
    },
    MuiPagination: { styleOverrides: { ul: { gap: v('spacing-1') } } },
    MuiPaginationItem: {
      defaultProps: { slots: { first: DsFirstPageIcon, last: DsLastPageIcon } },
      styleOverrides: {
        root: ({ ownerState }) => {
          const h = ownerState.size === 'small' ? 'size-control-small' : ownerState.size === 'large' ? 'size-control-mediumRaised' : 'size-control-medium';
          const small = ownerState.size === 'small';
          return {
            minWidth: v(h), height: v(h), margin: 0, padding: ownerState.type === 'page' ? `0 ${v('spacing-3')}` : 0,
            borderRadius: v('borderRadius-full'), border: 0,
            fontSize: v(small ? 'typographySize-labelMedium' : 'typographySize-labelLarge'), fontWeight: v('fontWeight-medium'),
            letterSpacing: v('letterSpacing-xs'), lineHeight: small ? 1.3 : 1.4, color: v('text-primary'),
            '&:hover': { backgroundColor: 'transparent', backgroundImage: layer(v('surface-states-hover')) },
            '&:active': { backgroundImage: layer(v('surface-states-pressed')) },
            '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: v('primary-opacity-12'), color: v('primary-dark') },
            '&.Mui-disabled': { opacity: 1, color: v('text-disabled') },
            '&.Mui-disabled.Mui-selected': { backgroundColor: v('neutral-opacity-12') },
            '& .MuiPaginationItem-icon': { margin: 0, fontSize: small ? 20 : 24 },
          };
        },
        ellipsis: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', '&:hover': { backgroundImage: 'none' } },
      },
    },
    // ---------- tabs: bez tła, dolna linia border/subtle (pod wskaźnikiem), 48 px; layout fixed = variant="fullWidth", scrollable = variant="scrollable" ----------
    MuiTabs: {
      styleOverrides: {
        root: ({ ownerState }) => ({
          minHeight: v('size-control-mediumRaised'),
          backgroundColor: 'transparent',
          boxShadow: `inset 0 calc(-1 * ${v('borderWidth-sm')}) 0 ${v('border-subtle')}`,
          ...(ownerState.variant === 'scrollable' ? { '& .MuiTabs-list, & .MuiTabs-flexContainer': { paddingLeft: v('spacing-2'), paddingRight: v('spacing-2') } } : {}),
        }),
        // wskaźnik: 2 px (borderWidth/md) primary/main, wcięty 12 px z obu stron zakładki, bez zaokrągleń
        indicator: {
          height: v('borderWidth-md'),
          backgroundColor: 'transparent',
          '&::after': { content: '""', position: 'absolute', inset: `0 ${v('spacing-3')}`, backgroundColor: v('primary-main') },
        },
      },
    },
    MuiTab: {
      // tab: padding spacing/4, labelLarge bez wielkich liter, text/secondary → selected primary/dark (bez zmiany grubości),
      // hover / pressed = nakładka stateLayer, disabled = text/disabled; ikona 20 przed etykietą, odstęp spacing/2.
      // iconEnd (zakładka z menu, od 0.14.0): <Tab icon={<ExpandMoreIcon />} iconPosition="end" aria-haspopup="menu" /> + Menu
      styleOverrides: {
        root: {
          minWidth: 0,
          minHeight: v('size-control-mediumRaised'),
          padding: `0 ${v('spacing-4')}`,
          gap: v('spacing-2'),
          textTransform: 'none',
          fontSize: v('typographySize-labelLarge'),
          fontWeight: v('fontWeight-medium'),
          lineHeight: '20px',
          letterSpacing: v('letterSpacing-xs'),
          color: v('text-secondary'),
          opacity: 1,
          '&:hover': { backgroundImage: layer(v('surface-states-hover')) },
          '&:active': { backgroundImage: layer(v('surface-states-pressed')) },
          '&.Mui-selected': { color: v('primary-dark') },
          '&.Mui-disabled': { color: v('text-disabled'), opacity: 1 },
          '&.MuiTab-labelIcon': { minHeight: v('size-control-mediumRaised'), paddingTop: 0, paddingBottom: 0 },
          '& .MuiTab-iconWrapper, & > .MuiSvgIcon-root': { margin: 0, fontSize: 20, width: 20, height: 20 },
        },
      },
    },
    // ---------- navSubheader: tytuł sekcji w sidebarze (ui/overline, padding 16 / 12 / 8), nieklikalny, bez sticky ----------
    MuiListSubheader: {
      defaultProps: { disableSticky: true, disableGutters: true },
      styleOverrides: {
        root: {
          padding: `${v('spacing-4')} ${v('spacing-3')} ${v('spacing-2')}`,
          backgroundColor: 'transparent',
          color: v('text-secondary'),
          fontFamily: v('fontFamily'),
          fontSize: v('typographySize-overline'),
          fontWeight: v('fontWeight-semiBold'),
          letterSpacing: v('letterSpacing-sm'),
          lineHeight: 1.5,
          textTransform: 'uppercase',
        },
      },
    },
    MuiDrawer: {
      // sidebar: Drawer permanent, szerokość 256 (stała komponentu), tone=onColor (ciemne tło surface/inverse); collapsed=true jeszcze bez adaptera
      variants: [
        {
          props: { variant: 'permanent' },
          style: {
            width: 256,
            flexShrink: 0,
            '& .MuiDrawer-paper': { width: 256, boxSizing: 'border-box', backgroundColor: v('surface-inverse'), color: v('primary-contrastText'), border: 'none', borderRadius: 0, boxShadow: 'none' },
            // padding tylko listy najwyższego poziomu: lista dzieci DsNavGroup (.DsNavGroup-items) zostaje bez paddingu (do 0.13.1 była o 16 px węższa)
            '& .MuiList-root:not(.DsNavGroup-items)': { padding: v('spacing-2') },
            '& .MuiListItemButton-root': {
              color: v('primary-contrastText'),
              '&:hover': { backgroundImage: layer(v('surface-states-onColor-hover')) },
              '&:active': { backgroundImage: layer(v('surface-states-onColor-pressed')) },
              '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: v('surface-states-onColor-selected'), color: v('primary-contrastText') },
              '&.Mui-focusVisible': { outlineColor: v('border-focusOnColor') },
            },
            '& .MuiDivider-root': { borderColor: v('inverse-opacity-12') },
            '& .MuiListSubheader-root': { color: v('text-inverseSecondary') },
          },
        },
      ],
    },
    MuiBreadcrumbs: {
      // breadcrumbs: odstęp 8, separator chevron; okruszek link = labelMedium text/secondary, current = labelMediumStrong text/primary
      defaultProps: { maxItems: 5, separator: chevronRight, expandText: 'Pokaż pełną ścieżkę' },
      styleOverrides: {
        root: {
          fontSize: v('typographySize-labelMedium'),
          lineHeight: 1.3,
          letterSpacing: v('letterSpacing-xs'),
          color: v('text-secondary'),
          // ostatni okruszek = current: tekst bieżącej strony (aria-current="page")
          '& li:last-of-type': { color: v('text-primary'), fontWeight: v('fontWeight-semiBold') },
          // breadcrumbCollapsed: 24 × 24, tło neutral/opacity/12, borderRadius/sm, ikona „…” 20 px; hover / pressed = nakładka stateLayer
          '& .MuiBreadcrumbs-ol > li > button.MuiButtonBase-root': { // li zwinięcia nie ma klasy MuiBreadcrumbs-li
            width: v('size-control-extraSmall'),
            height: v('size-control-extraSmall'),
            margin: 0,
            padding: 0,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: v('borderRadius-sm'),
            backgroundColor: v('neutral-opacity-12'),
            color: v('text-secondary'),
            boxShadow: 'none',
            '& .MuiSvgIcon-root': { width: 20, height: 20, fontSize: 20 },
            '&:hover, &:focus': { backgroundColor: v('neutral-opacity-12'), backgroundImage: layer(v('surface-states-hover')), color: v('text-primary') },
            '&:active': { backgroundColor: v('neutral-opacity-12'), backgroundImage: layer(v('surface-states-pressed')), color: v('text-primary'), boxShadow: 'none' },
          },
        },
        ol: { gap: v('spacing-2') },
        li: { display: 'inline-flex', alignItems: 'center', gap: v('spacing-1'), minHeight: v('size-control-extraSmall'), '& .MuiSvgIcon-root': { fontSize: 16 } },
        separator: { margin: 0, color: v('text-secondary') },
      },
    },
    MuiLink: {
      // od 0.14.0: bez podkreślenia, podkreślenie w hover i przy fokusie z klawiatury (link w Figmie, linkSpec)
      defaultProps: { underline: 'hover' },
      styleOverrides: {
        root: {
          color: v('text-link'),
          '&:hover': { color: v('text-linkHover') },
          '&:visited': { color: v('text-linkVisited') },
          '&.MuiLink-underlineHover:focus-visible': { textDecoration: 'underline' },
          // link (komponent z Figmy) = DsLink: button/small, {style}/main → hover {style}/solid/hover, podkreślenie tylko w hover i przy fokusie, bez visited,
          // iconStart 20, iconEnd 16, odstęp spacing/1, wysokość 20, promień borderRadius/md (pierścień fokusu); disabled = opacity/36
          '&.DsLink-root': {
            display: 'inline-flex', alignItems: 'center', gap: v('spacing-1'), minHeight: 20, verticalAlign: 'middle', whiteSpace: 'nowrap',
            borderRadius: v('borderRadius-md'), textDecoration: 'none', cursor: 'pointer',
            '&:hover, &:focus-visible': { textDecoration: 'underline' },
            fontFamily: v('fontFamily'), fontSize: v('typographySize-buttonSmall'), fontWeight: v('fontWeight-semiBold'), letterSpacing: v('letterSpacing-none'), lineHeight: 1.5,
            '& .DsLink-iconStart, & .DsLink-iconEnd': { display: 'inline-flex', flexShrink: 0, '& .MuiSvgIcon-root': { fontSize: 20 } },
            '& .DsLink-iconEnd .MuiSvgIcon-root': { fontSize: 16 },
            '&.Mui-disabled': { opacity: v('opacity-36'), pointerEvents: 'none' },
            '& .DsLink-spinner .MuiSvgIcon-root': { animation: `${dsLinkSpin} 1s linear infinite`, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } },
            ...Object.fromEntries((['primary', 'dark', 'inverse', 'error', 'success', 'info', 'warning'] as const).map((c) => [
              `&.DsLink-${c}`, { color: v(`${c}-main`), '&:visited': { color: v(`${c}-main`) }, '&:hover': { color: v(`${c}-solid-hover`) } },
            ])),
          },
          // breadcrumbItem state=link / hover
          '.MuiBreadcrumbs-li > &': {
            color: v('text-secondary'),
            fontWeight: v('fontWeight-medium'),
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: v('spacing-1'),
            borderBottom: `${v('borderWidth-sm')} solid transparent`,
            // okruszek: obrys dolny zamiast podkreślenia (breadcrumbItem w Figmie), także przy underline="hover" z defaultProps
            '&:hover': { color: v('text-primary'), borderBottomColor: v('border-strong'), textDecoration: 'none' },
            '&:focus-visible': { textDecoration: 'none' },
            '&:visited': { color: v('text-secondary') },
          },
        },
      },
    },
    MuiAppBar: { defaultProps: { elevation: 0 } },
    // ---------- alert: variant soft / filled / outlined = MUI standard / filled / outlined ----------
    MuiAlert: {
      defaultProps: {
        iconMapping: { success: roundIcon('success'), info: roundIcon('info'), warning: roundIcon('warning'), error: roundIcon('error') },
        slots: { closeIcon: () => roundIcon('close') },
      },
      styleOverrides: {
        root: ({ ownerState }) => {
          const s = ownerState.severity ?? 'success';
          const variant = ownerState.variant ?? 'standard';
          const filled = variant === 'filled';
          return {
            padding: v('spacing-3'),
            gap: v('spacing-3'),
            alignItems: 'flex-start',
            borderRadius: v('radius-surface'),
            fontSize: v('typographySize-bodyMedium'),
            lineHeight: 1.4,
            letterSpacing: v('letterSpacing-xs'),
            // soft (standard) = podkładka surface/default + tint {severity}/opacity/12 + obrys jak outlined; outlined = biel + obrys
            backgroundColor: filled ? v(`${s}-main`) : v('surface-default'),
            backgroundImage: variant === 'standard' ? layer(v(`${s}-opacity-12`)) : 'none',
            color: filled ? v(`${s}-contrastText`) : v(`${s}-dark`),
            border: filled ? 'none' : `${v('borderWidth-sm')} solid ${v(`${s}-border`)}`,
            '& .MuiAlert-icon': { margin: 0, padding: 0, opacity: 1, fontSize: 24, color: filled ? v(`${s}-contrastText`) : v(`${s}-main`) },
            '& .MuiAlert-message': { padding: '1px 0 0', flex: 1, minWidth: 0, overflow: 'visible' },
            '& .MuiAlert-action': { margin: 0, padding: 0, alignItems: 'flex-start' },
            // close = button icon-only small ghost w kolorze severity (w filled: inverse)
            '& .MuiAlert-action .MuiIconButton-root': {
              width: v('size-control-small'),
              height: v('size-control-small'),
              padding: 0,
              color: 'inherit',
              fontSize: 20,
              '&:hover': { backgroundColor: filled ? v('surface-states-onColor-hover') : v(`${s}-opacity-8`) },
            },
          };
        },
      },
    },
    MuiAlertTitle: {
      styleOverrides: { root: { margin: `0 0 ${v('spacing-1')}`, fontSize: v('typographySize-bodyMedium'), fontWeight: v('fontWeight-semiBold'), lineHeight: 1.4, letterSpacing: v('letterSpacing-xs'), color: 'inherit' } },
    },
    // ---------- snackbar: surface/inverse, 48 px, akcja = Button color="inverse" variant="text" size="small" ----------
    MuiSnackbar: { defaultProps: { anchorOrigin: { vertical: 'bottom', horizontal: 'center' }, autoHideDuration: 5000 } },
    MuiSnackbarContent: {
      styleOverrides: {
        root: {
          backgroundColor: v('surface-inverse'),
          color: v('text-inverse'),
          borderRadius: v('radius-inset'),
          minHeight: v('size-control-mediumRaised'),
          padding: `${v('spacing-2')} ${v('spacing-2')} ${v('spacing-2')} ${v('spacing-4')}`,
          gap: v('spacing-2'),
          boxShadow: v('elevation-level3'),
          flexWrap: 'nowrap',
        },
        message: { padding: 0, fontSize: v('typographySize-bodyMedium'), lineHeight: 1.4, letterSpacing: v('letterSpacing-xs') },
        action: { margin: 0, padding: 0, marginLeft: 'auto' },
      },
    },
    // ---------- dialog: surface/default, borderRadius/xl, level4, padding 24, odstęp 16, max 560 ----------
    MuiDialog: {
      defaultProps: { fullWidth: true, maxWidth: false },
      styleOverrides: {
        paper: {
          maxWidth: 560,
          margin: v('spacing-4'),
          width: `calc(100% - 2 * ${v('spacing-4')})`,
          padding: v('spacing-6'),
          gap: v('spacing-4'),
          borderRadius: v('borderRadius-xl'),
          border: 'none',
          boxShadow: v('elevation-level4'),
        },
      },
    },
    MuiDialogTitle: { styleOverrides: { root: { padding: 0, fontSize: v('typographySize-h2'), fontWeight: v('fontWeight-semiBold'), lineHeight: 1.6, letterSpacing: v('letterSpacing-sm') } } }, // tytuł = headings/h2 (do 0.13.x h6, ta sama wartość 20)
    MuiDialogContent: { styleOverrides: { root: { padding: 0, display: 'flex', flexDirection: 'column', gap: v('spacing-4') } } },
    MuiDialogContentText: { styleOverrides: { root: { margin: 0, fontSize: v('typographySize-bodyMedium'), lineHeight: 1.4, letterSpacing: v('letterSpacing-xs'), color: v('text-secondary') } } },
    MuiDialogActions: {
      // actions=horizontal: do prawej, odstęp 8; actions=vertical: sx={{ flexDirection: 'column-reverse', alignItems: 'stretch' }}
      styleOverrides: { root: { padding: `${v('spacing-2')} 0 0`, gap: v('spacing-2'), '& > :not(style) ~ :not(style)': { marginLeft: 0 } } },
    },
    // scrim: token scrim (ciemny w obu motywach) pod dialogiem i każdym modalem
    MuiBackdrop: { styleOverrides: { root: { '&:not(.MuiBackdrop-invisible)': { backgroundColor: v('scrim') } } } },
  },
};

/** Motyw jasny (jak do 0.13.x). Aplikacja bez trybu ciemnego używa tego. */
export const dsTheme = createTheme(dsThemeOptions);

/** Paleta MUI w danym trybie (tylko kolory; komponenty biorą var(--ds-*), które przełącza atrybut data-ds-theme). */
const paletteFor = (c: typeof dsColors | typeof dsColorsDark, mode: 'light' | 'dark') => ({
  ...dsThemeOptions.palette,
  mode,
  primary: c.primary, secondary: c.secondary, tertiary: c.tertiary, neutral: c.neutral, dark: c.dark, inverse: c.inverse,
  error: c.error, warning: c.warning, info: c.info, success: c.success, text: c.text, background: c.background, divider: c.divider,
  action: { ...dsThemeOptions.palette!.action, ...c.action },
});

/**
 * Opcje motywu z trybem ciemnym: dowolne opcje DS (np. z pickerami) + colorSchemes light / dark.
 * Tryb ustawia atrybut data-ds-theme na <html>: ten sam atrybut przełącza tokeny --ds-* (ds.*.css).
 * Ciemny Paper bez białej nakładki MUI (overlays: none): powierzchnie biorą surface/* z tokenów.
 */
export function withDsDark(options: Parameters<typeof createTheme>[0] = dsThemeOptions): Parameters<typeof createTheme>[0] {
  return {
    ...options,
    palette: undefined,
    cssVariables: { colorSchemeSelector: 'data-ds-theme' },
    colorSchemes: {
      light: { palette: paletteFor(dsColors, 'light') },
      dark: { palette: paletteFor(dsColorsDark, 'dark'), overlays: Array.from({ length: 25 }, () => 'none') },
    },
  } as Parameters<typeof createTheme>[0];
}

/**
 * Motyw jasny + ciemny (MUI colorSchemes). Domyślny tryb MUI to 'system': ustaw defaultMode na ThemeProvider świadomie.
 *   <InitColorSchemeScript attribute="data-ds-theme" defaultMode="system" />   // przed <App />, bez mignięcia jasnego motywu
 *   <ThemeProvider theme={dsThemeWithDark} defaultMode="system">…</ThemeProvider>
 *   const { mode, setMode } = useColorScheme();   // 'system' | 'light' | 'dark', MUI zapamiętuje wybór (localStorage)
 */
export const dsThemeWithDark = createTheme(withDsDark());
