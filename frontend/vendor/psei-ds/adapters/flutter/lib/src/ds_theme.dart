// PSEI Design System – motyw dla Fluttera (material_ui), paczka psei-ds 0.14.0.
// Źródło ręczne w psei-ds-tools/flutter/lib/src/ds_theme.dart; w paczce tylko kopia, nie edytuj jej.
//
// Wymiary i tokeny pochodzą z komponentów w Figmie (warianty w trybie Platform: Mobile) i ich Specs,
// nie z samych tokenów. Zasady wspólne z adapterami MUI i Angular Material:
// - stan = nakładka w kolorze treści (hover 8 %, pressed 12 %), tło i obrys się nie zmieniają;
// - fala (ripple) wyłączona: pressed to statyczna nakładka 12 % (interactionStatesSpec);
// - disabled = krycie całego komponentu opacity/36 przy kolorach z enabled.
import 'package:material_ui/material_ui.dart';

import 'ds_tokens.g.dart';

/// Rola koloru przycisku (oś `style` komponentu button w Figmie).
enum DsButtonRole { primary, tertiary, dark, inverse, error, success, info, warning }

/// Oś `appearance` komponentu button: filled → FilledButton, outlined → OutlinedButton, ghost → TextButton.
enum DsButtonAppearance { filled, outlined, ghost }

/// Oś `size` komponentu button: small 32 px, medium 40 px, large 56 px.
enum DsButtonSize { small, medium, large }

/// Motyw PSEI dla `MaterialApp(theme: DsTheme.light())`.
abstract final class DsTheme {
  /// Motyw jasny, platforma Mobile. Rejestruje [DsColors.light] jako ThemeExtension.
  static ThemeData light() => _build(DsColors.light);

  static ThemeData _build(DsColors c) {
    final ColorScheme scheme = ColorScheme(
      brightness: Brightness.light,
      primary: c.primaryMain,
      onPrimary: c.primaryContrastText,
      primaryContainer: c.primarySubtle,
      onPrimaryContainer: c.primaryDark,
      secondary: c.secondaryMain,
      onSecondary: c.secondaryContrastText,
      secondaryContainer: c.secondaryLight,
      onSecondaryContainer: c.secondaryDark,
      tertiary: c.tertiaryMain,
      onTertiary: c.tertiaryContrastText,
      tertiaryContainer: c.tertiarySubtle,
      onTertiaryContainer: c.tertiaryDark,
      error: c.errorMain,
      onError: c.errorContrastText,
      errorContainer: c.errorSubtle,
      onErrorContainer: c.errorDark,
      // Powierzchnie: bez tonowania M3 (surfaceTint), wszystkie kontenery = surface/default.
      surface: c.surfaceDefault,
      onSurface: c.textPrimary,
      onSurfaceVariant: c.textSecondary,
      surfaceDim: c.surfacePage,
      surfaceBright: c.surfaceDefault,
      surfaceContainerLowest: c.surfaceDefault,
      surfaceContainerLow: c.surfaceDefault,
      surfaceContainer: c.surfaceDefault,
      surfaceContainerHigh: c.surfaceDefault,
      surfaceContainerHighest: c.surfaceSunken,
      surfaceTint: c.monoTransparent,
      outline: c.borderDefault,
      outlineVariant: c.borderSubtle,
      inverseSurface: c.surfaceInverse,
      onInverseSurface: c.textInverse,
      inversePrimary: c.primaryLight,
      shadow: c.monoDark,
      scrim: c.darkMain,
    );
    // Skala DS od 0.14.0: display 32, h1–h6 24 / 20 / 18 / 16 / 14 / 12. Role Materiala mapowane według rozmiaru,
    // tak żeby headline* i titleLarge wyglądały jak do 0.13.x (HSEQ Mobile: zmienić jak najmniej): 32 / 24 (było 25) / 20.
    const TextTheme text = TextTheme(
      displayLarge: DsTypography.headingsDisplay,
      displayMedium: DsTypography.headingsDisplay,
      displaySmall: DsTypography.headingsDisplay,
      headlineLarge: DsTypography.headingsDisplay,
      headlineMedium: DsTypography.headingsH1,
      headlineSmall: DsTypography.headingsH2,
      titleLarge: DsTypography.headingsH2,
      titleMedium: DsTypography.bodyMediumStrong,
      titleSmall: DsTypography.uiLabelLargeStrong,
      bodyLarge: DsTypography.bodyLarge,
      bodyMedium: DsTypography.bodyMedium,
      bodySmall: DsTypography.bodySmall,
      labelLarge: DsTypography.uiLabelLarge,
      labelMedium: DsTypography.uiLabelMedium,
      labelSmall: DsTypography.uiLabelSmall,
    );
    final ButtonStyle filled = DsButtonStyle.of(colors: c);
    return ThemeData(
      colorScheme: scheme,
      textTheme: text,
      fontFamily: DsTypographyTokens.fontFamily,
      package: 'psei_ds',
      scaffoldBackgroundColor: c.surfacePage,
      canvasColor: c.surfaceDefault,
      dividerColor: c.borderSubtle,
      disabledColor: c.textDisabled,
      // Fala wyłączona w całym systemie; hover / pressed / focus to nakładki surface/states/*.
      splashFactory: NoSplash.splashFactory,
      splashColor: c.monoTransparent,
      hoverColor: c.surfaceStatesHover,
      highlightColor: c.surfaceStatesPressed,
      focusColor: c.surfaceStatesFocused,
      // Rozmiary kontrolek jak w Figmie (32 / 40 / 56). WCAG 2.2 AA wymaga celu ≥ 24 px, więc bez dopełniania do 48.
      materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
      visualDensity: VisualDensity.standard,
      iconTheme: IconThemeData(color: c.textPrimary, size: 24),
      extensions: <ThemeExtension<dynamic>>[c],
      filledButtonTheme: FilledButtonThemeData(style: filled),
      elevatedButtonTheme: ElevatedButtonThemeData(style: filled),
      outlinedButtonTheme: OutlinedButtonThemeData(style: DsButtonStyle.of(colors: c, appearance: DsButtonAppearance.outlined)),
      textButtonTheme: TextButtonThemeData(style: DsButtonStyle.of(colors: c, appearance: DsButtonAppearance.ghost)),
      iconButtonTheme: IconButtonThemeData(
        style: DsButtonStyle.of(colors: c, role: DsButtonRole.dark, appearance: DsButtonAppearance.ghost, size: DsButtonSize.medium, iconOnly: true),
      ),
      chipTheme: _chip(c),
      listTileTheme: _listTile(c),
      checkboxTheme: _checkbox(c),
      radioTheme: _radio(c),
      switchTheme: _switch(c),
      cardTheme: CardThemeData(
        color: c.surfaceDefault,
        surfaceTintColor: c.monoTransparent,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(DsPlatform.radiusCard)),
        clipBehavior: Clip.antiAlias,
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: c.surfaceDefault,
        surfaceTintColor: c.monoTransparent,
        elevation: 0,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(DsShape.borderRadiusXl)),
        // 342 px na ekranie 390 (Figma): margines spacing/6 po bokach
        insetPadding: const EdgeInsets.symmetric(horizontal: DsShape.spacing6, vertical: DsShape.spacing6),
        constraints: const BoxConstraints(maxWidth: 560),
        titleTextStyle: DsTypography.headingsH2.copyWith(color: c.textPrimary), // h2 (do 0.13.x h6, ta sama wartość 20)
        contentTextStyle: DsTypography.bodyMedium.copyWith(color: c.textSecondary),
        iconColor: c.primaryMain,
        barrierColor: c.darkOpacity36,
      ),
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: c.surfaceDefault,
        modalBackgroundColor: c.surfaceDefault,
        surfaceTintColor: c.monoTransparent,
        elevation: 0,
        modalElevation: 0,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(DsShape.borderRadiusXl)),
        ),
        clipBehavior: Clip.antiAlias,
        // Uchwyt Fluttera ma pole 48 px wysokości, w Figmie pas ma 24 (spacing/6): uchwyt rysuje DsSheetHandle w treści arkusza.
        showDragHandle: false,
        dragHandleColor: c.neutralOpacity36,
        dragHandleSize: const Size(DsShape.spacing8, DsShape.spacing1),
        modalBarrierColor: c.darkOpacity36,
        constraints: const BoxConstraints(maxWidth: double.infinity),
      ),
      snackBarTheme: SnackBarThemeData(
        backgroundColor: c.surfaceInverse,
        contentTextStyle: DsTypography.bodyMedium.copyWith(color: c.textInverse),
        actionTextColor: c.inverseSubtle,
        closeIconColor: c.textInverse,
        elevation: 0,
        behavior: SnackBarBehavior.floating,
        insetPadding: const EdgeInsets.all(DsShape.spacing4),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(DsPlatform.radiusInset)),
      ),
      progressIndicatorTheme: ProgressIndicatorThemeData(
        color: c.primaryMain,
        linearTrackColor: c.primaryOpacity12,
        linearMinHeight: DsShape.spacing1,
        borderRadius: BorderRadius.circular(DsShape.borderRadiusFull),
        // Figma: ciągły tor bez przerwy i bez kropki końcowej (także po przejściu Fluttera na styl M3 z 2024)
        trackGap: 0,
        stopIndicatorRadius: 0,
      ),
      dividerTheme: DividerThemeData(color: c.borderSubtle, thickness: DsShape.borderWidthSm, space: DsShape.borderWidthSm),
    );
  }

  static ChipThemeData _chip(DsColors c) {
    // Wzorzec wyboru z Figmy (chip medium): niewybrany = inverse filled (biały na tle strony),
    // wybrany = dark filled z ikoną check. Wysokość 32 = padding 4 + treść 24 (size/control/small).
    return ChipThemeData(
      color: WidgetStateProperty.resolveWith((Set<WidgetState> s) => s.contains(WidgetState.selected) ? c.primaryDark : c.inverseMain),
      labelStyle: WidgetStateTextStyle.resolveWith(
        (Set<WidgetState> s) => DsTypography.uiLabelMedium.copyWith(color: s.contains(WidgetState.selected) ? c.darkContrastText : c.inverseContrastText),
      ),
      checkmarkColor: c.darkContrastText,
      iconTheme: IconThemeData(size: 16, color: c.inverseContrastText),
      side: BorderSide.none,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(DsShape.borderRadiusFull)),
      padding: const EdgeInsets.symmetric(horizontal: DsShape.spacing3, vertical: DsShape.spacing1),
      labelPadding: EdgeInsets.zero,
      showCheckmark: true,
      elevation: 0,
      pressElevation: 0,
      surfaceTintColor: c.monoTransparent,
    );
  }

  static ListTileThemeData _listTile(DsColors c) {
    // listItem: padding spacing/4 × spacing/2, odstęp spacing/4, oneLine min. 48. twoLine (64) i threeLine (88)
    // ustawiaj na kafelku przez minTileHeight: DsListItem.twoLineHeight / threeLineHeight.
    return ListTileThemeData(
      contentPadding: const EdgeInsets.symmetric(horizontal: DsShape.spacing4),
      minVerticalPadding: DsShape.spacing2,
      horizontalTitleGap: DsShape.spacing4,
      minLeadingWidth: 24,
      minTileHeight: DsShape.sizeControlMediumRaised,
      titleTextStyle: DsTypography.bodyMedium.copyWith(color: c.textPrimary),
      subtitleTextStyle: DsTypography.bodySmall.copyWith(color: c.textSecondary),
      leadingAndTrailingTextStyle: DsTypography.bodySmall.copyWith(color: c.textSecondary),
      iconColor: c.textSecondary,
      textColor: c.textPrimary,
      selectedColor: c.textPrimary,
      selectedTileColor: c.primaryOpacity12,
      tileColor: c.monoTransparent,
      titleAlignment: ListTileTitleAlignment.center,
    );
  }

  // checkbox / radio: rozmiar large (glif 24, nakładka Ø 48) – zalecany w formularzach mobilnych. Kolor domyślny neutral.
  static WidgetStateProperty<Color?> _choiceOverlay(DsColors c) => WidgetStateProperty.resolveWith((Set<WidgetState> s) {
        if (s.contains(WidgetState.pressed)) return c.surfaceStatesPressed;
        if (s.contains(WidgetState.hovered)) return c.surfaceStatesHover;
        if (s.contains(WidgetState.focused)) return c.surfaceStatesFocused;
        return null;
      });

  static CheckboxThemeData _checkbox(DsColors c) => CheckboxThemeData(
        fillColor: WidgetStateProperty.resolveWith((Set<WidgetState> s) {
          if (s.contains(WidgetState.disabled)) return s.contains(WidgetState.selected) ? c.textDisabled : c.monoTransparent;
          return s.contains(WidgetState.selected) ? c.neutralMain : c.monoTransparent;
        }),
        checkColor: WidgetStatePropertyAll<Color>(c.surfaceDefault),
        side: WidgetStateBorderSide.resolveWith((Set<WidgetState> s) {
          if (s.contains(WidgetState.selected)) return BorderSide.none;
          return BorderSide(width: DsShape.borderWidthMd, color: s.contains(WidgetState.disabled) ? c.textDisabled : c.neutralMain);
        }),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(2)),
        overlayColor: _choiceOverlay(c),
        splashRadius: DsShape.sizeControlMediumRaised / 2,
        materialTapTargetSize: MaterialTapTargetSize.padded,
      );

  static RadioThemeData _radio(DsColors c) => RadioThemeData(
        fillColor: WidgetStateProperty.resolveWith((Set<WidgetState> s) {
          if (s.contains(WidgetState.disabled)) return c.textDisabled;
          return c.neutralMain;
        }),
        overlayColor: _choiceOverlay(c),
        splashRadius: DsShape.sizeControlMediumRaised / 2,
        materialTapTargetSize: MaterialTapTargetSize.padded,
      );

  static SwitchThemeData _switch(DsColors c) => SwitchThemeData(
        // Kolory z Figmy; wymiary toru Material 3 (52 × 32) różnią się od DS (large 44 × 24) – patrz README.
        trackColor: WidgetStateProperty.resolveWith((Set<WidgetState> s) => s.contains(WidgetState.selected) ? c.primaryMain : c.neutralMain),
        trackOutlineColor: WidgetStatePropertyAll<Color>(c.monoTransparent),
        thumbColor: WidgetStatePropertyAll<Color>(c.surfaceDefault),
        overlayColor: WidgetStateProperty.resolveWith((Set<WidgetState> s) {
          final bool on = s.contains(WidgetState.selected);
          if (s.contains(WidgetState.pressed)) return on ? c.primaryOpacity12 : c.surfaceStatesPressed;
          if (s.contains(WidgetState.hovered)) return on ? c.primaryOpacity8 : c.surfaceStatesHover;
          return null;
        }),
        splashRadius: DsShape.sizeControlMediumRaised / 2,
      );
}

/// Wysokości wierszy listItem (oś `lines`): ustaw przez `ListTile(minTileHeight: ...)`.
abstract final class DsListItem {
  /// oneLine: size/control/mediumRaised (domyślne w motywie).
  static const double oneLineHeight = DsShape.sizeControlMediumRaised;

  /// twoLine: spacing/16.
  static const double twoLineHeight = DsShape.spacing16;

  /// threeLine: spacing/22 (padding pionowy spacing/3).
  static const double threeLineHeight = DsShape.spacing22;
}

/// Style przycisków według osi z Figmy (style × appearance × size), dla FilledButton / OutlinedButton / TextButton / IconButton.
///
/// Motyw ustawia domyślnie: FilledButton = primary filled small, OutlinedButton = primary outlined small,
/// TextButton = primary ghost small, IconButton = dark ghost medium icon-only.
/// Inne kombinacje: `FilledButton(style: DsButtonStyle.of(role: DsButtonRole.error, size: DsButtonSize.large), ...)`.
abstract final class DsButtonStyle {
  static ButtonStyle of({
    DsColors colors = DsColors.light,
    DsButtonRole role = DsButtonRole.primary,
    DsButtonAppearance appearance = DsButtonAppearance.filled,
    DsButtonSize size = DsButtonSize.small,
    bool iconOnly = false,
  }) {
    final _Role r = _Role.of(colors, role);
    final bool filled = appearance == DsButtonAppearance.filled;
    final bool outlined = appearance == DsButtonAppearance.outlined;
    final Color background = filled ? r.main : colors.monoTransparent;
    final Color content = filled ? r.contrastText : r.main;
    final BorderSide side = outlined ? BorderSide(color: r.border, width: DsShape.borderWidthSm) : BorderSide.none;
    final (double h, double px, double icon, TextStyle text) = switch (size) {
      DsButtonSize.small => (DsShape.sizeControlSmall, DsShape.spacing2, 20.0, DsTypography.buttonSmall),
      DsButtonSize.medium => (DsShape.sizeControlMedium, DsShape.spacing4, 24.0, DsTypography.buttonMedium),
      DsButtonSize.large => (DsShape.sizeControlLarge, DsShape.spacing4, 32.0, DsTypography.buttonLarge),
    };
    // icon-only: kwadrat, promień borderRadius/full; z labelem: radius/control (Mobile: pigułka)
    final OutlinedBorder shape = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(iconOnly ? DsShape.borderRadiusFull : DsPlatform.radiusControl),
    );
    return ButtonStyle(
      textStyle: WidgetStatePropertyAll<TextStyle>(text),
      // Tło i obrys przy disabled rysuje backgroundBuilder (krycie 36 % razem z treścią), więc tu znikają.
      backgroundColor: WidgetStateProperty.resolveWith((Set<WidgetState> s) => s.contains(WidgetState.disabled) ? colors.monoTransparent : background),
      foregroundColor: WidgetStatePropertyAll<Color>(content),
      iconColor: WidgetStatePropertyAll<Color>(content),
      overlayColor: WidgetStateProperty.resolveWith((Set<WidgetState> s) {
        if (s.contains(WidgetState.pressed)) return filled ? r.onMainPressed : r.opacity12;
        if (s.contains(WidgetState.hovered)) return filled ? r.onMainHover : r.opacity8;
        return colors.monoTransparent;
      }),
      side: WidgetStateProperty.resolveWith((Set<WidgetState> s) => s.contains(WidgetState.disabled) ? BorderSide.none : side),
      shape: WidgetStatePropertyAll<OutlinedBorder>(shape),
      iconSize: WidgetStatePropertyAll<double>(icon),
      padding: WidgetStatePropertyAll<EdgeInsetsGeometry>(
        EdgeInsets.symmetric(horizontal: iconOnly ? (h - icon) / 2 : px),
      ),
      minimumSize: WidgetStatePropertyAll<Size>(Size(iconOnly ? h : 0, h)),
      maximumSize: WidgetStatePropertyAll<Size>(Size(iconOnly ? h : double.infinity, h)),
      fixedSize: iconOnly ? WidgetStatePropertyAll<Size>(Size.square(h)) : null,
      elevation: const WidgetStatePropertyAll<double>(0),
      shadowColor: WidgetStatePropertyAll<Color>(colors.monoTransparent),
      surfaceTintColor: WidgetStatePropertyAll<Color>(colors.monoTransparent),
      splashFactory: NoSplash.splashFactory,
      tapTargetSize: MaterialTapTargetSize.shrinkWrap,
      visualDensity: VisualDensity.standard,
      // disabled: cały przycisk (tło, obrys, treść) × opacity/36, kolory jak w enabled
      backgroundBuilder: (BuildContext context, Set<WidgetState> s, Widget? child) {
        if (!s.contains(WidgetState.disabled)) return child ?? const SizedBox.shrink();
        return Opacity(
          opacity: DsShape.opacity36,
          child: DecoratedBox(
            decoration: ShapeDecoration(color: background, shape: shape.copyWith(side: side)),
            child: child,
          ),
        );
      },
    );
  }
}

/// Kolory jednej roli przycisku: tło / treść / obrys i nakładki stanów.
class _Role {
  const _Role(this.main, this.contrastText, this.border, this.opacity8, this.opacity12, this.onMainHover, this.onMainPressed);

  final Color main, contrastText, border, opacity8, opacity12, onMainHover, onMainPressed;

  static _Role of(DsColors c, DsButtonRole role) => switch (role) {
        DsButtonRole.primary => _Role(c.primaryMain, c.primaryContrastText, c.primaryBorder, c.primaryOpacity8, c.primaryOpacity12, c.primaryStatesOnMainHover, c.primaryStatesOnMainPressed),
        DsButtonRole.tertiary => _Role(c.tertiaryMain, c.tertiaryContrastText, c.tertiaryBorder, c.tertiaryOpacity8, c.tertiaryOpacity12, c.tertiaryStatesOnMainHover, c.tertiaryStatesOnMainPressed),
        DsButtonRole.dark => _Role(c.darkMain, c.darkContrastText, c.darkBorder, c.darkOpacity8, c.darkOpacity12, c.darkStatesOnMainHover, c.darkStatesOnMainPressed),
        DsButtonRole.inverse => _Role(c.inverseMain, c.inverseContrastText, c.inverseBorder, c.inverseOpacity8, c.inverseOpacity12, c.inverseStatesOnMainHover, c.inverseStatesOnMainPressed),
        DsButtonRole.error => _Role(c.errorMain, c.errorContrastText, c.errorBorder, c.errorOpacity8, c.errorOpacity12, c.errorStatesOnMainHover, c.errorStatesOnMainPressed),
        DsButtonRole.success => _Role(c.successMain, c.successContrastText, c.successBorder, c.successOpacity8, c.successOpacity12, c.successStatesOnMainHover, c.successStatesOnMainPressed),
        DsButtonRole.info => _Role(c.infoMain, c.infoContrastText, c.infoBorder, c.infoOpacity8, c.infoOpacity12, c.infoStatesOnMainHover, c.infoStatesOnMainPressed),
        DsButtonRole.warning => _Role(c.warningMain, c.warningContrastText, c.warningBorder, c.warningOpacity8, c.warningOpacity12, c.warningStatesOnMainHover, c.warningStatesOnMainPressed),
      };
}

/// Powierzchnie jako BoxDecoration – cienie DS (elevation/level0–4) w Flutterze dają się wiernie oddać tylko przez
/// BoxShadow, nie przez `Material.elevation`. Użycie: `DecoratedBox(decoration: DsDecorations.paper())`.
abstract final class DsDecorations {
  /// paper: surface/default, radius/card (Mobile 16), cień poziomu [level] (0–4). level0 w trybie Mobile: cień bez obrysu.
  static BoxDecoration paper({int level = 0, bool nested = false, DsColors colors = DsColors.light}) {
    assert(level >= 0 && level <= 4, 'elevation/level0–4');
    return BoxDecoration(
      color: colors.surfaceDefault,
      borderRadius: BorderRadius.circular(nested ? DsNesting.radiusSurfaceNested : DsNesting.radiusSurfaceRoot),
      boxShadow: const <List<BoxShadow>>[
        DsElevation.level0,
        DsElevation.level1,
        DsElevation.level2,
        DsElevation.level3,
        DsElevation.level4,
      ][level],
    );
  }

  /// Receptura soft: tint `{rola}/opacity/12` na nieprzezroczystej podkładce surface/default (brief, Kompozycja).
  static Color soft(Color tint, {DsColors colors = DsColors.light}) => Color.alphaBlend(tint, colors.surfaceDefault);
}

/// dragHandle komponentu bottomSheet: pas 24 (spacing/6) z uchwytem 32 × 4 (neutral/opacity/36, borderRadius/full).
/// Pierwsze dziecko treści arkusza: `showModalBottomSheet(builder: (_) => Column(children: [DsSheetHandle(), ...]))`.
/// Przeciąganie w dół działa niezależnie od uchwytu (`enableDrag` arkusza).
class DsSheetHandle extends StatelessWidget {
  const DsSheetHandle({super.key});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: DsShape.spacing6,
      child: Center(
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: context.dsColors.neutralOpacity36,
            borderRadius: BorderRadius.circular(DsShape.borderRadiusFull),
          ),
          child: const SizedBox(width: DsShape.spacing8, height: DsShape.spacing1),
        ),
      ),
    );
  }
}
