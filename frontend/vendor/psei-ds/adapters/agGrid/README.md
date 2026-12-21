# Adapter AG Grid 0.14.0

Jedna konfiguracja Theming API dla obu zespołów. `dsGridTheme.ts` importuje wyłącznie z `ag-grid-community`, więc ten sam plik działa w React i w Angularze. Przetestowane na AG Grid 36.2.0 (Community + Enterprise) w Chromium. Podgląd: `preview.png`.

**Tryb ciemny (od 0.14.0):** motyw nie wymaga zmian. Wszystkie kolory idą przez `var(--ds-*)`, więc atrybut `data-ds-theme="dark"` na `<html>` przełącza siatkę razem z resztą strony (pomiar w teście kontraktu w obu motywach). `browserColorScheme: 'inherit'` (było `light`): natywne pola i paski przewijania siatki idą za `color-scheme` strony.

## Podpięcie

Globalnie raz: `css/ds.desktop.css`, `css/typography.css` i `adapters/agGrid/dsGrid.css`.

React:

```tsx
import { dsGridTheme, dsColumnTypes, dsDefaultColDef } from './dsGridTheme';
import { AG_GRID_LOCALE_PL } from '@ag-grid-community/locale';

<AgGridReact theme={dsGridTheme} columnTypes={dsColumnTypes} defaultColDef={dsDefaultColDef}
  localeText={AG_GRID_LOCALE_PL} columnDefs={[{ field: 'power', headerName: 'Moc [MW]', type: 'dsNumber' }]} />
```

Angular:

```html
<ag-grid-angular [theme]="dsGridTheme" [columnTypes]="dsColumnTypes" [defaultColDef]="dsDefaultColDef"
  [localeText]="localePl" [columnDefs]="columnDefs" />
```

Gęstość small (widoki analityczne): `dsGridThemeSmall` zamiast `dsGridTheme`.

## Typy kolumn = kontrakt filtrów

| Typ | Filtr | Odpowiednik w Figmie |
|---|---|---|
| `dsSet` | `agSetColumnFilter` | pole `editable=false`, `tableSetFilterMenu` |
| `dsText` | `agTextColumnFilter`, max 2 warunki | pole `editable=true`, `tableConditionFilterMenu` |
| `dsNumber` | `agNumberColumnFilter`, max 2 warunki, do prawej, cyfry tabelaryczne | jw., `typography/table/numeric` |
| `dsDate` | `agDateColumnFilter`, max 2 warunki | jw. |

Wszystkie bez przycisków Zastosuj / Wyczyść. Typ kolumny wybiera się z rodzaju danych, nie z wyglądu ekranu.

## Decyzje

- **Kolory i fonty przez `var(--ds-*)`**, więc zmiana tokenu w CSS od razu zmienia siatkę.
- **Wymiary zależne od gęstości jako liczby.** AG Grid liczy z `rowHeight` układ wirtualizowanych wierszy w JS; liczby są pewne, a zmiana gęstości to podanie innego motywu, co AG Grid obsługuje w locie.
- **Tło pola Set Filter (`surface/sunken`) = `inputDisabledBackgroundColor`.** AG Grid renderuje to pole jako `<input disabled>` (sprawdzone w DOM na 36.2). Tekst zostaje w `text/primary`, nie szarzeje. Skutek uboczny: każde wyłączone pole w siatce dostanie to samo tło; w pierwszym zakresie (bez edycji komórek) innych nie ma.
- **Zmiana szerokości kolumn wyłączona** w `dsDefaultColDef` (poza pierwszym zakresem); bez tego AG Grid rysuje pionowe uchwyty między nagłówkami.
- **Bez ikony lupy w polach filtra:** AG Grid dokłada ją w filtrze daty i w polu wartości filtra warunkowego, `dsGrid.css` ją ukrywa. Lupa zostaje tylko w wyszukiwarce Set Filter (jak w Figmie).
- **Paginacja:** AG Grid 36 renderuje numer bieżącej strony jako pole do wpisania (skok do strony). Funkcja zostaje, `dsGrid.css` nadaje mu wygląd pogrubionego tekstu jak w `tablePagination`; ramka pojawia się dopiero przy fokusie. Liczby w podsumowaniu pogrubione.
- **Ikony:** Material Icons Rounded (`ic:round-*`) w miejscu ikon Quartz: sortowanie, filtr, menu kolumny, paginacja, wyszukiwarka, rozwijanie.

## Promienie (zweryfikowane z Figmą)

Ramka tabeli i menu filtrów 8 px (`borderRadius/md`). Pole w wierszu filtrów, przycisk filtra, wyszukiwarka i pola w menu 4 px (`borderRadius/sm`). Checkbox 2 px to stała komponentu: wynika z geometrii ikony Material, w Figmie nie jest tokenem.

## Menu filtrów (zweryfikowane z Figmą w 0.10.0)

`tableSetFilterMenu` i `tableConditionFilterMenu`: szerokość 240, tło `surface/overlay`, obrys `border/default`, cień `elevation/level2`, padding i odstępy `spacing/2` (`widgetContainer*Padding`, `widgetVerticalSpacing`), pola i wiersze listy Set Filter na wysokość `table/inputHeight` (32 / 24), checkbox 12 px od krawędzi. Długie wartości w Set Filter ucina wielokropek. Fokus pola filtra: obrys 1 px `primary/main`; hover komórki nagłówka `surface/states/hover`.

## Poza motywem

- **Format daty:** kolumna `dsDate` wyświetla DD.MM.RRRR (`dsFormatDate`), a do daty z godziną jest `dsFormatDateTime` („DD.MM.RRRR, GG:MM”, opcjonalnie w UTC). Sortowanie i filtr działają na wartości daty. Pole filtra daty to natywny `<input type="date">`, więc jego podpowiedź formatu zależy od języka przeglądarki.
- **Przewijanie w poziomie:** gdy suma szerokości kolumn przekracza tabelę, AG Grid przewija ją sam. Warunek: żadna kolumna nie ma `flex`.
- **Komunikaty w miejscu wierszy (`tableOverlay`):** `dsGridOverlay.ts` (czysty TS, ten sam plik w React i Angularze). `overlayComponent={DsGridOverlay}` mapuje stany AG Grid na warianty z Figmy: ładowanie → loading, pusta `rowData` → noData, filtr bez trafień → noResults. Błąd pobrania: `activeOverlay={DsGridErrorOverlay}` (AG Grid nie ma własnego stanu błędu), `undefined` go zdejmuje. Teksty domyślne po polsku, własne przez `overlayComponentParams={{ noRows: { title, message } }}` (klucze `loading`, `noRows`, `noMatchingRows`, `exporting`, `error`). Przy ładowaniu i błędzie AG Grid przyciemnia siatkę pod komunikatem.
- **Teksty:** `AG_GRID_LOCALE_PL` z `@ag-grid-community/locale`.
- **Licencja Enterprise:** bez klucza AG Grid pokazuje znak wodny (widoczny na podglądzie).
