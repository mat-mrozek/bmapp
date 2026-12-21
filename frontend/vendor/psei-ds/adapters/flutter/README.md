# Adapter Flutter 0.14.0 (pakiet Dart `psei_ds`)

Tokeny, typografia, cienie, ikony własne i motyw (`ThemeData`) Design Systemu PSEI dla aplikacji mobilnych we Flutterze (Android i iOS). Platforma jest stała: **Mobile** (promienie pigułek, cień kart bez obrysu). Tokeny są generowane z Figmy tym samym zrzutem co CSS dla webu. Motyw powstał na podstawie komponentów w Figmie (Specs oraz odczyt wymiarów, paddingów i tokenów wariantów), nie samych tokenów.

**Stan weryfikacji:** analiza statyczna bez uwag (Flutter 3.50, `material_ui` 1.12.0, Dart 3.14). Testy (`test/`) **nie były uruchomione w środowisku wydania**, bo nie ma tam Fluttera. Przed pierwszym użyciem w aplikacji uruchom `flutter test` w tym katalogu (patrz „Testy”) i zgłoś wynik właścicielowi DS.

## Wymagania

- Flutter **3.47+** i pakiet **`material_ui` ^1.11** (Material jako osobny pakiet; `package:flutter/material.dart` jest w SDK zamrożony i oznaczony jako przestarzały). Aplikacja importuje `package:material_ui/material_ui.dart`. `ThemeData` z `flutter/material.dart` to inny typ i nie przyjmie motywu z tego pakietu.
- Fonty są w pakiecie (Plus Jakarta Sans 300–700, JetBrains Mono 400, licencja OFL w `fonts/`). Nie dodawaj `google_fonts`: aplikacja działa offline, fonty nie mogą być pobierane w trakcie działania.

## Podpięcie

`pubspec.yaml` aplikacji (ścieżka do rozpakowanej paczki albo repozytorium z paczką):

```yaml
dependencies:
  material_ui: ^1.11.0
  psei_ds:
    path: ../psei-ds-tokens/adapters/flutter
```

```dart
import 'package:material_ui/material_ui.dart';
import 'package:psei_ds/psei_ds.dart';

MaterialApp(theme: DsTheme.light(), home: const StartScreen());

// w widgetach
final DsColors c = context.dsColors;
Container(
  padding: const EdgeInsets.all(DsShape.spacing4),
  decoration: DsDecorations.paper(),               // paper level0: surface/default, promień 16, cień
  child: Text('Zgłoszenie', style: DsTypography.headingsH2.copyWith(color: c.textPrimary)),
);
```

## Co jest w pakiecie

| Klasa | Zawartość |
|---|---|
| `DsColors` (`context.dsColors`) | 159 kolorów Semantic jako `ThemeExtension`. Złożenia kolor × krycie (`primary/opacity/12`, `text/inverseSecondary`) są rozwiązane do koloru z kanałem alfa |
| `DsShape` | Shape: `spacing0–24`, `borderRadius*`, `borderWidth*`, `sizeControl*`, `focusRing*`, `opacity*` (0–1) |
| `DsPlatform` | Platform w trybie Mobile: `radiusCard` 16, `radiusControl` / `radiusChip` pigułka, `radiusInset` 12, `borderWidthCard` 0, kolory cienia karty |
| `DsNesting` | `radiusSurfaceRoot` (16) i `radiusSurfaceNested` (12): powierzchnia w treści paper / card / dialog ma mniejszy promień |
| `DsTypography` | 30 stylów tekstu (`headingsDisplay`, `headingsH1`…`codeSmall`, `bodyCompact`, `bodyCompactStrong`), bez `table/*` |
| `DsTypographyTokens` | Kolekcja Typography (rodziny, rozmiary, grubości, rozstrzelenie) |
| `DsElevation` | `level0–4` jako `List<BoxShadow>` |
| `DsIcons`, `DsIcon` | Ikony własne `psei:*` (`DsIcon(DsIcons.roundHelicopter)`), rysowane jak `Icon` |
| `DsTheme.light()` | `ThemeData`: ColorScheme, TextTheme, motywy widgetów (tabela niżej) |
| `DsButtonStyle.of(...)` | Styl przycisku wg osi z Figmy: `role` (style), `appearance`, `size`, `iconOnly` |
| `DsListItem` | Wysokości wierszy listItem dla `ListTile(minTileHeight: ...)` |
| `DsDecorations` | `paper(level:, nested:)` jako `BoxDecoration` i `soft(tint)` (receptura soft) |
| `DsSheetHandle` | Uchwyt bottomSheet (pas 24 z paskiem 32 × 4) |

**Nazwy:** ścieżka zmiennej z Figmy złączona w camelCase, kolekcja to klasa: `text/inverseSecondary` → `DsColors.textInverseSecondary`, `spacing/4` → `DsShape.spacing4`, `radius/card` → `DsPlatform.radiusCard`, `typography/ui/labelMedium` → `DsTypography.uiLabelMedium`. Primitive, Alias i Scale nie są eksportowane: to warstwa wewnętrzna.

## Mapowanie DS → Flutter

| DS (Figma) | Flutter |
|---|---|
| `button` appearance filled / outlined / ghost | `FilledButton` / `OutlinedButton` / `TextButton`. Motyw ustawia primary, size small (32), jak domyślna instancja w Figmie |
| `button` style i size | `style: DsButtonStyle.of(role: DsButtonRole.error, appearance: DsButtonAppearance.outlined, size: DsButtonSize.large)` |
| `button label=off` (icon-only) | `IconButton` (motyw: dark ghost medium 40, ikona 24). Inne: `IconButton(style: DsButtonStyle.of(role: DsButtonRole.inverse, size: DsButtonSize.large, iconOnly: true))` |
| `button state=disabled` | `onPressed: null`: krycie całości 36 % przy kolorach z enabled |
| `chip` medium jako filtr / wybór | `FilterChip` / `ChoiceChip`: niewybrany = inverse filled (biały), wybrany = dark filled z ikoną check. Chip informacyjny (statusy w kolorach, soft, small): własny widget w 0.12.0 |
| `listItem` oneLine / twoLine / threeLine | `ListTile`; twoLine `minTileHeight: DsListItem.twoLineHeight`, threeLine `isThreeLine: true, minTileHeight: DsListItem.threeLineHeight`. Zaznaczenie: `selected: true` (`primary/opacity/12`) |
| `checkbox`, `radio` (size large) | `Checkbox`, `Radio` (glif 24, nakładka Ø 48, kolor neutral). Etykieta: `CheckboxListTile` / `RadioListTile` albo `ListTile` z kontrolką w `trailing` |
| `switch` | `Switch` (kolory z DS, wymiary Material: patrz „Znane różnice”) |
| `paper` | `DecoratedBox(decoration: DsDecorations.paper(level: n))`. Nie `Card`: cień `Material.elevation` nie odda cieni DS |
| `card` (klikalna) | `Card` z `InkWell` w środku (surface/default, promień 16), a cień przez `DsDecorations.paper()` na otaczającym `DecoratedBox` |
| `dialog` | `AlertDialog` (342 na ekranie 390, padding 24, odstęp 16, tytuł h2 (do 0.13.x h6, ta sama wartość 20), treść body/medium `text/secondary`); scrim `dark/opacity/36`. Akcje: `TextButton` + `FilledButton(style: DsButtonStyle.of(size: DsButtonSize.medium))` |
| `bottomSheet` | `showModalBottomSheet` (górne rogi 16, scrim `dark/opacity/36`); `DsSheetHandle()` jako pierwsze dziecko treści, gdy arkusz ma uchwyt |
| `snackbar` | `SnackBar` (floating, `surface/inverse`, promień 12, 16 od krawędzi); akcja `inverse/subtle` |
| `linearProgress` | `LinearProgressIndicator` (4 px, `primary/opacity/12` + `primary/main`) |
| `divider` | `Divider` (`border/subtle`, 1 px); w listach `Divider(color: c.borderDefault, indent: 16)` |
| ikony Material | `Icon(Icons.home_rounded)` (domyślnie Rounded), `Icons.*_outlined` dodatkowo; rozmiary 16 / 20 / 24 / 40 |
| ikony `psei:*` | `DsIcon(DsIcons.roundHelicopter, size: 24)` |
| `ui/overline` | Flutter nie ma text-transform: `Text(label.toUpperCase(), style: DsTypography.uiOverline)` |

## Czego pakiet jeszcze nie ma (planowane 0.12.0)

- **Własne widgety komponentów mobilnych (M):** `fieldCard`, `photoTile`, `requestCard`, `stepProgress`, `bottomDock` / `bottomDockItem`, `heroBanner`, a także `keyValueRow`, `alert`, `avatar`, `badge`, `chip` informacyjny. Wzorem widgetu jest struktura komponentu w Figmie (auto-layout, właściwości). Do czasu wydania buduj je w aplikacji wyłącznie na tokenach z tego pakietu i zgłaszaj do DS. Nie twórz ich na bazie `NavigationBar` (wskaźnik ma na sztywno 64 px, w DS 56) ani `Card`.
- **Tryb ciemny** (w Figmie placeholder).
- Table Density i style `table/*` (tabele są tylko na webie).

## Znane różnice względem Figmy

- **Cienie dialogu, bottomSheet i snackbara:** motyw ustawia `elevation: 0`, bo cień Material nie odpowiada `elevation/level3–4`. Nad scrimem różnica jest słabo widoczna. Przycisk inverse filled nie ma cienia `level1` / `level2`.
- **`switch`:** tor Material 3 ma 52 × 32, a w DS large ma 44 × 24 przy kciuku 20. Kolory są zgodne. Własny widget w 0.12.0.
- **Przycisk z ikoną i labelem:** odstęp ikona–tekst we `FilledButton.icon` jest stały i wynosi 8. W DS dla size large to 12 (small i medium mają 8).
- **Checkbox i radio:** motyw daje tylko rozmiar large (glif 24). Small i medium wymagają własnego widgetu.
- **Chip z ikoną check:** położenie ikony względem tekstu jest przybliżone (Flutter wyśrodkowuje ją w polu 24). Sprawdza to test kontraktu.
- **Odstęp akapitu** (`paragraphSpacing` nagłówków i body) nie jest częścią `TextStyle`. Odstęp między akapitami ustawia rodzic.
- **`divider`** ma w Figmie wysokość 0. We Flutterze zajmuje 1 px.

## Typografia od 0.14.0 (zmiana łamiąca)

Nowa skala DS: `headingsDisplay` 32, `headingsH1`–`headingsH6` 24 / 20 / 18 / 16 / 14 / 12 (wszystkie SemiBold, interlinia 140 %), nowe `bodyCompact` / `bodyCompactStrong` 14. Te same nazwy mają inne wartości, więc kod, który używa `DsTypography.headingsH4` itd. wprost, zmieni wygląd.

Role Materiala w `DsTheme.light()` są przepięte **według rozmiaru**, tak żeby ekrany korzystające z `Theme.of(context).textTheme` wyglądały jak dotąd (HSEQ Mobile: zmienić jak najmniej):

| Rola `TextTheme` | Do 0.13.x | Od 0.14.0 | Rozmiar |
|---|---|---|---|
| `displayLarge` / `displayMedium` / `displaySmall` | `headingsH1` / `H2` / `H3` | `headingsDisplay` | 56 / 48 / 38 → 32 |
| `headlineLarge` | `headingsH4` | `headingsDisplay` | 32 → 32 |
| `headlineMedium` | `headingsH5` | `headingsH1` | 25 → 24 |
| `headlineSmall`, `titleLarge` | `headingsH6` | `headingsH2` | 20 → 20 |
| tytuł `AlertDialog` | `headingsH6` | `headingsH2` | 20 → 20 |

Migracja użyć wprost (HSEQ Mobile, według wyglądu, jak w Figmie 16.12.2026):

| Było | Zamień na | Wygląd |
|---|---|---|
| `DsTypography.headingsH4` (32) | `DsTypography.headingsDisplay` | bez zmian |
| `DsTypography.headingsH5` (25) | `DsTypography.headingsH1` | 25 → 24 |
| `DsTypography.headingsH6` (20) | `DsTypography.headingsH2` | bez zmian |
| `DsTypography.headingsH1`–`H3` (56 / 48 / 38) | `headingsDisplay` albo rola z nowej skali | mniejsze |

Szukanie w kodzie aplikacji: `grep -rn "headingsH[1-6]" lib/`. Zamieniaj od H4 w górę po kolei (H4 → Display, potem H5 → H1, potem H6 → H2), inaczej zamiana zamieni się sama ze sobą.

Tryb ciemny: `DsTheme.dark()` nie ma (HSEQ Mobile go nie potrzebuje). Kolory są stałymi `DsColors`, więc Dark wymaga przebudowy motywu na dwa zestawy `DsColors`; do zrobienia, gdy pojawi się aplikacja mobilna z trybem ciemnym.

## Testy

```sh
cd adapters/flutter
flutter pub get
flutter test
```

- `test/tokens_test.dart` (generowany): każdy kolor Semantic, Shape i Platform porównany z `resolved/tokens.mobile.json`, czyli z wynikiem generatora CSS. Rozjazd oznacza błąd w jednym z dwóch resolverów.
- `test/contract_test.dart`: pomiary widgetów z motywem względem Figmy (wysokości, paddingi, promienie, kolory, stany, krycie disabled, dialog 342 na 390, snackbar, uchwyt arkusza, ikony własne). Odpowiednik testu kontraktu React i Angular.

Nieudany test = różnica między kodem a Figmą. Nie poprawiaj go w aplikacji, zgłoś właścicielowi DS z treścią błędu.
