# Adapter MUI 0.14.0

Motyw `dsTheme` i komponent `DsIconButton` dla zespołu React. Zbudowane z komponentów w Figmie (Specs i odczyt wymiarów, paddingów, odstępów, stylów tekstu i tokenów), nie tylko z tokenów. Przetestowane na `@mui/material` 9.5.0 i React 19.3: kompilacja na oficjalnych typach, odtworzenie ekranów z Playground (`flights (DS)`, `logBook (DS)`, komunikaty, pola wyboru) i test kontraktu (pomiary wymiarów i kolorów komponentów względem Figmy, także w stanie hover). Od 0.14.0 każdy pomiar koloru także w trybie Dark. Podglądy: `preview.flights.png`, `preview.logbook.png` i `preview.*.dark.png`; kod w `examples/react/` (wspólna rama aplikacji w `examples/react/shell.tsx`).

## Podpięcie

```tsx
import 'psei-ds/css/ds.desktop.css'; // aplikacja mobilna: ds.mobile.css
import { ThemeProvider, CssBaseline } from '@mui/material';
import { dsTheme } from './dsMuiTheme';

<ThemeProvider theme={dsTheme}><CssBaseline /><App /></ThemeProvider>
```

Font Plus Jakarta Sans (200–800) musi być załadowany przez aplikację.

## Tryb ciemny (od 0.14.0)

Trzy motywy, ten sam zestaw nadpisań komponentów:

| Eksport | Kiedy |
|---|---|
| `dsTheme` | aplikacja tylko w jasnym motywie. Zachowuje się jak w 0.13.x: bez `colorSchemes`, ustawienia systemu nic nie zmieniają |
| `dsThemeWithDark` | aplikacja z jasnym i ciemnym motywem |
| `dsThemeWithPickersAndDark` (`dsMuiPickers.ts`) | to samo z pickerami MUI X; własne rozszerzenie: `createTheme(withDsDark({ ...dsThemeOptions, components: { … } }))` |

```tsx
import { ThemeProvider, CssBaseline, useColorScheme } from '@mui/material';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { dsThemeWithDark } from './dsMuiTheme';

// w index.html albo przed <App /> (SSR / pierwszy render): ustawia atrybut przed malowaniem, bez mignięcia jasnego motywu
<InitColorSchemeScript attribute="data-ds-theme" defaultMode="system" />
<ThemeProvider theme={dsThemeWithDark} defaultMode="system"><CssBaseline /><App /></ThemeProvider>

// przełącznik (bez przeładowania; MUI zapamiętuje wybór w localStorage)
const { mode, setMode } = useColorScheme();   // mode: 'system' | 'light' | 'dark'
<IconButton onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')} />
```

- **Jeden atrybut na `<html>`: `data-ds-theme="light" | "dark"`.** MUI ustawia go sam (`colorSchemeSelector: 'data-ds-theme'`), a ten sam atrybut przełącza tokeny `--ds-*` w `ds.desktop.css` / `ds.mobile.css`. Nie trzeba niczego synchronizować.
- **`defaultMode` ustaw świadomie.** Domyślny tryb MUI przy `colorSchemes` to `'system'`. BMAPP: `"system"` (decyzja z 16.12.2026). Aplikacja, która ma Dark tylko jako opcję: `"light"`.
- **Dlaczego `colorSchemes`, a nie fabryka `createDsTheme(mode)`:** przełączenie to tylko zmiana atrybutu i zmiennych CSS, bez nowego obiektu motywu i bez ponownego renderu całego drzewa. MUI daje od ręki tryb „zgodnie z systemem” z nasłuchem zmian, zapamiętanie wyboru i skrypt bez mignięcia. Fabryka wymagałaby własnego kodu dla każdej z tych rzeczy.
- **Paleta Dark** (`dsColorsDark`) jest generowana z tokenów w trybie Dark, tak jak jasna. Komponenty i tak biorą kolory z `var(--ds-*)`, paleta jest dla kolorów pochodnych MUI. W ciemnym `Paper` nie ma białej nakładki MUI (`overlays: none`).
- Część ekranu w innym motywie (np. podgląd): `data-ds-theme="dark"` na kontenerze przełącza tokeny `--ds-*` (blok w CSS deklaruje je ponownie). Paleta MUI w tym kontenerze zostaje jak na `<html>`, więc to tylko dla treści na tokenach.

## Mapowanie DS → MUI

| DS (Figma) | MUI |
|---|---|
| `button` appearance filled / outlined / ghost | `Button variant="contained" / "outlined" / "text"` |
| `button` style primary, tertiary, dark, inverse, error, success, info, warning | `color="…"` (tertiary, dark, inverse jako rozszerzenia palety) |
| `button` size small (domyślny) / medium / large | `size="small" / "medium" / "large"`; domyślnie small, jak w Figmie |
| `button label=off` (icon-only, okrąg) | `<DsIconButton icon={…} aria-label="…" />`, size extraSmall / small / medium / large |
| `button size=extraSmall` (akcje wiersza) | `<DsIconButton size="extraSmall" />`: extraSmall istnieje tylko jako icon-only |
| `button` style=inverse, appearance=filled | jedyny przycisk z cieniem: `elevation/level1`, hover `level2`, disabled bez cienia (w `dsTheme`; `DsIconButton` dziedziczy) |
| `chip` variant filled / soft / outlined | `Chip variant="filled" / "soft" / "outlined"` (soft jako rozszerzenie; soft poza inverse ma nieprzezroczystą podkładkę `surface/default` pod tintem, więc wygląda tak samo na każdym tle) |
| `chip` color neutral, inverse, dark | `color="neutral"` itd.; MUI `default` = neutral |
| `chip` size medium / small | `size="medium" / "small"` |
| `sidebar` tone=onColor (collapsed=false) | `Drawer variant="permanent"` (szerokość 256) + `List` |
| `navItem` (w sidebarze tone=onColor) | `ListItemButton` z `ListItemIcon` i `ListItemText`; `selected` = bieżąca pozycja |
| `navItem` tone=default (poza sidebarem) | `ListItemButton` poza `Drawer permanent` |
| `navSubheader` | `ListSubheader` w `List` (`disableSticky` domyślnie); listę pod tytułem powiąż przez `aria-labelledby` |
| `navGroup` | `<DsNavGroup label icon active defaultExpanded>` z `adapters/mui/DsNavGroup.tsx`: nagłówek `ListItemButton` z chevronem i `aria-expanded`, dzieci w `Collapse` (wcięcie do etykiety nagłówka robi motyw) |
| `tabs` layout fixed / scrollable, `tab` | `Tabs variant="fullWidth" / "scrollable"` + `Tab`: bez tła, linia `border/subtle`, wskaźnik 2 px wcięty 12 px, etykieta `labelLarge` bez wielkich liter, `text/secondary` → zaznaczona `primary/dark`, disabled `text/disabled`; ikona `icon` + `iconPosition="start"` (20 px). Przy przepełnieniu scrollable MUI pokazuje strzałki (jak Angular) |
| `tab` iconEnd (zakładka z menu, od 0.14.0) | `<Tab label="Zespoły" icon={<ExpandMoreIcon />} iconPosition="end" aria-haspopup="menu" aria-expanded={open} onClick={…} />` + `Menu` zakotwiczone w zakładce; ikona 20 px, 8 px od etykiety (zmierzone) |
| `breadcrumbCollapsed` | przycisk „…” w `Breadcrumbs` (od 6 poziomów, `maxItems={5}`), styl w `dsTheme`, etykieta „Pokaż pełną ścieżkę” |
| `menu` / `menuList` / `menuItem` | `Menu` + `MenuItem`: papier `level3`, `radius/card`, lista bez paddingu i odstępów, pozycja 40 px z paddingiem spacing/2, selected `primary/opacity/12` + `primary/dark`. Wariant small (32 px, bodySmall, ikona 20): `MenuItem dense` albo `MenuList dense`. Ta sama pozycja obsługuje listę `select` i `timePicker` |
| `card` tone default / highlight | `Card` (obrys `border/default`, `level0`); `Card variant="highlight"` = `primary/dark` + `text/inverse` bez obrysu. Klikalna karta: `CardActionArea` w środku (nakładka 8 / 12 %, fokus obrysem całej karty) |
| `tooltip` | `Tooltip` (`surface/inverse`, `borderRadius/sm`, padding 4 × 8, labelMedium, do 300 px). Na kolorowym tle: `classes={{ tooltip: 'DsTooltip-onColor' }}`; strzałka: `arrow` |
| `pagination` / `paginationItem` | `Pagination showFirstButton showLastButton` (`size="small"` 32, domyślnie 40, `"large"` 48); pozycje okrągłe, selected `primary/opacity/12` + `primary/dark`; ikony pierwszej i ostatniej strony = `keyboard_double_arrow_left / right` (jak w Figmie, w motywie) |
| `badge` type dot / count, color | `Badge` (domyślnie `color="error"`; `variant="dot"` 8 px; licznik 16 px, „99+” powyżej 99); pierścień 2 px `surface/default`; `color="neutral"` jako rozszerzenie |
| `avatar` size, type, shape, badge | `<DsAvatar name src icon size shape badge badgeLabel decorative>` z `adapters/mui/DsAvatar.tsx`: rozmiary 24–56 (`size/control/*`), fallback zdjęcie → inicjały → ikona `person`, badge kropka w prawym dolnym rogu |
| `linearProgress` value / indeterminate | `LinearProgress variant="determinate" value={…}` albo bez `variant`: tor `primary/opacity/12`, 4 px, `borderRadius/full` |
| `keyValueRow` muted | `<DsKeyValueList>` + `<DsKeyValueRow label value>` z `adapters/mui/DsKeyValue.tsx` (dl / dt / dd; pusta wartość → „Brak” w `text/tertiary`; linia nad wierszem oprócz pierwszego) |
| `link` style, iconStart, iconEnd, state | `<DsLink dsStyle iconStart iconEnd external disabled loading>` z `adapters/mui/DsLink.tsx`: button/small, `{style}/main` → hover `{style}/solid/hover`; od 0.14.0 bez podkreślenia, podkreślenie w hover i przy fokusie z klawiatury; `external` = `open_in_new` + nowa karta |
| `tableLink`, link w akapicie | `<Link underline="always">` (`text/link`, podkreślony zawsze). **Od 0.14.0 motyw ustawia `MuiLink` `underline="hover"`**, więc zwykły `Link` bez propsa nie jest już podkreślony |
| `textField` appearance=outlined, size extraSmall / small / medium / mediumRaised / large | `TextField size="…"`: nazwy jak w DS, domyślnie medium (40 px); w MUI „medium” to 56 px, tu nie |
| `textField` etykieta (labelMedium 12 px) | w pustym polu w środku, po wpisaniu w wycięciu obrysu; extraSmall i small nad polem |
| `textField` helper | `helperText` |
| `select` | `TextField select` + `MenuItem` (menuSize=medium, 40 px) |
| `textFieldMultiline` rows=4, resize=fixed | `TextField multiline rows={4} size="large"` |
| `switch` / `switchWithLabel` size small / medium / large | `Switch size="…"` (large jako rozszerzenie) / `FormControlLabel control={<Switch />}` |
| `paper elevation=level0` | `Paper` (domyślnie elevation 0 = obrys `border/default`, na mobile cień) |
| kolekcja Nesting (tryb nested w slotach `paper`, `card`, `dialog`) | automatycznie: każdy `Paper` (też `Card`, papier `Dialog`) ustawia `--ds-radius-surface: var(--ds-radius-inset)` na zagnieżdżonych `Paper`, nie na sobie. Własny kontener: `data-ds-nesting="nested"` na jego zawartości |
| `listItem` size=small (od 0.14.0) | `<List dense>` (wszystkie wiersze) albo `<ListItem dense>` / `<ListItemButton dense>`: 40 / 56 / 72, padding pionowy spacing/1 (threeLine spacing/2), headline `body/compact` 14. Domyślny medium bez zmian |
| `listItem` lines, selected, divider | Statyczny wiersz: `ListItem`; klikalny: `<ListItem disablePadding><ListItemButton>` (`ListItemButton` bezpośrednio w `List` to `navItem`). Padding spacing/2 × spacing/4, odstęp spacing/4, min. 48; twoLine (z `secondary`) 64; threeLine: `className="DsListItem-threeLine"` na `ListItem` (88, padding spacing/3); zawsze wyśrodkowany, headline się zawija. Headline body/medium `text/primary`, supportingText body/small `text/secondary`, ikony `text/secondary`. `selected` = sama warstwa `primary/opacity/12`, disabled = krycie `opacity/36`. `divider` wcięty 16 od lewej, `border/default`. `headlineMeta` = element po prawej stronie kolumny tekstu, wyrównany do pierwszej linii |
| `divider` emphasis=subtle | `Divider` (`palette.divider` = `border/subtle`) |
| `checkbox` / `radio` color, size small / medium / large | `Checkbox` / `Radio` (`color` domyślnie `neutral`, `size` domyślnie `medium`; `large` jako rozszerzenie); glify Material Rounded |
| `checkboxWithLabel` / `radioWithLabel` labelPlacement | `FormControlLabel` (`labelPlacement="end"` domyślnie); etykieta 10 / 12 / 14 px zależnie od rozmiaru kontrolki |
| `checkboxGroup` / `radioGroup` state enabled / error / disabled | `FormControl` (`error`, `disabled`) + `FormLabel` + `FormGroup` / `RadioGroup` + `FormHelperText` |
| `tone` default / onColor (`checkboxWithLabel`, `radioWithLabel`, `switchWithLabel`, `checkboxGroup`, `radioGroup`, `switch`) | atrybut `data-ds-tone="onColor"` na kontenerze (np. `<FormControl data-ds-tone="onColor">`, sidebar, baner): pod nim etykiety `text/inverse`, nagłówek grupy `text/inverse`, helper `text/inverseSecondary`, błąd `text/inverseError`, disabled `text/inverseDisabled`; checkbox i radio jak `color="inverse"`; switch: tor on `inverse/main`, kciuk `inverse/contrastText` w obu stanach |
| `toggleButtonGroup` size small / medium / large | `ToggleButtonGroup` (domyślnie `small`, `exclusive`; `large` jako rozszerzenie) + `ToggleButton` |
| `toggleButton` iconStyle success / warning / error (od 0.14.0) | kolor na ikonie: `<ToggleButton value="g"><CheckCircleIcon color="success" />Zielony</ToggleButton>`; kolor zostaje przy zaznaczeniu, disabled = `text/disabled` (motyw). Zawsze z etykietą, nigdy sam kolor |
| `toggleButtonGroup` tone default / onPage | automatycznie z kontekstu tła: w `Paper` (też `Card`, `Dialog`, `Menu`) tor `surface/sunken` + kciuk `surface/raised` z `elevation/level1` (od 0.14.0; w jasnym biały jak dotąd); poza nimi (tło strony) tor `surface/default` z obrysem `border/default` + kciuk soft `primary/subtle` (od 0.14.0, było `primary/opacity/12`). Własny kontener: `data-ds-tone="default"` albo `"onPage"` (reguły w `MuiCssBaseline`, wymagany `<CssBaseline />`). Mechanizm: zmienne `--ds-ctx-*` (wewnętrzne adaptera, dziedziczone, wygrywa najbliższy przodek) |
| `alert` variant soft / filled / outlined | `Alert variant="standard" / "filled" / "outlined"` + `AlertTitle`; ikony severity Rounded, zamknięcie przez `onClose`. Soft = podkładka `surface/default` + tint + obrys `{severity}/border`. Promień `radius/surface`: samodzielny `radius/card`, w `Paper` / `Card` / `Dialog` `radius/inset` |
| `alert actions=oneButton / twoButtons` | `<DsAlertActions withClose>` z przyciskami outlined medium (`color` = severity, w filled `inverse`) |
| `snackbar` | `Snackbar` (domyślnie dół, środek, 5 s; promień `radius/inset`); akcja `Button color="inverse" variant="text" size="small"` |
| ikony własne (`psei:*`, np. `psei:round-helicopter`) | `adapters/mui/dsIcons.tsx`: `<PseiRoundHelicopterIcon />` (jak `@mui/icons-material`, kolor `currentColor`); SVG w `assets/icons/psei/` |
| `dialog` actions=horizontal / vertical | `Dialog` + `DialogTitle` (styl `headings/h2`) / `DialogContent` / `DialogActions`; vertical: `sx={{ flexDirection: 'column-reverse', alignItems: 'stretch' }}` |
| `scrim` | `Backdrop` (`dark/opacity/36`) |
| `breadcrumbs` / `breadcrumbItem` link, current | `Breadcrumbs` + `Link` / ostatni element jako tekst z `aria-current="page"` |
| style tekstu `headings/display`, `headings/h1`–`h6` (od 0.14.0: 32, 24 / 20 / 18 / 16 / 14 / 12, SemiBold, 140 %) | `display` (rozszerzenie), `h1`–`h6`. Wybieraj według roli: tytuł ekranu `h1`, tytuł okna `h2`, tytuł sekcji w karcie `h3`, duża liczba `display`. Element HTML przez `component` (np. `<Typography variant="h3" component="h2">`) |
| `body/compact`, `body/compactStrong` (14, od 0.14.0) | `bodyCompact`, `bodyCompactStrong` (rozszerzenia) |
| style tekstu `body/medium`, `body/small` | `body1`, `body2` |
| `body/largeStrong`, `body/mediumStrong` | `subtitle1`, `subtitle2` |
| `body/large`, `ui/label*`, `ui/helperText`, `code/medium` | `bodyLarge`, `labelLarge`, `labelMedium`, `labelSmall`, `helperText`, `code` |

## Jak działają stany

Jeden mechanizm jak w Figmie: tło, obrys i kolor treści są stałe, zmienia się tylko nakładka (stateLayer). Przycisk filled: `{style}/states/onMain/hover|pressed`; outlined i ghost: `{style}/opacity/8|12`. Disabled: krycie całego elementu 36 %, kolory bez zmian. Chip soft / outlined disabled: recolor treści. `navItem`: zaznaczenie to osobna warstwa (receptura soft), hover nakłada się na nią. Bez ripple. Fokus: globalny pierścień tylko na `:focus-visible`, w sidebarze `border/focusOnColor`.

## Decyzje

- **Jeden motyw dla desktopu i mobile.** Promienie, obrys i cień kart idą przez `var(--ds-*)`; platformę przełącza bundle CSS.
- **Paleta w hex, reszta przez `var()`.** MUI liczy z palety kolory pochodne i nie przyjmuje `var()`; hexy są generowane z tokenów.
- **`theme.spacing` zostaje 8 px.** Komponenty MUI liczą z niego wewnętrzne paddingi; tokeny DS `spacing/N` używaj jako `var(--ds-spacing-N)`.
- **`DsIconButton` zamiast `IconButton`.** `IconButton` w MUI nie ma wariantów filled / outlined / ghost, a w DS icon-only to ten sam `button` z `label=off`.

## Pickery dat (MUI X)

MUI X 9 rysuje pole pickera własnym komponentem (`PickersTextField`), więc nie dziedziczy nadpisań `TextField`. `dsMuiPickers.ts` podpina do niego tę samą funkcję stylów (`dsOutlinedFieldStyles`), więc pole daty i zwykłe pole nie mogą się rozjechać: 40 px, etykieta 12 px, te same obrysy i stany (zmierzone). Ustawia też formaty DS (data DD.MM.RRRR, godzina GG:MM 24 h, data z godziną „DD.MM.RRRR, GG:MM”), polskie podpowiedzi w pustym polu (DD.MM.RRRR, GG:MM; `plPL` w MUI X ich nie tłumaczy) Kalendarz i lista godzin są zbudowane z komponentów w Figmie (`dateCalendar`, `pickerDay`, `pickerPeriod`, `timePicker`): kalendarz 304 px, dzień = okrąg 40, skróty dni pn–nd, widoki year / month / day z 4 kolumnami (pigułka 64 × 40), dzisiaj obrys `border/strong`. `TimePicker` pokazuje jedną listę co 30 min (`thresholdToRenderTimeInASingleColumn`), o szerokości pola, bez przycisków Anuluj / Zatwierdź; wybór zamyka listę. Krok 15 min: `timeSteps={{ minutes: 15 }}` na pickerze.

```tsx
import { dsThemeWithPickers } from './dsMuiPickers';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import 'dayjs/locale/pl';

<ThemeProvider theme={dsThemeWithPickers}><LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pl">…
<TimePicker label="Start (UTC) *" timezone="UTC" />   // pola w UTC: pluginy dayjs utc + timezone
```

Przetestowane na `@mui/x-date-pickers` 9.15.0 i dayjs 1.11.23. Plik jest osobny, żeby aplikacje bez pickerów nie musiały instalować MUI X.

## Znane różnice względem Figmy

- **Pola liczbowe:** w Figmie stepper ze strzałkami `text/secondary`, w kodzie natywny stepper przeglądarki (`type="number"`).
- **Pickery dat:** widok lat w MUI przewija listę (Figma i Angular stronicują po 24 lata), a nagłówek w widoku miesięcy pokazuje miesiąc z rokiem zamiast samego roku.
- **Sidebar** ma wysokość okna i nie przewija się z treścią (`Drawer permanent`); w Figmie ramka ekranu jest wysoka na całą treść.
- **Sidebar zwinięty** (`collapsed=true`, `showToggle`, Figma od 08.12.2026) nie ma jeszcze adaptera.

## Tryb Dark: co jest tak samo jak w Figmie, choć wygląda dziwnie

Adapter odtwarza tokeny z Figmy 1:1 (test kontraktu w obu motywach). Kilka wartości Dark w Figmie wymaga jeszcze decyzji DS; do tego czasu kod wygląda tak jak Figma:

- **Cienie (`elevation/*`) i scrim** idą przez `dark/opacity/*`, a `dark/main` w Dark jest jasny (`midBlue/200`): zamiast cienia jest jasna poświata, a tło pod dialogiem jest rozjaśnione zamiast przyciemnione.
- **`inverse/*` i `state/onColor/*` nie odwracają się, a `surface/inverse` tak** (w Dark jest jasne). Przyciski `color="inverse"` i kontrolki `tone=onColor` na `surface/inverse` są w Dark białe na jasnym tle (np. akcja snackbara), a sidebar jest jasny (logo: wariant `default`, przykład w `examples/react/shell.tsx`).
- `charts/*`: bez tokenów w paczce (w 0.16.0).
