# Norma interfejsu BMAPP

Stan: 21.12.2026. Źródło: plik Figmy BM-app (`gEpLoQiSiqSWu5WlVhamaq`) na Design Systemie PSEI (`9QacDwhimRKFB3KenbBS3G`), typografia DS 0.14.0. Obrazy ramek: [`docs/ui/`](ui/README.md).

Norma podaje liczby, a nie same nazwy komponentów. Jeśli kod różni się od tej normy, jest to błąd kodu albo odstępstwo wpisane do [`docs/ds-odstepstwa.md`](ds-odstepstwa.md). Trzeciej możliwości nie ma. Zmiana normy wymaga zmiany ramek w Figmie.

Kolory zawsze podajemy jako tokeny Semantic DS (`text/primary`, `surface/page`…), nigdy jako wartości. Wartości dla obu motywów są w paczce psei-ds.

## Rama ekranu

| Element | Desktop | Tryb prezentacji |
| --- | --- | --- |
| Okno odniesienia | 1440 × 900 | 1920 × 1080 |
| Pasek deklaracji `declarationsStrip` | 32, stały, tło `surface/sunken` | 32, stały |
| Pasek aplikacji `topBar` | 64, stały | `presentationBar` 64, stały |
| Obszar treści `main` | przewija się pod paskami; padding 32 (`spacing/8`) | padding 32 |
| Szerokość treści | 1376 (1440 − 2 × 32) | 1856 |
| Tło strony | `surface/page` | `surface/page` |

Paski się nie przewijają. Przewija się tylko obszar treści.

## Układ treści

| Co | Wartość | Token |
| --- | --- | --- |
| Odstęp między blokami strony (nagłówek, sekcje, wiersze sekcji) | 24 | `spacing/6` |
| Odstęp między kolumnami | 24 | `spacing/6` |
| Tytuł sekcji → karta pod nim | 8 | `spacing/2` |
| Tytuł ekranu → podtytuł | 4 | `spacing/1` |
| Padding treści w `paper` (bloki treści) | 24 | `spacing/6` |
| Padding treści w `paper` z listą lub tabelą | 12–16 | `spacing/3`, `spacing/4` |
| Odstęp między elementami w bloku | 12 lub 16 | `spacing/3`, `spacing/4` |
| Promień wewnętrznego bloku (np. blok zadań na Pulpicie) | 8 | `radius/surface` |
| Pulpit: kolumny | 872 + 480 | — |

## Typografia według ról

Krój Plus Jakarta Sans, wartości identyfikatorów (np. `PC-2026-07`) w JetBrains Mono. Bez wersalików i bez rozstrzelenia liter.

| Rola | Styl DS | Rozmiar / interlinia | Grubość | Kolor |
| --- | --- | --- | --- | --- |
| Wartość na kaflu wskaźnika | `headings/display` | 32 / 140 % | SemiBold | `text/primary` |
| Tytuł ekranu | `headings/h1` | 24 / 140 % | SemiBold | `text/primary` |
| Tytuł sekcji nad kartą („Nadchodzące spotkania”, „Problemy”) | `headings/h4` | 16 / 140 % | SemiBold | `text/primary` |
| Licznik przy tytule sekcji („2 pozycje”, „3 aktywne”) | `ui/caption` | 12 / 160 % | Regular | `text/secondary` |
| Podtytuł ekranu, data dzisiejsza | `body/medium` | 16 / 140 % | Regular | `text/secondary` |
| Nazwa zespołu w wierszu spotkania | `body/mediumStrong` | 16 / 140 % | SemiBold | `text/primary` |
| Nazwa zadania, osoby, pozycji listy | `body/compactStrong` | 14 / 140 % | SemiBold | `text/primary` |
| Opis pod nazwą (meta), termin, data spotkania | `body/compact` | 14 / 140 % | Regular | `text/secondary` |
| Meta drugiego rzędu | `body/small` | 12 / 140 % | Regular | `text/secondary` |
| Nagłówek kolumny tabeli, etykieta grupy pól | `ui/labelMedium` | 12 / 130 % | Medium | `text/secondary` |
| Tekst chipa small (status, etap) | `ui/labelSmall` | 10 / 130 % | Medium | rola chipa |
| Etykieta przycisku medium / small | `button/medium` / `button/small` | 14 / 12 | SemiBold | wg przycisku |

Względna data zawsze w nawiasie: „pon. 21.12, 09:30 (za 5 dni)”, „(dziś)”, „(jutro)”.

## Kontrolki

| Kontrolka | Wariant | Wysokość |
| --- | --- | --- |
| Przycisk główny (jeden na ekranie) | `button` primary filled medium | 40 |
| Pozostałe akcje | `button` primary outlined / ghost, medium lub small | 40 / 32 |
| Akcja w wierszu bloku zadań | `button` primary filled small (najbliższe zadanie) albo outlined small | 32 |
| Ikona akcji („Więcej”, motyw) | `button` dark ghost, bez etykiety | 40 (medium) / 32 (small) |
| Pole tekstowe w formularzu i w tabeli | `textField` outlined small (etykieta nad polem; w tabeli bez etykiety) | 32 |
| Wyszukiwarka nad listą | `textField` outlined medium z ikoną `search` | 40 |
| Filtr na tle strony | `toggleButtonGroup` medium, `tone=onPage` | 40 (segment 32) |
| Zakładka paska aplikacji i ekranu zespołu | `tab` | 48 |
| Chip statusu i etapu | `chip` soft small z obrysem `{rola}/border` | 24 |
| Chip w trybie prezentacji | `chip` soft medium | 32 |
| Wiersz listy (dwie linie) | `listItem` small twoLine | 56 |
| Wiersz listy (trzy linie) | `listItem` small threeLine | 72 |
| Wiersz tabeli „Wpisz wyniki” | `recordingRow` | 62, z komunikatem 87 |
| Pasek postępu | `linearProgress` | 4 |
| Przełącznik („Ukryj nazwiska”) | `switchWithLabel` small | 16 |

## Zasady

- Jedna akcja filled na ekranie. Reszta outlined albo ghost; rzadkie akcje w menu „Więcej”.
- `card` tylko wtedy, gdy kliknięcie całości coś robi (kafel wskaźnika). Kontenery nieklikalne to `paper` level0.
- Tytuł sekcji stoi nad kartą, nie w niej.
- Status zawsze słowem i ikoną, nie samym kolorem.
- Link bez podkreślenia; podkreślenie tylko w hover.
- Ikony: Material Icons Rounded (domyślnie), Outlined (uzupełnienie).
- Na tle strony kontrolki z osią `tone` mają `tone=onPage`.

## Do ujednolicenia

- **Nagłówki grup wskaźników** mają trzy style: na Tablicy `ui/labelLargeStrong` 14 `text/secondary`, w „Wpisz wyniki” `headings/h5` 14 `text/primary`, w trybie prezentacji `headings/h3` 18. Decyzja przed etapem 4 (Tablica).
