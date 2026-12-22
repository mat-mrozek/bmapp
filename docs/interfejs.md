# Norma interfejsu BMAPP

Stan: 22.12.2026. Źródło: plik Figmy BM-app (`gEpLoQiSiqSWu5WlVhamaq`) na Design Systemie PSEI (`9QacDwhimRKFB3KenbBS3G`), paczka psei-ds 0.14.1. Obrazy ramek: [`docs/ui/`](ui/README.md).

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

Krój Plus Jakarta Sans, wartości identyfikatorów (np. kod projektu `PC-2026-07`) w JetBrains Mono (`fontFamilyCode`), w tym samym rozmiarze co otaczający tekst. Nazwa produktu nie jest identyfikatorem. Bez wersalików i bez rozstrzelenia liter.

| Rola | Styl DS | Rozmiar / interlinia | Grubość | Kolor |
| --- | --- | --- | --- | --- |
| Wartość na kaflu wskaźnika | `headings/display` | 32 / 140 % | SemiBold | `text/primary` |
| Tytuł ekranu | `headings/h1` | 24 / 140 % | SemiBold | `text/primary` |
| Tytuł sekcji nad kartą („Nadchodzące spotkania”, „Problemy”) i nagłówek grupy wskaźników na Tablicy i w trybie prezentacji („Niezawodność”) | `headings/h4` | 16 / 140 % | SemiBold | `text/primary` |
| Nagłówek grupy wskaźników jako wiersz w tabeli „Wpisz wyniki” | `headings/h5` | 14 / 140 % | SemiBold | `text/primary` |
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
| Wiersz „Przypisane do mnie” | `listItem` small threeLine, zawsze (także gdy opis ma jedną linię), żeby wiersze listy miały równą wysokość | 72 |
| Wiersz tabeli „Wpisz wyniki” | `recordingRow` | 62, z komunikatem 87 |
| Pasek postępu | `linearProgress` | 4 |
| Przełącznik („Ukryj nazwiska”) | `switchWithLabel` small | 16 |

## Wzorce (pilot Pulpitu, etap 3)

Przyjęte po porównaniu zrzutów z ramkami 22.12.2026. Kod: komponenty lokalne w `frontend/src/ds/local/` (odstępstwo O-01) i `frontend/src/features/dashboard/`. Ramki: Pulpit Light 115:6997, Dark 115:7775 i ich stany.

### Pasek deklaracji i okno deklaracji (`declarationsStrip`)

| Co | Wartość |
| --- | --- |
| Pasek | 32 wysokości, padding poziomy 32 (`spacing/8`), tło `surface/sunken`, odstęp między deklaracjami 16 (`spacing/4`) |
| Tekst w pasku | etykieta `body/smallStrong` w kolorze `declarations/label` (odstępstwo O-03), treść `body/small` `text/secondary`, jedna linia; na końcu ikona `info` 16 |
| Kliknięcie paska | okno `dialog`: tytuł „Misja, wizja, wartości i cele”, cztery pary etykieta `ui/labelMedium` (`declarations/label`) + treść `body/medium` `text/primary`, odstęp między parami 12, zamykanie ikoną `close` i Esc |

### Pasek aplikacji (`topBar`)

| Co | Wartość |
| --- | --- |
| Wysokość, padding | 64, padding poziomy 32 |
| Z lewej | logo PSE Innowacje 28 (w Dark wariant biały), separator 24, „Board Meetings” `ui/labelLarge` SemiBold |
| Środek | zakładki `tab` 48, wyśrodkowane względem całego paska (nie wolnego miejsca): Pulpit, Zespoły (menu, ikona `expand_more` na końcu), Administracja tylko dla administratora |
| Menu „Zespoły” | zespoły użytkownika, separator, „Wszystkie zespoły” |
| Z prawej | przełącznik motywu (`button` dark ghost, bez etykiety, 40), menu konta (ikona, imię i nazwisko, `expand_more`): adres e-mail, „Motyw zgodny z systemem”, zmiana języka, wylogowanie |
| Przewijanie | pasek deklaracji i `topBar` stoją, przewija się treść |

### Nagłówek sekcji nad kartą (`SectionHeader`, odstępstwo O-07)

Tytuł `headings/h4` 16 `text/primary`, opcjonalny licznik `ui/caption` 12 `text/secondary` po prawej („2 pozycje”, „Wszystkie spotkania · 4 →”). Tytuł → karta 8. Karta `paper` level0 z paddingiem 24. Tytuł bez własnego paddingu, równo z krawędzią karty.

### Wiersz spotkania

| Element | Wartość |
| --- | --- |
| Nazwa zespołu | `body/mediumStrong` 16 `text/primary` |
| Data | `body/compact` 14 `text/secondary`: „pon. 21.12, 09:30 (za 5 dni)”, bez roku |
| Chip prowadzącego | `chip` small: „Prowadzisz” (info, soft) albo „Prowadzi: Imię Nazwisko” (outlined) |
| Postęp zespołu | `linearProgress` 4 + `ui/caption` „Wyniki 2 z 7 · Pulse Check 0 z 4 · 4 osoby jeszcze nie przekazały danych”, odstęp 4 |
| Odstępy | między elementami wiersza 12, między przyciskami 8, między wierszami 16 z separatorem |
| Rozwinięty | otwarte spotkanie, przy którym użytkownik ma zadania: blok zadań i akcje zespołu (Gotowość zespołu outlined, Otwórz tablicę ghost; w dniu spotkania „Rozpocznij spotkanie” zamiast „Otwórz tablicę”) |
| Skrócony | pozostałe otwarte spotkania i terminy z harmonogramu: dwie linie + jedna akcja po prawej („Otwórz spotkanie” outlined small dla terminu jeszcze nieotwartego) |
| Akcja filled | tylko jedna na ekranie, w najbliższym spotkaniu: „Rozpocznij spotkanie” w dniu spotkania, inaczej pierwsze zadanie, inaczej „Gotowość zespołu” |

### Blok zadań przed spotkaniem

Tło `primary/subtle`, promień `radius/surface` 8, padding 16, bez nagłówka (dla czytników ekranu etykieta „Twoje zadania przed spotkaniem”). Wiersz: ikona rodzaju zadania 20 `text/secondary` (`edit` wynik, `monitor_heart` Pulse Check), nazwa `body/compactStrong`, opis `body/small` `text/secondary`, akcja `button` small po prawej. Między wierszami separator `divider` emphasis=default, odstęp 12. Jeden brakujący wynik = wiersz z nazwą wskaźnika; dwa i więcej = jeden wiersz „Wpisz N wyników”. Gdy nic nie zostało: `alert` success soft „Od Ciebie wszystko gotowe na spotkanie” z tym, co zrobione.

### Wiersz zespołu (`teamSummaryRow`)

Cały wiersz prowadzi do tablicy zespołu. Z lewej ikona `groups`, nazwa `ui/labelLargeStrong` 14, opis `ui/caption` 12 `text/secondary` („Lider · 4 osoby · spotkania w poniedziałki o 09:30”). Z prawej „Problemy i zadania” `ui/labelMedium` nad trzema liczbami `headings/h2` z podpisem `ui/caption` (aktywne z rozbiciem, po terminie, zamknięte jako link do archiwum), odstęp między liczbami 24, chevron. Hover: warstwa `surface/states/hover`, wystaje poza treść 12 w poziomie i 8 w pionie, `radius/surface`.

### Stany bez ramek

Ładowanie: paski od razu, w treści szkielety kart (`skeleton`) w układzie strony. Błąd: `alert` error z „Spróbuj ponownie”. Pusto: zdanie `body/compact` `text/secondary` w karcie sekcji („Brak nadchodzących spotkań”, „Nic nie jest do Ciebie przypisane”); użytkownik bez zespołu: karta z linkiem do listy zespołów.

## Wzorce (Tablica, etap 4)

Przyjęte 22.12.2026 ([PR #8](https://github.com/mat-mrozek/bmapp/pull/8)). Liczby zmierzone w aplikacji przy 1440 × 900. Kod: `frontend/src/features/board/` i komponenty lokalne w `frontend/src/ds/local/` (odstępstwa O-01, O-02, O-10). Ramki: Tablica Light 23:606, Dark 34:1457.

Wzorców trybu prezentacji tu nie ma: tryb będzie przeprojektowany (runda F2 w Figmie, krok K5 w kodzie). Do tego czasu obowiązują jego ramki, a nie norma.

### Układ Tablicy

| Co | Wartość |
| --- | --- |
| Nagłówek zespołu | nazwa `headings/h1`, pod nią „Lider: … · 4 osoby · spotkania w …” `body/medium` `text/secondary`; po prawej „Tryb prezentacji” (outlined), „Wpisz wyniki” (filled), „Więcej” |
| Nagłówek → zakładki → pasek spotkania | odstęp 16 (`spacing/4`) |
| Kolumny | wskaźniki 912 (reszta szerokości) + problemy i zadania 440, odstęp 24 |
| Grupa wskaźników | tytuł `headings/h4`, 8 do kafli, 24 do następnej grupy |

### Pasek spotkania

| Element | Wartość |
| --- | --- |
| Wybór spotkania | poprzednie ‹ i następne › (`button` dark outlined, bez etykiety, 40), między nimi przycisk dark outlined 40 „Spotkanie niedz. 20.12.2026, 09:30” z `expand_more`, który otwiera listę spotkań od najnowszego; odstęp 8 |
| Stan spotkania | jedno zdanie `ui/caption` `text/secondary`: „Zakończone · wpisano 6 z 7 wyników · Pulse Check 4 z 4” |
| Z prawej | przełącznik „Ukryj nazwiska”; ukrywa też lidera w nagłówku i nie jest zapamiętywany |

### Podsumowanie statusów z filtrem

| Element | Wartość |
| --- | --- |
| Liczniki | `chip` soft medium 32, ikona i słowa („2 Żółte”), kolejność od najgorszego: czerwone, żółte, zielone, bez wyniku, bez progu; status bez wskaźników nie ma chipa; odstęp 8 |
| Filtr | `toggleButtonGroup` medium 40, `tone=onPage`: „Wszystkie · 7” i „Wymaga uwagi · 2” (czerwone i żółte); po wejściu zawsze „Wszystkie” |
| Położenie | jeden rząd 40, liczniki z lewej, filtr z prawej, 24 od sąsiednich bloków |

Liczniki nie są klikalne. Liczą zawsze wszystkie kafle, także przy włączonym filtrze.

### Kafel wskaźnika (`metricCardContent`)

| Element | Wartość |
| --- | --- |
| Karta | `card` z obrysem, promień `radius/card` 12, padding 16, cała klikalna, otwiera szczegóły wskaźnika |
| Rozmiar | co najmniej 280 szerokości, kafle dzielą rząd po równo (3 × 293 przy 1440), odstęp 16; kafle w rzędzie mają równą wysokość |
| Nazwa i status | nazwa `body/mediumStrong` 16 `text/primary`, zawija się; po prawej chip statusu small 24 z ikoną i słowem; status nadany ręcznie ma dopisek w chipie |
| Wartość | `headings/display` 32, obok jednostka `body/large` `text/secondary`, odstęp 4; przy wskaźniku RAG słowo zamiast liczby; bez wyniku „—” |
| Cel | `ui/caption` 12 `text/secondary`: „Cel ≥ 99,50 % · „komentarz””; bez progu „Brak progu” |
| Zmiana | jedna, od poprzedniego spotkania: ikona 16 i `ui/caption`; strzałka bez koloru, bo status niesie chip; dla wskaźnika w % różnica w „pp”; bez wyniku „Wpisuje: imię i nazwisko” |
| Miniwykres | 40 wysokości, na dole kafla; punkt w kolorze statusu tylko przy ostatniej wartości |
| Odstępy | między elementami kafla 12, między celem a zmianą 4 |

### Wiersz problemu i zadania

| Element | Wartość |
| --- | --- |
| Lista | `listItem` small w `paper` z paddingiem pionowym 16; nagłówek sekcji z licznikiem „3 aktywne”, chipem „Tylko moje” i „Dodaj” (ghost small) |
| Wysokość | 56 przy nazwie w jednej linii, 64 przy dwóch, 88 gdy chip nie mieści się obok nazwy i schodzi pod nią; padding poziomy 16; separator wcięty 16 |
| Nazwa | `body/compact` 14 `text/primary`, zawija się; obok chipy small „Nowy” (info, zgłoszone na tym spotkaniu) i „Po terminie” (error) |
| Opis | jedna linia `text/secondary`, ucinana: osoba · termin · problem źródłowy · wskaźnik |
| Z prawej | chip etapu `pdcaStage` small (tylko do odczytu) i „Więcej” 32 |
| Zachowanie | klik w wiersz otwiera edycję; etap zmienia się z menu „Więcej”; „Act” pyta o potwierdzenie, bo zamyka pozycję na stałe; bez „Cofnij” |

### Linia gotowości (zwijana)

Na Tablicy do kroku K3; potem przechodzi do „Wpisz wyniki” (`redesign-recording-view`). Karta `paper` pod paskiem spotkania, tylko przy spotkaniu, które jeszcze przyjmuje wyniki. Zwinięta: 48 wysokości, padding poziomy 16, ikona `pending_actions` 20, `body/compactStrong` „4 osoby jeszcze nie przekazały danych”, `expand_more` na końcu. Rozwinięta: dwie kolumny z nagłówkami `ui/labelMedium` (brakujące wyniki z właścicielem, brakujące odpowiedzi Pulse Check) i „Kopiuj adresy” outlined small. Gdy wszystko jest: jedna linia z ikoną `check_circle`, bez karty i bez rozwijania.

## Zasady

- Jedna akcja filled na ekranie. Reszta outlined albo ghost; rzadkie akcje w menu „Więcej”.
- `card` tylko wtedy, gdy kliknięcie całości coś robi (kafel wskaźnika). Kontenery nieklikalne to `paper` level0.
- Tytuł sekcji stoi nad kartą, nie w niej.
- Status zawsze słowem i ikoną, nie samym kolorem.
- Okno (`dialog`) przyciemnia stronę w obu motywach tokenem `scrim`; menu nie przyciemnia.
- Link bez podkreślenia; podkreślenie tylko w hover.
- Ikony: Material Icons Rounded (domyślnie), Outlined (uzupełnienie).
- Na tle strony kontrolki z osią `tone` mają `tone=onPage`.
