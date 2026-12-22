# Rejestr odstępstw od Design Systemu PSEI

Paczka `psei-ds` w `frontend/vendor/psei-ds/` jest tylko do odczytu. Kiedy brakuje w niej czegoś, czego potrzebuje ekran z Figmy, albo coś działa w niej źle, wolno to nadpisać. Warunki:

1. Nadpisanie jest w jednym miejscu: `frontend/src/ds/` (motyw, tokeny lokalne, komponenty lokalne). W żadnym innym pliku aplikacji nie ma koloru, rozmiaru tekstu ani odstępu wpisanego wartością.
2. Każde odstępstwo ma tu wiersz: co, gdzie, dlaczego, wpis na stronie DS Gaps w Figmie BM-app, właściciel i termin. Termin to numer wydania paczki, które ma odstępstwo zlikwidować.
3. Gdy paczka dostarczy brakujący element, odstępstwo jest usuwane z kodu, a jego wiersz dostaje stan „zamknięte” z numerem wydania.

Odstępstwo bez wiersza w tym rejestrze nie przechodzi przeglądu PR. Komentarz `TODO(DS)` w kodzie nie zastępuje wiersza w rejestrze.

| Nr | Co | Gdzie w kodzie | Dlaczego | DS Gaps (Figma BM-app) | Właściciel | Termin | Stan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| O-01 | Komponenty lokalne: `declarationsStrip`, `topBar`, `presentationBar`, `metricCardContent`, `sparkline`, `pdcaStage`, `teamSummaryRow`, `recordingRow` ([opis](ui/komponenty-lokalne.md)) | `frontend/src/ds/local/` | DS ich nie ma | „Kafel wskaźnika”, „Pasek górny aplikacji (desktop)”, „Pasek trybu prezentacji”, „Etap procesu (PDCA)” | Mateusz | psei-ds 0.15.0 | w kodzie: `declarationsStrip`, `topBar`, `pdcaStage`, `teamSummaryRow` (redesign-dashboard); reszta planowane |
| O-02 | Kolory wykresów (miniwykres, trendy Recharts) | `frontend/src/ds/tokens.css` | DS nie ma tokenów wykresów; `charts/1–12` nie mają wartości Dark | „Wykresy i miniwykres” | Mateusz | psei-ds 0.16.0 | planowane |
| O-03 | Akcent etykiet deklaracji: Light `brand/primary`, Dark złoto #E8B04A (lokalna kolekcja Figmy „BMAPP Brand”) | `frontend/src/ds/tokens.css` | DS nie ma koloru akcentu marki zależnego od motywu | brak wpisu; kandydat `brand/highlight` albo tertiary | Mateusz | do ustalenia | w kodzie |
| O-04 | `chip` soft z obrysem `{rola}/border` | `frontend/src/ds/overrides.ts` | Spójność z `alert` soft; bez obrysu chip ginie na `paper` | „chip soft: obrys” | Mateusz | do ustalenia | w kodzie |
| O-05 | Pole w tabeli bez etykiety, z jednostką obok | `frontend/src/ds/local/recordingRow` | DS nie ma wariantu pola do tabeli | „textField: pole w tabeli i jednostka”, „Tabela z polami do edycji” | Mateusz | do ustalenia | planowane |
| O-06 | Chip otwierający menu (zmiana statusu) | `frontend/src/ds/local/recordingRow` | DS nie ma chipa z menu | „Chip otwierający menu (status do zmiany)” | Mateusz | do ustalenia | planowane |
| O-07 | Nagłówek sekcji nad kartą | `frontend/src/ds/local/SectionHeader` | Wzorzec przyjęty 17.12.2026, w DS go nie ma | „Nagłówek sekcji nad kartą” | Mateusz | psei-ds 0.15.0 | w kodzie |
| O-08 | Pary tokenów DS poniżej progu kontrastu (wymaganie „Both themes are legible”): jasny `text/error` na `surface/page` 4,15:1, `text/success` na `surface/page` 3,53:1 i `surface/default` 4,07:1, `text/warning` na `surface/page` 4,13:1, `warning/main` na `surface/page` 2,45:1 i `surface/default` 2,83:1, `border/strong` na `surface/page` 2,80:1; ciemny `text/error` na `surface/default` 4,28:1, `border/strong` na `surface/default` 2,95:1 | `frontend/src/styles/contrast.test.ts` (`KNOWN_SHORTFALLS`) | Wartości z Figmy DS; nie poprawiamy ich lokalnym kolorem. Test pilnuje, żeby lista nie przeżyła poprawki | brak wpisu, do dopisania | Mateusz | do ustalenia | w kodzie |
| O-09 | Przyciemnienie pod oknem (scrim) w Dark: `navy/900` z kryciem `opacity/56` zamiast `dark/opacity/36`; Light bez zmian | `frontend/src/ds/tokens.css` (`--bmapp-scrim`), `frontend/src/ds/overrides.ts` (`MuiBackdrop`); usunięte z kodu, scrim z paczki 0.14.1 (`--ds-scrim`) | W DS scrim to `dark/opacity/36`, a w trybie Dark rola `dark` jest jasna, więc scrim rozjaśniał stronę zamiast ją przyciemniać (Mateusz 22.12.2026: ma przyciemniać w obu motywach). Test `e2e/appearance.spec.ts` „The page is dimmed in either theme” | „✅ Scrim i cienie w Dark” (196:10027) | Mateusz | psei-ds 0.14.1 | zamknięte (psei-ds 0.14.1) |

Stany: planowane (jeszcze nie w kodzie) → w kodzie → zamknięte (wersja paczki).
