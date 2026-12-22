# PSEI Design System – instrukcja dla Claude Code

Ten plik opisuje, jak budować UI na Design Systemie PSEI w aplikacjach React (MUI) i Angular (Angular Material). Czytaj go przed każdą zmianą w interfejsie. Aplikacje Flutter: zasady z sekcji 1 i 4 obowiązują tak samo, podpięcie i mapowanie w `adapters/flutter/README.md`.

**Status:** paczka `psei-ds` 0.14.1 (22.12.2026), etap przed 1.0. Nazwy tokenów i adaptery mogą się jeszcze zmienić.
**Źródło prawdy:** Figma, plik `9QacDwhimRKFB3KenbBS3G`. Przy rozbieżności między kodem a komponentem w Figmie rację ma Figma.

## 1. Zasady, których nie łamiesz

1. **Tylko tokeny publiczne.** Kolory, odstępy, promienie, obrysy, cienie i typografia wyłącznie przez `var(--ds-*)` albo przez motyw z adaptera. Żadnych hexów, `rgb()`, liczb w px ani wartości z palet MUI / Angular Material wpisanych ręcznie.
2. **Nigdy `--ds-primitive-*`, `--ds-alias-*`, `--ds-scale-*`.** To warstwa wewnętrzna. Komponenty używają tylko tokenów Semantic, Shape, Platform, Table Density, Nesting (`--ds-radius-surface`), Typography i `--ds-elevation-*`. Cień to `--ds-elevation-*`, tło pod oknem `--ds-scrim`; nigdy z `--ds-dark-*` (w trybie ciemnym jasne).
3. **Nie edytuj plików z paczki** (`css/`, `dtcg/`, `resolved/`, `adapters/`). Są generowane z Figmy i zostaną nadpisane. Potrzebujesz czegoś, czego DS nie ma albo co w DS jest błędne: legalna droga wyjścia z sekcji 6a (jedno miejsce w kodzie + wpis w rejestrze odstępstw). Nie zatrzymuj pracy i nie łataj po cichu.
4. **Nie dodawaj nowych tokenów w kodzie.** Brakujący token to pytanie do DS, nie zmienna w aplikacji. Wymiar spoza skali (np. szerokość sidebara 256) to stała komponentu, nie token.
5. **Komponenty spoza listy „zweryfikowane” (sekcja 5) nie są gotowe.** Domyślny wygląd MUI / Angular Material w kolorach DS to nie jest DS. Postępuj według sekcji 6, nie zgaduj.
6. **Otwartych decyzji DS nie rozstrzygaj po cichu** (sekcja 8). Wybierz neutralne rozwiązanie i zapisz je jako odstępstwo (sekcja 6a). `TODO(DS)` bez wpisu w rejestrze jest niedozwolone.
7. **Oglądaj, co budujesz.** Po każdej zmianie ekranu zrób zrzut (Playwright / przeglądarka) w obu motywach, jeśli aplikacja ma tryb ciemny, i porównaj z ramką w Figmie. Kompilacja i testy jednostkowe nie mówią, jak ekran wygląda.

## 2. Podpięcie

Wspólne dla obu frameworków:
- Jeden bundle tokenów: `css/ds.desktop.css` (aplikacje webowe) albo `css/ds.mobile.css` (aplikacje mobilne; to osobne aplikacje, nie responsywny web). Plus `css/typography.css`.
- Tabele: `adapters/agGrid/dsGrid.css` i motyw z `adapters/agGrid/dsGridTheme.ts`.
- Fonty ładuje aplikacja: Plus Jakarta Sans (200–800), JetBrains Mono (kod), Material Icons Round (Angular).

**React:** `<ThemeProvider theme={dsTheme}><CssBaseline />` z `adapters/mui/dsMuiTheme.ts`; przyciski icon-only przez `adapters/mui/DsIconButton.tsx`. Aplikacje z pickerami dat (MUI X): `dsThemeWithPickers` z `adapters/mui/dsMuiPickers.ts` zamiast `dsTheme` oraz `<LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pl">`. **Aplikacja z trybem ciemnym:** `dsThemeWithDark` (z pickerami `dsThemeWithPickersAndDark`), `<ThemeProvider … defaultMode="system">`, `<InitColorSchemeScript attribute="data-ds-theme" />`, przełącznik przez `useColorScheme()`. Szczegóły: `adapters/mui/README.md`.

**Angular:** `@use` na `adapters/angular/_ds-material.scss`, `providers: [provideDsMaterial(), provideDsDates(), provideDsIcons()]` (drugi z `adapters/angular/ds-material-dates.ts`, trzeci z `adapters/angular/ds-icons.ts`, wymaga `@angular/material-date-fns-adapter` i `date-fns`) i dyrektywy z `adapters/angular/ds-material.ts`. **Aplikacja z trybem ciemnym:** `DsColorSchemeService` (`setMode('light' | 'dark' | 'system')`) i skrypt `DS_COLOR_SCHEME_SCRIPT` w `<head>` `index.html`. Angular 22 wymaga Node.js 22.22.3+ albo 24.15+. Szczegóły: `adapters/angular/README.md`.

**Flutter (aplikacje mobilne):** pakiet `adapters/flutter` (`psei_ds`), `MaterialApp(theme: DsTheme.light())`, kolory `context.dsColors`, odstępy `DsShape.spacing*`, style `DsTypography.*`. Wymaga Fluttera 3.47+ i `material_ui` (nie `package:flutter/material.dart`). Komponenty mobilne (M) to w 0.13.x jeszcze widgety aplikacji budowane na tokenach pakietu. Szczegóły: `adapters/flutter/README.md`.

**Przykłady techniczne:** `examples/react/` i `examples/angular/` (ekrany `flights (DS)` i `logBookEntryForm (DS)` z Playground, wspólna rama aplikacji z logo w `shell`, komunikaty w `feedback`, pola wyboru w `choices`). Pokazują, jak podpiąć adaptery, **nie są wzorcem UX**: układ i treść ekranu bierzesz z ramki w Figmie aplikacji, nie z przykładu. Logo: `assets/`.

**Tryb ciemny:** jeden atrybut `data-ds-theme="light" | "dark"` na `<html>`; tokeny `--ds-*` i motyw adaptera przełączają się same. Nie pisz osobnych stylów dla Dark i nie sprawdzaj motywu w komponentach: jeśli coś w Dark wygląda źle, to sprawa tokenu w Figmie (zgłoś, sekcja 6a).

## 3. Nazewnictwo

- Tokeny: `--ds-{ścieżka}`, ukośnik z Figmy zamieniony na myślnik, camelCase bez zmian: `surface/sunken` → `--ds-surface-sunken`, `text/inverseTertiary` → `--ds-text-inverseTertiary`. Ta sama nazwa jest w Figmie w polu Code syntax (Web).
- Nazwy komponentów, właściwości i wartości osi w kodzie trzymaj jak w Figmie (camelCase): `size="extraSmall"`, `dsVariant="soft"`, `dsStyle="dark"`.
- Teksty w UI aplikacji po polsku.

## 4. Reguły projektowe, które dotyczą kodu

**Kolor**
- Jeden kolor interaktywny: `primary`. Hierarchię akcji buduje appearance (filled → outlined → ghost), nie drugi kolor. Najwyżej jeden przycisk filled na sekcję.
- `tertiary` wyłącznie w przycisku filled. `secondary` nie występuje w komponentach. `brand/*` tylko logo, ekran logowania, ilustracje; czerwień marki nigdy obok komponentów i statusów.
- `error` tylko dla akcji destrukcyjnych i błędów. Kolor statusu dobieraj po znaczeniu.

**Powierzchnie**
- Hierarchia: `surface/page` (tło) → `surface/default` (karty, tabele) → `surface/sunken` (tylko wewnątrz białych kontenerów; na tle strony jest niewidoczny).
- Powierzchnia w treści `paper` / `card` / `dialog` ma mniejszy promień (`radius/inset`) niż samodzielna (`radius/card`): token `--ds-radius-surface`. Adaptery robią to same; we własnym kontenerze ustaw `data-ds-nesting="nested"` na jego zawartości. Nie wpisuj promienia ręcznie.
- `paper` (MUI `Paper`, Angular `mat-card appearance="outlined"`) jest nieklikalny; wszystko klikalne to `card`.
- Jedno wyróżnienie treści na ekran. Ciemny sidebar to chrom nawigacji, nie wyróżnienie.

**Stany**
- Hover i pressed to wyłącznie półprzezroczysta nakładka w kolorze treści (8 % / 12 %). Nie zmieniaj tła, obrysu ani koloru tekstu per stan. Bez ripple.
- Zaznaczenie (`selected`) to osobna warstwa pod nakładką (receptura soft), nigdy wartość stanu. Hover nakłada się na zaznaczenie.
- Disabled przycisku i chipa filled: krycie całości 36 %, kolory bez zmian.
- Fokus: globalny pierścień tylko na `:focus-visible` (2 px `--ds-border-focus`, odstęp 2 px; na ciemnym tle `--ds-border-focusOnColor`). Pola formularza pokazują fokus obrysem 2 px `primary/border`.

**Typografia** (od 0.14.0: `display` 32, `h1`–`h6` 24 / 20 / 18 / 16 / 14 / 12, `body/compact` 14)
- Nagłówek według roli: tytuł ekranu `h1`, tytuł okna / paska `h2`, tytuł sekcji w karcie `h3`, duża liczba `display`. Element HTML według struktury strony (MUI `component="h2"`).
- Gęste listy (`listItem` size=small): `body/compact` 14 robi adapter (`<List dense>` / `class="ds-list-small"`).

**Formularze**
- Pola outlined. Rozmiary jak w DS: `medium` = 40 px (domyślny w formularzach), `mediumRaised` = 48, `large` = 56. Uwaga: w MUI `size="medium"` w tym motywie to 40 px, nie 56.
- Etykieta zawsze obowiązkowa; placeholder jej nie zastępuje. Pole wyliczane: `disabled` + helper z wyjaśnieniem.
- Checkbox i radio mają domyślnie kolor `neutral` (nie primary) i rozmiar medium (glif 20, etykieta 12 px); primary dawaj, gdy wybór ma znaczenie wyróżnione. Grupa opcji zawsze z nagłówkiem; błąd walidacji maluje tylko nagłówek i helper, nie kontrolki. Wybór jednej z kilku opcji widocznych naraz: `radioGroup`; przełączanie trybu lub widoku danych: `toggleButtonGroup` (nie do przełączania treści, do tego są zakładki).
- Kontekst tła `data-ds-tone`: `default` (paper, card, dialog), `onPage` (tło strony `surface/page`), `onColor` (ciemne tło). Adaptery ustawiają `default` w paper / card / dialog / menu same, poza nimi obowiązuje `onPage`; atrybut tylko na własnych kontenerach aplikacji (własny biały panel: `data-ds-tone="default"`). Nie używaj `surface/sunken` ani `*/subtle` bezpośrednio na tle strony: zlewają się z nim.
- Kontrolki na ciemnym tle (`surface/inverse`, `primary/dark`): `tone=onColor`, w kodzie atrybut `data-ds-tone="onColor"` na kontenerze (Angular: też `ds-choice-group tone="onColor"`). Sam `color=inverse` zmienia tylko glif, nie etykietę. Tekst na ciemnym tle: `text/inverse*` (w tym `inverseLink`, `inverseError`, `inverseWarning`, `inverseSuccess`; AA na `surface/inverse` i `primary/dark`, nie na `dark/main`).
- Wzór z ekranu `logBook (DS)`: przyciski formularza `size="medium"`, akcja główna filled po prawej, „Anuluj” ghost `dark` po lewej.

**Tabele (AG Grid, oba zespoły)**
- Tylko `dsGridTheme` (gęstość medium) albo `dsGridThemeSmall` (widoki analityczne). Nie stylizuj siatki własnym CSS poza `dsGrid.css`.
- Typ kolumny wybiera się z rodzaju danych: `dsSet` (ograniczony zbiór wartości: statusy, jednostki, znaki rejestracyjne), `dsText`, `dsNumber`, `dsDate`. Typ kolumny wyznacza filtr i wygląd pola filtra.
- Liczby do prawej, cyfry tabelaryczne, jednostka w nagłówku kolumny, nie w komórkach. Sumy przez `pinnedBottomRowData`.
- Gdy kolumny nie mieszczą się w szerokości, tabela przewija się w poziomie (AG Grid): wszystkie kolumny mają stałe szerokości, żadna nie ma `flex`.
- Akcje wiersza wyłącznie icon-only `extraSmall` (24 px, outlined). Jeden sposób filtrowania na tabelę (floating filters albo filtr w nagłówku). Pod tabelą paginacja AG Grid, nie komponent `pagination`.
- Statusy w komórkach: `chip` soft, size small.

**Nawigacja**
- Sidebar: MUI `Drawer variant="permanent"` + `List` / Angular `mat-sidenav mode="side"` + `mat-nav-list`. Jedna pozycja `selected` z `aria-current="page"`. Jeden poziom zagnieżdżenia (`navGroup`: React `DsNavGroup`, Angular `ds-nav-group`; nagłówek grupy tylko rozwija, nie nawiguje; gdy aktywna strona jest w zwiniętej grupie, przekaż `active`). Tytuły sekcji: `navSubheader` (MUI `ListSubheader`, Angular `div matSubheader`), lista pod nim z `aria-labelledby`.
- Wiersz listy w treści (`listItem`) to `ListItem` / `<ListItem disablePadding><ListItemButton>`; `ListItemButton` bezpośrednio w `List` to pozycja nawigacji (`navItem`). W Angularze `mat-list` / `mat-action-list` / `mat-selection-list` to `listItem`, `mat-nav-list` to nawigacja.
- Linki: samodzielny odnośnik (np. „Zobacz szczegóły”, link zewnętrzny) to `link` (`DsLink` / `a dsLink`): bez podkreślenia, podkreślenie w hover. Link w akapicie tekstu i w komórce tabeli (`tableLink`) jest podkreślony zawsze: MUI `<Link underline="always">` (motyw od 0.14.0 ma domyślnie `underline="hover"`), Angular `a.ds-link`.
- Zakładka otwierająca menu (`tab` iconEnd): MUI `<Tab icon={…} iconPosition="end" aria-haspopup="menu" />` + `Menu`; Angular `a mat-tab-link [matMenuTriggerFor]` z `mat-icon` po etykiecie.
- Breadcrumbs: ostatni element to bieżąca strona, nieklikalny. Od 6 poziomów zwijanie do [pierwszy › … › bieżący] (MUI `maxItems={5}`, Angular `ds-breadcrumbs`).

**Daty i godziny** (jeden format w całym systemie, nie per aplikacja)
- Data: DD.MM.RRRR (27.10.2026). Godzina: GG:MM, zegar 24-godzinny. Data z godziną: „DD.MM.RRRR, GG:MM”. Precyzję pola (data / data z godziną / godzina) dobierasz do danych.
- Nie wpisuj formatów w ekranach. React: domyślne formaty z `dsMuiPickers.ts` (`DS_DATE_FORMAT` itd.); Angular: `provideDsDates()`; tabele: kolumna `type: 'dsDate'` albo `dsFormatDate` / `dsFormatDateTime` z `dsGridTheme.ts`.
- ISO (RRRR-MM-DD) tylko w warstwie technicznej: API, eksport, logi.
- Pola z „(UTC)” w etykiecie pracują w UTC: MUI X `timezone="UTC"` (dayjs z pluginami `utc` i `timezone`); w Angularze adapter dat działa w czasie lokalnym, więc wartość UTC przeliczaj przy zapisie i odczycie (np. adapter Luxon z `useUtc: true` dla tego formularza).

**Komunikaty**
- `alert`: komunikat w treści ekranu, zostaje do końca sytuacji. Domyślnie soft (tint na białej podkładce z obrysem w kolorze severity); filled tylko dla krytycznych. Rząd przycisków (w terenie i na dotyku) pod treścią na pełną szerokość: React `DsAlertActions`, Angular `[dsAlertActions]`; przyciski outlined medium w kolorze severity (w filled: `inverse`).
- `snackbar`: krótki wynik akcji, znika po 4–6 s, najwyżej jedna akcja (np. „Cofnij”). Nie dla błędów wymagających reakcji (to `alert`).
- `dialog`: decyzja blokująca. Akcja główna filled po prawej, druga ghost obok; akcja destrukcyjna `error`. Escape zamyka bez decyzji.

**Ikony:** Material Icons, wariant Rounded (Outlined tylko gdy ikona musi odróżniać się od kolorowego tła). Rozmiary 16 / 20 / 24 / 40. Ikony własne PSEI (`psei:*`, np. `psei:round-helicopter`): React `adapters/mui/dsIcons.tsx` (`<PseiRoundHelicopterIcon />`), Angular `provideDsIcons()` z `adapters/angular/ds-icons.ts` i `<mat-icon svgIcon="psei:round-helicopter">`. Nie rysuj ich z SVG w ekranie.

## 5. Pokrycie komponentów

Kolumna „Figma” to identyfikator węzła zestawu komponentu, „Spec” to identyfikator dokumentacji na stronie 📖 Guidelines.

### Zweryfikowane z Figmą (gotowe w obu adapterach)

| Komponent | Figma | Spec | React (MUI) | Angular |
|---|---|---|---|---|
| `button` | 1400:4509 | 2387:962 | `Button` (contained / outlined / text); icon-only `DsIconButton` | `mat-flat-button` / `mat-stroked-button` / `mat-button` + `dsButton` |
| `chip` | 1115:204 | 2387:1660 | `Chip variant="filled / soft / outlined"` | `mat-chip dsChip` |
| `textField` | 498:579 | 2387:1065 | `TextField` | `mat-form-field dsField` + `matInput` |
| `textFieldMultiline` | 498:1350 | 2387:1118 | `TextField multiline rows size="large"` | `textarea matInput` w `dsField dsSize="large"` |
| `select` | 764:6903 | 2387:1150 | `TextField select` + `MenuItem` | `mat-select` w `mat-form-field dsField` |
| `switch` | 1621:4504 | 2387:1557 | `Switch` | `mat-slide-toggle` |
| `switchWithLabel` | 1621:4577 | 2387:1586 | `FormControlLabel` + `Switch` | `mat-slide-toggle` z tekstem |
| `divider` | 1703:11 | 2387:896 | `Divider` | `mat-divider` |
| `paper` | 414:11 | 2387:1905 | `Paper` (elevation 0 = level0) | `mat-card appearance="outlined"` |
| `sidebar` | 2198:999 | 2387:344 | `Drawer variant="permanent"` | `mat-sidenav mode="side"` |
| `navItem` | 1270:18 | 2387:237 | `ListItemButton` | `a mat-list-item [activated]` |
| `breadcrumbs` | 1194:8955 | 2387:85 | `Breadcrumbs` | `ds-breadcrumbs` |
| `breadcrumbItem` | 1131:8756 | 2387:47 | `Link` / tekst z `aria-current` | w `ds-breadcrumbs` |
| `checkbox` | 800:20767 | 2387:1213 | `Checkbox` (domyślnie `color="neutral"`, `size="medium"`; `size="large"`) | `mat-checkbox dsChoice` (`dsColor`, `dsSize`) |
| `checkboxWithLabel` | 805:3624 | 2387:1271 | `FormControlLabel` + `Checkbox` (etykieta skaluje się z rozmiarem) | `mat-checkbox dsChoice` z tekstem |
| `checkboxGroup` | 822:5625 | 2387:1318 | `FormControl` + `FormLabel` + `FormGroup` + `FormHelperText` (`error` na `FormControl`) | `ds-choice-group label helper state` |
| `radio` | 808:4110 | 2387:1355 | `Radio` (domyślnie neutral, medium) | `mat-radio-button dsChoice` |
| `radioWithLabel` | 808:4938 | 2387:1410 | `FormControlLabel` + `Radio` | `mat-radio-button dsChoice` z tekstem |
| `radioGroup` | 822:5773 | 2387:1457 | `FormControl` + `FormLabel` + `RadioGroup` + `FormHelperText` | `ds-choice-group` + `mat-radio-group` |
| `toggleButton` | 1344:3107 | 2387:1494 | `ToggleButton`; iconStyle: `<Ikona color="success" />` | `mat-button-toggle`; iconStyle: `mat-icon class="ds-icon-success"` |
| `toggleButtonGroup` | 1344:4277 | 2387:1528 | `ToggleButtonGroup` (domyślnie `size="small"`, `exclusive`); tone z kontekstu tła | `mat-button-toggle-group dsToggleGroup dsSize`; tone z kontekstu tła |
| `alert` | 1625:294 | 2387:2062 | `Alert` (`standard` = soft, `filled`, `outlined`) + `AlertTitle`; rząd przycisków: `DsAlertActions` | `ds-alert` (komponent własny) + `[dsAlertActions]` |
| `snackbar` | 1625:295 | 2387:2090 | `Snackbar` (akcja: `Button color="inverse" variant="text" size="small"`) | `MatSnackBar` |
| `dialog` | 1628:153 | 2387:2107 | `Dialog` + `DialogTitle`, `DialogContent(Text)`, `DialogActions` | `MatDialog` + `mat-dialog-title`, `mat-dialog-content`, `mat-dialog-actions` |
| `scrim` | 1628:154 | brak | `Backdrop` (`--ds-scrim`, automatycznie pod dialogiem) | `.cdk-overlay-dark-backdrop` (`--ds-scrim`, automatycznie) |
| `navSubheader` | 2198:691 | 2387:280 | `ListSubheader` w `List` (bez sticky; w `Drawer` kolor `text/inverseSecondary`) | `div matSubheader` w `mat-nav-list` |
| `navGroup` | 2198:814 | 2387:309 | `DsNavGroup` (`ListItemButton` + `Collapse`, `aria-expanded`); dzieci `ListItemButton` bez ikony | `ds-nav-group` (`cdk-accordion`); dzieci `a mat-list-item` bez ikony |
| `breadcrumbCollapsed` | 1222:39 | 2387:124 | automatycznie w `Breadcrumbs` (`maxItems={5}`) | automatycznie w `ds-breadcrumbs` |
| `datePicker` (+ `dateCalendar`, `pickerDay`, `pickerPeriod`) | 2752:22971 (2751:22099, 2750:4530, 2750:4579) | 2755:6 | `DatePicker` z `dsThemeWithPickers` (kalendarz 304, widoki year / month / day, 4 kolumny, skróty pn–nd) | `matInput` + `mat-datepicker` (`provideDsDates`) |
| `tabs` / `tab` | 1622:503 / 1622:436 | 2387:512 / 2387:493 | `Tabs` + `Tab` (`variant="fullWidth"` = layout fixed, `"scrollable"` = scrollable; ikona: `icon` + `iconPosition="start"`; iconEnd: `iconPosition="end"`) | `mat-tab-group` / `mat-tab-nav-bar` (domyślnie fixed; scrollable: `mat-stretch-tabs="false" mat-align-tabs="start"`; ikona w `ng-template mat-tab-label`) |
| `timePicker` | 2752:24014 | 2755:57 | `TimePicker` z `dsThemeWithPickers` (jedna lista co 30 min, szerokość pola, bez przycisków akcji) | `matInput` + `mat-timepicker` (co 30 min z `provideDsDates`; `interval="15m"` na pickerze) |
| `menu` / `menuList` / `menuItem` | 690:5465 / 690:5332 / 690:3463 | 2387:215 / 2387:193 / 2387:159 | `Menu` + `MenuItem` (`level3`, `radius/card`, lista bez paddingu, pozycja 40 px, padding spacing/2); small 32: `MenuItem dense` albo `MenuList dense` | `mat-menu` + `mat-menu-item`; small: `class="ds-menu-small"` na `mat-menu` |
| `card` | 1969:111 | 2387:2020 | `Card` (obrys, `level0`); klikalna: `CardActionArea` w środku; ton highlight: `Card variant="highlight"` | `mat-card dsCard` (`dsTone="highlight"`); klikalna: `class="ds-card-action"` na elemencie akcji |
| `tooltip` | 2639:10514 | 2652:10518 | `Tooltip` (`surface/inverse`, labelMedium, do 300 px); na kolorowym tle: `classes={{ tooltip: 'DsTooltip-onColor' }}`; strzałka: `arrow` | `matTooltip`; na kolorowym tle `matTooltipClass="ds-tooltip-onColor"`, strzałka `ds-tooltip-arrow` |
| `pagination` / `paginationItem` | 1373:4503 / 1373:518 | 2387:419 / 2387:390 | `Pagination` (`showFirstButton showLastButton`; `size="small"` 32, domyślnie 40, `"large"` 48) | `ds-pagination [count] [(page)]` (`dsSize`) |
| `badge` | 1686:82 | 2387:1771 | `Badge` (domyślnie `color="error"`; kropka `variant="dot"`; „99+” automatycznie) | `matBadge` + `dsBadge` (`dsColor`); kropka `matBadge="•" matBadgeSize="small"`; „99+” podaje aplikacja; opis: `matBadgeDescription` |
| `avatar` | 1624:76 | 2387:1725 | `DsAvatar` z `adapters/mui/DsAvatar.tsx` (`name`, `src`, `icon`, `size`, `shape`, `badge`, `decorative`) | `ds-avatar` (te same wejścia) |
| `linearProgress` | 1625:19 | 2387:2049 | `LinearProgress` (`variant="determinate" value` albo indeterminate) | `mat-progress-bar` (`mode="determinate" [value]` albo `"indeterminate"`) |
| `keyValueRow` | 1869:74 | 2387:1793 | `DsKeyValueList` + `DsKeyValueRow` z `adapters/mui/DsKeyValue.tsx` (pusta wartość → „Brak”) | `dl.ds-key-value` + `div dsKeyValueRow label value` |
| `tableOverlay` | 2098:252 | 2387:1839 | AG Grid `overlayComponent={DsGridOverlay}`; błąd: `activeOverlay={DsGridErrorOverlay}` (`adapters/agGrid/dsGridOverlay.ts`) | to samo: `[overlayComponent]`, `[activeOverlay]` |
| `listItem` | 1624:405 | 2387:1747 | `ListItem` (statyczny) albo `<ListItem disablePadding><ListItemButton>` (klikalny); lines: twoLine = `ListItemText secondary`, threeLine = `className="DsListItem-threeLine"` na `ListItem`; `divider` wcięty 16; size=small: `<List dense>` | `mat-list` / `mat-action-list` / `mat-selection-list` + `mat-list-item` (`lines="2"`, `"3"`); divider: `class="ds-list-divider"`; size=small: `class="ds-list-small"` na liście |
| `link` | 460:265 | 2387:6 | `DsLink` z `adapters/mui/DsLink.tsx` (`dsStyle`, `iconStart`, `iconEnd`, `external`, `disabled`, `loading`); podkreślenie w hover | `a dsLink` (te same wejścia; ikony jako nazwy Material Icons); podkreślenie w hover |
| `tableSetFilterMenu` / `tableConditionFilterMenu` | 2098:253 / 2446:803 | 2387:1839 | AG Grid + `dsGridTheme` + `dsGrid.css` (240 px, padding spacing/2, pola 32, obrys `border/default`, `level2`) | to samo |
| `table` i części: `tableHeaderRow` 2092:164, `tableHeaderCell` 2126:12926, `tableHeaderLabel` 2091:224, `tableFloatingFilterRow` 2135:286, `tableFloatingFilterCell` 2135:285, `tableRow` 2092:146, `tableSummaryRow` 2092:147, `tableCell` 2091:91, `tableLink` 2098:231, `tablePagination` 2098:302 | 2092:197 | 2387:1839 | AG Grid + `dsGridTheme` | AG Grid + `dsGridTheme` |

### Niezweryfikowane (postępuj według sekcji 6)

`bottomSheet` i `appBar` to wzorce aplikacji mobilnych (Spec: górny pasek ekranu mobilnego), w aplikacjach desktopowych ich nie używaj.

| Komponent | Figma | Spec |
|---|---|---|
| `bottomSheet` | 1628:155 | 2387:2130 |
| `appBar` | 1687:28671 | 2387:1967 |
| `scrollbar` | 2112:12907 | brak; celowo: w kodzie paski natywne |

**Tylko mobile (osobne aplikacje, `ds.mobile.css`), bez odpowiedników w MUI i Angular Material, czyli komponenty własne:** `fieldCard` 1867:4403 (Spec 2387:1602), `photoTile` 1866:4316 (2387:1638), `requestCard` 1869:117 (2387:1815), `stepProgress` 1868:426 (2387:531), `bottomDock` 1936:12119 (2387:468), `bottomDockItem` 1868:440 (2387:442), `heroBanner` 1870:100 (2387:1994).

## 6. Komponent niezweryfikowany: procedura

1. **Przeczytaj Spec** przez Figma MCP: `use_figma` z kodem `return (await figma.spec.getContent({ specNodeId: '<Spec>' })).markdown`. Spec opisuje anatomię, tokeny, stany i mapowanie na kod.
2. **Sprawdź komponent:** `get_design_context` albo `get_screenshot` z `fileKey: 9QacDwhimRKFB3KenbBS3G` i `nodeId` z tabeli. Wymiary, paddingi, odstępy i style tekstu bierz z wariantów, nie z domysłu; każda wartość ma odpowiednik w tokenach.
3. **Zaimplementuj jako nadpisanie motywu**, nie jako style w ekranie: w React `components.Mui…` w lokalnym rozszerzeniu motywu (`createTheme(dsTheme, { components: {…} })`), w Angularze mixiny `mat.*-overrides` w lokalnym pliku SCSS. Plik lokalny: `src/ds-overrides/` z nagłówkiem `// DO PRZENIESIENIA DO psei-ds: <komponent>` i wpisem w rejestrze odstępstw (sekcja 6a).
4. **Porównaj z Figmą** na zrzucie ekranu (stan enabled, hover, disabled; fokus przez klawiaturę).
5. **Zgłoś** nadpisanie właścicielowi DS, żeby trafiło do adaptera dla obu frameworków.

Brak dostępu do Figma MCP: zatrzymaj się i zapytaj. Nie buduj komponentu z pamięci MUI / Angular Material.

## 6a. Odstępstwa od DS (legalna droga wyjścia)

Paczka jest tylko do odczytu, ale aplikacja nie może czekać na każde wydanie. Odstępstwo jest dozwolone, jeśli jest jawne:

1. **Jedno miejsce w kodzie:** jeden katalog, np. `src/ds-overrides/` (nazwa wpisana w nagłówku rejestru; React: rozszerzenie motywu `createTheme(dsTheme, { components: {…} })` i lokalne komponenty; Angular: SCSS z mixinami `mat.*-overrides` ładowany po `_ds-material.scss`). Nigdzie indziej żadnych nadpisań, hexów ani px w ekranach.
2. **Wpis w rejestrze odstępstw** (`docs/ds-odstepstwa.md` w repozytorium aplikacji): co, dlaczego, link do wpisu na stronie 📝 DS Gaps w Figmie aplikacji, właściciel, termin = wersja paczki, która ma to przejąć.
3. **Komentarz przy kodzie** z nazwą wiersza rejestru (`// ds-odstepstwa: metricCard`).
4. **Przy aktualizacji paczki:** przejrzyj rejestr i usuń to, co paczka już ma.

Odstępstwo bez wpisu w rejestrze to błąd, nie skrót. Brak dostępu do Figmy (sekcja 6) to jedyna sytuacja, w której się zatrzymujesz i pytasz.

## 7. Znane różnice adapterów względem Figmy

- Pola liczbowe mają natywny stepper przeglądarki zamiast strzałek z Figmy.
- `linearProgress` w Angularze: pasek ma zaokrąglony tylko lewy koniec (Angular Material skaluje pasek transformacją, więc promień prawego końca by się zniekształcił). W MUI oba końce jak w Figmie.
- Menu filtrów AG Grid: szerokość 240 jak w Figmie; długie wartości Set Filter są ucinane wielokropkiem. Wyszukiwarka Set Filter ma tekst od 36 px (Figma 32).
- `tableOverlay`: przy `loading` i przy błędzie AG Grid przyciemnia siatkę pod komunikatem (nakładka modalna AG Grid); Figma pokazuje sam komunikat.
- Pickery dat (`datePicker`, `timePicker`): kalendarz i lista godzin wyglądają jak w Figmie. Różnice bibliotek: w MUI widok lat przewija listę zamiast stronicować po 24, a w widoku miesięcy nagłówek pokazuje „listopad 2026” zamiast „2026”. Nie ma `dateTimePicker` (data z godziną = dwa pola obok siebie) ani zakresu dat (dwa pola „Od” / „Do”).
- MUI X 9 rysuje pole pickera własnym komponentem (`PickersTextField`), nie `TextField`: style daje `dsThemeWithPickers`. Nie podstawiaj zwykłego `TextField` i nie stylizuj pola pickera lokalnie.
- Logo `pse_logo` (znak podstawowy) jest w `assets/`: `pseLogo.white.svg` na ciemnym tle (sidebar w jasnym motywie), `pseLogo.default.svg` na jasnym (także sidebar w trybie Dark, bo `surface/inverse` jest wtedy jasne; przykład w `shell`). Wysokość w sidebarze 48 px, szerokość automatyczna; nie zmieniaj kolorów ani proporcji, to znak z Systemu Identyfikacji Wizualnej. Inne warianty (godło, spółki zależne) są w bibliotece PSE w Figmie.
- Sidebar ma wysokość okna (`Drawer permanent` / `mat-sidenav`), a nie wysokość całej strony.
- AG Grid 36 renderuje numer strony w paginacji jako pole do wpisania; `dsGrid.css` nadaje mu wygląd tekstu.
- **Tryb Dark, wartości do decyzji w Figmie** (kod jest z nimi zgodny, nie poprawiaj lokalnie bez wpisu w rejestrze): elementy `inverse` / `tone=onColor` na jasnym w Dark `surface/inverse` (np. akcja snackbara) z za małym kontrastem.
- `sidebar` zwinięty (`collapsed=true`, `showToggle`) jest w Figmie, w adapterach jeszcze nie.
- Ikony menu kolumny (⋮) w nagłówkach tabel: `tableSpec` mówi, że przy floating filters są włączone, ekran `flights (DS)` ich nie ma. Do rozstrzygnięcia przed 1.0; na razie zostaw domyślnie.

## 8. Otwarte decyzje DS (nie rozstrzygaj w kodzie)

- **Tryb ciemny:** istnieje od 0.14.0 (web). Przełącznik dodawaj tylko, gdy aplikacja go wymaga. Flutter: tylko jasny.
- **Wykresy:** brak tokenów i zasad w DS (0.16.0). Kolory serii jako odstępstwo (sekcja 6a), nie z `--ds-alias-*`.
- **Nazwy tokenów (`codeSyntax`)** czekają na potwierdzenie obu zespołów przed 1.0.
- **Responsywna skala nagłówków** (`headingSize/h1–h4` w Platform) jeszcze nie istnieje.
- **Wymiary w px czy rem:** na razie px.

## 9. Gdzie szukać więcej

- Brief DS (konwencje, reguły decyzyjne, kontrakt z kodem): Spec `2388:7` w Figmie.
- Specs komponentów: strona 📖 Guidelines, `{nazwa}Spec`, identyfikatory w sekcji 5.
- Ekrany odtworzone w przykładach: strona ⚒️ Playground, `flights (DS)`, `logBookEntryForm (DS)`, `logBookList (DS)` (tabela 12 kolumn w gęstości small, przewijana w poziomie), `App Screens (DS)`. To makiety techniczne, nie wzorzec UX.
- Adaptery: `adapters/*/README.md`. Tokeny i decyzje eksportu: `README.md` w katalogu głównym paczki.
