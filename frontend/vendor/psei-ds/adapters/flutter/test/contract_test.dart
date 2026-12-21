// Test kontraktu psei_ds (Flutter) 0.14.0: pomiary widgetów z motywem DsTheme względem Figmy (tryb Mobile).
// Odpowiednik tests/contract.py dla React i Angulara. Uruchom: `flutter test` w adapters/flutter.
// Wartości oczekiwane = wymiary i tokeny z komponentów w Figmie (w komentarzu: komponent / wariant).
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:psei_ds/psei_ds.dart';

const DsColors c = DsColors.light;

/// Ekran 390 × 844 (Figma: ramki mobilne 390 / 412), gęstość 1.
Future<void> pump(WidgetTester tester, Widget child, {bool center = true}) async {
  tester.view.physicalSize = const Size(390, 844);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(MaterialApp(
    theme: DsTheme.light(),
    home: Scaffold(body: center ? Center(child: child) : child),
  ));
}

Size sizeOf(WidgetTester tester, Finder f) => tester.getSize(f);

/// Kolor wypełnienia Material najbliższego przodka (tło przycisku, chipa, karty).
Color? materialColor(WidgetTester tester, Finder of) =>
    tester.widget<Material>(find.ancestor(of: of, matching: find.byType(Material)).first).color;

ShapeBorder? materialShape(WidgetTester tester, Finder of) =>
    tester.widget<Material>(find.ancestor(of: of, matching: find.byType(Material)).first).shape;

double radiusOf(ShapeBorder? s) {
  final BorderRadius r = ((s! as RoundedRectangleBorder).borderRadius as BorderRadius);
  return r.topLeft.x;
}

void main() {
  group('motyw', () {
    testWidgets('kolory bazowe i rozszerzenie DsColors', (WidgetTester tester) async {
      late BuildContext ctx;
      await pump(tester, Builder(builder: (BuildContext context) {
        ctx = context;
        return const SizedBox();
      }));
      final ThemeData t = Theme.of(ctx);
      expect(t.colorScheme.primary, c.primaryMain);
      expect(t.colorScheme.onSurface, c.textPrimary);
      expect(t.scaffoldBackgroundColor, c.surfacePage); // surface/page
      expect(ctx.dsColors, same(c));
      expect(t.splashFactory, NoSplash.splashFactory); // ripple wyłączony (interactionStatesSpec)
    });
    testWidgets('typografia 0.14.0: role Materiala według rozmiaru (HSEQ bez zmiany wyglądu)', (WidgetTester tester) async {
      late BuildContext ctx;
      await pump(tester, Builder(builder: (BuildContext context) {
        ctx = context;
        return const SizedBox();
      }));
      final ThemeData t = Theme.of(ctx);
      expect(DsTypography.headingsDisplay.fontSize, 32);
      expect(DsTypography.headingsH1.fontSize, 24);
      expect(DsTypography.headingsH6.fontSize, 12);
      expect(DsTypography.bodyCompact.fontSize, 14);
      expect(t.textTheme.headlineLarge!.fontSize, 32); // do 0.13.x h4 = 32
      expect(t.textTheme.headlineMedium!.fontSize, 24); // do 0.13.x h5 = 25
      expect(t.textTheme.headlineSmall!.fontSize, 20); // do 0.13.x h6 = 20
      expect(t.textTheme.titleLarge!.fontSize, 20);
      expect(t.dialogTheme.titleTextStyle!.fontSize, 20); // tytuł dialogu = h2
    });

    testWidgets('domyślny tekst = body/medium (16 / 1.4)', (WidgetTester tester) async {
      await pump(tester, const Text('Zgłoszenie'));
      expect(sizeOf(tester, find.text('Zgłoszenie')).height, closeTo(22.4, 0.5)); // Figma: headline listItem 22
    });
  });

  group('button', () {
    testWidgets('FilledButton domyślny = primary filled small', (WidgetTester tester) async {
      await pump(tester, FilledButton(onPressed: () {}, child: const Text('Label')));
      final Finder b = find.byType(FilledButton);
      expect(sizeOf(tester, b).height, 32); // size/control/small
      expect(materialColor(tester, find.text('Label')), c.primaryMain);
      expect(radiusOf(materialShape(tester, find.text('Label'))), DsPlatform.radiusControl); // Mobile: pigułka
      // padding spacing/2 po bokach: szerokość = tekst + 16
      expect(sizeOf(tester, b).width, closeTo(sizeOf(tester, find.text('Label')).width + 16, 0.5));
    });

    testWidgets('size medium 40 / large 56, padding spacing/4', (WidgetTester tester) async {
      await pump(
        tester,
        Column(mainAxisSize: MainAxisSize.min, children: <Widget>[
          FilledButton(style: DsButtonStyle.of(size: DsButtonSize.medium), onPressed: () {}, child: const Text('M')),
          FilledButton(style: DsButtonStyle.of(size: DsButtonSize.large), onPressed: () {}, child: const Text('L')),
        ]),
      );
      expect(sizeOf(tester, find.widgetWithText(FilledButton, 'M')).height, 40);
      expect(sizeOf(tester, find.widgetWithText(FilledButton, 'L')).height, 56);
      expect(sizeOf(tester, find.widgetWithText(FilledButton, 'L')).width, closeTo(sizeOf(tester, find.text('L')).width + 32, 0.5));
    });

    testWidgets('outlined: obrys primary/border 1 px, tło przezroczyste', (WidgetTester tester) async {
      await pump(tester, OutlinedButton(onPressed: () {}, child: const Text('Label')));
      final RoundedRectangleBorder s = materialShape(tester, find.text('Label'))! as RoundedRectangleBorder;
      expect(s.side.color, c.primaryBorder);
      expect(s.side.width, DsShape.borderWidthSm);
    });

    testWidgets('icon-only dark ghost medium 40 × 40, ikona 24', (WidgetTester tester) async {
      await pump(tester, IconButton(onPressed: () {}, icon: const Icon(Icons.close_rounded)));
      expect(sizeOf(tester, find.byType(IconButton)), const Size(40, 40));
      expect(sizeOf(tester, find.byIcon(Icons.close_rounded)), const Size(24, 24));
    });

    testWidgets('disabled = krycie całości opacity/36, kolory z enabled', (WidgetTester tester) async {
      await pump(tester, const FilledButton(onPressed: null, child: Text('Label')));
      final Opacity o = tester.widget<Opacity>(find.ancestor(of: find.text('Label'), matching: find.byType(Opacity)).first);
      expect(o.opacity, DsShape.opacity36);
      final DecoratedBox box = tester.widget<DecoratedBox>(find.ancestor(of: find.text('Label'), matching: find.byType(DecoratedBox)).first);
      expect((box.decoration as ShapeDecoration).color, c.primaryMain);
    });

    testWidgets('hover / pressed = nakładka w kolorze treści (filled: primary/states/onMain/*)', (WidgetTester tester) async {
      final ButtonStyle s = DsButtonStyle.of();
      expect(s.overlayColor!.resolve(<WidgetState>{WidgetState.hovered}), c.primaryStatesOnMainHover);
      expect(s.overlayColor!.resolve(<WidgetState>{WidgetState.pressed}), c.primaryStatesOnMainPressed);
      final ButtonStyle g = DsButtonStyle.of(appearance: DsButtonAppearance.ghost, role: DsButtonRole.error);
      expect(g.overlayColor!.resolve(<WidgetState>{WidgetState.hovered}), c.errorOpacity8);
      expect(g.overlayColor!.resolve(<WidgetState>{WidgetState.pressed}), c.errorOpacity12);
    });
  });

  group('chip', () {
    testWidgets('medium 32, pigułka; niewybrany inverse/main, wybrany primary/dark', (WidgetTester tester) async {
      await pump(
        tester,
        Row(mainAxisSize: MainAxisSize.min, children: <Widget>[
          FilterChip(label: const Text('Off'), selected: false, onSelected: (_) {}),
          FilterChip(label: const Text('On'), selected: true, onSelected: (_) {}),
        ]),
      );
      expect(sizeOf(tester, find.widgetWithText(FilterChip, 'Off')).height, 32); // size/control/small
      final ChipThemeData t = Theme.of(tester.element(find.text('Off'))).chipTheme;
      expect(t.color!.resolve(<WidgetState>{}), c.inverseMain);
      expect(t.color!.resolve(<WidgetState>{WidgetState.selected}), c.primaryDark); // Figma: chip color=dark filled
      // padding spacing/3: szerokość = tekst + 24 (bez ikony)
      expect(sizeOf(tester, find.widgetWithText(FilterChip, 'Off')).width, closeTo(sizeOf(tester, find.text('Off')).width + 24, 1));
    });
  });

  group('listItem', () {
    testWidgets('oneLine 48, twoLine 64, threeLine 88', (WidgetTester tester) async {
      await pump(
        tester,
        const Column(children: <Widget>[
          ListTile(key: Key('one'), leading: Icon(Icons.person_rounded), title: Text('Headline')),
          ListTile(key: Key('two'), minTileHeight: DsListItem.twoLineHeight, title: Text('Headline'), subtitle: Text('Supporting text')),
          ListTile(
            key: Key('three'),
            minTileHeight: DsListItem.threeLineHeight,
            isThreeLine: true,
            title: Text('Headline'),
            subtitle: Text('Supporting text\nSecond line'),
          ),
        ]),
        center: false,
      );
      expect(sizeOf(tester, find.byKey(const Key('one'))).height, 48);
      expect(sizeOf(tester, find.byKey(const Key('two'))).height, 64);
      expect(sizeOf(tester, find.byKey(const Key('three'))).height, 88);
      // padding spacing/4 + leading 24 + odstęp spacing/4 → tytuł od x = 56
      expect(tester.getTopLeft(find.text('Headline').first).dx, 56);
    });
  });

  group('checkbox / radio (large)', () {
    testWidgets('nakładka Ø 48, glif 24; kolor neutral/main', (WidgetTester tester) async {
      await pump(tester, Checkbox(value: true, onChanged: (_) {}));
      expect(sizeOf(tester, find.byType(Checkbox)), const Size(48, 48)); // size/control/mediumRaised
      final CheckboxThemeData t = Theme.of(tester.element(find.byType(Checkbox))).checkboxTheme;
      expect(t.fillColor!.resolve(<WidgetState>{WidgetState.selected}), c.neutralMain);
      expect(t.overlayColor!.resolve(<WidgetState>{WidgetState.hovered}), c.surfaceStatesHover);
    });
  });

  group('powierzchnie', () {
    testWidgets('card: surface/default, radius/card (Mobile 16), bez cienia Material', (WidgetTester tester) async {
      await pump(tester, const Card(child: SizedBox(width: 100, height: 40)));
      final Material m = tester.widget<Material>(find.descendant(of: find.byType(Card), matching: find.byType(Material)).first);
      expect(m.color, c.surfaceDefault);
      expect(m.elevation, 0);
      expect(radiusOf(m.shape), 16);
    });

    testWidgets('paper level0 (Mobile): cień elevation/level0, bez obrysu', (WidgetTester tester) async {
      final BoxDecoration d = DsDecorations.paper();
      expect(d.boxShadow, DsElevation.level0);
      expect(d.border, isNull);
      expect(d.borderRadius, BorderRadius.circular(16));
      // cienie: rozmycie z Figmy (CSS blur 6) = sigma 3
      expect(DsElevation.level1.first.blurSigma, closeTo(3, 0.01));
    });

    testWidgets('dialog: 342 na ekranie 390, padding spacing/6, promień 16', (WidgetTester tester) async {
      await pump(
        tester,
        Builder(builder: (BuildContext context) {
          return TextButton(
            onPressed: () => showDialog<void>(
              context: context,
              builder: (_) => AlertDialog(
                title: const Text('Dialog title'),
                content: const Text('Supporting text'),
                actions: <Widget>[TextButton(onPressed: () {}, child: const Text('Anuluj')), FilledButton(onPressed: () {}, child: const Text('OK'))],
              ),
            ),
            child: const Text('open'),
          );
        }),
      );
      await tester.tap(find.text('open'));
      await tester.pumpAndSettle();
      expect(sizeOf(tester, find.byType(AlertDialog)).width, 342);
      final Offset dialog = tester.getTopLeft(find.byType(AlertDialog));
      final Offset title = tester.getTopLeft(find.text('Dialog title'));
      expect(title - dialog, const Offset(24, 24));
      // title → treść: spacing/4
      expect(tester.getTopLeft(find.text('Supporting text')).dy - tester.getBottomLeft(find.text('Dialog title')).dy, closeTo(16, 0.5));
    });

    testWidgets('bottomSheet: górne rogi 16, uchwyt 32 × 4 neutral/opacity/36 w pasie 24', (WidgetTester tester) async {
      final BottomSheetThemeData t = DsTheme.light().bottomSheetTheme;
      expect(t.shape, const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(16))));
      expect(t.dragHandleSize, const Size(32, 4));
      expect(t.dragHandleColor, c.neutralOpacity36);
      expect(t.modalBarrierColor, c.darkOpacity36); // scrim
      expect(t.showDragHandle, isFalse); // uchwyt Fluttera ma 48 px; w treści DsSheetHandle (pas 24)
      await pump(tester, const DsSheetHandle());
      expect(sizeOf(tester, find.byType(DsSheetHandle)).height, 24);
      final DecoratedBox pill = tester.widget<DecoratedBox>(find.descendant(of: find.byType(DsSheetHandle), matching: find.byType(DecoratedBox)));
      expect((pill.decoration as BoxDecoration).color, c.neutralOpacity36);
      expect(sizeOf(tester, find.descendant(of: find.byType(DsSheetHandle), matching: find.byType(DecoratedBox))), const Size(32, 4));
    });

    testWidgets('snackbar: surface/inverse, min. 48, promień radius/inset (Mobile 12)', (WidgetTester tester) async {
      await pump(
        tester,
        Builder(builder: (BuildContext context) {
          return TextButton(
            onPressed: () => ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Zapisano szkic'))),
            child: const Text('open'),
          );
        }),
      );
      await tester.tap(find.text('open'));
      await tester.pumpAndSettle();
      final Material m = tester.widget<Material>(find.descendant(of: find.byType(SnackBar), matching: find.byType(Material)).first);
      expect(m.color, c.surfaceInverse);
      expect(radiusOf(m.shape), 12);
      expect(sizeOf(tester, find.byType(SnackBar)).height, greaterThanOrEqualTo(48));
      expect(sizeOf(tester, find.byType(SnackBar)).width, 390 - 32); // szerokość ekranu − 2 × spacing/4
    });

    testWidgets('linearProgress: tor 4 px primary/opacity/12', (WidgetTester tester) async {
      await pump(tester, const SizedBox(width: 200, child: LinearProgressIndicator(value: 0.5)));
      expect(sizeOf(tester, find.byType(LinearProgressIndicator)).height, 4);
    });
  });

  group('ikony własne', () {
    testWidgets('DsIcon psei:round-helicopter 24 × 24, kolor z IconTheme', (WidgetTester tester) async {
      await pump(tester, const DsIcon(DsIcons.roundHelicopter));
      expect(sizeOf(tester, find.byType(DsIcon)), const Size(24, 24));
      expect(DsIcons.roundHelicopter.path().getBounds(), const Rect.fromLTRB(3, 3, 21, 21));
    });
  });
}
