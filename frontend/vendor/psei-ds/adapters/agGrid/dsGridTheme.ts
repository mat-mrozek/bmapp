/**
 * PSEI Design System – motyw AG Grid (Theming API) 0.14.1
 * Wygenerowane z tokenów DS (psei-ds 0.14.1). Nie edytuj ręcznie, zmień tokeny i wygeneruj ponownie.
 * Jedna konfiguracja dla React i Angular: ten plik importuje tylko z 'ag-grid-community'.
 *
 * Wymaga załadowanego ds.desktop.css (kolory i fonty idą przez var(--ds-*)).
 * Wymiary zależne od gęstości są liczbami, bo AG Grid liczy z nich układ wierszy w JS (wirtualizacja).
 * Gęstość zmieniasz, podając inny motyw: dsGridTheme (medium, domyślny) albo dsGridThemeSmall.
 * Testowane na AG Grid 36.2.0.
 */
import { iconOverrides, themeQuartz, type ColDef, type ColTypeDef, type Theme } from 'ag-grid-community';

const v = (token: string) => `var(--ds-${token})`;

/** Wartości z kolekcji Table Density (Figma). cellPaddingY i lineHeight istnieją tylko w Figmie. */
export const dsTableDensity = {
  medium: {"rowHeight": 48, "cellPaddingX": 16, "fontSize": 16, "iconSize": 20, "inputHeight": 32, "inlineControlSize": 24},
  small: {"rowHeight": 36, "cellPaddingX": 8, "fontSize": 14, "iconSize": 16, "inputHeight": 24, "inlineControlSize": 20},
} as const;
export type DsTableDensity = keyof typeof dsTableDensity;

/** Material Icons Rounded (ic:round-*) w miejscu ikon Quartz. Kolor dziedziczą z motywu (mask). */
const dsIcons = iconOverrides({
  type: 'image',
  mask: true,
  icons: {
    'asc': { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M13 19V7.83l4.88 4.88c.39.39 1.03.39 1.42 0a.996.996 0 0 0 0-1.41l-6.59-6.59a.996.996 0 0 0-1.41 0l-6.6 6.58a.996.996 0 1 0 1.41 1.41L11 7.83V19c0 .55.45 1 1 1s1-.45 1-1\"/></svg>" },
    'desc': { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M11 5v11.17l-4.88-4.88c-.39-.39-1.03-.39-1.42 0a.996.996 0 0 0 0 1.41l6.59 6.59c.39.39 1.02.39 1.41 0l6.59-6.59a.996.996 0 1 0-1.41-1.41L13 16.17V5c0-.55-.45-1-1-1s-1 .45-1 1\"/></svg>" },
    'filter': { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M11 18h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1M3 7c0 .55.45 1 1 1h16c.55 0 1-.45 1-1s-.45-1-1-1H4c-.55 0-1 .45-1 1m4 6h10c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1\"/></svg>" },
    'menu-alt': { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M12 8c1.1 0 2-.9 2-2s-.9-2-2-2s-2 .9-2 2s.9 2 2 2m0 2c-1.1 0-2 .9-2 2s.9 2 2 2s2-.9 2-2s-.9-2-2-2m0 6c-1.1 0-2 .9-2 2s.9 2 2 2s2-.9 2-2s-.9-2-2-2\"/></svg>" },
    'first': { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M17.7 15.89L13.82 12l3.89-3.89A.996.996 0 1 0 16.3 6.7l-4.59 4.59a.996.996 0 0 0 0 1.41l4.59 4.59c.39.39 1.02.39 1.41 0a.993.993 0 0 0-.01-1.4M7 6c.55 0 1 .45 1 1v10c0 .55-.45 1-1 1s-1-.45-1-1V7c0-.55.45-1 1-1\"/></svg>" },
    'previous': { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M14.71 6.71a.996.996 0 0 0-1.41 0L8.71 11.3a.996.996 0 0 0 0 1.41l4.59 4.59a.996.996 0 1 0 1.41-1.41L10.83 12l3.88-3.88c.39-.39.38-1.03 0-1.41\"/></svg>" },
    'next': { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M9.29 6.71a.996.996 0 0 0 0 1.41L13.17 12l-3.88 3.88a.996.996 0 1 0 1.41 1.41l4.59-4.59a.996.996 0 0 0 0-1.41L10.7 6.7c-.38-.38-1.02-.38-1.41.01\"/></svg>" },
    'last': { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M6.29 8.11L10.18 12l-3.89 3.89A.996.996 0 1 0 7.7 17.3l4.59-4.59a.996.996 0 0 0 0-1.41L7.7 6.7a.996.996 0 0 0-1.41 0c-.38.39-.38 1.03 0 1.41M17 6c.55 0 1 .45 1 1v10c0 .55-.45 1-1 1s-1-.45-1-1V7c0-.55.45-1 1-1\"/></svg>" },
    'search': { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M15.5 14h-.79l-.28-.27a6.5 6.5 0 0 0 1.48-5.34c-.47-2.78-2.79-5-5.59-5.34a6.505 6.505 0 0 0-7.27 7.27c.34 2.8 2.56 5.12 5.34 5.59a6.5 6.5 0 0 0 5.34-1.48l.27.28v.79l4.25 4.25c.41.41 1.08.41 1.49 0s.41-1.08 0-1.49zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5S14 7.01 14 9.5S11.99 14 9.5 14\"/></svg>" },
    'small-down': { svg: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M15.88 9.29L12 13.17L8.12 9.29a.996.996 0 1 0-1.41 1.41l4.59 4.59c.39.39 1.02.39 1.41 0l4.59-4.59a.996.996 0 0 0 0-1.41c-.39-.38-1.03-.39-1.42 0\"/></svg>" },
  },
});

export function createDsGridTheme(density: DsTableDensity = 'medium'): Theme {
  const d = dsTableDensity[density];
  return themeQuartz.withPart(dsIcons).withParams({
    // Kolory: surface/default, text/*, border/default, primary/main
    accentColor: v('primary-main'),
    backgroundColor: v('surface-default'),
    foregroundColor: v('text-primary'),
    textColor: v('text-primary'),
    cellTextColor: v('text-primary'),
    subtleTextColor: v('text-secondary'),
    chromeBackgroundColor: v('surface-default'),
    oddRowBackgroundColor: v('surface-default'), // bez zebry
    browserColorScheme: 'inherit', // od 0.14.0: natywne pola i paski przewijania za color-scheme strony ([data-ds-theme="dark"] ustawia dark)

    // Typografia: typography/table/* (rozmiar z Table Density)
    fontFamily: `${v('fontFamily')}, system-ui, sans-serif`,
    fontSize: d.fontSize,
    dataFontSize: d.fontSize,
    headerFontSize: d.fontSize,
    headerFontWeight: v('fontWeight-semiBold'),

    // Gęstość: rowHeight = 2 × cellPaddingY + lineHeight, nagłówek tej samej wysokości
    rowHeight: d.rowHeight,
    headerHeight: d.rowHeight,
    spacing: d.cellPaddingX / 2, // 8 (medium) / 4 (small), z tego AG Grid liczy paddingi widżetów
    cellHorizontalPadding: d.cellPaddingX,
    iconSize: d.iconSize,
    inputHeight: d.inputHeight,
    // Menu filtrów (tableSetFilterMenu, tableConditionFilterMenu): padding i odstęp spacing/2, wiersz listy = inputHeight (32 / 24)
    widgetContainerHorizontalPadding: v('spacing-2'),
    widgetContainerVerticalPadding: v('spacing-2'),
    widgetVerticalSpacing: v('spacing-2'),
    listItemHeight: d.inputHeight,

    // Ramka i linie: table = surface/default, obrys border/default, borderRadius/md; bez linii pionowych
    borderColor: v('border-default'),
    wrapperBorder: true,
    wrapperBorderRadius: 8, // borderRadius/md
    borderRadius: 8, // borderRadius/md: menu filtrów i popupy
    checkboxIndeterminateBackgroundColor: v('primary-main'),
    checkboxIndeterminateBorderColor: v('primary-main'),
    checkboxIndeterminateShapeColor: v('primary-contrastText'),
    checkboxBorderRadius: 2, // stała komponentu: geometria ikony Material checkbox, nie token
    rowBorder: true,
    headerRowBorder: true,
    columnBorder: false,
    headerColumnBorder: false,

    // Nagłówek: biały na każdym tle
    headerBackgroundColor: v('surface-default'),
    headerTextColor: v('text-secondary'),
    headerCellHoverBackgroundColor: v('surface-states-hover'),

    // Stany wiersza: wzorzec warstw (zaznaczenie pod spodem, hover nad nim)
    rowHoverColor: v('surface-states-hover'),
    selectedRowBackgroundColor: v('primary-opacity-12'),

    // Fokus: globalny pierścień, wskaźnik komórki w border/focus
    focusShadow: `0 0 0 ${v('focusRing-width')} ${v('border-focus')}`,
    rangeSelectionBorderColor: v('border-focus'),

    // Przyciski ikon w nagłówku i filtrach; filtr aktywny = primary/opacity/12 + primary/main
    iconButtonBorderRadius: 4, // borderRadius/sm: przycisk filtra
    iconButtonHoverBackgroundColor: v('surface-states-hover'),
    iconButtonActiveColor: v('primary-main'),
    iconButtonActiveBackgroundColor: v('primary-opacity-12'),
    iconButtonActiveIndicatorColor: v('primary-main'),

    // Pole w wierszu filtrów: editable=true jak textField, editable=false (Set Filter) na surface/sunken
    inputBackgroundColor: v('surface-default'),
    inputTextColor: v('text-primary'),
    inputPlaceholderTextColor: v('text-tertiary'),
    inputBorder: { color: v('border-default') },
    inputBorderRadius: 4, // borderRadius/sm: pole filtra, wyszukiwarka i pola w menu
    pickerButtonBorderRadius: 4, // conditionSelect w tableConditionFilterMenu
    inputFocusBorder: { color: v('primary-main') },
    inputFocusShadow: false,
    inputIconColor: v('text-secondary'),
    inputDisabledBackgroundColor: v('surface-sunken'), // DO POTWIERDZENIA: patrz README
    inputDisabledTextColor: v('text-primary'),
    inputDisabledBorder: { color: v('border-default') },

    // Wiersz sumy (tableSummaryRow) = pinnedBottomRowData: linia górna 2 px, numericStrong
    pinnedRowBackgroundColor: v('surface-default'),
    pinnedRowBorder: { width: 2, color: v('border-default') },
    pinnedRowFontWeight: v('fontWeight-semiBold'),

    // Menu filtrów i kolumn
    menuBackgroundColor: v('surface-overlay'),
    menuTextColor: v('text-primary'),
    menuBorder: { color: v('border-default') }, // tableSetFilterMenu / tableConditionFilterMenu: obrys border/default
    menuShadow: v('elevation-level2'),
    menuSeparatorColor: v('border-subtle'),
  });
}

export const dsGridTheme = createDsGridTheme('medium');
export const dsGridThemeSmall = createDsGridTheme('small');

/**
 * Typy kolumn. Kontrakt: typ pola filtra wynika z filtra kolumny.
 * dsSet  → Set Filter (tableSetFilterMenu), pole floating filter tylko do odczytu
 * dsText / dsNumber / dsDate → filtr warunkowy (tableConditionFilterMenu), max 2 warunki
 * Oba menu bez przycisków Zastosuj / Wyczyść (stosują wybór od razu).
 * Użycie: <AgGridReact columnTypes={dsColumnTypes} /> / [columnTypes]="dsColumnTypes"; w ColDef: type: 'dsNumber'.
 */
const conditionFilter = { maxNumConditions: 2, buttons: [] };

const pad = (n: number) => String(n).padStart(2, '0');
const toDate = (v: unknown): Date | null => {
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  if (typeof v !== 'string' || !v) return null;
  // „RRRR-MM-DD” bez czasu traktujemy jako datę kalendarzową (bez przesunięcia strefy)
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};
/** Format DS: data DD.MM.RRRR. Przyjmuje Date albo napis ISO. */
export function dsFormatDate(v: unknown): string {
  const d = toDate(v);
  return d ? `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}` : '';
}
/** Format DS: data z godziną „DD.MM.RRRR, GG:MM” (24 h). timeZone: 'UTC' dla pól w UTC. */
export function dsFormatDateTime(v: unknown, timeZone?: 'UTC'): string {
  const d = toDate(v);
  if (!d) return '';
  const p = timeZone === 'UTC'
    ? [d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear(), d.getUTCHours(), d.getUTCMinutes()]
    : [d.getDate(), d.getMonth() + 1, d.getFullYear(), d.getHours(), d.getMinutes()];
  return `${pad(p[0])}.${pad(p[1])}.${p[2]}, ${pad(p[3])}:${pad(p[4])}`;
}
export const dsColumnTypes: Record<string, ColTypeDef> = {
  dsText: { filter: 'agTextColumnFilter', filterParams: conditionFilter },
  dsNumber: {
    filter: 'agNumberColumnFilter',
    filterParams: conditionFilter,
    cellClass: ['ag-right-aligned-cell', 'ds-table-numeric'],
    headerClass: 'ag-right-aligned-header',
  },
  dsDate: {
    filter: 'agDateColumnFilter',
    filterParams: conditionFilter,
    // format DS: DD.MM.RRRR; sortowanie i filtr działają na wartości daty, nie na tekście
    valueFormatter: p => dsFormatDate(p.value),
  },
  dsSet: { filter: 'agSetColumnFilter', filterParams: { buttons: [] } },
};

/**
 * Domyślne ustawienia kolumn w pierwszym zakresie DS.
 * Zmiana szerokości kolumn jest poza zakresem, więc wyłączona (inaczej AG Grid rysuje uchwyty między nagłówkami).
 */
export const dsDefaultColDef: ColDef = { resizable: false, sortable: true };

/** Klasa dla wiersza sumy: liczby w typography/table/numericStrong. */
export const dsSummaryRowClass = 'ds-table-summary';
