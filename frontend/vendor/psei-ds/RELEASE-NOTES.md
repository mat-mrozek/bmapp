# psei-ds 0.14.1 (22.12.2026): notatki wydania

Poprawka trybu Dark z 0.14.0: okno przyciemnia stronę, a cienie są ciemne w obu motywach. **Jasny motyw bez zmian** (każda dotychczasowa wartość tokenu ta sama), API bez zmian.

**Test kontraktu: 890/890** (676 pomiarów w jasnym, 214 pomiarów koloru w trybie Dark), importy 38/38.

## Co trzeba zrobić w aplikacji

- **Aplikacja tylko w jasnym motywie, AG Grid, Flutter (HSEQ Mobile):** nic. Wygląd bez zmian.
- **Aplikacja z trybem Dark:** podmiana paczki. Lokalne obejścia scrimu i cieni usuń.

| Projekt | Zmiana | Kod |
|---|---|---|
| BMAPP | scrim w Dark przejęty przez DS | podmiana `frontend/vendor/psei-ds/`; usunięcie `--bmapp-scrim` (`frontend/src/ds/tokens.css`) i `MuiBackdrop` (`frontend/src/ds/overrides.ts`); O-09 w `docs/ds-odstepstwa.md` → „zamknięte (psei-ds 0.14.1)” |

## Zmiany

| Data | Komponent / token / reguła | Co się zmieniło | Adaptery |
|---|---|---|---|
| 22.12 | `scrim`, `shadow/key`, `shadow/ambient` (Semantic, wartości Light / Dark w Alias) | nowe tokeny niezależne od roli `dark`; podpięte w `scrim`, `elevation/level1–4` i `shadow/card/*` (Mobile) | MUI `MuiBackdrop`, Angular `.cdk-overlay-dark-backdrop`, Flutter `modalBarrierColor` (ta sama wartość) |

| Token | Light (jak dotąd) | Dark (0.14.0) | Dark (0.14.1) |
|---|---|---|---|
| `scrim` | `dark/400` × 36 % | `midBlue/200` × 36 % (rozjaśniał) | `navy/900` × 56 % |
| `shadow/key` | `dark/400` × 8 % | `midBlue/200` × 8 % (poświata) | `navy/900` × 36 % |
| `shadow/ambient` | `dark/400` × 12 % | `midBlue/200` × 12 % (poświata) | `navy/900` × 52 % |

**Dlaczego nowe tokeny, a nie inne wartości `dark/opacity/*`:** rola `dark` to kolor treści i w Dark musi być jasna, bo te same tokeny są nakładką stanu (hover karty, checkboxa, chipa) i tłem soft. Scrim i cień to inna rola: mają być ciemne zawsze. Jeden token nie obsłuży obu.

**Dlaczego `navy/900`, a nie czerń** (propozycja z notatek 0.14.0): powierzchnie Dark są granatowe, a czysta czerń dawałaby na nich szarą, brudną krawędź. Krycie cienia dobrane na planszy porównawczej w Figmie: 16 / 36 % ginęło na level1, 52 / 72 % dawało czarną obwódkę.

**Zostaje na `dark/opacity/*`:** `stateLayer` w button, checkbox, radio, chip i card, tło soft i licznik w chip, tor i suwak `scrollbar`.

## Test kontraktu

- 20 nowych pomiarów: 10 w jasnym i te same 10 w Dark, po 5 na framework: tło pod oknem, cień okna (level4), menu (level3), `card` i `paper` (level0). Sprawdzają dokładny kolor i krycie obu warstw, nie tylko rozmiar rozmycia.
- Cień karty jest mierzony z bundlem Mobile (nowy dopisek `@mobile` przy stronie), bo na Desktop jest z założenia przezroczysty.
- **Kontrola negatywna:** paczka 0.14.0 mierzona wartościami 0.14.1 daje 879/890. Spada wszystkie 10 nowych pomiarów Dark i jeden starszy (cień menu w MUI, który dotąd sprawdzał samo rozmycie). Jasny motyw przechodzi w całości.
- **Flutter:** `flutter test` nie był uruchomiony (brak Fluttera w środowisku wydania). Zmiana to nazwa stałej (`darkOpacity36` → `scrim`) o tej samej wartości.

## Narzędzia (`psei-ds-tools` 0.14.1)

- `tests/contract.py`: `COLOR_IS`, `SHADOW_IS`, strona z dopiskiem `@mobile`, zmienna `DS_EXPECT_PKG` (oczekiwane wartości z innej paczki niż mierzona, do kontroli negatywnej).
- Generatory bez zmian: nowe tokeny przeszły istniejącą ścieżką Alias → Semantic.

## Poza wydaniem (otwarte)

- Dark: `inverse/*` i `state/onColor/*` na jasnym `surface/inverse` (akcja snackbara, zaznaczenie w sidebarze, białe przyciski i chipy `inverse` na mobile). Osobna decyzja.
- Opis `shadow/card/*` i Specs mówią „Mobile = level1”, a styl `elevation/level0` ma rozmycie 4 / 2 px (level1: 6 / 4). Kod idzie za stylem, więc bez wpływu na paczkę; do wyrównania opis albo styl.
- Pozostałe punkty jak w 0.14.0 niżej.

## Diff tokenów

Desktop: tylko 3 nowe tokeny publiczne (i ich warstwa Alias). Mobile, poza nowymi:

| Platforma | Tryb | Token | Było | Jest | Rodzaj |
|---|---|---|---|---|---|
| mobile | dark | `--ds-shadow-card-ambient` | #a2bfdf1f | #000a1485 | zmiana |
| mobile | dark | `--ds-shadow-card-key` | #a2bfdf14 | #000a145c | zmiana |

Aliasy: `elevation/level1–4` i `shadow/card/*` (Mobile) wskazują `shadow/key` i `shadow/ambient` zamiast `dark/opacity/8` i `dark/opacity/12`. Usunięte tokeny: 0.

---

# psei-ds 0.14.0 (21.12.2026): notatki wydania

Pierwsze wydanie pod aplikację, która wdraża DS w kodzie od zera (BMAPP, React 19 + MUI, motyw jasny i ciemny). Zawiera wszystko, co weszło do Figmy DS po 0.13.1: nową skalę typografii, tryb Dark i zmiany w sześciu komponentach. Do tego dwie poprawki adapterów z listy otwartych (MUI `DsNavGroup` w `Drawer`, chevron `navGroup` w Angularze) i jedną znalezioną przy pomiarach (wyśrodkowanie twoLine w Angularze).

**Test kontraktu: 870/870** (666 pomiarów w jasnym, 204 pomiary koloru powtórzone w trybie Dark), importy 36/36. Kontrola negatywna dla każdego nowego pomiaru (niżej).

## Co trzeba zrobić w aplikacji

- **Każda aplikacja webowa:** podmiana paczki. **Typografia jest zmianą łamiącą:** `h1`–`h6` mają nowe wartości (tabela migracji niżej). MUI: zwykły `Link` nie jest już podkreślony (motyw: `underline="hover"`); link w akapicie i w tabeli dostaje `underline="always"`.
- **React bez trybu ciemnego:** nic więcej. `dsTheme` działa jak w 0.13.x.
- **React z trybem ciemnym:** `dsThemeWithDark` (albo `dsThemeWithPickersAndDark`), `defaultMode` na `ThemeProvider`, `InitColorSchemeScript attribute="data-ds-theme"`, przełącznik `useColorScheme()` (`adapters/mui/README.md`).
- **Angular:** podmiana `_ds-material.scss` i `ds-material.ts`. Z trybem ciemnym: `DsColorSchemeService` i skrypt w `index.html` (`adapters/angular/README.md`).
- **Flutter (HSEQ Mobile):** typografia (tabela niżej). Role `TextTheme` przepięte według rozmiaru, więc ekrany na `Theme.of(context).textTheme` wyglądają jak dotąd; użycia `DsTypography.headingsH4–H6` wprost trzeba zamienić.
- **AG Grid:** nic (kolory przez `var(--ds-*)`, tryb Dark działa sam).

## Zmiany (Figma 08.12–17.12.2026)

Tabela zmian w briefie miała w chwili wydania tylko wiersz `sidebar` z 08.12. Pozostałe wiersze pochodzą z notatek pracy w pliku (`bmapp-test-ds.md`, 16–17.12) i zostały sprawdzone w pliku (zrzut tokenów, odczyt komponentów) przed wydaniem.

| Data | Komponent / token / reguła | Co się zmieniło | Adaptery |
|---|---|---|---|
| 08.12 | `sidebar` | Oś `tone`: `inverse` → `onColor`; osobna oś `collapsed`, przełącznik zwijania, `showToggle` | tylko opisy (README, komentarze, `shell`); `collapsed=true` bez adaptera (poza wydaniem) |
| 16.12 | Typografia | `typographySize/h1–h6` → 24 / 20 / 18 / 16 / 14 / 12, wszystkie SemiBold, interlinia 140 %, h2 odstęp liter `sm` (0,5), reszta `xs`; nowe `typographySize/display` 32 i `bodyCompact` 14; style `headings/display`, `body/compact`, `body/compactStrong` | tokeny + MUI (warianty h1–h6, nowe `display`, `bodyCompact`, `bodyCompactStrong` z typami TS) + Flutter (role `TextTheme`) |
| 16.12 | `charts/OVERLLINE` → `charts/overline` | zmiana nazwy stylu | nie: style `typography/charts/*` są poza eksportem (decyzja 21.12) |
| 16.12 | Tytuły `avatar`, `dialog`, `bottomSheet`, `appBar` | h6 → h2 (ta sama wartość 20) | MUI `MuiDialogTitle`, `DsAvatar`; Angular dialog, `ds-avatar`; Flutter dialog |
| 16.12 | Alias tryb Dark (`31:0`) | 158 zmiennych; poprawki: `info/300` → richBlue/100, `error/300` → red/300, `neutral/400` → navy/300, `background/raised` → midBlue/600, `primary/50` → midBlue/600 | nowe: CSS, DTCG, MUI, Angular, AG Grid (`browserColorScheme`) |
| 16.12 | `link` | bez podkreślenia, podkreślenie w hover | MUI `MuiLink` `underline="hover"` + `DsLink`; Angular `a[dsLink]` `:hover`, `:focus-visible` |
| 16.12 | `toggleButton` wybrany | tone=default kciuk `surface/raised` (było `surface/default`), tone=onPage `primary/subtle` (było `primary/opacity/12`) | MUI i Angular (`--ds-ctx-toggleThumb`) |
| 17.12 | `listItem` | nowa oś `size`: small (headline `body/compact` 14, wiersze 40 / 56 / 72, padding pionowy `spacing/1`, threeLine `spacing/2`); medium bez zmian | MUI `dense`; Angular `class="ds-list-small"` |
| 17.12 | `toggleButton` | nowa oś `iconStyle` default / success / warning / error (ikona w `{rola}/main`, disabled `text/disabled`) | MUI `color` na ikonie + reguła disabled; Angular klasy `ds-icon-*` |
| 17.12 | `tab` | `iconEnd` + `iconEndSwap` (zakładka z menu) | bez zmian w motywach (pomiar potwierdza): MUI `iconPosition="end"`, Angular `mat-icon` po etykiecie + `matMenuTriggerFor`; opisy |
| 17.12 | `menuItem` | separator na całą szerokość pozycji | bez zmian (w kodzie separator już był na całą szerokość; pomiar w menu 320) |

## Tryb Dark

**Mechanizm:** atrybut `data-ds-theme="dark"` na `<html>`. W `ds.desktop.css` i `ds.mobile.css` blok `[data-ds-theme="dark"]`: `color-scheme: dark`, warstwa Alias w trybie Dark i ponowna deklaracja każdego tokenu, który od niej zależy (Semantic, cienie karty z Platform, `elevation/*`). Bez ponownej deklaracji tokeny z `:root` nie przełączyłyby się na kontenerze, bo `var()` rozwiązuje się tam, gdzie zmienną zadeklarowano.

Dlaczego tak:
- spójnie z `data-ds-tone`, `data-ds-nesting`, `data-ds-table-density` (bundle CSS ma tylko `:root` i atrybuty `data-ds-*`);
- obsługuje tryb „zgodnie z systemem” i ręczne przełączanie bez przeładowania (wymóg BMAPP); sam `@media (prefers-color-scheme)` daje tylko pierwsze;
- MUI ustawia ten sam atrybut sam (`colorSchemeSelector: 'data-ds-theme'`), więc nie ma czego synchronizować.

**MUI: `colorSchemes`, nie fabryka `createDsTheme(mode)`.** Przełączenie to zmiana atrybutu i zmiennych CSS, bez nowego motywu i ponownego renderu drzewa; MUI daje od ręki tryb `system` z nasłuchem, zapamiętanie wyboru i skrypt bez mignięcia (`InitColorSchemeScript`). Fabryka wymagałaby własnego kodu dla każdej z tych rzeczy. **`dsTheme` zostaje motywem tylko jasnym:** domyślny tryb MUI przy `colorSchemes` to `system`, więc jeden motyw z Dark przełączyłby na ciemny każdą istniejącą aplikację przy ciemnym systemie (domyślne ustawienie paczki pod inny typ aplikacji, lekcja z AERO). Dark to świadomy wybór: `dsThemeWithDark` i `defaultMode`.

**Angular: `DsColorSchemeService`** (light / dark / system, `localStorage`, `matchMedia`) i `DS_COLOR_SCHEME_SCRIPT` do `index.html`. Motyw M3 z `theme-type: color-scheme` (było `light`): role M3, których DS nie nadpisuje, idą przez `light-dark()`. Adapter ustawia `color-scheme: light` na `html`, więc bez atrybutu aplikacja jest jasna niezależnie od systemu (pomiar).

**DTCG:** `theme.light.json` i `theme.dark.json` (warstwa Alias w każdym motywie); `base.json` jak dotąd w motywie jasnym. **resolved:** klucz `dark` z tokenami, które w Dark mają inną wartość (291 desktop, 293 mobile).

**Flutter:** `DsTheme.dark()` poza zakresem. Kolory są stałymi `DsColors`; Dark wymaga dwóch zestawów kolorów w `ThemeExtension` i przejścia widgetów na `context.dsColors` wszędzie, czyli nie jest tani. HSEQ Mobile go nie potrzebuje.

**Cienie na ciemnym tle (sprawdzone):** Figma nie ma osobnych wartości. `elevation/level1–4` idą przez `dark/opacity/8|12`, a `dark/main` w Dark to `midBlue/200` (#a2bfdf): zamiast cienia jest jasna poświata 8–12 %. Kod odtwarza to wiernie.

**Wartości Dark do decyzji w Figmie** (widoczne na `preview.*.dark.png`; kod zgodny z Figmą, test to potwierdza):

| Co | W Dark | Skutek | Propozycja |
|---|---|---|---|
| `elevation/*`, scrim (`dark/opacity/36`) | `dark/main` jasny | jasna poświata zamiast cienia, tło pod dialogiem rozjaśnione | cienie i scrim na stałej czerni (`static/black` × krycie), niezależnie od motywu |
| `surface/inverse` vs `inverse/*`, `state/onColor/*` | tło jasne (coolGray/100), `inverse/main` biały, nakładki białe | akcja snackbara (`Button color="inverse"`) i kontrolki `tone=onColor` na `surface/inverse` prawie niewidoczne; sidebar jasny | odwrócić także `inverse/*` i `state/onColor/*` w Alias Dark albo zostawić `surface/inverse` ciemne w obu motywach |
| `charts/1–12` | surowy hex, bez Dark | — | tokeny wykresów w 0.16.0 (znany brak) |

## Tabele migracji (zmiany łamiące)

**Typografia (h1–h6: ta sama nazwa, inna wartość).**

| Projekt | Figma | Kod | Status |
|---|---|---|---|
| HSEQ Mobile | według wyglądu: h4 → display (20 warstw), h5 → h1 (56), h6 → h2 (19 + 7 tytułów w instancjach DS) | Flutter: role `TextTheme` przepięte według rozmiaru (`headlineLarge` 32 → 32, `headlineMedium` 25 → 24, `headlineSmall` / `titleLarge` 20 → 20, `display*` → 32); użycia wprost: `headingsH4` → `headingsDisplay`, `headingsH5` → `headingsH1`, `headingsH6` → `headingsH2` (zamieniać w tej kolejności) | Figma: zrobione 16.12.2026; kod: przy aktualizacji pakietu |
| BMAPP | według ról: tytuły ekranów h1, tytuły paper h3, liczby w „Moje zespoły” h2, wartości kafli display | kodu na DS jeszcze nie ma: od razu według ról (tytuł ekranu `h1`, okno `h2`, sekcja w karcie `h3`, duża liczba `display`) | Figma: zrobione 16.12.2026 |
| ekrany wzorcowe (`examples/`) | Playground: tytuł ekranu h4 → h1, tytuły sekcji h6 → h3 (21.12.2026) | React `variant="h1"`, `variant="h3" component="h2"`; Angular `ds-typography-headings-h1` / `-h3` | zrobione w tym wydaniu |

MUI w każdej aplikacji: `variant="h4"` (było 32) → `display` albo `h1` według roli; `variant="h6"` (było 20) → `h2`. Klasy Angular `ds-typography-headings-h*` analogicznie.

**`charts/OVERLLINE` → `charts/overline`:** tylko Figma, styl nie jest w paczce, więc w kodzie nic. W plikach HSEQ Mobile i BMAPP zmiana nazwy przyszła z publikacją biblioteki (klucz stylu ten sam, podpięte warstwy zostają podpięte); nie sprawdzałem, czy któryś z nich używa stylów wykresów.

**`link` bez podkreślenia** (zmiana wyglądu bez zmiany nazwy): w Figmie opublikowane 16.12 dla wszystkich projektów (HSEQ Mobile i BMAPP dostają link bez podkreślenia z aktualizacją biblioteki; BMAPP projektowany już z nową regułą). W kodzie MUI: link w tekście i w tabeli `underline="always"`; Flutter bez zmian (link nie ma tam adaptera).

**Tytuły dialog / appBar / bottomSheet / avatar h6 → h2:** bez zmiany wyglądu (20 px), adaptery przepięte; aplikacje nic nie robią.

## Poprawki adapterów (poza zmianami z Figmy)

| Adapter | Było (0.13.1) | Jest | Pomiar |
|---|---|---|---|
| MUI `DsNavGroup` w `Drawer` | reguła `.MuiList-root { padding: spacing/2 }` z Drawer obejmowała listę dzieci: dzieci 224 px, odstęp nad nimi 8, pod nimi 8 | `:not(.DsNavGroup-items)`: dzieci 240 px, odstęp `spacing/1` | 4 nowe (grupa w `Drawer` na `fixtures`) |
| Angular `navGroup` / `navItem` tone=default | chevron (`matListItemMeta`) `text/secondary` | `text/primary` jak Figma i MUI; w aktywnej grupie `primary/dark` | 1 nowy + Dark |
| Angular `listItem` twoLine | leading 4 px nad środkiem (MDC `margin-top: 16px`, nieobjęte pomiarem w 0.13.1) | wyśrodkowany jak threeLine | 2 nowe (medium i small) |
| AG Grid | `browserColorScheme: 'light'` | `'inherit'` (natywne pola za `color-scheme` strony) | Dark |

## Test kontraktu

- 870/870: 666 pomiarów w jasnym (594 z 0.13.1, z czego 3 zaktualizowane, i 72 nowe) i 204 pomiary koloru w trybie Dark.
- **Dark:** każdy pomiar koloru (`color`, `backgroundColor`, obrysy, cienie, `fill`) powtarzany po ustawieniu `data-ds-theme="dark"`. Wartość oczekiwana to ten sam token w trybie Dark z `resolved/`. Token jest jednoznaczny z wartości w jasnym albo, przy kilku kandydatach (np. biel), ustala go sonda: podmiana `--ds-<token>` na kolor kontrolny i sprawdzenie, czy pomiar się zmienia. Pomiary-warunki zależne od wartości jasnych mają odpowiednik w `DARK_CALL`.
- **Kontrola negatywna:** na kopii paczki z usuniętymi nowymi regułami spada każdy nowy pomiar, którego reguła dotyczy (listItem small, iconStyle disabled, kciuk `surface/raised` (tylko w Dark, w jasnym raised = default), podkreślenie linku, `DsNavGroup` w `Drawer`, chevron, twoLine, `color-scheme`, typografia `display` i h2). Bez bloku `[data-ds-theme="dark"]` spada 133 z 204 pomiarów Dark (pozostałe mają w obu motywach tę samą wartość albo biorą ją z palety MUI Dark).
- Pomiary, które przechodzą także bez zmian w adapterach (potwierdzenie, że adapter nie wymagał zmiany): `tab` iconEnd (ikona 20, 8 px od etykiety, 16 od krawędzi), separator `menuItem` na całą szerokość w menu 320.
- `tests/angularOverrides.py`: 9 pozycji (0.13.1: 7). Nowe dwie to celowa wygrana paddingu threeLine nad paddingiem `ds-list-small` (spacing/2 zamiast spacing/1), jak w medium.
- **Flutter:** `flutter test` i `dart analyze` nie były uruchomione (w środowisku wydania nie ma Fluttera ani dostępu do SDK). Nowy test `typografia 0.14.0` w `test/contract_test.dart` czeka na uruchomienie.

## Zmiany wykryte w diffie poza tabelą

- `paragraphSpacing` nagłówków (tylko DTCG, `$extensions`): h1 i h2 `spacing/4` → `spacing/2`, h3 `spacing/3` → `spacing/2`, h5 i h6 `spacing/2` → `spacing/1`. Część nowej skali w Figmie; klasy CSS go nie mają.
- Alias: wartości Light bez zmian (diff jasnego motywu = tylko typografia).
- Pominięte celowo (decyzja Mateusza 21.12.2026): `Semantic/charts/1–12` (bez codeSyntax, surowy hex) i 6 stylów `typography/charts/*`.

## Narzędzia (`psei-ds-tools` 0.14.0)

- `figma/dumpTokens.js`: eksport trybu Dark Alias (`SKIP_MODES` pusty), pomijanie `charts/*` (`SKIP_VARS`, `SKIP_TEXT_STYLES`).
- `generators/data.py`: `THEME` (Alias Light / Dark, atrybut `data-ds-theme`), `aliasModes`.
- `generators/gen.py`: blok `[data-ds-theme="dark"]` z ponowną deklaracją tokenów zależnych od Alias, `dtcg/theme.*.json`, `resolved` klucz `dark`, `manifest.theme`.
- `generators/gen_mui.py`: `dsColorsDark`; `mui_template.ts`: `withDsDark`, `dsThemeWithDark`; `dsMuiPickers.ts`: `dsThemeWithPickersAndDark`.
- `tests/contract.py`: przebieg Dark z sondą tokenów, `DARK_CALL`, właściwości `dwParent`, `dxRTab`; listy importowalne (uruchamianie pod `__main__`).
- `tests/screens.py`: `preview.*.dark.png` (flights, logbook, dialog, choices).
- testbedy: fixtures listItem small, toggleButton iconStyle, tab iconEnd, typografia, `DsNavGroup` w `Drawer`; motywy z Dark w testbedzie React; menu 320 w overlays.

## Poza wydaniem (otwarte)

- Wartości Dark do decyzji w Figmie (tabela wyżej): cienie i scrim, `inverse/*` na `surface/inverse`.
- `link`: w Figmie żaden z 14 wariantów `state=hover` nie ma podkreślenia (krok ręczny z 16.12); kod idzie za opisem i `linkSpec` (decyzja Mateusza 21.12.2026). Do zrobienia w Figmie i publikacji.
- `chip` w Figmie zmienił strukturę 16–17.12 bez notatki (monitoring 21.12); pomiary chipa w obu adapterach przechodzą (medium 32, small 24, paddingi jak dotąd). `chip` small zostaje z tekstem 10 px (decyzja 21.12.2026).
- `toggleButton` wybrany tone=default: treść w Figmie `primary/main`, w adapterach `primary/dark` (otwarte od 0.13.0).
- `sidebar` zwinięty w adapterach, `navItem` / `navGroup` tone=default (sidebar tone=default) w obu adapterach, widgety i tone we Flutterze, snackbar (pozycja akcji w Angularze, odstęp od dołu, szerokość), pole z ikoną końcową w Angularze: bez zmian względem 0.13.1.
- Tokeny i zasady wykresów (0.16.0), `labelPosition` pola, responsywność weba na telefonie.

## Diff tokenów (jasny motyw)

Tryb Dark: wszystkie tokeny `theme.dark.json` / `theme.light.json` są nowe (warstwa Alias w obu motywach, 158 zmiennych), a w `resolved/` klucz `dark` (291 desktop, 293 mobile) zawiera każdą wartość różną od jasnej. Poniżej zmiany jasnego motywu względem 0.13.1.

### Wartości (resolved)

| Platforma | Tryb | Token | Było | Jest | Rodzaj |
|---|---|---|---|---|---|
| desktop | medium | `--ds-typographySize-bodyCompact` | — | 14px | nowy |
| desktop | medium | `--ds-typographySize-display` | — | 32px | nowy |
| desktop | medium | `--ds-typographySize-h1` | 56px | 24px | zmiana |
| desktop | medium | `--ds-typographySize-h2` | 48px | 20px | zmiana |
| desktop | medium | `--ds-typographySize-h3` | 38px | 18px | zmiana |
| desktop | medium | `--ds-typographySize-h4` | 32px | 16px | zmiana |
| desktop | medium | `--ds-typographySize-h5` | 25px | 14px | zmiana |
| desktop | medium | `--ds-typographySize-h6` | 20px | 12px | zmiana |
| mobile | medium | `--ds-typographySize-bodyCompact` | — | 14px | nowy |
| mobile | medium | `--ds-typographySize-display` | — | 32px | nowy |
| mobile | medium | `--ds-typographySize-h1` | 56px | 24px | zmiana |
| mobile | medium | `--ds-typographySize-h2` | 48px | 20px | zmiana |
| mobile | medium | `--ds-typographySize-h3` | 38px | 18px | zmiana |
| mobile | medium | `--ds-typographySize-h4` | 32px | 16px | zmiana |
| mobile | medium | `--ds-typographySize-h5` | 25px | 14px | zmiana |
| mobile | medium | `--ds-typographySize-h6` | 20px | 12px | zmiana |

### Aliasy i style (DTCG)

| Token | Było | Jest |
|---|---|---|
| `base.json:typography.body.compact` | "—" | {"fontFamily": "{fontFamily}", "fontSize": "{typographySize.bodyCompact}", "fontWeight": "{fontWeight.regular}", "lineHeight": 1.4, "letterSpacing": "{letterSpacing.xs}"} |
| `base.json:typography.body.compactStrong` | "—" | {"fontFamily": "{fontFamily}", "fontSize": "{typographySize.bodyCompact}", "fontWeight": "{fontWeight.semiBold}", "lineHeight": 1.4, "letterSpacing": "{letterSpacing.xs}"} |
| `base.json:typography.headings.display` | "—" | {"fontFamily": "{fontFamily}", "fontSize": "{typographySize.display}", "fontWeight": "{fontWeight.semiBold}", "lineHeight": 1.4, "letterSpacing": "{letterSpacing.xs}"} |
| `base.json:typography.headings.h1` | {"fontFamily": "{fontFamily}", "fontSize": "{typographySize.h1}", "fontWeight": "{fontWeight.medium}", "lineHeight": 1.4, "letterSpacing": "{letterSpacing.xs}"} | {"fontFamily": "{fontFamily}", "fontSize": "{typographySize.h1}", "fontWeight": "{fontWeight.semiBold}", "lineHeight": 1.4, "letterSpacing": "{letterSpacing.xs}"} |
| `base.json:typography.headings.h2` | {"fontFamily": "{fontFamily}", "fontSize": "{typographySize.h2}", "fontWeight": "{fontWeight.medium}", "lineHeight": 1.4, "letterSpacing": "{letterSpacing.xs}"} | {"fontFamily": "{fontFamily}", "fontSize": "{typographySize.h2}", "fontWeight": "{fontWeight.semiBold}", "lineHeight": 1.4, "letterSpacing": "{letterSpacing.sm}"} |
| `base.json:typography.headings.h3` | {"fontFamily": "{fontFamily}", "fontSize": "{typographySize.h3}", "fontWeight": "{fontWeight.medium}", "lineHeight": 1.4, "letterSpacing": "{letterSpacing.xs}"} | {"fontFamily": "{fontFamily}", "fontSize": "{typographySize.h3}", "fontWeight": "{fontWeight.semiBold}", "lineHeight": 1.4, "letterSpacing": "{letterSpacing.xs}"} |
| `base.json:typography.headings.h6` | {"fontFamily": "{fontFamily}", "fontSize": "{typographySize.h6}", "fontWeight": "{fontWeight.semiBold}", "lineHeight": 1.4, "letterSpacing": "{letterSpacing.sm}"} | {"fontFamily": "{fontFamily}", "fontSize": "{typographySize.h6}", "fontWeight": "{fontWeight.semiBold}", "lineHeight": 1.4, "letterSpacing": "{letterSpacing.xs}"} |
| `base.json:typographySize.bodyCompact` | "—" | "{fontSize.400}" |
| `base.json:typographySize.display` | "—" | "{fontSize.1100}" |
| `base.json:typographySize.h1` | "{fontSize.1500}" | "{fontSize.900}" |
| `base.json:typographySize.h2` | "{fontSize.1400}" | "{fontSize.800}" |
| `base.json:typographySize.h3` | "{fontSize.1300}" | "{fontSize.700}" |
| `base.json:typographySize.h4` | "{fontSize.1100}" | "{fontSize.600}" |
| `base.json:typographySize.h5` | "{fontSize.1000}" | "{fontSize.400}" |
| `base.json:typographySize.h6` | "{fontSize.800}" | "{fontSize.200}" |

Usunięte tokeny: 0

---

# psei-ds 0.13.1 (08.12.2026): notatki wydania

Patch adaptera Angular Material. Trzy błędy znalezione przy sekcji Navigation w Storybooku i trzy kolejne tej samej klasy, wykryte przeglądem adaptera. Tokeny, adapter MUI, AG Grid i Flutter bez zmian (różnią się tylko numerem wersji).

**Klasa błędu:** reguła adaptera ma tę samą specyficzność co reguła ze stylów komponentu Angular Material. Style komponentu są wstrzykiwane do `<head>` później niż globalny arkusz, więc wygrywają. Tak samo było w 0.11.0 (etykieta pola, akcje dialogu) i w 0.13.0 (`toggleButtonGroup`). Kompilacja tego nie wykryje, wykrywa to tylko pomiar w przeglądarce.

## Co trzeba zrobić w aplikacji

- **Angular:** podmiana `adapters/angular/_ds-material.scss`. Kod aplikacji bez zmian.
- **Zmiana wyglądu bez zmiany kodu (Angular):** pozycje w sidebarze co 52 px zamiast 48, ikona wylogowania i chevron `navGroup` w sidebarze białe zamiast szarych, divider w `mat-menu` bez odstępów 8 px. Dialog o 1 px niższy, kalendarz o 8 px wyższy.
- **React i Flutter:** nic.

## Poprawki (Angular)

| Komponent | Było (0.13.0) | Jest | Przyczyna | Poprawka |
|---|---|---|---|---|
| `sidebar` | pozycje co 48 px | co 52 px (48 + `spacing/1`), jak `content` sidebaru w Figmie (2198:999) i MUI | `.mat-mdc-nav-list { display: flex; gap }` przegrywało z `.mat-mdc-list-base { display: block }` MatList | prefiks `html` |
| `navItem` | padding prawy 16, ikona meta 16 od krawędzi | 12 (`spacing/3`), jak `navItem` w Figmie | `.mdc-list-item--with-leading-icon.mdc-list-item { padding-right: 16px }` i `--with-trailing-meta` (padding 0, margines ikony 28 / 16) | prefiks `html`; margines ikony meta `spacing/2` / 0 |
| `sidebar`: ikona `matListItemMeta` (wylogowanie, chevron `navGroup`) | `text/secondary` na `surface/inverse` (kontrast) | `primary/contrastText`, jak `navItem` / `navGroup` tone=onColor | kolor ikony meta bierze się z `list-item-trailing-supporting-text-color`, adapter ustawiał tylko `list-item-trailing-icon-color` | token `list-item-trailing-supporting-text-color` w sidenavie |
| `menu`: `<mat-divider>` (menuItem divider=true, 690:3463) | marginesy 8 px nad i pod linią, kolor `surface-variant` Materiala (`#eff0f1`) | linia bez odstępów, kolor `border/subtle` (divider emphasis=subtle) | reguła `.mat-mdc-menu-panel .mat-divider` MatMenu czyta tokeny `menu-divider-*`, których adapter nie ustawiał | tokeny `divider-top-spacing: 0`, `divider-bottom-spacing: 0`, `divider-color` w `mat.menu-overrides` |
| `dialog` | dodatkowy 1 px pod tytułem | odstęp tytuł–treść `spacing/4`, jak w Figmie i MUI | `.mat-mdc-dialog-title { margin: 0 0 1px }` MatDialog | prefiks `html` |
| `dateCalendar` (`mat-calendar`) | brak odstępu `spacing/2` pod nagłówkiem, kalendarz 336 px | 8 px, 344 px jak w MUI (Figma: `content` z gapem `spacing/2`) | `.mat-calendar { display: block }` MatDatepicker | prefiks `html` |
| `listItem` threeLine w `mat-action-list` / `mat-selection-list` | leading 4 px nad środkiem (`margin-top: 16px`) | wyśrodkowany, jak w Figmie | `.mdc-list-item.mdc-list-item--with-three-lines .mdc-list-item__start` MatList | w selektorze adaptera `.mat-mdc-list-item` (wyższa specyficzność) |

**Divider w menu: dlaczego tokeny, a nie klasa jak `ds-list-divider`.** Angular Material 22 ma tokeny `menu-divider-top-spacing`, `-bottom-spacing` i `-color`, a reguła panelu je czyta. Ustawienie tokenów to publiczny mechanizm nadpisywania, więc nie trzeba walczyć o specyficzność, czyli o to, co psuje pozostałe pozycje tej listy. Zespół pisze zwykły `<mat-divider />` i nie musi pamiętać o klasie. `ds-list-divider` jest potrzebna w `mat-list`, bo tam divider jest wcięty o 16 px, a `mat-divider [inset]` tego nie umie. W menu linia ma pełną szerokość. Koszt: `<mat-divider>` to osobny element 1 px między pozycjami, więc menu z dividerem jest o 1 px wyższe niż w Figmie i MUI, gdzie linia leży wewnątrz pozycji 40 px. Wpisane w „Znane różnice” adaptera Angular.

## Przegląd adaptera Angular (ta sama klasa błędu)

Metoda: każdą deklarację `display`, `gap`, `margin*`, `padding*` i `flex-direction` z globalnego arkusza porównałem na wszystkich stronach testbedu z wartością tej samej deklaracji wstawionej inline. Różnica oznacza, że reguła przegrywa. Na 0.13.0 przegrywało 11 deklaracji:

- **z Materialem, poprawione (pomiar potwierdził różnicę względem Figmy i MUI):** `mat-nav-list` display, padding `navItem`, tytuł dialogu, `mat-calendar` display, threeLine leading. Do tego kolor i marginesy dividera w menu (tokeny, nie specyficzność).
- **z Materialem, otwarte:** pole z ikoną końcową (`datePicker`, `timePicker`). `.mat-mdc-form-field-has-icon-suffix .mat-mdc-text-field-wrapper { padding-right: 0 }` wygrywa z paddingiem 12 adaptera. Ikona stoi 4 px od krawędzi, w MUI 8 px. Wygranie reguły adaptera dałoby 16, więc to nie jest sam prefiks. Najpierw trzeba sprawdzić w Figmie położenie `iconEnd` w polu, poprawka w następnym wydaniu.
- **z innymi regułami adaptera, celowo:** chip small (padding 8), `ds-alert-actions:empty`, wcięcie dzieci `navGroup` (44), `ds-nav-group-items[hidden]`, padding suffiksu pola.

## Poza wydaniem (otwarte)

- **`navGroup` / `navItem` tone=default w Angularze:** chevron (`matListItemMeta`) w `text/secondary`, w MUI `text/primary` (aktywna grupa `primary/dark`). Ta sama przyczyna co w sidebarze (brak `list-item-trailing-supporting-text-color` dla tone=default). Razem z sidebarem tone=default i zwiniętym w wydaniu minor.
- **`sidebar` w Figmie:** oś `tone` ma wartości `inverse`, `inverseCollapsed`, `default` i `defaultCollapsed`. Ciemne tło nazywa się w systemie `onColor` (tak jest w `navItem` i `navGroup`), a zwinięcie to osobna oś, nie tło. Do poprawy w Figmie razem z wydaniem minor.
- **MUI, `DsNavGroup` w `Drawer`:** lista dzieci grupy ma padding `spacing/2` z każdej strony zamiast `spacing/1` u góry. Powód: reguła `.MuiList-root { padding: spacing/2 }` z motywu Drawer jest selektorem potomka, więc obejmuje też listę grupy i wygrywa z `disablePadding`. Dzieci są przez to o 16 px węższe, a odstępy nad nimi i pod nimi wynoszą 8 i 12 zamiast 4. Poza `Drawer` (strona `fixtures`) jest poprawnie. Widać to w Storybooku (React sidebar). Poprawka w następnym wydaniu, z pomiarem w `Drawer`.
- Pole z ikoną końcową w Angularze (wyżej).
- Bez zmian względem 0.13.0: `textField` outlined na tle strony (decyzja w Figmie), `toggleButton` wybrany tone=default (`primary/main` w Figmie, `primary/dark` w specu i kodzie, poprawka w Figmie), `toggleButtonGroup` onColor bez wariantu, luki parytetu Angular (size extraSmall / small pól, `switch` small / large, `select` menuSize=small), MUI chip disabled bez pomiaru, Flutter `flutter test`.

## Jakość

- **Web:** test kontraktu 594/594 (575 z 0.13.0 + 19 nowych). Nowe pomiary Angulara (11): sidebar na ekranie `shell` (rozstaw 52, padding 12, kolor i położenie ikony meta), divider menu na stronie `overlays` (marginesy, przyleganie do pozycji, kolor), tytuł dialogu, gap kalendarza, threeLine leading. Odpowiedniki w React (8) jako wzorzec. Kontrola negatywna: na paczce 0.13.0 spada wszystkich 11 nowych pomiarów Angulara, React przechodzi. Kontrola importów 36/36.
- **Testbed:** divider w menu dodany na stronie `overlays` w obu projektach (`<mat-divider id="fx-menu-divider">`, `<MenuItem divider>`). Menu jest tam, a nie na `fixtures`, bo otwarte menu przykrywa stronę z pozostałymi pomiarami.
- **Tokeny:** zrzut z Figmy 08.12.2026, suma kontrolna `a16463bf`, `checks` puste. Diff: 0 nowych, 0 zmienionych, 0 usuniętych.
- **Flutter:** bez zmian w motywie; generator i kontrola krzyżowa OK. `flutter test` nie był uruchomiony.

## Diff tokenów 0.13.0 → 0.13.1

Brak zmian.

---

# psei-ds 0.13.0 (07.12.2026): notatki wydania

Wydanie „kontekst tła”: oś `tone` ma trzy wartości. Do `default` i `onColor` doszło `onPage`, czyli tło strony (`surface/page`). Pierwszy komponent, który z niej korzysta, to `toggleButtonGroup`. Jego tor `surface/sunken` ma na tle strony kontrast 1,01 : 1, więc znika.

Wersja minor, bo zmienia się zachowanie adapterów i kontrakt atrybutu `data-ds-tone`. Tokeny się nie zmieniły. Widgety mobilne we Flutterze, planowane wcześniej jako 0.13.0, przechodzą do 0.14.0.

## Co trzeba zrobić w aplikacji

- **React i Angular:** podmiana plików. React wymaga `<CssBaseline />`, jak dotąd, bo stamtąd idą reguły atrybutu `data-ds-tone`.
- **Zmiana wyglądu bez zmiany kodu:** `toggleButtonGroup` poza paper, card, dialog i menu (czyli wprost na tle strony) ma teraz biały tor z obrysem `border/default` i zaznaczenie soft. Tak jest w Figmie. W paper, card i dialog wygląd jest bez zmian.
- **Własne białe kontenery** (np. `<div>` z tłem `surface/default` zamiast `Paper` / `mat-card`): ustaw na nich `data-ds-tone="default"`. Inaczej `toggleButtonGroup` w środku dostanie wygląd tła strony (biały tor na białym tle).
- **Flutter:** bez zmian.

## Kontekst tła: reguła

| `tone` | Tło | Kto ustawia |
|---|---|---|
| `default` | `surface/default`: paper, card, dialog, menu | adapter sam (`Paper` w MUI; `mat-card`, `mat-dialog-surface`, panele menu i select w Angularze); własny kontener: `data-ds-tone="default"` |
| `onPage` | `surface/page` | obowiązuje poza kontenerami powyżej; jawnie: `data-ds-tone="onPage"` |
| `onColor` | `surface/inverse`, `primary/dark` | zawsze jawnie: `data-ds-tone="onColor"` (od 0.12.0) |

Wygrywa najbliższy przodek: adaptery trzymają wygląd zależny od kontekstu w zmiennych `--ds-ctx-*`, które dziedziczą się w dół drzewa. Te zmienne są wewnętrzne adaptera, nie są tokenami i nie wolno ich ustawiać w aplikacji.

## Zmiany w Figmie (07.12.2026)

| Komponent | Co się zmieniło | Adaptery |
|---|---|---|
| `toggleButtonGroup` | wartość osi `tone` `onColor` → `onPage` (wariant był zaprojektowany na tło strony, a `onColor` w pozostałych 8 komponentach oznacza ciemne tło); segmenty w wariancie onPage mają `tone=onPage` | MUI i Angular |
| `toggleButton` | nowa oś `tone: default / onPage` (48 wariantów). onPage: kciuk soft `primary/opacity/12` bez cienia, treść `primary/dark`; disabled wybrany `surface/sunken` | MUI i Angular |
| opisy, specy | toggleButton, toggleButtonGroup (opis i spec); `surface/page`, `surface/sunken` (opis); nieaktualne zdanie „tone=onColor bez odpowiednika w adapterach” usunięte z 6 komponentów | — |

## Adaptery: zmiany

| Zmiana | MUI | Angular |
|---|---|---|
| kontekst tła | `TONE_DEFAULT` na `MuiPaper` root; `[data-ds-tone="default"]` i `[data-ds-tone="onPage"]` w `MuiCssBaseline` | `$tone-default` na `mat-card`, `mat-dialog-surface`, `mat-menu-panel`, `mat-select-panel` i `[data-ds-tone='default']`; `$tone-page` na `[data-ds-tone='onPage']` |
| `toggleButtonGroup` tor i kciuk | `MuiToggleButtonGroup` i `MuiToggleButton` czytają `--ds-ctx-*` (wartość domyślna = onPage) | tokeny `--mat-button-toggle-selected-state-background-color` / `disabled-selected-*` deklarowane na grupie, nie na `html` (var() w zmiennej rozwiązuje się tam, gdzie ją zadeklarowano) |
| wybrany disabled segment bez cienia | `.Mui-selected.Mui-disabled` | `.mat-button-toggle-checked.mat-button-toggle-disabled` |

Lekcja z 0.11.0 powtórzyła się: Angular Material ma `.mat-button-toggle-group-appearance-standard:not([class*=mat-elevation-z]) { box-shadow: none }` o tej samej specyficzności co reguła adaptera, więc obrys toru znikał. Reguła grupy ma teraz prefiks `html`.

## Poza wydaniem (otwarte)

- **`textField` outlined na tle strony.** W Figmie pole outlined jest przezroczyste (biała jest tylko podkładka etykiety), w MUI białe, w Angularze przezroczyste. Reguła z opisu `surface/page` („na tle strony kontrolki są białe”) mówi: białe. Decyzja do podjęcia w Figmie, potem jedna linia w adapterze.
- **`toggleButton` wybrany w tone=default:** treść w Figmie `primary/main`, w specu i obu adapterach `primary/dark`. Do ujednolicenia w Figmie.
- `toggleButtonGroup` na ciemnym tle (`onColor`): nie ma wariantu.
- Luki parytetu adaptera Angular wobec Figmy i MUI: `textField` / `select` / pickery size extraSmall i small, `switch` size small i large, `select` menuSize=small, labelPlacement top / bottom.
- Flutter: `flutter test` dalej czeka na maszynę z Flutterem; `tone` i widgety (M) w 0.14.0.
- MUI chip disabled soft / outlined: kolor zamiast krycia `opacity/36` (bez pomiaru).

## Jakość

- **Web:** test kontraktu 575/575 (React i Angular; 24 nowe pomiary na stronie `fixtures`: tor, obrys i kciuk na tle strony, w Paper / `mat-card`, z atrybutem `default` na tle strony i `onPage` wewnątrz Paper). Kontrola negatywna: na paczce 0.12.0 spada 12 pomiarów onPage; po usunięciu reguł kontekstu default spada 11 pomiarów default (w tym ekran wzorcowy `choices`). Kontrola importów 36/36.
- **Tokeny:** zrzut z Figmy, suma kontrolna `a16463bf`, bez zmian względem 0.12.0. Diff: 0 nowych, 0 zmienionych, 0 usuniętych.
- **Flutter:** generator i kontrola krzyżowa z `resolved/tokens.mobile.json` OK (165 kolorów). `dart analyze` i `flutter test` nie były uruchomione (brak Fluttera w środowisku wydania).

## Diff tokenów 0.12.0 → 0.13.0

Brak zmian.
