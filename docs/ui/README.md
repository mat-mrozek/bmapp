# Ekrany z Figmy

Obrazy ramek z pliku Figmy BM-app (`gEpLoQiSiqSWu5WlVhamaq`, strona Desktop), stan na 21.12.2026. Ekrany z przewijaną treścią są pokazane w całości, nie tylko pierwsze 900 px. To wzorzec do porównania ze zrzutami aplikacji (`npm run screenshots` w `frontend/`).

Obraz jest kopią. Jeśli różni się od Figmy, rację ma Figma, a obraz trzeba wymienić.

| Plik | Ramka Light | Ramka Dark | Ekran i stan | Adres dziś | Adres docelowy |
| --- | --- | --- | --- | --- | --- |
| `pulpit-light.png`, `pulpit-dark.png` | 115:6997 | 115:7775 | Pulpit lidera, stan podstawowy | `/` | `/` |
| `pulpit-wszystko-zrobione-light.png` | 124:7252 | 124:7648 | Pulpit: użytkownik zrobił swoje zadania | `/` | `/` |
| `pulpit-dzien-spotkania-light.png` | 150:9701 | 150:10483 | Pulpit w dniu spotkania | `/` | `/` |
| `pulpit-kilka-spotkan-light.png` | 150:10030 | 150:10906 | Pulpit: spotkania kilku zespołów | `/` | `/` |
| `pulpit-menu-zespoly-light.png` | 139:9795 | 139:10152 | Otwarte menu „Zespoły” w pasku aplikacji | każdy ekran | każdy ekran |
| `deklaracje-okno-light.png` | 121:7643 | 121:7668 | Okno deklaracji firmy (klik w pasek deklaracji) | — | nakładka |
| `tablica-light.png`, `tablica-dark.png` | 23:606 | 34:1457 | Tablica zespołu, spotkanie 08.12 | `/teams/:teamId` | `/teams/:teamId` |
| `wpisz-wyniki-light.png`, `wpisz-wyniki-dark.png` | 64:1955 | 74:4864 | Wpisz wyniki, spotkanie przed terminem | widok na tablicy | do ustalenia w `redesign-recording-view` |
| `wpisz-wyniki-zamrozone-light.png` | 65:2986 | 74:5385 | Wpisz wyniki: spotkanie zamrożone, członek | j.w. | j.w. |
| `wpisz-wyniki-korekta-light.png` | 66:2697 | 74:5713 | Wpisz wyniki: korekta administratora | j.w. | j.w. |
| `wpisz-wyniki-komplet-light.png` | 67:3674 | 74:6195 | Wpisz wyniki: wszystko wpisane | j.w. | j.w. |
| `wpisz-wyniki-bez-wskaznikow-light.png` | 67:4502 | 74:6673 | Wpisz wyniki: zespół bez wskaźników | j.w. | j.w. |
| `prezentacja-wskazniki-light.png` | 72:3676 | 74:6795 | Tryb prezentacji: wskaźniki | `/teams/:teamId/presentation` | `/teams/:teamId/presentation` |
| `prezentacja-wymaga-uwagi-light.png` | 72:4415 | 74:7107 | Tryb prezentacji: filtr „Wymaga uwagi” | `/teams/:teamId/presentation` | `/teams/:teamId/presentation` |
| `prezentacja-problemy-zadania-light.png` | 72:4735 | 74:7308 | Tryb prezentacji: problemy i zadania | `/teams/:teamId/presentation` | `/teams/:teamId/presentation` |
| `prezentacja-pulse-check-light.png` | 74:4502 | 74:7698 | Tryb prezentacji: Pulse Check | `/teams/:teamId/presentation` | `/teams/:teamId/presentation` |
| `wszystkie-zespoly-light.png` | 177:9923 | 177:11404 | Wszystkie zespoły | `/my-teams`, `/team-metrics`, `/teams` | `/teams` (propozycja `single-team-list`) |

Ramki Dark bez pliku PNG są tylko w Figmie. Wersje Dark mają te same wymiary i układ, a różnią się tylko trybem kolekcji Alias.

Na telefonie (390 px) zaprojektowane jest „Wpisz wyniki” (strona Mobile, ramki 69:3727 i 69:4268). Obrazy dojdą w etapie 8.

Opis komponentów lokalnych: [`komponenty-lokalne.md`](komponenty-lokalne.md). Liczby: [`../interfejs.md`](../interfejs.md).
