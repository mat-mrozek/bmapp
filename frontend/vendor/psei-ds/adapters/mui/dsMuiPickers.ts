/**
 * PSEI Design System – MUI X Date / Time Pickers 0.14.0
 * Pole pickera w MUI X 9 to PickersTextField (własna struktura DOM), a nie TextField, więc nie dziedziczy
 * nadpisań MuiOutlinedInput. Ten plik podpina te same style (dsOutlinedFieldStyles) i formaty DS.
 * Przetestowane na @mui/x-date-pickers 9.15.0 + dayjs 1.11.
 *
 * Użycie: zamiast dsTheme podaj dsThemeWithPickers, a w aplikacji:
 *   <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pl">
 * Pola z czasem w UTC (np. „Start (UTC)”): timezone="UTC" na pickerze + pluginy dayjs utc i timezone.
 *
 * Wygląd jak komponenty w Figmie (datePicker, timePicker, dateCalendar, pickerDay, pickerPeriod):
 * kalendarz 304 px (siatka 7 × 40 + padding spacing/3), dzień = okrąg 40, skróty dni pn–nd, miesiące i lata w 4 kolumnach
 * (pigułka 64 × 40), widoki year / month / day. Godziny: jedna lista co 30 min (bez dwóch kolumn i bez przycisków akcji).
 */
import { createTheme } from '@mui/material/styles';
import type { PopperProps } from '@mui/material/Popper';
import type {} from '@mui/x-date-pickers/themeAugmentation';
import { plPL } from '@mui/x-date-pickers/locales';
import { dsOutlinedFieldStyles, dsThemeOptions, withDsDark } from './dsMuiTheme';

/** Formaty DS (tokeny dayjs): data DD.MM.RRRR, godzina GG:MM (24 h), data z godziną „DD.MM.RRRR, GG:MM”. */
export const DS_DATE_FORMAT = 'DD.MM.YYYY';
export const DS_TIME_FORMAT = 'HH:mm';
export const DS_DATE_TIME_FORMAT = 'DD.MM.YYYY, HH:mm';

/** Polskie podpowiedzi w pustym polu: DD.MM.RRRR, GG:MM (plPL w MUI X ich nie tłumaczy). */
const localeText = {
  ...plPL.components.MuiLocalizationProvider.defaultProps.localeText,
  fieldDayPlaceholder: () => 'DD',
  fieldMonthPlaceholder: (p: { contentType: string }) => (p.contentType === 'letter' ? 'MMMM' : 'MM'),
  fieldYearPlaceholder: (p: { digitAmount: number }) => 'R'.repeat(p.digitAmount),
  fieldHoursPlaceholder: () => 'GG',
  fieldMinutesPlaceholder: () => 'MM',
};

const v = (t: string) => `var(--ds-${t})`;
const layer = (c: string) => `linear-gradient(${c}, ${c})`;
/** Komórka pickerDay / pickerPeriod: stateLayer jako nakładka, zaznaczenie primary/main, dzisiaj obrys border/strong, disabled × 0.36. */
const pickerCell = {
  fontSize: v('typographySize-labelLarge'),
  fontWeight: v('fontWeight-medium'),
  lineHeight: 1.4,
  letterSpacing: v('letterSpacing-xs'),
  color: v('text-primary'),
  backgroundColor: 'transparent',
  '&:hover': { backgroundColor: 'transparent', backgroundImage: layer(v('surface-states-hover')) },
  '&:active': { backgroundImage: layer(v('surface-states-pressed')) },
  '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected:focus': { backgroundColor: v('primary-main'), color: v('primary-contrastText') },
  '&.Mui-selected:hover': { backgroundImage: layer(v('primary-states-onMain-hover')) },
  '&.Mui-selected:active': { backgroundImage: layer(v('primary-states-onMain-pressed')) },
  '&.Mui-disabled': { opacity: 0.36, color: v('text-primary') },
};
/** Dwuliterowe skróty dni jak w Figmie (dayjs pl, format dd: pn wt śr cz pt so nd). */
const dsDayOfWeek = (date: { format: (f: string) => string }) => date.format('dd').toLocaleLowerCase('pl'); // dayjs pl daje „Pn”

/** Modyfikator Poppera: popup o szerokości pola (anchorEl). */
type PopperModifier = NonNullable<PopperProps['modifiers']>[number];
const sameWidthAsField: PopperModifier = {
  name: 'dsSameWidth', enabled: true, phase: 'beforeWrite', requires: ['computeStyles'],
  fn: ({ state }) => { state.styles.popper.width = `${state.rects.reference.width}px`; },
};

const PICKER_FIELD = { notched: 'MuiPickersOutlinedInput-notchedOutline', input: 'MuiPickersInputBase-sectionsContainer' };

export const dsPickersComponents = {
  MuiLocalizationProvider: { defaultProps: { localeText } },
  // pole: rozmiary i stany jak textField (domyślnie medium = 40 px)
  MuiPickersTextField: { defaultProps: { size: 'medium' as const } },
  MuiPickersOutlinedInput: {
    styleOverrides: {
      root: ({ ownerState }: { ownerState: { inputSize?: string } }) => ({
        ...dsOutlinedFieldStyles(ownerState.inputSize, false, PICKER_FIELD),
        '& .MuiPickersInputBase-sectionsContainer': { padding: 0, height: '100%', display: 'flex', alignItems: 'center' },
      }),
    },
  },
  // ---------- dateCalendar: 304 px, padding spacing/3, odstęp spacing/2, widoki year / month / day, 4 kolumny ----------
  MuiDateCalendar: {
    defaultProps: { views: ['year', 'month', 'day'] as const, monthsPerRow: 4 as const, yearsPerRow: 4 as const, dayOfWeekFormatter: dsDayOfWeek },
    styleOverrides: { root: { width: 304, height: 'auto', maxHeight: 'none', padding: v('spacing-3'), boxSizing: 'border-box' as const, gap: v('spacing-2') } },
  },
  MuiPickersCalendarHeader: {
    // nagłówek: periodButton = button ghost dark small (12 px, semibold) + ikona 20; strzałki = icon-only ghost dark small (32)
    styleOverrides: {
      root: { margin: 0, padding: 0, minHeight: v('size-control-medium'), maxHeight: 'none', height: v('size-control-medium') },
      labelContainer: {
        height: v('size-control-small'), maxHeight: 'none', margin: 0, marginRight: 'auto', padding: `0 ${v('spacing-2')}`, gap: v('spacing-2'),
        borderRadius: v('radius-control'), color: v('dark-main'),
        fontSize: v('typographySize-buttonSmall'), fontWeight: v('fontWeight-semiBold'), letterSpacing: v('letterSpacing-none'), lineHeight: 1.5,
        '&:hover': { backgroundImage: layer(v('dark-opacity-8')) },
      },
      label: { margin: 0 },
      switchViewButton: { padding: 0, margin: 0, color: 'inherit', '& .MuiSvgIcon-root': { fontSize: 20 }, '&:hover': { backgroundColor: 'transparent' } },
    },
  },
  MuiPickersArrowSwitcher: {
    styleOverrides: {
      root: { gap: v('spacing-1') },
      spacer: { width: 0 },
      button: { width: v('size-control-small'), height: v('size-control-small'), padding: 0, margin: 0, color: v('dark-main'), '& .MuiSvgIcon-root': { fontSize: 20 }, '&:hover': { backgroundColor: v('dark-opacity-8') } },
    },
  },
  MuiDayCalendar: {
    styleOverrides: {
      header: { justifyContent: 'flex-start' },
      weekDayLabel: { textTransform: 'lowercase' as const, width: v('size-control-medium'), height: v('size-control-small'), margin: 0, fontSize: v('typographySize-labelMedium'), fontWeight: v('fontWeight-medium'), letterSpacing: v('letterSpacing-xs'), color: v('text-secondary') },
      slideTransition: { minHeight: 240 },
      monthContainer: { position: 'relative' as const },
      weekContainer: { margin: 0, justifyContent: 'flex-start' },
    },
  },
  // pickerDay: okrąg 40 (size/control/medium); dzisiaj obrys border/strong; dni sąsiednich miesięcy niewidoczne (domyślne MUI)
  MuiPickerDay: {
    styleOverrides: {
      root: {
        ...pickerCell,
        width: v('size-control-medium'), height: v('size-control-medium'), margin: 0, borderRadius: v('borderRadius-full'),
        '&.MuiPickerDay-today:not(.Mui-selected)': { border: `${v('borderWidth-sm')} solid ${v('border-strong')}` },
      },
    },
  },
  // pickerPeriod: pigułka 64 × 40, 4 kolumny z odstępem spacing/2
  MuiMonthCalendar: { styleOverrides: { root: { width: '100%', padding: 0, gap: v('spacing-2'), columnGap: v('spacing-2'), rowGap: v('spacing-2'), justifyContent: 'flex-start' }, button: { ...pickerCell, width: 64, height: v('size-control-medium'), margin: 0, borderRadius: v('borderRadius-full') } } },
  MuiYearCalendar: { styleOverrides: { root: { width: '100%', padding: 0, gap: v('spacing-2'), columnGap: v('spacing-2'), rowGap: v('spacing-2'), justifyContent: 'flex-start', maxHeight: 6 * 40 + 5 * 8 }, button: { ...pickerCell, width: 64, height: v('size-control-medium'), margin: 0, borderRadius: v('borderRadius-full') } } },
  // popup: paper elevation=level3 (radius/card, surface/default)
  MuiPickerPopper: { styleOverrides: { paper: { borderRadius: v('radius-card'), boxShadow: v('elevation-level3'), backgroundColor: v('surface-default'), backgroundImage: 'none' } } },
  // timePicker: jedna lista (DigitalClock) co 30 min, pozycje jak menuItem medium (40 px, body/medium); wybór zamyka listę
  MuiDigitalClock: {
    styleOverrides: {
      root: { width: '100%' },
      list: { padding: 0, gap: 0 }, // jak menu (menuList bez paddingu i odstępów)
      item: {
        minHeight: v('size-control-medium'), height: v('size-control-medium'), margin: 0, padding: `0 ${v('spacing-2')}`, borderRadius: 0,
        fontSize: v('typographySize-bodyMedium'), lineHeight: 1.4, color: v('text-primary'),
        '&:hover, &.Mui-focusVisible': { backgroundColor: v('surface-states-hover') },
        '&.Mui-focusVisible': { outlineOffset: `calc(-1 * ${v('focusRing-width')})` }, // pierścień wewnątrz: lista przycina zawartość
        '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected:focus, &.Mui-selected.Mui-focusVisible': { backgroundColor: v('primary-opacity-12'), color: v('primary-dark') },
      },
    },
  },
  // formaty i zegar 24-godzinny
  MuiDatePicker: { defaultProps: { format: DS_DATE_FORMAT, views: ['year', 'month', 'day'] as const, openTo: 'day' as const, monthsPerRow: 4 as const, yearsPerRow: 4 as const, dayOfWeekFormatter: dsDayOfWeek } },
  MuiTimePicker: {
    defaultProps: {
      format: DS_TIME_FORMAT, ampm: false, timeSteps: { minutes: 30 }, thresholdToRenderTimeInASingleColumn: 96, closeOnSelect: true,
      // lista o szerokości pola (jak menu selecta i mat-timepicker), bez przycisków akcji
      slotProps: { actionBar: { actions: [] }, popper: { modifiers: [sameWidthAsField] } },
    },
  },
  MuiDateTimePicker: { defaultProps: { format: DS_DATE_TIME_FORMAT, ampm: false } },
  MuiDateField: { defaultProps: { format: DS_DATE_FORMAT } },
  MuiTimeField: { defaultProps: { format: DS_TIME_FORMAT, ampm: false } },
  MuiDateTimeField: { defaultProps: { format: DS_DATE_TIME_FORMAT, ampm: false } },
};

/** dsTheme rozszerzony o pickery. Używaj zamiast dsTheme w aplikacjach z @mui/x-date-pickers. */
export const dsThemeWithPickers = createTheme({
  ...dsThemeOptions,
  components: { ...dsThemeOptions?.components, ...dsPickersComponents },
});

/** dsThemeWithPickers z trybem ciemnym (jak dsThemeWithDark). Ustaw defaultMode na ThemeProvider świadomie (domyślnie MUI: 'system'). */
export const dsThemeWithPickersAndDark = createTheme(withDsDark({
  ...dsThemeOptions,
  components: { ...dsThemeOptions?.components, ...dsPickersComponents },
}));
