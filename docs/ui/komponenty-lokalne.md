# Komponenty lokalne BMAPP

Komponenty narysowane w pliku Figmy BM-app (strona Local Components `5:3`; `topBar` na stronie Desktop), których Design System PSEI jeszcze nie ma. Każdy jest zbudowany z komponentów i tokenów DS. W kodzie trafiają do `frontend/src/ds/local/` jako komponenty React na MUI, o tych samych właściwościach co w Figmie. Każdy ma wpis w [rejestrze odstępstw](../ds-odstepstwa.md) i po sprawdzeniu w kodzie przechodzi do DS.

Nazwy właściwości w kodzie są takie same jak w Figmie, bez przyrostka `Text`. Na przykład `nameText` → `name`.

| Komponent | Figma | Właściwości i warianty | Do czego | Podstawa w MUI |
| --- | --- | --- | --- | --- |
| `declarationsStrip` | 120:7780 | `missionText`, `visionText`, `valuesText`, `goalsText` | Pasek 32 px nad paskiem aplikacji na każdym ekranie: misja, wizja, wartości, cele (wymóg korporacyjny). Klik otwiera okno deklaracji (121:7643). Etykiety w kolorze akcentu deklaracji (odstępstwo O-03). | `Box` + `Typography`, `Dialog` |
| `topBar` | 139:8566 | `menu`: closed / teams; `theme`: light / dark | Pasek aplikacji 64 px: logo PSE Innowacje, „Board Meetings”, zakładki Pulpit / Zespoły (z menu) / Administracja (tylko administrator) wyśrodkowane względem paska, przełącznik motywu, menu konta. | `AppBar` + `Tabs` + `Menu` |
| `presentationBar` | 71:3851 | `teamText`, `meetingText` | Pasek trybu prezentacji 64 px: zespół, spotkanie ‹ ›, zakładki Wskaźniki / Problemy i zadania / Pulse Check, motyw, „Ukryj nazwiska”, „Zakończ prezentację” (outlined). | `AppBar` + `Tabs` |
| `metricCardContent` | 8:199 | `nameText`, `valueText`, `unitText`, `targetText`, `changeText`, `changeIconSwap`; `status`: success / warning / error / noData | Treść kafla wskaźnika: nazwa, chip statusu, wartość (`display` 32) z jednostką, cel, jedna zmiana od poprzedniego spotkania, miniwykres. Cały kafel (`card`) prowadzi do szczegółów. | `Card` + `CardActionArea` |
| `sparkline` | 6:1566 | — | Miniwykres trendu 240 × 40 z kropką ostatniej wartości w kolorze statusu. W Figmie zastępczy; w kodzie Recharts. | Recharts |
| `pdcaStage` | 6:1565 | `stage`: notStarted / plan / do / check / act | Etap PDCA problemu lub zadania: chip soft small z ikoną etapu. Tylko do odczytu; etap zmienia się z menu „Więcej”, nie kliknięciem w chip. | `Chip` |
| `teamSummaryRow` | 118:7527 | `teamText`, `metaText`, `activeValue`, `activeLabel`, `overdueValue`, `closedValue`; `state`: enabled / hover | Wiersz zespołu na Pulpicie: nazwa, rola i harmonogram, statystyki problemów i zadań, chevron. Cały wiersz prowadzi na Tablicę. | `Box` z linkiem rozciągniętym na cały wiersz (link „zamknięte” do archiwum leży nad nim) |
| `recordingRow` | 61:3460 | `nameText`, `metaText`, `message`, `messageText`, `saved`, `saving`, `saveError`; `kind`: number / rag / readOnly | Wiersz tabeli „Wpisz wyniki”: nazwa i cel, wartość z jednostką (pole small bez etykiety), status jako chip z menu, komentarz, stan zapisu. Dla RAG grupa przycisków Zielony / Żółty / Czerwony. | `TableRow` + `TextField` + `Chip` + `Menu` |
| `recordingCardContent` | 68:3932 | jak `recordingRow` + `saveStateVisible`, `saveStateText`; `kind`: number / rag | To samo co `recordingRow`, jako karta na telefonie (390 px). Etap 8. | `Paper` |
| `declarationsBand` | 10:261 | `size`: full / compact / mobile | Pas deklaracji z poprzedniej rundy. Na desktopie zastąpiony przez `declarationsStrip`; wariant `mobile` zostaje na telefonie do decyzji korporacji. | — |

W kodzie od etapu 3 (zmiana `redesign-dashboard`, 22.12.2026): `DeclarationsStrip.tsx`, `TopBar.tsx`, `PdcaStage.tsx`, `TeamSummaryRow.tsx` i `SectionHeader.tsx` w `frontend/src/ds/local/`.

Od etapu 4 (zmiana `board-tiles-and-presentation`): `PresentationBar.tsx`, `MetricCardContent.tsx` z `StatusChip.tsx` i `Sparkline.tsx`; do tego wspólne `Disclosure.tsx` (sekcja zwijana), `DataTable.tsx` (tabela do czytania) i `tabCaption.tsx` (etykieta zakładki z ikoną).

Od kroku K3 (zmiana `redesign-recording-view`): `CellField.tsx` (pole w tabeli) i `StatusMenuChip.tsx` (chip z menu); sam wiersz `recordingRow` jest w `frontend/src/features/board/recording/`, bo zawiera logikę zapisu.

Liczby wzorców są w [normie interfejsu](../interfejs.md), w sekcji „Wzorce”.

## Wzorce, które nie są komponentami

- **Nagłówek sekcji nad kartą:** tytuł `headings/h4` + licznik `ui/caption` (albo akcje) w jednym rzędzie, 8 px nad `paper`. W kodzie jeden komponent `SectionHeader`, kandydat do DS (DS Gaps: „Nagłówek sekcji nad kartą”).
- **Blok zadań przed spotkaniem:** tło `primary/subtle`, promień `radius/surface`, wiersze z ikoną rodzaju zadania (`edit` dla wyniku, `monitor_heart` dla Pulse Check), separatory `divider` emphasis=default. Dwa lub więcej brakujących wyników zbiera się w jeden wiersz „Wpisz N wyniki”.
- **Wiersz spotkania:** dwie linie: zespół `body/mediumStrong`, pod nim data i godzina `body/compact` z dopiskiem względnym w nawiasie.
