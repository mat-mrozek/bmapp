# Adapter Angular Material (M3) 0.14.1

Motyw `_ds-material.scss` i plik `ds-material.ts` (dyrektywy osi DS, `dsBreadcrumbs`, `provideDsMaterial()`) dla zespołu Angular. Zbudowane z komponentów w Figmie, tą samą metodą co adapter MUI. Przetestowane na Angular 22.2.3 i Angular Material 22.2.3: build aplikacji bez błędów i ostrzeżeń, odtworzenie ekranów `flights (DS)` i `logBook (DS)` oraz test kontraktu (pomiary komponentów względem Figmy) (`preview.flights.png`, `preview.logbook.png`, od 0.14.0 także `preview.*.dark.png`; kod w `examples/angular/`). Od 0.14.0 każdy pomiar koloru także w trybie Dark. Angular 22 wymaga Node.js 22.22.3+ albo 24.15+.

## Podpięcie

1. Globalne style w `angular.json`: `css/ds.desktop.css` (aplikacja mobilna: `ds.mobile.css`), `css/typography.css`, `adapters/agGrid/dsGrid.css`, potem `styles.scss` z `@use 'ścieżka/do/ds-material';`.
2. Fonty: Plus Jakarta Sans (200–800) i Material Icons Round, oba ładowane przez aplikację (przykład `@font-face` w `examples/angular/styles.scss`).
3. `app.config.ts`: `providers: [provideDsMaterial(), provideDsDates(), provideDsIcons()]` (trzeci z `ds-icons.ts`: ikony własne `psei:*`). Ustawia: pola `appearance="outline"` bez rezerwowania miejsca na helper, wyłączony ripple, przełącznik bez ikony w kciuku, domyślny font ikon `material-icons-round`.

## Tryb ciemny (od 0.14.0)

Tryb przełącza atrybut `data-ds-theme="light" | "dark"` **na `<html>`**. Tokeny `--ds-*` (ds.*.css) i motyw Angular Material (`--mat-sys-*` i tokeny komponentów, zadeklarowane na `html`) przełączają się same, bez przeładowania.

```ts
// komponent z przełącznikiem (np. pasek aplikacji)
import { DsColorSchemeService } from 'ścieżka/do/ds-material';
readonly scheme = inject(DsColorSchemeService);
this.scheme.setMode('dark');            // 'light' | 'dark' | 'system'; zapamiętane w localStorage (klucz ds-color-mode)
this.scheme.mode();                     // wybrany tryb (sygnał)
this.scheme.scheme();                   // tryb faktyczny 'light' | 'dark' (dla 'system' za ustawieniem systemu, reaguje na zmianę)
```

```html
<!-- index.html, w <head> przed stylami: atrybut przed startem Angulara, bez mignięcia jasnego motywu -->
<script>(function(){try{var m=localStorage.getItem('ds-color-mode')||'system';var d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.setAttribute('data-ds-theme',d?'dark':'light')}catch(e){}})();</script>
```

Ten sam skrypt jest w `ds-material.ts` jako stała `DS_COLOR_SCHEME_SCRIPT`. Aplikacja tylko w jasnym motywie nie robi nic: bez atrybutu obowiązuje jasny, a adapter ustawia `color-scheme: light` niezależnie od systemu.

- **Tylko na `<html>`.** Tokeny Angular Material są deklarowane na `html` i tam rozwiązują `var(--ds-*)`; atrybut na kontenerze przełączy tylko treść na tokenach `--ds-*`, nie komponenty Materiala.
- **`theme-type: color-scheme`** (od 0.14.0, było `light`): role M3, których DS nie nadpisuje, idą przez `light-dark()` i przełączają się razem z `color-scheme`. Bez tego w trybie Dark zostałyby jasne.
- Wartości Dark, które w Figmie wymagają jeszcze decyzji (`inverse/*` na jasnym `surface/inverse`): jak w README adaptera MUI, sekcja „Tryb Dark”.

## Checkbox i radio: jak uzyskano rozmiary

Angular Material rysuje kwadrat 18 px i pierścień 20 px (MDC), a nie glif Material. To dokładnie wymiary glifu DS w rozmiarze large, więc small i medium to skala całej kontrolki (16/24 i 20/24) razem z nakładką stanu (48 → 32 / 40 / 48). Ujemny margines sprowadza zajmowane miejsce do rozmiaru glifu, dzięki czemu odstęp do etykiety (8 px) i odstępy w grupie (4 px) zgadzają się z Figmą (zmierzone).

## Daty i godziny

`ds-material-dates.ts` → `provideDsDates()`: adapter date-fns z polskim locale (tydzień od poniedziałku) i formatami DS: data DD.MM.RRRR, godzina GG:MM (24 h). Wymaga `@angular/material-date-fns-adapter` i `date-fns`. Pole daty to zwykły `matInput` w `mat-form-field`, więc ma style DS bez dodatkowej pracy; Kalendarz i lista godzin są zbudowane z komponentów w Figmie (`dateCalendar`, `pickerDay`, `pickerPeriod`, `timePicker`, style w `_ds-material.scss`): kalendarz 304 px, dzień = okrąg 40, miesiące i lata = pigułka 64 × 40 w 4 kolumnach, bez etykiet wierszy i wielkich liter (Angular Material wymusza je w kodzie, adapter zdejmuje je stylem), dzisiaj obrys `border/strong`. Skróty dni pn–nd daje `DsDateFnsAdapter` (podklasa `DateFnsAdapter`, Angular domyślnie pokazuje jedną literę). Lista godzin `mat-timepicker` co 30 min (`MAT_TIMEPICKER_CONFIG`), pozycje 40 px, wybrana `primary/opacity/12` bez znacznika ✓; krok 15 min: `<mat-timepicker interval="15m">`. Przetestowane z `mat-datepicker`, `mat-calendar` i `mat-timepicker`.

Adapter date-fns działa w czasie lokalnym. Pola „(UTC)” wymagają przeliczenia przy zapisie i odczycie albo adaptera Luxon z `useUtc: true` dla danego formularza.

## Dlaczego tu jest prościej niż w MUI

Angular Material 22 cały wygląd opiera na zmiennych CSS (tokenach systemowych `--mat-sys-*` i tokenach komponentów), więc wszystkie wartości idą bezpośrednio przez `var(--ds-*)`, łącznie z kolorami. Nie ma generowanych hexów, a desktop i mobile przełącza wyłącznie bundle CSS. Nazwy tokenów są sprawdzane przy kompilacji przez mixiny `mat.*-overrides`: literówka w nazwie tokenu to błąd builda, a nie cichy brak stylu.

Mechanizm stanów M3 (półprzezroczysta warstwa w kolorze treści) to dokładnie mechanizm stateLayer z DS, więc hover 8 % i pressed 12 % to tylko ustawienie krycia.

## Mapowanie DS → Angular Material

| DS (Figma) | Angular |
|---|---|
| `button` appearance filled / outlined / ghost | `mat-flat-button` / `mat-stroked-button` / `mat-button` |
| `button` style, size | dyrektywa `dsButton` z `dsStyle="dark"`, `dsSize="medium"`; bez dyrektywy: primary, small |
| `button label=off` (icon-only, okrąg) | `dsButton dsIconOnly dsSize="…"` + `aria-label`; extraSmall (24) tylko w tej formie |
| `button` style=inverse, appearance=filled | `mat-flat-button dsButton dsStyle="inverse"`: jedyny przycisk z cieniem (`elevation/level1`, hover `level2`, disabled bez cienia) |
| `chip` variant, color, size | `<mat-chip dsChip dsVariant="soft" dsColor="success" dsSize="small">`; soft poza inverse ma podkładkę `surface/default` pod tintem |
| `textField` / `select` appearance=outlined | `mat-form-field` + `matInput` / `mat-select`; rozmiar `dsField dsSize="medium | mediumRaised | large"` (domyślnie medium = 40 px) |
| `textField` etykieta labelMedium 12 px | `mat-label`: w pustym polu w środku, po wpisaniu w wycięciu obrysu, bez skalowania |
| `textField` helper | `mat-hint` |
| `textFieldMultiline` rows=4 | `textarea matInput rows="4"` w `mat-form-field dsField dsSize="large"` |
| `switch` / `switchWithLabel` (medium) | `mat-slide-toggle` z tekstem etykiety |
| `paper elevation=level0` | `mat-card appearance="outlined"` |
| kolekcja Nesting (tryb nested w slotach `paper`, `card`, `dialog`) | automatycznie: zawartość `mat-card` i `mat-dialog-surface` dostaje `--ds-radius-surface: var(--ds-radius-inset)`. Własny kontener: `data-ds-nesting="nested"` na jego zawartości |
| `listItem` size=small (od 0.14.0) | `class="ds-list-small"` na liście (`mat-list`, `mat-action-list`, `mat-selection-list`): 40 / 56 / 72, padding pionowy spacing/1 (threeLine spacing/2), headline `body/compact` 14. Domyślny medium bez zmian |
| `listItem` lines, selected, divider | `mat-list` (statyczny), `mat-action-list` (`button mat-list-item`), `mat-selection-list` (wybór); `lines="2"` / `"3"` = 64 / 88, jedna linia 48. Adapter: headline body/medium bez ucinania, supportingText body/small `text/secondary`, ikony 24 `text/secondary` (także `matListItemMeta`), hover / pressed jako nakładka, wybrany = `primary/opacity/12`, disabled = krycie `opacity/36`. Divider wcięty 16: `class="ds-list-divider"` na `mat-list-item`. `mat-nav-list` to nawigacja (osobne style) |
| `menu` / `menuList` / `menuItem` | `mat-menu` + `mat-menu-item`: pozycja 40 px z paddingiem spacing/2, panel bez paddingu, `level3`, `radius/card`; small (32 px): `class="ds-menu-small"` na `mat-menu`. Ta sama pozycja w `mat-select` i `mat-timepicker`. menuItem divider=true: `<mat-divider />` między pozycjami (linia `border/subtle`, bez marginesów; adapter ustawia tokeny `menu-divider-*`) |
| `card` tone default / highlight | `mat-card appearance="outlined" dsCard` (`dsTone="highlight"`); klikalna karta: `class="ds-card-action"` na przycisku / linku wypełniającym kartę (nakładka i fokus całej karty) |
| `tooltip` | `matTooltip`; na kolorowym tle `matTooltipClass="ds-tooltip-onColor"`, ze strzałką `ds-tooltip-arrow` |
| `pagination` / `paginationItem` | `<ds-pagination [count] [(page)] dsSize>` (komponent własny; Angular Material ma tylko `mat-paginator` do tabel); zakres stron jak w MUI (`dsPaginationRange`) |
| `badge` type dot / count, color | `matBadge` + `dsBadge dsColor="…"` (domyślnie error). Kropka: `matBadge="•" matBadgeSize="small"` (pusty `matBadge` jest ukryty). „99+” podaje aplikacja. Tekst dla czytnika: `matBadgeDescription`; na `mat-icon` ustaw `aria-hidden="false"` |
| `avatar` size, type, shape, badge | `<ds-avatar name src icon size shape badge badgeLabel decorative>` (komponent własny): fallback zdjęcie (także po błędzie ładowania) → inicjały → ikona |
| `linearProgress` | `mat-progress-bar mode="determinate" [value]` / `mode="indeterminate"` (tor `primary/opacity/12`, 4 px) |
| `keyValueRow` muted | `<dl class="ds-key-value"><div dsKeyValueRow label="…" [value]="…"></div></dl>`; wartość z własnym znacznikiem: `<div class="ds-key-value-row"><dt>…</dt><dd>…</dd></div>` |
| `divider` | `mat-divider` |
| `sidebar` tone=onColor (collapsed=false) | `mat-sidenav mode="side"` (256) + `mat-nav-list` |
| `navItem` (selected) | `a mat-list-item [activated]` + `matListItemIcon` + `matListItemTitle` |
| `breadcrumbs` | `<ds-breadcrumbs [items]="…">` (Angular Material nie ma odpowiednika; zwijanie od 6 poziomów, przycisk „…” = `breadcrumbCollapsed`) |
| `tab` iconEnd (zakładka z menu, od 0.14.0) | `<a mat-tab-link [matMenuTriggerFor]="menu" aria-haspopup="menu">Zespoły<mat-icon>expand_more</mat-icon></a>` w `mat-tab-nav-bar` (w `mat-tab-group`: ikona po tekście w `ng-template mat-tab-label`); ikona 20 px, 8 px od etykiety |
| `tabs` layout fixed / scrollable, `tab` | `mat-tab-group` albo `mat-tab-nav-bar`; fixed = domyślne rozciąganie (adapter wyrównuje szerokości zakładek), scrollable = `mat-stretch-tabs="false" mat-align-tabs="start"`; ikona w `<ng-template mat-tab-label><mat-icon>…</mat-icon>Etykieta</ng-template>`. Linia pod paskiem wewnątrz 48 px, disabled `text/disabled` bez krycia |
| `navSubheader` | `<div matSubheader>` w `mat-nav-list` |
| `navGroup` | `<ds-nav-group label icon [active] [(expanded)]>` (komponent własny na `cdk-accordion`); dzieci `a mat-list-item` bez ikony. tone=default: chevron `text/primary` (od 0.14.0, było `text/secondary`), w aktywnej grupie `primary/dark` |
| `link` | `<a dsLink dsStyle iconStart iconEnd external disabled loading>` (komponent własny): button/small, `{style}/main` → hover `{style}/solid/hover`; od 0.14.0 bez podkreślenia, podkreślenie w `:hover` i `:focus-visible` |
| link w akapicie, `tableLink` | `<a class="ds-link">` (`text/link`, podkreślony) |
| `checkbox` / `radio` color, size | `mat-checkbox dsChoice` / `mat-radio-button dsChoice` (`dsColor` domyślnie `neutral`, `dsSize` domyślnie `medium`) |
| `checkboxGroup` / `radioGroup` | `<ds-choice-group label helper state tone>` (komponent własny: fieldset + legend); radio w środku w `mat-radio-group` |
| `tone` default / onColor (wersje z etykietą, grupy, `switch`) | `<ds-choice-group tone="onColor">` albo atrybut `data-ds-tone="onColor"` na dowolnym przodku (np. dla samego `mat-slide-toggle`, sidebar, baner): etykiety `text/inverse`, helper `text/inverseSecondary`, błąd `text/inverseError`, disabled `text/inverseDisabled`; checkbox i radio jak `dsColor="inverse"`; switch: tor on `inverse/main`, kciuk `inverse/contrastText` w obu stanach |
| `toggleButtonGroup` | `mat-button-toggle-group dsToggleGroup dsSize` + `mat-button-toggle` (bez znacznika ✓, `provideDsMaterial`) |
| `toggleButton` iconStyle success / warning / error (od 0.14.0) | klasa koloru na ikonie: `<mat-icon class="ds-icon-success">check_circle</mat-icon>` (też `ds-icon-warning`, `ds-icon-error`); kolor zostaje przy zaznaczeniu, wyłączony segment `text/disabled` |
| `toggleButtonGroup` tone default / onPage | automatycznie z kontekstu tła: w `mat-card`, `mat-dialog-surface`, panelach menu i select tor `surface/sunken` + kciuk `surface/raised` z `elevation/level1` (od 0.14.0; w jasnym biały jak dotąd); poza nimi (tło strony) tor `surface/default` z obrysem `border/default` + kciuk soft `primary/subtle` (od 0.14.0). Własny kontener: `data-ds-tone="default"` albo `"onPage"`. Mechanizm: zmienne `--ds-ctx-*` (wewnętrzne adaptera, dziedziczone, wygrywa najbliższy przodek) |
| `alert` | `<ds-alert severity variant title closable (closed)>` (komponent własny); przyciski w `<div dsAlertActions>`. Soft = podkładka + tint + obrys; promień `radius/surface` (samodzielny `radius/card`, w `mat-card` / dialogu `radius/inset`) |
| `snackbar` | `MatSnackBar.open(…)` (domyślnie dół, środek, 5 s; `provideDsMaterial`; promień `radius/inset`) |
| ikony własne (`psei:*`) | `provideDsIcons()` + `<mat-icon svgIcon="psei:round-helicopter">` (nazwa jak w Figmie; literał SVG, bez HttpClient) |
| `dialog` actions=horizontal / vertical | `MatDialog` + `mat-dialog-title` (styl `headings/h2`) / `mat-dialog-content` / `mat-dialog-actions`; vertical: klasa `ds-dialog-actions-vertical` |
| style tekstu (od 0.14.0: `headings/display` 32, `h1`–`h6` 24 / 20 / 18 / 16 / 14 / 12, `body/compact` 14) | klasy z `css/typography.css`: `ds-typography-headings-display`, `ds-typography-headings-h1`, …, `ds-typography-body-compact`, `ds-typography-body-compactStrong`. Wybieraj według roli: tytuł ekranu h1, tytuł okna h2, tytuł sekcji w karcie h3 |
| `scrim` | tło `.cdk-overlay-dark-backdrop` (`--ds-scrim`; od 0.14.1 ciemne w obu motywach). Własna `backdropClass` wyłącza tę regułę: ustaw wtedy `background: var(--ds-scrim)` |

## Znane różnice względem Figmy

Takie same jak w MUI: sidebar zwinięty (`collapsed=true`) jeszcze bez adaptera, natywny stepper pól liczbowych, nagłówek miesiąca w kalendarzu wielkimi literami (styl Angular Material), sidebar o wysokości okna. Do tego `mat-progress-bar` ma zaokrąglony tylko lewy koniec paska (pasek jest skalowany transformacją), a `<mat-divider>` w `mat-menu` to osobny element 1 px między pozycjami (w Figmie i MUI linia leży wewnątrz pozycji 40 px), więc menu z dividerem jest o 1 px wyższe.
