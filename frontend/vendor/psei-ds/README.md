# PSEI Design System – tokeny i adaptery 0.14.1

Wersja robocza (pre-1.0) z 21.12.2026, wygenerowana z pliku Figmy `9QacDwhimRKFB3KenbBS3G`. Co się zmieniło: `RELEASE-NOTES.md` (z tabelą migracji).
**Nazwy tokenów mogą się jeszcze zmienić przed 1.0.** Źródłem prawdy pozostaje Figma.

## Co jest w paczce

| Plik | Do czego |
|---|---|
| `CLAUDE.md` | Instrukcja dla Claude Code: zasady, pokrycie komponentów, procedura dla brakujących, odstępstwa. Dołącz do `CLAUDE.md` w repozytorium aplikacji |
| `css/ds.desktop.css` | Wszystkie tokeny jako CSS custom properties, platforma Desktop; jasny motyw na `:root`, ciemny w bloku `[data-ds-theme="dark"]` |
| `css/ds.mobile.css` | To samo dla aplikacji mobilnych (inne promienie, obrys i cień kart) |
| `css/typography.css` | 34 style tekstu jako klasy `.ds-typography-*` |
| `dtcg/*.json` | Tokeny w formacie W3C Design Tokens z zachowanymi aliasami (wejście do Style Dictionary). `base.json` = motyw jasny; `theme.light.json` / `theme.dark.json` = warstwa Alias w każdym motywie |
| `resolved/*.json` | Płaska mapa `nazwa → wartość końcowa`, do podglądu i dla agentów. Klucz `dark` = tokeny, które w ciemnym motywie mają inną wartość |
| `adapters/agGrid/` | Motyw AG Grid i komunikaty w miejscu wierszy (`dsGridOverlay.ts`) dla React i Angular (osobny README) |
| `adapters/mui/` | Motyw MUI (`dsTheme`, `dsThemeWithDark`), komponenty `DsIconButton`, `DsAlertActions`, `DsNavGroup`, `DsAvatar`, `DsKeyValue`, `DsLink` i pickery dat MUI X dla React (osobny README) |
| `adapters/angular/` | Motyw Angular Material M3, dyrektywy i komponenty DS (breadcrumbs, pagination, avatar, link, keyValueRow…), `DsColorSchemeService` i formaty dat (osobny README) |
| `adapters/flutter/` | Pakiet Dart `psei_ds` dla aplikacji mobilnych we Flutterze: tokeny (platforma Mobile), style tekstu z fontami, cienie, ikony własne i motyw dla `material_ui` (osobny README; tylko jasny motyw) |
| `examples/react/`, `examples/angular/` | Ekrany `flights (DS)` i `logBookEntryForm (DS)` z Playground odtworzone w obu frameworkach. **Przykład techniczny, nie wzorzec UX** (sekcja niżej) |
| `assets/` | Logo PSE (znak podstawowy) z biblioteki Figmy: `pseLogo.white.svg` (ciemne tło), `pseLogo.default.svg` (jasne tło); `icons/psei/` ikony własne spoza Material Icons (SVG, `currentColor`) |
| `RELEASE-NOTES.md` | Zmiany w tej wersji (komponenty, tokeny, adaptery) i tabele migracji |
| `manifest.json` | Wersja, źródło, liczności, motywy i konteksty, co wyłączono z eksportu |

Web: ładujesz **jeden** bundle (`ds.desktop.css` albo `ds.mobile.css`) plus `typography.css`. Flutter: tylko `adapters/flutter` (nie korzysta z CSS ani JSON, tokeny są w Darcie).
Fonty: Plus Jakarta Sans (400, 500, 600, 700) i JetBrains Mono (400), np. z Google Fonts.

## Zasady użycia

1. **Używaj tylko tokenów publicznych:** Semantic (`--ds-surface-*`, `--ds-text-*`, `--ds-border-*`, `--ds-scrim`, `--ds-shadow-key`, `--ds-shadow-ambient`, role kolorów), Shape (`--ds-spacing-*`, `--ds-borderRadius-*`, `--ds-size-control-*`, `--ds-opacity-*`, `--ds-focusRing-*`), Platform (`--ds-radius-*`, `--ds-borderWidth-card`, `--ds-shadow-card-*`), Table Density (`--ds-table-*`), Nesting (`--ds-radius-surface`), Typography i `--ds-elevation-*`.
2. **Nie używaj** `--ds-primitive-*`, `--ds-alias-*`, `--ds-scale-*`. To warstwa, z której zbudowane są tokeny publiczne. Zmiana rampy kolorów zmieni je bez ostrzeżenia, a w trybie ciemnym `--ds-alias-*` mają zupełnie inne wartości.
3. Nazwa w CSS = ścieżka zmiennej w Figmie, `/` → `-`, camelCase bez zmian: `surface/sunken` → `--ds-surface-sunken`. Ta sama nazwa jest wpisana w Figmie w polu Code syntax (Web), więc Dev Mode i Figma MCP pokazują dokładnie to, co jest w CSS.
4. Gęstość tabel: domyślnie `medium`. Dla widoków analitycznych ustaw `data-ds-table-density="small"` na kontenerze tabeli.
5. **Zagnieżdżenie (Nesting):** `--ds-radius-surface` to promień powierzchni zależny od kontekstu: samodzielnie `radius/card`, w treści `paper` / `card` / `dialog` `radius/inset`. Adaptery MUI i Angular ustawiają to same; we własnym kontenerze dodaj `data-ds-nesting="nested"` na jego zawartości (nie na samym kontenerze).
6. **Kontekst tła (`tone`):** atrybut `data-ds-tone` mówi, na czym stoi komponent: `default` (paper, card, dialog: `surface/default`), `onPage` (tło strony `surface/page`), `onColor` (`surface/inverse`, `primary/dark`). Adaptery ustawiają `default` same w paper / card / dialog / menu, a poza nimi obowiązuje `onPage`; atrybut dawaj tylko na własnych kontenerach aplikacji (np. `<div data-ds-tone="default">` dla własnego białego panelu, `onColor` na ciemnym banerze). `onPage` zmienia `toggleButtonGroup` (tor biały z obrysem, zaznaczenie soft), pozostałe komponenty wyglądają na `page` tak jak na `default`.
7. **Motyw (`data-ds-theme`):** `light` albo `dark` na `<html>`. Brak atrybutu = jasny. Szczegóły w sekcji „Tryb ciemny”.
8. Fokus: globalny pierścień tylko na `:focus-visible` (`--ds-focusRing-width`, `--ds-focusRing-offset`, `--ds-border-focus`, `--ds-border-focusOnColor` na ciemnym tle).
9. Tokeny ze `states` w nazwie to zawsze półprzezroczyste nakładki, nie kolory tła (hover 8 %, pressed 12 %, selected na ciemnym 16 %).

## Tryb ciemny (od 0.14.0)

Źródło: tryb Dark kolekcji Alias w Figmie (wypełniony 16.12.2026, sprawdzony na ekranach BMAPP). Semantic, Shape, Platform i style się nie zmieniają; w Dark inne są tylko wartości ról kolorów pod spodem.

**Mechanizm:** atrybut `data-ds-theme="dark"` na `<html>`. Blok `[data-ds-theme="dark"]` w `ds.desktop.css` i `ds.mobile.css` nadpisuje warstwę Alias, deklaruje ponownie każdy token, który od niej zależy, i ustawia `color-scheme: dark` (natywne pola i paski przewijania).

Dlaczego atrybut na `<html>`, a nie klasa albo `@media (prefers-color-scheme)`:
- Ten sam wzorzec co `data-ds-tone`, `data-ds-nesting` i `data-ds-table-density`: kontekst ustawia się atrybutem `data-ds-*`, bundle CSS ma tylko `:root` i atrybuty, bez selektorów frameworków.
- Sam `@media` nie da ręcznego przełącznika. Atrybut obsługuje trzy tryby: jasny, ciemny i „zgodnie z systemem” (aplikacja ustawia atrybut z `matchMedia`) oraz przełączanie bez przeładowania.
- MUI ustawia dokładnie ten atrybut sam (`colorSchemeSelector: 'data-ds-theme'`), więc paleta MUI i tokeny DS przełączają się razem. W Angularze robi to `DsColorSchemeService`.
- Ponowna deklaracja zależnych tokenów jest konieczna: zmienna z `var()` rozwiązuje się na elemencie, na którym ją zadeklarowano, a potomkowie dziedziczą wynik. Bez niej `--ds-surface-default` z `:root` nie przełączyłby się na kontenerze z atrybutem. Dzięki temu atrybut działa też na kontenerze dla treści na tokenach (np. podgląd). Komponenty Angular Material przełączają się tylko z atrybutem na `<html>`.

Podpięcie: React `dsThemeWithDark` + `useColorScheme()` (`adapters/mui/README.md`), Angular `DsColorSchemeService` + skrypt w `index.html` (`adapters/angular/README.md`). **Aplikacja tylko w jasnym motywie nie robi nic:** `dsTheme` i Angular bez usługi zachowują się jak w 0.13.x, niezależnie od ustawień systemu.

**Cienie i scrim (od 0.14.1)** są ciemne w obu motywach: `--ds-scrim` (tło pod oknem) i `--ds-shadow-key` / `--ds-shadow-ambient` (z nich zbudowane są `--ds-elevation-*` i `--ds-shadow-card-*`). Własny cień bierz z `--ds-elevation-*`, własne tło modalne z `--ds-scrim`. Nie buduj ich z `--ds-dark-*`: rola `dark` to kolor treści, więc w Dark jest jasna. Nakładki stanu (`*/opacity/8|12`) właśnie dlatego w Dark rozjaśniają i tak ma być.

Wartości Dark, które w Figmie czekają jeszcze na decyzję DS (kod odtwarza je wiernie, test kontraktu to potwierdza):
- `surface/inverse` w Dark jest jasne, a `inverse/*` i `state/onColor/*` zostają białe: elementy `inverse` / `tone=onColor` na `surface/inverse` (akcja snackbara, sidebar) mają w Dark za mały kontrast.
- `charts/*` nie ma w paczce (tokeny wykresów w 0.16.0).

## Typografia (od 0.14.0)

Jedna skala bez podziału Desktop / Mobile: `headings/display` 32, `headings/h1`–`h6` 24 / 20 / 18 / 16 / 14 / 12 (wszystkie SemiBold, interlinia 140 %, h2 z odstępem liter 0,5), nowe `body/compact` i `body/compactStrong` 14. **Te same nazwy h1–h6 mają inne wartości niż w 0.13.x** (było 56 / 48 / 38 / 32 / 25 / 20): tabela migracji w `RELEASE-NOTES.md`.

Nagłówek wybieraj według roli, nie rozmiaru: tytuł ekranu `h1`, tytuł okna i paska `h2` (dialog, appBar, bottomSheet), tytuł sekcji w karcie `h3`, duża liczba lub tytuł okładki `display`. Element HTML (`<h1>`, `<h2>`) wynika ze struktury strony, nie ze stylu.

## Odstępstwa od DS: legalna droga wyjścia

Paczka jest tylko do odczytu (plików w `css/`, `dtcg/`, `resolved/`, `adapters/` nie edytujesz). Kiedy aplikacja potrzebuje czegoś, czego DS jeszcze nie ma albo co w DS jest błędne, nie zatrzymuje się i nie łata po cichu. Robi to jawnie:

1. **Jedno miejsce w kodzie aplikacji** na wszystkie nadpisania DS, np. `src/ds-overrides/` (BMAPP: `frontend/src/ds`). Nazwa katalogu jest dowolna, ważne, że jest jeden i wpisany w nagłówku rejestru. React: rozszerzenie motywu `createTheme(dsTheme, { components: { … } })` i lokalne komponenty; Angular: mixiny `mat.*-overrides` w osobnym SCSS ładowanym po `_ds-material.scss`. Nigdzie indziej: żadnych hexów ani wartości w px w ekranach.
2. **Wpis w rejestrze odstępstw** w repozytorium aplikacji (np. `docs/ds-odstepstwa.md`), jeden wiersz na odstępstwo:

   | Co | Dlaczego | DS Gaps | Właściciel | Termin |
   |---|---|---|---|---|
   | np. kafel wskaźnika `metricCard` (lokalny komponent) | DS nie ma kafla ze statusem | link do wpisu na stronie 📝 DS Gaps w pliku Figmy aplikacji | osoba odpowiedzialna | wydanie paczki, które ma to przejąć, np. `psei-ds 0.15.0` |

3. **Każde nadpisanie w kodzie ma komentarz z odwołaniem do wiersza rejestru** (`// ds-odstepstwa: metricCard`). Komentarz `TODO(DS)` bez wpisu w rejestrze nie jest odstępstwem, tylko długiem.
4. **Przy aktualizacji paczki** przeglądasz rejestr: co nowa wersja przejęła, usuwasz z `src/ds-overrides/` i z rejestru. Odstępstwo po terminie wraca do właściciela DS jako pytanie.

Dzięki temu zakazy z `CLAUDE.md` („nie edytuj paczki”, „nie dodawaj tokenów”) zawsze mają legalne wyjście, a właściciel DS widzi w jednym miejscu, czego aplikacjom brakuje.

## Ekrany wzorcowe: przykład techniczny, nie wzorzec UX

`examples/` pokazują, **jak podpiąć adaptery i złożyć ekran z komponentów DS** (rama aplikacji, tabela AG Grid, formularz, komunikaty, pola wyboru, przełączanie motywu logo). Nie są wzorcem projektowym: układ, gęstość, treści i kolejność sekcji odtwarzają makiety z Playground i nie przeszły przeglądu UX. Nowy ekran projektuje się w Figmie na komponentach DS (z przeglądem UX), a z przykładów bierze się tylko technikę podpięcia. Domyślne ustawienia przykładów (np. sidebar, `defaultMode="light"`) nie są zaleceniem dla każdej aplikacji.

## Świadome decyzje eksportu

- **Tryb ciemny przez atrybut, nie przez drugi bundle.** Platforma (Desktop / Mobile) to dalej osobny bundle; motyw to kontekst w obrębie bundla (uzasadnienie wyżej).
- **Krycie 0–1 zamiast aliasu.** W Figmie `opacity/*` wskazuje na Scale (liczby 0–100). W kodzie krycie i wymiar to różne typy, więc `--ds-opacity-8` = `0.08`.
- **Kolory z kryciem** (`*/opacity/*`, `*/states/*`, `text/inverseSecondary` itd.) to `color-mix()`, więc trzymają referencję do koloru bazowego i przełączają się z motywem. W JSON DTCG mają wartość rozwiązaną i źródło w `$extensions`.
- **Wymiary w px.** Przejście na rem do ustalenia z zespołami.
- **Pominięte:** tokeny `charts/1–12` i style `typography/charts/*` (w Figmie surowe wartości bez łańcucha Alias i bez trybu Dark; tokeny wykresów w 0.16.0), styl wypełnienia `gradient/main`, typografia slajdów Story (ExtraBold 64–112).
- **Źródło:** zmienne lokalne pliku (także ukryte przed publikacją Primitive, Alias, Scale), nie biblioteka. Kolejność tokenów w plikach jest naturalna według nazwy (`primary-50`, `primary-100`, …), nie według panelu Figmy.

## Znane braki (do zamknięcia przed 1.0)

- Wartości Dark do decyzji w Figmie: `inverse/*` na `surface/inverse` (sekcja „Tryb ciemny”).
- Tokeny i zasady wykresów (0.16.0).
- Flutter bez trybu ciemnego.
- `sidebar` zwinięty (`collapsed=true`) bez adaptera.
- Responsywność aplikacji webowych na telefonie (Platform przez media query) nierozstrzygnięta.
- `paragraphSpacing` nagłówków nie jest przeniesiony do klas (jest w DTCG w `$extensions`).
