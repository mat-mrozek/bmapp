// PSEI Design System – tokeny dla Fluttera 0.14.1 (2026-12-22), platforma: Mobile.
// Wygenerowane z Figmy (9QacDwhimRKFB3KenbBS3G) przez psei-ds-tools/generators/gen_flutter.py. Nie edytuj ręcznie.

// ignore_for_file: public_member_api_docs

import 'package:material_ui/material_ui.dart';

/// Kolory Semantic (jedyna warstwa kolorów dla widgetów; Primitive i Alias są wewnętrzne).
/// Złożenia kolor × krycie z Figmy (np. `primary/opacity/12`) są tu rozwiązane do koloru z kanałem alfa.
/// Odczyt: `context.dsColors.textPrimary`. Instancja w motywie: `DsTheme.light()` (rejestruje [light]).
@immutable
class DsColors extends ThemeExtension<DsColors> {
  const DsColors({
    required this.borderDefault,
    required this.borderDisabled,
    required this.borderFocus,
    required this.borderFocusOnColor,
    required this.borderInverse,
    required this.borderStrong,
    required this.borderSubtle,
    required this.brandAccent,
    required this.brandOnPrimary,
    required this.brandPrimary,
    required this.darkBorder,
    required this.darkContrastText,
    required this.darkDark,
    required this.darkLight,
    required this.darkMain,
    required this.darkSubtle,
    required this.darkOpacity8,
    required this.darkOpacity12,
    required this.darkOpacity36,
    required this.darkSolidHover,
    required this.darkSolidPressed,
    required this.darkStatesOnMainHover,
    required this.darkStatesOnMainPressed,
    required this.errorBorder,
    required this.errorContrastText,
    required this.errorDark,
    required this.errorLight,
    required this.errorMain,
    required this.errorSubtle,
    required this.errorOpacity8,
    required this.errorOpacity12,
    required this.errorOpacity36,
    required this.errorSolidHover,
    required this.errorSolidPressed,
    required this.errorStatesOnMainHover,
    required this.errorStatesOnMainPressed,
    required this.infoBorder,
    required this.infoContrastText,
    required this.infoDark,
    required this.infoLight,
    required this.infoMain,
    required this.infoSubtle,
    required this.infoOpacity8,
    required this.infoOpacity12,
    required this.infoOpacity36,
    required this.infoSolidHover,
    required this.infoSolidPressed,
    required this.infoStatesOnMainHover,
    required this.infoStatesOnMainPressed,
    required this.inverseBorder,
    required this.inverseContrastText,
    required this.inverseDark,
    required this.inverseLight,
    required this.inverseMain,
    required this.inverseSubtle,
    required this.inverseOpacity8,
    required this.inverseOpacity12,
    required this.inverseOpacity36,
    required this.inverseSolidHover,
    required this.inverseSolidPressed,
    required this.inverseStatesOnMainHover,
    required this.inverseStatesOnMainPressed,
    required this.monoDark,
    required this.monoLight,
    required this.monoTransparent,
    required this.neutralBorder,
    required this.neutralContrastText,
    required this.neutralDark,
    required this.neutralLight,
    required this.neutralMain,
    required this.neutralSubtle,
    required this.neutralOpacity8,
    required this.neutralOpacity12,
    required this.neutralOpacity36,
    required this.neutralSolidHover,
    required this.neutralSolidPressed,
    required this.primaryBorder,
    required this.primaryContrastText,
    required this.primaryDark,
    required this.primaryLight,
    required this.primaryMain,
    required this.primarySubtle,
    required this.primaryOpacity8,
    required this.primaryOpacity12,
    required this.primaryOpacity36,
    required this.primarySolidHover,
    required this.primarySolidPressed,
    required this.primaryStatesOnMainHover,
    required this.primaryStatesOnMainPressed,
    required this.scrim,
    required this.secondaryContrastText,
    required this.secondaryDark,
    required this.secondaryLight,
    required this.secondaryMain,
    required this.shadowAmbient,
    required this.shadowKey,
    required this.successBorder,
    required this.successContrastText,
    required this.successDark,
    required this.successLight,
    required this.successMain,
    required this.successSubtle,
    required this.successOpacity8,
    required this.successOpacity12,
    required this.successOpacity36,
    required this.successSolidHover,
    required this.successSolidPressed,
    required this.successStatesOnMainHover,
    required this.successStatesOnMainPressed,
    required this.surfaceDefault,
    required this.surfaceInverse,
    required this.surfaceOverlay,
    required this.surfacePage,
    required this.surfaceRaised,
    required this.surfaceSunken,
    required this.surfaceStatesFocused,
    required this.surfaceStatesHover,
    required this.surfaceStatesPressed,
    required this.surfaceStatesTransparent,
    required this.surfaceStatesOnColorHover,
    required this.surfaceStatesOnColorPressed,
    required this.surfaceStatesOnColorSelected,
    required this.tertiaryBorder,
    required this.tertiaryContrastText,
    required this.tertiaryDark,
    required this.tertiaryLight,
    required this.tertiaryMain,
    required this.tertiarySubtle,
    required this.tertiaryOpacity8,
    required this.tertiaryOpacity12,
    required this.tertiaryOpacity36,
    required this.tertiarySolidHover,
    required this.tertiarySolidPressed,
    required this.tertiaryStatesOnMainHover,
    required this.tertiaryStatesOnMainPressed,
    required this.textDisabled,
    required this.textError,
    required this.textInverse,
    required this.textInverseDisabled,
    required this.textInverseError,
    required this.textInverseLink,
    required this.textInverseLinkHover,
    required this.textInverseLinkVisited,
    required this.textInverseSecondary,
    required this.textInverseSuccess,
    required this.textInverseTertiary,
    required this.textInverseWarning,
    required this.textLink,
    required this.textLinkHover,
    required this.textLinkVisited,
    required this.textPrimary,
    required this.textSecondary,
    required this.textSuccess,
    required this.textTertiary,
    required this.textWarning,
    required this.warningBorder,
    required this.warningContrastText,
    required this.warningDark,
    required this.warningLight,
    required this.warningMain,
    required this.warningSubtle,
    required this.warningOpacity8,
    required this.warningOpacity12,
    required this.warningOpacity36,
    required this.warningSolidHover,
    required this.warningSolidPressed,
    required this.warningStatesOnMainHover,
    required this.warningStatesOnMainPressed,
  });

  /// `border/default` = Alias/neutral/300 (#ced2d6)
  final Color borderDefault;
  /// `border/disabled` = Alias/neutral/200 (#dee1e4)
  final Color borderDisabled;
  /// `border/focus` = Alias/primary/500 (#1760af)
  final Color borderFocus;
  /// `border/focusOnColor` = Alias/primary/A200 (#80c3ff)
  final Color borderFocusOnColor;
  /// `border/inverse` = Alias/static/white (#ffffff)
  final Color borderInverse;
  /// `border/strong` = Alias/neutral/600 (#8a9096)
  final Color borderStrong;
  /// `border/subtle` = Alias/neutral/200 (#dee1e4)
  final Color borderSubtle;
  /// `brand/accent` = Alias/brand/lava (#c90019)
  final Color brandAccent;
  /// `brand/onPrimary` = Alias/brand/onBrand (#ffffff)
  final Color brandOnPrimary;
  /// `brand/primary` = Alias/brand/navy (#003064)
  final Color brandPrimary;
  /// `dark/border` = Alias/dark/900 (#05090d)
  final Color darkBorder;
  /// `dark/contrastText` = Alias/onColor/dark (#ffffff)
  final Color darkContrastText;
  /// `dark/dark` = Alias/dark/700 (#0e1a27)
  final Color darkDark;
  /// `dark/light` = Alias/dark/100 (#d1d5d9)
  final Color darkLight;
  /// `dark/main` = Alias/dark/400 (#465667)
  final Color darkMain;
  /// `dark/subtle` = Alias/dark/50 (#e8eaec)
  final Color darkSubtle;
  /// `dark/opacity/8` = dark/main × opacity/8 (#46566714)
  final Color darkOpacity8;
  /// `dark/opacity/12` = dark/main × opacity/12 (#4656671f)
  final Color darkOpacity12;
  /// `dark/opacity/36` = dark/main × opacity/36 (#4656675c)
  final Color darkOpacity36;
  /// `dark/solid/hover` = Alias/dark/600 (#132334)
  final Color darkSolidHover;
  /// `dark/solid/pressed` = Alias/dark/300 (#74808d)
  final Color darkSolidPressed;
  /// `dark/states/onMain/hover` = dark/contrastText × opacity/8 (#ffffff14)
  final Color darkStatesOnMainHover;
  /// `dark/states/onMain/pressed` = dark/contrastText × opacity/12 (#ffffff1f)
  final Color darkStatesOnMainPressed;
  /// `error/border` = Alias/error/300 (#eb7c81)
  final Color errorBorder;
  /// `error/contrastText` = Alias/onColor/error (#ffffff)
  final Color errorContrastText;
  /// `error/dark` = Alias/error/600 (#b21d24)
  final Color errorDark;
  /// `error/light` = Alias/error/100 (#f8d3d5)
  final Color errorLight;
  /// `error/main` = Alias/error/500 (#de242d)
  final Color errorMain;
  /// `error/subtle` = Alias/error/50 (#fceaea)
  final Color errorSubtle;
  /// `error/opacity/8` = error/main × opacity/8 (#de242d14)
  final Color errorOpacity8;
  /// `error/opacity/12` = error/main × opacity/12 (#de242d1f)
  final Color errorOpacity12;
  /// `error/opacity/36` = error/main × opacity/36 (#de242d5c)
  final Color errorOpacity36;
  /// `error/solid/hover` = Alias/error/700 (#85161b)
  final Color errorSolidHover;
  /// `error/solid/pressed` = Alias/error/900 (#2c0709)
  final Color errorSolidPressed;
  /// `error/states/onMain/hover` = error/contrastText × opacity/8 (#ffffff14)
  final Color errorStatesOnMainHover;
  /// `error/states/onMain/pressed` = error/contrastText × opacity/12 (#ffffff1f)
  final Color errorStatesOnMainPressed;
  /// `info/border` = Alias/info/400 (#3635fd)
  final Color infoBorder;
  /// `info/contrastText` = Alias/onColor/info (#ffffff)
  final Color infoContrastText;
  /// `info/dark` = Alias/info/500 (#0402fc)
  final Color infoDark;
  /// `info/light` = Alias/info/100 (#cdccfe)
  final Color infoLight;
  /// `info/main` = Alias/info/300 (#6867fd)
  final Color infoMain;
  /// `info/subtle` = Alias/info/50 (#e6e6ff)
  final Color infoSubtle;
  /// `info/opacity/8` = info/main × opacity/8 (#6867fd14)
  final Color infoOpacity8;
  /// `info/opacity/12` = info/main × opacity/12 (#6867fd1f)
  final Color infoOpacity12;
  /// `info/opacity/36` = info/main × opacity/36 (#6867fd5c)
  final Color infoOpacity36;
  /// `info/solid/hover` = Alias/info/400 (#3635fd)
  final Color infoSolidHover;
  /// `info/solid/pressed` = Alias/info/500 (#0402fc)
  final Color infoSolidPressed;
  /// `info/states/onMain/hover` = info/contrastText × opacity/8 (#ffffff14)
  final Color infoStatesOnMainHover;
  /// `info/states/onMain/pressed` = info/contrastText × opacity/12 (#ffffff1f)
  final Color infoStatesOnMainPressed;
  /// `inverse/border` = Alias/static/white (#ffffff)
  final Color inverseBorder;
  /// `inverse/contrastText` = Alias/inverse/500 (#182c41)
  final Color inverseContrastText;
  /// `inverse/dark` = Alias/inverse/500 (#182c41)
  final Color inverseDark;
  /// `inverse/light` = Alias/inverse/100 (#d1d5d9)
  final Color inverseLight;
  /// `inverse/main` = Alias/static/white (#ffffff)
  final Color inverseMain;
  /// `inverse/subtle` = Alias/onColor/inverse (#ffffff)
  final Color inverseSubtle;
  /// `inverse/opacity/8` = inverse/main × opacity/8 (#ffffff14)
  final Color inverseOpacity8;
  /// `inverse/opacity/12` = inverse/main × opacity/12 (#ffffff1f)
  final Color inverseOpacity12;
  /// `inverse/opacity/36` = inverse/main × opacity/36 (#ffffff5c)
  final Color inverseOpacity36;
  /// `inverse/solid/hover` = Alias/inverse/200 (#a3abb3)
  final Color inverseSolidHover;
  /// `inverse/solid/pressed` = Alias/inverse/200 (#a3abb3)
  final Color inverseSolidPressed;
  /// `inverse/states/onMain/hover` = inverse/contrastText × opacity/8 (#182c4114)
  final Color inverseStatesOnMainHover;
  /// `inverse/states/onMain/pressed` = inverse/contrastText × opacity/12 (#182c411f)
  final Color inverseStatesOnMainPressed;
  /// `mono/dark` = Alias/static/black (#000000)
  final Color monoDark;
  /// `mono/light` = Alias/static/white (#ffffff)
  final Color monoLight;
  /// `mono/transparent` = Alias/static/transparent (#00000000)
  final Color monoTransparent;
  /// `neutral/border` = Alias/neutral/400 (#bdc3c9)
  final Color neutralBorder;
  /// `neutral/contrastText` = Alias/onColor/neutral (#232425)
  final Color neutralContrastText;
  /// `neutral/dark` = Alias/neutral/800 (#45484b)
  final Color neutralDark;
  /// `neutral/light` = Alias/neutral/200 (#dee1e4)
  final Color neutralLight;
  /// `neutral/main` = Alias/neutral/500 (#adb4bb)
  final Color neutralMain;
  /// `neutral/subtle` = Alias/neutral/50 (#f7f8f9)
  final Color neutralSubtle;
  /// `neutral/opacity/8` = neutral/main × opacity/8 (#adb4bb14)
  final Color neutralOpacity8;
  /// `neutral/opacity/12` = neutral/main × opacity/12 (#adb4bb1f)
  final Color neutralOpacity12;
  /// `neutral/opacity/36` = neutral/main × opacity/36 (#adb4bb5c)
  final Color neutralOpacity36;
  /// `neutral/solid/hover` = Alias/neutral/500 (#adb4bb)
  final Color neutralSolidHover;
  /// `neutral/solid/pressed` = Alias/neutral/600 (#8a9096)
  final Color neutralSolidPressed;
  /// `primary/border` = Alias/primary/500 (#1760af)
  final Color primaryBorder;
  /// `primary/contrastText` = Alias/onColor/primary (#ffffff)
  final Color primaryContrastText;
  /// `primary/dark` = Alias/primary/700 (#0e3969)
  final Color primaryDark;
  /// `primary/light` = Alias/primary/200 (#a2bfdf)
  final Color primaryLight;
  /// `primary/main` = Alias/primary/500 (#1760af)
  final Color primaryMain;
  /// `primary/subtle` = Alias/primary/50 (#e8f0f7)
  final Color primarySubtle;
  /// `primary/opacity/8` = primary/main × opacity/8 (#1760af14)
  final Color primaryOpacity8;
  /// `primary/opacity/12` = primary/main × opacity/12 (#1760af1f)
  final Color primaryOpacity12;
  /// `primary/opacity/36` = primary/main × opacity/36 (#1760af5c)
  final Color primaryOpacity36;
  /// `primary/solid/hover` = Alias/primary/600 (#124c8c)
  final Color primarySolidHover;
  /// `primary/solid/pressed` = Alias/primary/800 (#092646)
  final Color primarySolidPressed;
  /// `primary/states/onMain/hover` = primary/contrastText × opacity/8 (#ffffff14)
  final Color primaryStatesOnMainHover;
  /// `primary/states/onMain/pressed` = primary/contrastText × opacity/12 (#ffffff1f)
  final Color primaryStatesOnMainPressed;
  /// `scrim` = Alias/scrim (#4656675c)
  final Color scrim;
  /// `secondary/contrastText` = Alias/onColor/secondary (#ffffff)
  final Color secondaryContrastText;
  /// `secondary/dark` = Alias/secondary/700 (#001d3c)
  final Color secondaryDark;
  /// `secondary/light` = Alias/secondary/100 (#ccd6e0)
  final Color secondaryLight;
  /// `secondary/main` = Alias/secondary/500 (#003064)
  final Color secondaryMain;
  /// `shadow/ambient` = Alias/shadow/ambient (#4656671f)
  final Color shadowAmbient;
  /// `shadow/key` = Alias/shadow/key (#46566714)
  final Color shadowKey;
  /// `success/border` = Alias/success/400 (#5fc370)
  final Color successBorder;
  /// `success/contrastText` = Alias/onColor/success (#ffffff)
  final Color successContrastText;
  /// `success/dark` = Alias/success/700 (#216c2e)
  final Color successDark;
  /// `success/light` = Alias/success/100 (#d7f0db)
  final Color successLight;
  /// `success/main` = Alias/success/600 (#2c903d)
  final Color successMain;
  /// `success/subtle` = Alias/success/50 (#ebf8ee)
  final Color successSubtle;
  /// `success/opacity/8` = success/main × opacity/8 (#2c903d14)
  final Color successOpacity8;
  /// `success/opacity/12` = success/main × opacity/12 (#2c903d1f)
  final Color successOpacity12;
  /// `success/opacity/36` = success/main × opacity/36 (#2c903d5c)
  final Color successOpacity36;
  /// `success/solid/hover` = Alias/success/700 (#216c2e)
  final Color successSolidHover;
  /// `success/solid/pressed` = Alias/success/800 (#16481e)
  final Color successSolidPressed;
  /// `success/states/onMain/hover` = success/contrastText × opacity/8 (#ffffff14)
  final Color successStatesOnMainHover;
  /// `success/states/onMain/pressed` = success/contrastText × opacity/12 (#ffffff1f)
  final Color successStatesOnMainPressed;
  /// `surface/default` = Alias/background/default (#ffffff)
  final Color surfaceDefault;
  /// `surface/inverse` = Alias/background/inverse (#132334)
  final Color surfaceInverse;
  /// `surface/overlay` = Alias/background/overlay (#ffffff)
  final Color surfaceOverlay;
  /// `surface/page` = Alias/background/page (#e8f0f7)
  final Color surfacePage;
  /// `surface/raised` = Alias/background/raised (#ffffff)
  final Color surfaceRaised;
  /// `surface/sunken` = Alias/background/sunken (#eff0f1)
  final Color surfaceSunken;
  /// `surface/states/focused` = Alias/state/focused (#0e39691f)
  final Color surfaceStatesFocused;
  /// `surface/states/hover` = Alias/state/hover (#0e396914)
  final Color surfaceStatesHover;
  /// `surface/states/pressed` = Alias/state/pressed (#0e39691f)
  final Color surfaceStatesPressed;
  /// `surface/states/transparent` = Alias/state/transparent (#0e396900)
  final Color surfaceStatesTransparent;
  /// `surface/states/onColor/hover` = Alias/state/onColor/hover (#ffffff14)
  final Color surfaceStatesOnColorHover;
  /// `surface/states/onColor/pressed` = Alias/state/onColor/pressed (#ffffff1f)
  final Color surfaceStatesOnColorPressed;
  /// `surface/states/onColor/selected` = Alias/state/onColor/selected (#ffffff29)
  final Color surfaceStatesOnColorSelected;
  /// `tertiary/border` = Alias/tertiary/600 (#cc9a06)
  final Color tertiaryBorder;
  /// `tertiary/contrastText` = Alias/onColor/tertiary (#664d03)
  final Color tertiaryContrastText;
  /// `tertiary/dark` = Alias/tertiary/600 (#cc9a06)
  final Color tertiaryDark;
  /// `tertiary/light` = Alias/tertiary/100 (#fff3cd)
  final Color tertiaryLight;
  /// `tertiary/main` = Alias/tertiary/400 (#ffcd39)
  final Color tertiaryMain;
  /// `tertiary/subtle` = Alias/tertiary/50 (#fff9e7)
  final Color tertiarySubtle;
  /// `tertiary/opacity/8` = tertiary/main × opacity/8 (#ffcd3914)
  final Color tertiaryOpacity8;
  /// `tertiary/opacity/12` = tertiary/main × opacity/12 (#ffcd391f)
  final Color tertiaryOpacity12;
  /// `tertiary/opacity/36` = tertiary/main × opacity/36 (#ffcd395c)
  final Color tertiaryOpacity36;
  /// `tertiary/solid/hover` = Alias/tertiary/600 (#cc9a06)
  final Color tertiarySolidHover;
  /// `tertiary/solid/pressed` = Alias/tertiary/700 (#997404)
  final Color tertiarySolidPressed;
  /// `tertiary/states/onMain/hover` = tertiary/contrastText × opacity/8 (#664d0314)
  final Color tertiaryStatesOnMainHover;
  /// `tertiary/states/onMain/pressed` = tertiary/contrastText × opacity/12 (#664d031f)
  final Color tertiaryStatesOnMainPressed;
  /// `text/disabled` = Alias/dark/100 (#d1d5d9)
  final Color textDisabled;
  /// `text/error` = Alias/error/500 (#de242d)
  final Color textError;
  /// `text/inverse` = Alias/onColor/primary (#ffffff)
  final Color textInverse;
  /// `text/inverseDisabled` = text/inverse × opacity/36 (#ffffff5c)
  final Color textInverseDisabled;
  /// `text/inverseError` = Alias/error/200 (#f2a7ab)
  final Color textInverseError;
  /// `text/inverseLink` = Alias/info/200 (#9b9afe)
  final Color textInverseLink;
  /// `text/inverseLinkHover` = Alias/info/100 (#cdccfe)
  final Color textInverseLinkHover;
  /// `text/inverseLinkVisited` = Alias/primary/200 (#a2bfdf)
  final Color textInverseLinkVisited;
  /// `text/inverseSecondary` = text/inverse × opacity/72 (#ffffffb8)
  final Color textInverseSecondary;
  /// `text/inverseSuccess` = Alias/success/400 (#5fc370)
  final Color textInverseSuccess;
  /// `text/inverseTertiary` = text/inverse × opacity/56 (#ffffff8f)
  final Color textInverseTertiary;
  /// `text/inverseWarning` = Alias/warning/500 (#feb12c)
  final Color textInverseWarning;
  /// `text/link` = Alias/info/400 (#3635fd)
  final Color textLink;
  /// `text/linkHover` = Alias/info/300 (#6867fd)
  final Color textLinkHover;
  /// `text/linkVisited` = Alias/primary/500 (#1760af)
  final Color textLinkVisited;
  /// `text/primary` = Alias/dark/600 (#132334)
  final Color textPrimary;
  /// `text/secondary` = Alias/dark/400 (#465667)
  final Color textSecondary;
  /// `text/success` = Alias/success/600 (#2c903d)
  final Color textSuccess;
  /// `text/tertiary` = Alias/dark/300 (#74808d)
  final Color textTertiary;
  /// `text/warning` = Alias/warning/700 (#986a1a)
  final Color textWarning;
  /// `warning/border` = Alias/warning/400 (#fec156)
  final Color warningBorder;
  /// `warning/contrastText` = Alias/onColor/warning (#fff8ea)
  final Color warningContrastText;
  /// `warning/dark` = Alias/warning/700 (#986a1a)
  final Color warningDark;
  /// `warning/light` = Alias/warning/200 (#ffe0ab)
  final Color warningLight;
  /// `warning/main` = Alias/warning/600 (#cb8e23)
  final Color warningMain;
  /// `warning/subtle` = Alias/warning/100 (#ffefd5)
  final Color warningSubtle;
  /// `warning/opacity/8` = warning/main × opacity/8 (#cb8e2314)
  final Color warningOpacity8;
  /// `warning/opacity/12` = warning/main × opacity/12 (#cb8e231f)
  final Color warningOpacity12;
  /// `warning/opacity/36` = warning/main × opacity/36 (#cb8e235c)
  final Color warningOpacity36;
  /// `warning/solid/hover` = Alias/warning/600 (#cb8e23)
  final Color warningSolidHover;
  /// `warning/solid/pressed` = Alias/warning/700 (#986a1a)
  final Color warningSolidPressed;
  /// `warning/states/onMain/hover` = warning/contrastText × opacity/8 (#fff8ea14)
  final Color warningStatesOnMainHover;
  /// `warning/states/onMain/pressed` = warning/contrastText × opacity/12 (#fff8ea1f)
  final Color warningStatesOnMainPressed;

  /// Tryb jasny (jedyny eksportowany; tryb Dark w Alias jest w toku).
  static const DsColors light = DsColors(
    borderDefault: Color(0xFFCED2D6),
    borderDisabled: Color(0xFFDEE1E4),
    borderFocus: Color(0xFF1760AF),
    borderFocusOnColor: Color(0xFF80C3FF),
    borderInverse: Color(0xFFFFFFFF),
    borderStrong: Color(0xFF8A9096),
    borderSubtle: Color(0xFFDEE1E4),
    brandAccent: Color(0xFFC90019),
    brandOnPrimary: Color(0xFFFFFFFF),
    brandPrimary: Color(0xFF003064),
    darkBorder: Color(0xFF05090D),
    darkContrastText: Color(0xFFFFFFFF),
    darkDark: Color(0xFF0E1A27),
    darkLight: Color(0xFFD1D5D9),
    darkMain: Color(0xFF465667),
    darkSubtle: Color(0xFFE8EAEC),
    darkOpacity8: Color(0x14465667),
    darkOpacity12: Color(0x1F465667),
    darkOpacity36: Color(0x5C465667),
    darkSolidHover: Color(0xFF132334),
    darkSolidPressed: Color(0xFF74808D),
    darkStatesOnMainHover: Color(0x14FFFFFF),
    darkStatesOnMainPressed: Color(0x1FFFFFFF),
    errorBorder: Color(0xFFEB7C81),
    errorContrastText: Color(0xFFFFFFFF),
    errorDark: Color(0xFFB21D24),
    errorLight: Color(0xFFF8D3D5),
    errorMain: Color(0xFFDE242D),
    errorSubtle: Color(0xFFFCEAEA),
    errorOpacity8: Color(0x14DE242D),
    errorOpacity12: Color(0x1FDE242D),
    errorOpacity36: Color(0x5CDE242D),
    errorSolidHover: Color(0xFF85161B),
    errorSolidPressed: Color(0xFF2C0709),
    errorStatesOnMainHover: Color(0x14FFFFFF),
    errorStatesOnMainPressed: Color(0x1FFFFFFF),
    infoBorder: Color(0xFF3635FD),
    infoContrastText: Color(0xFFFFFFFF),
    infoDark: Color(0xFF0402FC),
    infoLight: Color(0xFFCDCCFE),
    infoMain: Color(0xFF6867FD),
    infoSubtle: Color(0xFFE6E6FF),
    infoOpacity8: Color(0x146867FD),
    infoOpacity12: Color(0x1F6867FD),
    infoOpacity36: Color(0x5C6867FD),
    infoSolidHover: Color(0xFF3635FD),
    infoSolidPressed: Color(0xFF0402FC),
    infoStatesOnMainHover: Color(0x14FFFFFF),
    infoStatesOnMainPressed: Color(0x1FFFFFFF),
    inverseBorder: Color(0xFFFFFFFF),
    inverseContrastText: Color(0xFF182C41),
    inverseDark: Color(0xFF182C41),
    inverseLight: Color(0xFFD1D5D9),
    inverseMain: Color(0xFFFFFFFF),
    inverseSubtle: Color(0xFFFFFFFF),
    inverseOpacity8: Color(0x14FFFFFF),
    inverseOpacity12: Color(0x1FFFFFFF),
    inverseOpacity36: Color(0x5CFFFFFF),
    inverseSolidHover: Color(0xFFA3ABB3),
    inverseSolidPressed: Color(0xFFA3ABB3),
    inverseStatesOnMainHover: Color(0x14182C41),
    inverseStatesOnMainPressed: Color(0x1F182C41),
    monoDark: Color(0xFF000000),
    monoLight: Color(0xFFFFFFFF),
    monoTransparent: Color(0x00000000),
    neutralBorder: Color(0xFFBDC3C9),
    neutralContrastText: Color(0xFF232425),
    neutralDark: Color(0xFF45484B),
    neutralLight: Color(0xFFDEE1E4),
    neutralMain: Color(0xFFADB4BB),
    neutralSubtle: Color(0xFFF7F8F9),
    neutralOpacity8: Color(0x14ADB4BB),
    neutralOpacity12: Color(0x1FADB4BB),
    neutralOpacity36: Color(0x5CADB4BB),
    neutralSolidHover: Color(0xFFADB4BB),
    neutralSolidPressed: Color(0xFF8A9096),
    primaryBorder: Color(0xFF1760AF),
    primaryContrastText: Color(0xFFFFFFFF),
    primaryDark: Color(0xFF0E3969),
    primaryLight: Color(0xFFA2BFDF),
    primaryMain: Color(0xFF1760AF),
    primarySubtle: Color(0xFFE8F0F7),
    primaryOpacity8: Color(0x141760AF),
    primaryOpacity12: Color(0x1F1760AF),
    primaryOpacity36: Color(0x5C1760AF),
    primarySolidHover: Color(0xFF124C8C),
    primarySolidPressed: Color(0xFF092646),
    primaryStatesOnMainHover: Color(0x14FFFFFF),
    primaryStatesOnMainPressed: Color(0x1FFFFFFF),
    scrim: Color(0x5C465667),
    secondaryContrastText: Color(0xFFFFFFFF),
    secondaryDark: Color(0xFF001D3C),
    secondaryLight: Color(0xFFCCD6E0),
    secondaryMain: Color(0xFF003064),
    shadowAmbient: Color(0x1F465667),
    shadowKey: Color(0x14465667),
    successBorder: Color(0xFF5FC370),
    successContrastText: Color(0xFFFFFFFF),
    successDark: Color(0xFF216C2E),
    successLight: Color(0xFFD7F0DB),
    successMain: Color(0xFF2C903D),
    successSubtle: Color(0xFFEBF8EE),
    successOpacity8: Color(0x142C903D),
    successOpacity12: Color(0x1F2C903D),
    successOpacity36: Color(0x5C2C903D),
    successSolidHover: Color(0xFF216C2E),
    successSolidPressed: Color(0xFF16481E),
    successStatesOnMainHover: Color(0x14FFFFFF),
    successStatesOnMainPressed: Color(0x1FFFFFFF),
    surfaceDefault: Color(0xFFFFFFFF),
    surfaceInverse: Color(0xFF132334),
    surfaceOverlay: Color(0xFFFFFFFF),
    surfacePage: Color(0xFFE8F0F7),
    surfaceRaised: Color(0xFFFFFFFF),
    surfaceSunken: Color(0xFFEFF0F1),
    surfaceStatesFocused: Color(0x1F0E3969),
    surfaceStatesHover: Color(0x140E3969),
    surfaceStatesPressed: Color(0x1F0E3969),
    surfaceStatesTransparent: Color(0x000E3969),
    surfaceStatesOnColorHover: Color(0x14FFFFFF),
    surfaceStatesOnColorPressed: Color(0x1FFFFFFF),
    surfaceStatesOnColorSelected: Color(0x29FFFFFF),
    tertiaryBorder: Color(0xFFCC9A06),
    tertiaryContrastText: Color(0xFF664D03),
    tertiaryDark: Color(0xFFCC9A06),
    tertiaryLight: Color(0xFFFFF3CD),
    tertiaryMain: Color(0xFFFFCD39),
    tertiarySubtle: Color(0xFFFFF9E7),
    tertiaryOpacity8: Color(0x14FFCD39),
    tertiaryOpacity12: Color(0x1FFFCD39),
    tertiaryOpacity36: Color(0x5CFFCD39),
    tertiarySolidHover: Color(0xFFCC9A06),
    tertiarySolidPressed: Color(0xFF997404),
    tertiaryStatesOnMainHover: Color(0x14664D03),
    tertiaryStatesOnMainPressed: Color(0x1F664D03),
    textDisabled: Color(0xFFD1D5D9),
    textError: Color(0xFFDE242D),
    textInverse: Color(0xFFFFFFFF),
    textInverseDisabled: Color(0x5CFFFFFF),
    textInverseError: Color(0xFFF2A7AB),
    textInverseLink: Color(0xFF9B9AFE),
    textInverseLinkHover: Color(0xFFCDCCFE),
    textInverseLinkVisited: Color(0xFFA2BFDF),
    textInverseSecondary: Color(0xB8FFFFFF),
    textInverseSuccess: Color(0xFF5FC370),
    textInverseTertiary: Color(0x8FFFFFFF),
    textInverseWarning: Color(0xFFFEB12C),
    textLink: Color(0xFF3635FD),
    textLinkHover: Color(0xFF6867FD),
    textLinkVisited: Color(0xFF1760AF),
    textPrimary: Color(0xFF132334),
    textSecondary: Color(0xFF465667),
    textSuccess: Color(0xFF2C903D),
    textTertiary: Color(0xFF74808D),
    textWarning: Color(0xFF986A1A),
    warningBorder: Color(0xFFFEC156),
    warningContrastText: Color(0xFFFFF8EA),
    warningDark: Color(0xFF986A1A),
    warningLight: Color(0xFFFFE0AB),
    warningMain: Color(0xFFCB8E23),
    warningSubtle: Color(0xFFFFEFD5),
    warningOpacity8: Color(0x14CB8E23),
    warningOpacity12: Color(0x1FCB8E23),
    warningOpacity36: Color(0x5CCB8E23),
    warningSolidHover: Color(0xFFCB8E23),
    warningSolidPressed: Color(0xFF986A1A),
    warningStatesOnMainHover: Color(0x14FFF8EA),
    warningStatesOnMainPressed: Color(0x1FFFF8EA),
  );

  @override
  DsColors copyWith({
    Color? borderDefault,
    Color? borderDisabled,
    Color? borderFocus,
    Color? borderFocusOnColor,
    Color? borderInverse,
    Color? borderStrong,
    Color? borderSubtle,
    Color? brandAccent,
    Color? brandOnPrimary,
    Color? brandPrimary,
    Color? darkBorder,
    Color? darkContrastText,
    Color? darkDark,
    Color? darkLight,
    Color? darkMain,
    Color? darkSubtle,
    Color? darkOpacity8,
    Color? darkOpacity12,
    Color? darkOpacity36,
    Color? darkSolidHover,
    Color? darkSolidPressed,
    Color? darkStatesOnMainHover,
    Color? darkStatesOnMainPressed,
    Color? errorBorder,
    Color? errorContrastText,
    Color? errorDark,
    Color? errorLight,
    Color? errorMain,
    Color? errorSubtle,
    Color? errorOpacity8,
    Color? errorOpacity12,
    Color? errorOpacity36,
    Color? errorSolidHover,
    Color? errorSolidPressed,
    Color? errorStatesOnMainHover,
    Color? errorStatesOnMainPressed,
    Color? infoBorder,
    Color? infoContrastText,
    Color? infoDark,
    Color? infoLight,
    Color? infoMain,
    Color? infoSubtle,
    Color? infoOpacity8,
    Color? infoOpacity12,
    Color? infoOpacity36,
    Color? infoSolidHover,
    Color? infoSolidPressed,
    Color? infoStatesOnMainHover,
    Color? infoStatesOnMainPressed,
    Color? inverseBorder,
    Color? inverseContrastText,
    Color? inverseDark,
    Color? inverseLight,
    Color? inverseMain,
    Color? inverseSubtle,
    Color? inverseOpacity8,
    Color? inverseOpacity12,
    Color? inverseOpacity36,
    Color? inverseSolidHover,
    Color? inverseSolidPressed,
    Color? inverseStatesOnMainHover,
    Color? inverseStatesOnMainPressed,
    Color? monoDark,
    Color? monoLight,
    Color? monoTransparent,
    Color? neutralBorder,
    Color? neutralContrastText,
    Color? neutralDark,
    Color? neutralLight,
    Color? neutralMain,
    Color? neutralSubtle,
    Color? neutralOpacity8,
    Color? neutralOpacity12,
    Color? neutralOpacity36,
    Color? neutralSolidHover,
    Color? neutralSolidPressed,
    Color? primaryBorder,
    Color? primaryContrastText,
    Color? primaryDark,
    Color? primaryLight,
    Color? primaryMain,
    Color? primarySubtle,
    Color? primaryOpacity8,
    Color? primaryOpacity12,
    Color? primaryOpacity36,
    Color? primarySolidHover,
    Color? primarySolidPressed,
    Color? primaryStatesOnMainHover,
    Color? primaryStatesOnMainPressed,
    Color? scrim,
    Color? secondaryContrastText,
    Color? secondaryDark,
    Color? secondaryLight,
    Color? secondaryMain,
    Color? shadowAmbient,
    Color? shadowKey,
    Color? successBorder,
    Color? successContrastText,
    Color? successDark,
    Color? successLight,
    Color? successMain,
    Color? successSubtle,
    Color? successOpacity8,
    Color? successOpacity12,
    Color? successOpacity36,
    Color? successSolidHover,
    Color? successSolidPressed,
    Color? successStatesOnMainHover,
    Color? successStatesOnMainPressed,
    Color? surfaceDefault,
    Color? surfaceInverse,
    Color? surfaceOverlay,
    Color? surfacePage,
    Color? surfaceRaised,
    Color? surfaceSunken,
    Color? surfaceStatesFocused,
    Color? surfaceStatesHover,
    Color? surfaceStatesPressed,
    Color? surfaceStatesTransparent,
    Color? surfaceStatesOnColorHover,
    Color? surfaceStatesOnColorPressed,
    Color? surfaceStatesOnColorSelected,
    Color? tertiaryBorder,
    Color? tertiaryContrastText,
    Color? tertiaryDark,
    Color? tertiaryLight,
    Color? tertiaryMain,
    Color? tertiarySubtle,
    Color? tertiaryOpacity8,
    Color? tertiaryOpacity12,
    Color? tertiaryOpacity36,
    Color? tertiarySolidHover,
    Color? tertiarySolidPressed,
    Color? tertiaryStatesOnMainHover,
    Color? tertiaryStatesOnMainPressed,
    Color? textDisabled,
    Color? textError,
    Color? textInverse,
    Color? textInverseDisabled,
    Color? textInverseError,
    Color? textInverseLink,
    Color? textInverseLinkHover,
    Color? textInverseLinkVisited,
    Color? textInverseSecondary,
    Color? textInverseSuccess,
    Color? textInverseTertiary,
    Color? textInverseWarning,
    Color? textLink,
    Color? textLinkHover,
    Color? textLinkVisited,
    Color? textPrimary,
    Color? textSecondary,
    Color? textSuccess,
    Color? textTertiary,
    Color? textWarning,
    Color? warningBorder,
    Color? warningContrastText,
    Color? warningDark,
    Color? warningLight,
    Color? warningMain,
    Color? warningSubtle,
    Color? warningOpacity8,
    Color? warningOpacity12,
    Color? warningOpacity36,
    Color? warningSolidHover,
    Color? warningSolidPressed,
    Color? warningStatesOnMainHover,
    Color? warningStatesOnMainPressed,
  }) {
    return DsColors(
      borderDefault: borderDefault ?? this.borderDefault,
      borderDisabled: borderDisabled ?? this.borderDisabled,
      borderFocus: borderFocus ?? this.borderFocus,
      borderFocusOnColor: borderFocusOnColor ?? this.borderFocusOnColor,
      borderInverse: borderInverse ?? this.borderInverse,
      borderStrong: borderStrong ?? this.borderStrong,
      borderSubtle: borderSubtle ?? this.borderSubtle,
      brandAccent: brandAccent ?? this.brandAccent,
      brandOnPrimary: brandOnPrimary ?? this.brandOnPrimary,
      brandPrimary: brandPrimary ?? this.brandPrimary,
      darkBorder: darkBorder ?? this.darkBorder,
      darkContrastText: darkContrastText ?? this.darkContrastText,
      darkDark: darkDark ?? this.darkDark,
      darkLight: darkLight ?? this.darkLight,
      darkMain: darkMain ?? this.darkMain,
      darkSubtle: darkSubtle ?? this.darkSubtle,
      darkOpacity8: darkOpacity8 ?? this.darkOpacity8,
      darkOpacity12: darkOpacity12 ?? this.darkOpacity12,
      darkOpacity36: darkOpacity36 ?? this.darkOpacity36,
      darkSolidHover: darkSolidHover ?? this.darkSolidHover,
      darkSolidPressed: darkSolidPressed ?? this.darkSolidPressed,
      darkStatesOnMainHover: darkStatesOnMainHover ?? this.darkStatesOnMainHover,
      darkStatesOnMainPressed: darkStatesOnMainPressed ?? this.darkStatesOnMainPressed,
      errorBorder: errorBorder ?? this.errorBorder,
      errorContrastText: errorContrastText ?? this.errorContrastText,
      errorDark: errorDark ?? this.errorDark,
      errorLight: errorLight ?? this.errorLight,
      errorMain: errorMain ?? this.errorMain,
      errorSubtle: errorSubtle ?? this.errorSubtle,
      errorOpacity8: errorOpacity8 ?? this.errorOpacity8,
      errorOpacity12: errorOpacity12 ?? this.errorOpacity12,
      errorOpacity36: errorOpacity36 ?? this.errorOpacity36,
      errorSolidHover: errorSolidHover ?? this.errorSolidHover,
      errorSolidPressed: errorSolidPressed ?? this.errorSolidPressed,
      errorStatesOnMainHover: errorStatesOnMainHover ?? this.errorStatesOnMainHover,
      errorStatesOnMainPressed: errorStatesOnMainPressed ?? this.errorStatesOnMainPressed,
      infoBorder: infoBorder ?? this.infoBorder,
      infoContrastText: infoContrastText ?? this.infoContrastText,
      infoDark: infoDark ?? this.infoDark,
      infoLight: infoLight ?? this.infoLight,
      infoMain: infoMain ?? this.infoMain,
      infoSubtle: infoSubtle ?? this.infoSubtle,
      infoOpacity8: infoOpacity8 ?? this.infoOpacity8,
      infoOpacity12: infoOpacity12 ?? this.infoOpacity12,
      infoOpacity36: infoOpacity36 ?? this.infoOpacity36,
      infoSolidHover: infoSolidHover ?? this.infoSolidHover,
      infoSolidPressed: infoSolidPressed ?? this.infoSolidPressed,
      infoStatesOnMainHover: infoStatesOnMainHover ?? this.infoStatesOnMainHover,
      infoStatesOnMainPressed: infoStatesOnMainPressed ?? this.infoStatesOnMainPressed,
      inverseBorder: inverseBorder ?? this.inverseBorder,
      inverseContrastText: inverseContrastText ?? this.inverseContrastText,
      inverseDark: inverseDark ?? this.inverseDark,
      inverseLight: inverseLight ?? this.inverseLight,
      inverseMain: inverseMain ?? this.inverseMain,
      inverseSubtle: inverseSubtle ?? this.inverseSubtle,
      inverseOpacity8: inverseOpacity8 ?? this.inverseOpacity8,
      inverseOpacity12: inverseOpacity12 ?? this.inverseOpacity12,
      inverseOpacity36: inverseOpacity36 ?? this.inverseOpacity36,
      inverseSolidHover: inverseSolidHover ?? this.inverseSolidHover,
      inverseSolidPressed: inverseSolidPressed ?? this.inverseSolidPressed,
      inverseStatesOnMainHover: inverseStatesOnMainHover ?? this.inverseStatesOnMainHover,
      inverseStatesOnMainPressed: inverseStatesOnMainPressed ?? this.inverseStatesOnMainPressed,
      monoDark: monoDark ?? this.monoDark,
      monoLight: monoLight ?? this.monoLight,
      monoTransparent: monoTransparent ?? this.monoTransparent,
      neutralBorder: neutralBorder ?? this.neutralBorder,
      neutralContrastText: neutralContrastText ?? this.neutralContrastText,
      neutralDark: neutralDark ?? this.neutralDark,
      neutralLight: neutralLight ?? this.neutralLight,
      neutralMain: neutralMain ?? this.neutralMain,
      neutralSubtle: neutralSubtle ?? this.neutralSubtle,
      neutralOpacity8: neutralOpacity8 ?? this.neutralOpacity8,
      neutralOpacity12: neutralOpacity12 ?? this.neutralOpacity12,
      neutralOpacity36: neutralOpacity36 ?? this.neutralOpacity36,
      neutralSolidHover: neutralSolidHover ?? this.neutralSolidHover,
      neutralSolidPressed: neutralSolidPressed ?? this.neutralSolidPressed,
      primaryBorder: primaryBorder ?? this.primaryBorder,
      primaryContrastText: primaryContrastText ?? this.primaryContrastText,
      primaryDark: primaryDark ?? this.primaryDark,
      primaryLight: primaryLight ?? this.primaryLight,
      primaryMain: primaryMain ?? this.primaryMain,
      primarySubtle: primarySubtle ?? this.primarySubtle,
      primaryOpacity8: primaryOpacity8 ?? this.primaryOpacity8,
      primaryOpacity12: primaryOpacity12 ?? this.primaryOpacity12,
      primaryOpacity36: primaryOpacity36 ?? this.primaryOpacity36,
      primarySolidHover: primarySolidHover ?? this.primarySolidHover,
      primarySolidPressed: primarySolidPressed ?? this.primarySolidPressed,
      primaryStatesOnMainHover: primaryStatesOnMainHover ?? this.primaryStatesOnMainHover,
      primaryStatesOnMainPressed: primaryStatesOnMainPressed ?? this.primaryStatesOnMainPressed,
      scrim: scrim ?? this.scrim,
      secondaryContrastText: secondaryContrastText ?? this.secondaryContrastText,
      secondaryDark: secondaryDark ?? this.secondaryDark,
      secondaryLight: secondaryLight ?? this.secondaryLight,
      secondaryMain: secondaryMain ?? this.secondaryMain,
      shadowAmbient: shadowAmbient ?? this.shadowAmbient,
      shadowKey: shadowKey ?? this.shadowKey,
      successBorder: successBorder ?? this.successBorder,
      successContrastText: successContrastText ?? this.successContrastText,
      successDark: successDark ?? this.successDark,
      successLight: successLight ?? this.successLight,
      successMain: successMain ?? this.successMain,
      successSubtle: successSubtle ?? this.successSubtle,
      successOpacity8: successOpacity8 ?? this.successOpacity8,
      successOpacity12: successOpacity12 ?? this.successOpacity12,
      successOpacity36: successOpacity36 ?? this.successOpacity36,
      successSolidHover: successSolidHover ?? this.successSolidHover,
      successSolidPressed: successSolidPressed ?? this.successSolidPressed,
      successStatesOnMainHover: successStatesOnMainHover ?? this.successStatesOnMainHover,
      successStatesOnMainPressed: successStatesOnMainPressed ?? this.successStatesOnMainPressed,
      surfaceDefault: surfaceDefault ?? this.surfaceDefault,
      surfaceInverse: surfaceInverse ?? this.surfaceInverse,
      surfaceOverlay: surfaceOverlay ?? this.surfaceOverlay,
      surfacePage: surfacePage ?? this.surfacePage,
      surfaceRaised: surfaceRaised ?? this.surfaceRaised,
      surfaceSunken: surfaceSunken ?? this.surfaceSunken,
      surfaceStatesFocused: surfaceStatesFocused ?? this.surfaceStatesFocused,
      surfaceStatesHover: surfaceStatesHover ?? this.surfaceStatesHover,
      surfaceStatesPressed: surfaceStatesPressed ?? this.surfaceStatesPressed,
      surfaceStatesTransparent: surfaceStatesTransparent ?? this.surfaceStatesTransparent,
      surfaceStatesOnColorHover: surfaceStatesOnColorHover ?? this.surfaceStatesOnColorHover,
      surfaceStatesOnColorPressed: surfaceStatesOnColorPressed ?? this.surfaceStatesOnColorPressed,
      surfaceStatesOnColorSelected: surfaceStatesOnColorSelected ?? this.surfaceStatesOnColorSelected,
      tertiaryBorder: tertiaryBorder ?? this.tertiaryBorder,
      tertiaryContrastText: tertiaryContrastText ?? this.tertiaryContrastText,
      tertiaryDark: tertiaryDark ?? this.tertiaryDark,
      tertiaryLight: tertiaryLight ?? this.tertiaryLight,
      tertiaryMain: tertiaryMain ?? this.tertiaryMain,
      tertiarySubtle: tertiarySubtle ?? this.tertiarySubtle,
      tertiaryOpacity8: tertiaryOpacity8 ?? this.tertiaryOpacity8,
      tertiaryOpacity12: tertiaryOpacity12 ?? this.tertiaryOpacity12,
      tertiaryOpacity36: tertiaryOpacity36 ?? this.tertiaryOpacity36,
      tertiarySolidHover: tertiarySolidHover ?? this.tertiarySolidHover,
      tertiarySolidPressed: tertiarySolidPressed ?? this.tertiarySolidPressed,
      tertiaryStatesOnMainHover: tertiaryStatesOnMainHover ?? this.tertiaryStatesOnMainHover,
      tertiaryStatesOnMainPressed: tertiaryStatesOnMainPressed ?? this.tertiaryStatesOnMainPressed,
      textDisabled: textDisabled ?? this.textDisabled,
      textError: textError ?? this.textError,
      textInverse: textInverse ?? this.textInverse,
      textInverseDisabled: textInverseDisabled ?? this.textInverseDisabled,
      textInverseError: textInverseError ?? this.textInverseError,
      textInverseLink: textInverseLink ?? this.textInverseLink,
      textInverseLinkHover: textInverseLinkHover ?? this.textInverseLinkHover,
      textInverseLinkVisited: textInverseLinkVisited ?? this.textInverseLinkVisited,
      textInverseSecondary: textInverseSecondary ?? this.textInverseSecondary,
      textInverseSuccess: textInverseSuccess ?? this.textInverseSuccess,
      textInverseTertiary: textInverseTertiary ?? this.textInverseTertiary,
      textInverseWarning: textInverseWarning ?? this.textInverseWarning,
      textLink: textLink ?? this.textLink,
      textLinkHover: textLinkHover ?? this.textLinkHover,
      textLinkVisited: textLinkVisited ?? this.textLinkVisited,
      textPrimary: textPrimary ?? this.textPrimary,
      textSecondary: textSecondary ?? this.textSecondary,
      textSuccess: textSuccess ?? this.textSuccess,
      textTertiary: textTertiary ?? this.textTertiary,
      textWarning: textWarning ?? this.textWarning,
      warningBorder: warningBorder ?? this.warningBorder,
      warningContrastText: warningContrastText ?? this.warningContrastText,
      warningDark: warningDark ?? this.warningDark,
      warningLight: warningLight ?? this.warningLight,
      warningMain: warningMain ?? this.warningMain,
      warningSubtle: warningSubtle ?? this.warningSubtle,
      warningOpacity8: warningOpacity8 ?? this.warningOpacity8,
      warningOpacity12: warningOpacity12 ?? this.warningOpacity12,
      warningOpacity36: warningOpacity36 ?? this.warningOpacity36,
      warningSolidHover: warningSolidHover ?? this.warningSolidHover,
      warningSolidPressed: warningSolidPressed ?? this.warningSolidPressed,
      warningStatesOnMainHover: warningStatesOnMainHover ?? this.warningStatesOnMainHover,
      warningStatesOnMainPressed: warningStatesOnMainPressed ?? this.warningStatesOnMainPressed,
    );
  }

  @override
  DsColors lerp(covariant ThemeExtension<DsColors>? other, double t) {
    if (other is! DsColors) {
      return this;
    }
    return DsColors(
      borderDefault: Color.lerp(borderDefault, other.borderDefault, t)!,
      borderDisabled: Color.lerp(borderDisabled, other.borderDisabled, t)!,
      borderFocus: Color.lerp(borderFocus, other.borderFocus, t)!,
      borderFocusOnColor: Color.lerp(borderFocusOnColor, other.borderFocusOnColor, t)!,
      borderInverse: Color.lerp(borderInverse, other.borderInverse, t)!,
      borderStrong: Color.lerp(borderStrong, other.borderStrong, t)!,
      borderSubtle: Color.lerp(borderSubtle, other.borderSubtle, t)!,
      brandAccent: Color.lerp(brandAccent, other.brandAccent, t)!,
      brandOnPrimary: Color.lerp(brandOnPrimary, other.brandOnPrimary, t)!,
      brandPrimary: Color.lerp(brandPrimary, other.brandPrimary, t)!,
      darkBorder: Color.lerp(darkBorder, other.darkBorder, t)!,
      darkContrastText: Color.lerp(darkContrastText, other.darkContrastText, t)!,
      darkDark: Color.lerp(darkDark, other.darkDark, t)!,
      darkLight: Color.lerp(darkLight, other.darkLight, t)!,
      darkMain: Color.lerp(darkMain, other.darkMain, t)!,
      darkSubtle: Color.lerp(darkSubtle, other.darkSubtle, t)!,
      darkOpacity8: Color.lerp(darkOpacity8, other.darkOpacity8, t)!,
      darkOpacity12: Color.lerp(darkOpacity12, other.darkOpacity12, t)!,
      darkOpacity36: Color.lerp(darkOpacity36, other.darkOpacity36, t)!,
      darkSolidHover: Color.lerp(darkSolidHover, other.darkSolidHover, t)!,
      darkSolidPressed: Color.lerp(darkSolidPressed, other.darkSolidPressed, t)!,
      darkStatesOnMainHover: Color.lerp(darkStatesOnMainHover, other.darkStatesOnMainHover, t)!,
      darkStatesOnMainPressed: Color.lerp(darkStatesOnMainPressed, other.darkStatesOnMainPressed, t)!,
      errorBorder: Color.lerp(errorBorder, other.errorBorder, t)!,
      errorContrastText: Color.lerp(errorContrastText, other.errorContrastText, t)!,
      errorDark: Color.lerp(errorDark, other.errorDark, t)!,
      errorLight: Color.lerp(errorLight, other.errorLight, t)!,
      errorMain: Color.lerp(errorMain, other.errorMain, t)!,
      errorSubtle: Color.lerp(errorSubtle, other.errorSubtle, t)!,
      errorOpacity8: Color.lerp(errorOpacity8, other.errorOpacity8, t)!,
      errorOpacity12: Color.lerp(errorOpacity12, other.errorOpacity12, t)!,
      errorOpacity36: Color.lerp(errorOpacity36, other.errorOpacity36, t)!,
      errorSolidHover: Color.lerp(errorSolidHover, other.errorSolidHover, t)!,
      errorSolidPressed: Color.lerp(errorSolidPressed, other.errorSolidPressed, t)!,
      errorStatesOnMainHover: Color.lerp(errorStatesOnMainHover, other.errorStatesOnMainHover, t)!,
      errorStatesOnMainPressed: Color.lerp(errorStatesOnMainPressed, other.errorStatesOnMainPressed, t)!,
      infoBorder: Color.lerp(infoBorder, other.infoBorder, t)!,
      infoContrastText: Color.lerp(infoContrastText, other.infoContrastText, t)!,
      infoDark: Color.lerp(infoDark, other.infoDark, t)!,
      infoLight: Color.lerp(infoLight, other.infoLight, t)!,
      infoMain: Color.lerp(infoMain, other.infoMain, t)!,
      infoSubtle: Color.lerp(infoSubtle, other.infoSubtle, t)!,
      infoOpacity8: Color.lerp(infoOpacity8, other.infoOpacity8, t)!,
      infoOpacity12: Color.lerp(infoOpacity12, other.infoOpacity12, t)!,
      infoOpacity36: Color.lerp(infoOpacity36, other.infoOpacity36, t)!,
      infoSolidHover: Color.lerp(infoSolidHover, other.infoSolidHover, t)!,
      infoSolidPressed: Color.lerp(infoSolidPressed, other.infoSolidPressed, t)!,
      infoStatesOnMainHover: Color.lerp(infoStatesOnMainHover, other.infoStatesOnMainHover, t)!,
      infoStatesOnMainPressed: Color.lerp(infoStatesOnMainPressed, other.infoStatesOnMainPressed, t)!,
      inverseBorder: Color.lerp(inverseBorder, other.inverseBorder, t)!,
      inverseContrastText: Color.lerp(inverseContrastText, other.inverseContrastText, t)!,
      inverseDark: Color.lerp(inverseDark, other.inverseDark, t)!,
      inverseLight: Color.lerp(inverseLight, other.inverseLight, t)!,
      inverseMain: Color.lerp(inverseMain, other.inverseMain, t)!,
      inverseSubtle: Color.lerp(inverseSubtle, other.inverseSubtle, t)!,
      inverseOpacity8: Color.lerp(inverseOpacity8, other.inverseOpacity8, t)!,
      inverseOpacity12: Color.lerp(inverseOpacity12, other.inverseOpacity12, t)!,
      inverseOpacity36: Color.lerp(inverseOpacity36, other.inverseOpacity36, t)!,
      inverseSolidHover: Color.lerp(inverseSolidHover, other.inverseSolidHover, t)!,
      inverseSolidPressed: Color.lerp(inverseSolidPressed, other.inverseSolidPressed, t)!,
      inverseStatesOnMainHover: Color.lerp(inverseStatesOnMainHover, other.inverseStatesOnMainHover, t)!,
      inverseStatesOnMainPressed: Color.lerp(inverseStatesOnMainPressed, other.inverseStatesOnMainPressed, t)!,
      monoDark: Color.lerp(monoDark, other.monoDark, t)!,
      monoLight: Color.lerp(monoLight, other.monoLight, t)!,
      monoTransparent: Color.lerp(monoTransparent, other.monoTransparent, t)!,
      neutralBorder: Color.lerp(neutralBorder, other.neutralBorder, t)!,
      neutralContrastText: Color.lerp(neutralContrastText, other.neutralContrastText, t)!,
      neutralDark: Color.lerp(neutralDark, other.neutralDark, t)!,
      neutralLight: Color.lerp(neutralLight, other.neutralLight, t)!,
      neutralMain: Color.lerp(neutralMain, other.neutralMain, t)!,
      neutralSubtle: Color.lerp(neutralSubtle, other.neutralSubtle, t)!,
      neutralOpacity8: Color.lerp(neutralOpacity8, other.neutralOpacity8, t)!,
      neutralOpacity12: Color.lerp(neutralOpacity12, other.neutralOpacity12, t)!,
      neutralOpacity36: Color.lerp(neutralOpacity36, other.neutralOpacity36, t)!,
      neutralSolidHover: Color.lerp(neutralSolidHover, other.neutralSolidHover, t)!,
      neutralSolidPressed: Color.lerp(neutralSolidPressed, other.neutralSolidPressed, t)!,
      primaryBorder: Color.lerp(primaryBorder, other.primaryBorder, t)!,
      primaryContrastText: Color.lerp(primaryContrastText, other.primaryContrastText, t)!,
      primaryDark: Color.lerp(primaryDark, other.primaryDark, t)!,
      primaryLight: Color.lerp(primaryLight, other.primaryLight, t)!,
      primaryMain: Color.lerp(primaryMain, other.primaryMain, t)!,
      primarySubtle: Color.lerp(primarySubtle, other.primarySubtle, t)!,
      primaryOpacity8: Color.lerp(primaryOpacity8, other.primaryOpacity8, t)!,
      primaryOpacity12: Color.lerp(primaryOpacity12, other.primaryOpacity12, t)!,
      primaryOpacity36: Color.lerp(primaryOpacity36, other.primaryOpacity36, t)!,
      primarySolidHover: Color.lerp(primarySolidHover, other.primarySolidHover, t)!,
      primarySolidPressed: Color.lerp(primarySolidPressed, other.primarySolidPressed, t)!,
      primaryStatesOnMainHover: Color.lerp(primaryStatesOnMainHover, other.primaryStatesOnMainHover, t)!,
      primaryStatesOnMainPressed: Color.lerp(primaryStatesOnMainPressed, other.primaryStatesOnMainPressed, t)!,
      scrim: Color.lerp(scrim, other.scrim, t)!,
      secondaryContrastText: Color.lerp(secondaryContrastText, other.secondaryContrastText, t)!,
      secondaryDark: Color.lerp(secondaryDark, other.secondaryDark, t)!,
      secondaryLight: Color.lerp(secondaryLight, other.secondaryLight, t)!,
      secondaryMain: Color.lerp(secondaryMain, other.secondaryMain, t)!,
      shadowAmbient: Color.lerp(shadowAmbient, other.shadowAmbient, t)!,
      shadowKey: Color.lerp(shadowKey, other.shadowKey, t)!,
      successBorder: Color.lerp(successBorder, other.successBorder, t)!,
      successContrastText: Color.lerp(successContrastText, other.successContrastText, t)!,
      successDark: Color.lerp(successDark, other.successDark, t)!,
      successLight: Color.lerp(successLight, other.successLight, t)!,
      successMain: Color.lerp(successMain, other.successMain, t)!,
      successSubtle: Color.lerp(successSubtle, other.successSubtle, t)!,
      successOpacity8: Color.lerp(successOpacity8, other.successOpacity8, t)!,
      successOpacity12: Color.lerp(successOpacity12, other.successOpacity12, t)!,
      successOpacity36: Color.lerp(successOpacity36, other.successOpacity36, t)!,
      successSolidHover: Color.lerp(successSolidHover, other.successSolidHover, t)!,
      successSolidPressed: Color.lerp(successSolidPressed, other.successSolidPressed, t)!,
      successStatesOnMainHover: Color.lerp(successStatesOnMainHover, other.successStatesOnMainHover, t)!,
      successStatesOnMainPressed: Color.lerp(successStatesOnMainPressed, other.successStatesOnMainPressed, t)!,
      surfaceDefault: Color.lerp(surfaceDefault, other.surfaceDefault, t)!,
      surfaceInverse: Color.lerp(surfaceInverse, other.surfaceInverse, t)!,
      surfaceOverlay: Color.lerp(surfaceOverlay, other.surfaceOverlay, t)!,
      surfacePage: Color.lerp(surfacePage, other.surfacePage, t)!,
      surfaceRaised: Color.lerp(surfaceRaised, other.surfaceRaised, t)!,
      surfaceSunken: Color.lerp(surfaceSunken, other.surfaceSunken, t)!,
      surfaceStatesFocused: Color.lerp(surfaceStatesFocused, other.surfaceStatesFocused, t)!,
      surfaceStatesHover: Color.lerp(surfaceStatesHover, other.surfaceStatesHover, t)!,
      surfaceStatesPressed: Color.lerp(surfaceStatesPressed, other.surfaceStatesPressed, t)!,
      surfaceStatesTransparent: Color.lerp(surfaceStatesTransparent, other.surfaceStatesTransparent, t)!,
      surfaceStatesOnColorHover: Color.lerp(surfaceStatesOnColorHover, other.surfaceStatesOnColorHover, t)!,
      surfaceStatesOnColorPressed: Color.lerp(surfaceStatesOnColorPressed, other.surfaceStatesOnColorPressed, t)!,
      surfaceStatesOnColorSelected: Color.lerp(surfaceStatesOnColorSelected, other.surfaceStatesOnColorSelected, t)!,
      tertiaryBorder: Color.lerp(tertiaryBorder, other.tertiaryBorder, t)!,
      tertiaryContrastText: Color.lerp(tertiaryContrastText, other.tertiaryContrastText, t)!,
      tertiaryDark: Color.lerp(tertiaryDark, other.tertiaryDark, t)!,
      tertiaryLight: Color.lerp(tertiaryLight, other.tertiaryLight, t)!,
      tertiaryMain: Color.lerp(tertiaryMain, other.tertiaryMain, t)!,
      tertiarySubtle: Color.lerp(tertiarySubtle, other.tertiarySubtle, t)!,
      tertiaryOpacity8: Color.lerp(tertiaryOpacity8, other.tertiaryOpacity8, t)!,
      tertiaryOpacity12: Color.lerp(tertiaryOpacity12, other.tertiaryOpacity12, t)!,
      tertiaryOpacity36: Color.lerp(tertiaryOpacity36, other.tertiaryOpacity36, t)!,
      tertiarySolidHover: Color.lerp(tertiarySolidHover, other.tertiarySolidHover, t)!,
      tertiarySolidPressed: Color.lerp(tertiarySolidPressed, other.tertiarySolidPressed, t)!,
      tertiaryStatesOnMainHover: Color.lerp(tertiaryStatesOnMainHover, other.tertiaryStatesOnMainHover, t)!,
      tertiaryStatesOnMainPressed: Color.lerp(tertiaryStatesOnMainPressed, other.tertiaryStatesOnMainPressed, t)!,
      textDisabled: Color.lerp(textDisabled, other.textDisabled, t)!,
      textError: Color.lerp(textError, other.textError, t)!,
      textInverse: Color.lerp(textInverse, other.textInverse, t)!,
      textInverseDisabled: Color.lerp(textInverseDisabled, other.textInverseDisabled, t)!,
      textInverseError: Color.lerp(textInverseError, other.textInverseError, t)!,
      textInverseLink: Color.lerp(textInverseLink, other.textInverseLink, t)!,
      textInverseLinkHover: Color.lerp(textInverseLinkHover, other.textInverseLinkHover, t)!,
      textInverseLinkVisited: Color.lerp(textInverseLinkVisited, other.textInverseLinkVisited, t)!,
      textInverseSecondary: Color.lerp(textInverseSecondary, other.textInverseSecondary, t)!,
      textInverseSuccess: Color.lerp(textInverseSuccess, other.textInverseSuccess, t)!,
      textInverseTertiary: Color.lerp(textInverseTertiary, other.textInverseTertiary, t)!,
      textInverseWarning: Color.lerp(textInverseWarning, other.textInverseWarning, t)!,
      textLink: Color.lerp(textLink, other.textLink, t)!,
      textLinkHover: Color.lerp(textLinkHover, other.textLinkHover, t)!,
      textLinkVisited: Color.lerp(textLinkVisited, other.textLinkVisited, t)!,
      textPrimary: Color.lerp(textPrimary, other.textPrimary, t)!,
      textSecondary: Color.lerp(textSecondary, other.textSecondary, t)!,
      textSuccess: Color.lerp(textSuccess, other.textSuccess, t)!,
      textTertiary: Color.lerp(textTertiary, other.textTertiary, t)!,
      textWarning: Color.lerp(textWarning, other.textWarning, t)!,
      warningBorder: Color.lerp(warningBorder, other.warningBorder, t)!,
      warningContrastText: Color.lerp(warningContrastText, other.warningContrastText, t)!,
      warningDark: Color.lerp(warningDark, other.warningDark, t)!,
      warningLight: Color.lerp(warningLight, other.warningLight, t)!,
      warningMain: Color.lerp(warningMain, other.warningMain, t)!,
      warningSubtle: Color.lerp(warningSubtle, other.warningSubtle, t)!,
      warningOpacity8: Color.lerp(warningOpacity8, other.warningOpacity8, t)!,
      warningOpacity12: Color.lerp(warningOpacity12, other.warningOpacity12, t)!,
      warningOpacity36: Color.lerp(warningOpacity36, other.warningOpacity36, t)!,
      warningSolidHover: Color.lerp(warningSolidHover, other.warningSolidHover, t)!,
      warningSolidPressed: Color.lerp(warningSolidPressed, other.warningSolidPressed, t)!,
      warningStatesOnMainHover: Color.lerp(warningStatesOnMainHover, other.warningStatesOnMainHover, t)!,
      warningStatesOnMainPressed: Color.lerp(warningStatesOnMainPressed, other.warningStatesOnMainPressed, t)!,
    );
  }
}

/// Shape: odstępy, promienie, obrysy, rozmiary kontrolek, focus ring, krycie (0–1).
/// Odstępy w paddingach i gapach zawsze stąd (`DsShape.spacing4`), nie jako liczby w kodzie.
/// `borderRadiusFull` = 9999 (pigułka), jak w Figmie.
abstract final class DsShape {
  /// `borderRadius/2xl` = Scale/32 → 32 px
  static const double borderRadius2xl = 32;
  /// `borderRadius/full` = Scale/max → 9999 px
  static const double borderRadiusFull = 9999;
  /// `borderRadius/lg` = Scale/12 → 12 px
  static const double borderRadiusLg = 12;
  /// `borderRadius/md` = Scale/8 → 8 px
  static const double borderRadiusMd = 8;
  /// `borderRadius/none` = Scale/0 → 0 px
  static const double borderRadiusNone = 0;
  /// `borderRadius/sm` = Scale/4 → 4 px
  static const double borderRadiusSm = 4;
  /// `borderRadius/xl` = Scale/16 → 16 px
  static const double borderRadiusXl = 16;
  /// `borderWidth/lg` = Scale/4 → 4 px
  static const double borderWidthLg = 4;
  /// `borderWidth/md` = Scale/2 → 2 px
  static const double borderWidthMd = 2;
  /// `borderWidth/none` = Scale/0 → 0 px
  static const double borderWidthNone = 0;
  /// `borderWidth/sm` = Scale/1 → 1 px
  static const double borderWidthSm = 1;
  /// `focusRing/offset` = Scale/2 → 2 px
  static const double focusRingOffset = 2;
  /// `focusRing/width` = Shape/borderWidth/md → 2 px
  static const double focusRingWidth = 2;
  /// `opacity/0` = Scale/0 → 0
  static const double opacity0 = 0;
  /// `opacity/4` = Scale/4 → 0.04
  static const double opacity4 = 0.04;
  /// `opacity/8` = Scale/8 → 0.08
  static const double opacity8 = 0.08;
  /// `opacity/12` = Scale/12 → 0.12
  static const double opacity12 = 0.12;
  /// `opacity/16` = Scale/16 → 0.16
  static const double opacity16 = 0.16;
  /// `opacity/36` = Scale/36 → 0.36
  static const double opacity36 = 0.36;
  /// `opacity/52` = Scale/52 → 0.52
  static const double opacity52 = 0.52;
  /// `opacity/56` = Scale/56 → 0.56
  static const double opacity56 = 0.56;
  /// `opacity/72` = Scale/72 → 0.72
  static const double opacity72 = 0.72;
  /// `size/control/extraSmall` = Scale/24 → 24 px
  static const double sizeControlExtraSmall = 24;
  /// `size/control/large` = Scale/56 → 56 px
  static const double sizeControlLarge = 56;
  /// `size/control/medium` = Scale/40 → 40 px
  static const double sizeControlMedium = 40;
  /// `size/control/mediumRaised` = Scale/48 → 48 px
  static const double sizeControlMediumRaised = 48;
  /// `size/control/small` = Scale/32 → 32 px
  static const double sizeControlSmall = 32;
  /// `spacing/0` = Scale/0 → 0 px
  static const double spacing0 = 0;
  /// `spacing/1` = Scale/4 → 4 px
  static const double spacing1 = 4;
  /// `spacing/2` = Scale/8 → 8 px
  static const double spacing2 = 8;
  /// `spacing/3` = Scale/12 → 12 px
  static const double spacing3 = 12;
  /// `spacing/4` = Scale/16 → 16 px
  static const double spacing4 = 16;
  /// `spacing/5` = Scale/20 → 20 px
  static const double spacing5 = 20;
  /// `spacing/6` = Scale/24 → 24 px
  static const double spacing6 = 24;
  /// `spacing/7` = Scale/28 → 28 px
  static const double spacing7 = 28;
  /// `spacing/8` = Scale/32 → 32 px
  static const double spacing8 = 32;
  /// `spacing/9` = Scale/36 → 36 px
  static const double spacing9 = 36;
  /// `spacing/10` = Scale/40 → 40 px
  static const double spacing10 = 40;
  /// `spacing/11` = Scale/44 → 44 px
  static const double spacing11 = 44;
  /// `spacing/12` = Scale/48 → 48 px
  static const double spacing12 = 48;
  /// `spacing/13` = Scale/52 → 52 px
  static const double spacing13 = 52;
  /// `spacing/14` = Scale/56 → 56 px
  static const double spacing14 = 56;
  /// `spacing/15` = Scale/60 → 60 px
  static const double spacing15 = 60;
  /// `spacing/16` = Scale/64 → 64 px
  static const double spacing16 = 64;
  /// `spacing/17` = Scale/68 → 68 px
  static const double spacing17 = 68;
  /// `spacing/18` = Scale/72 → 72 px
  static const double spacing18 = 72;
  /// `spacing/19` = Scale/76 → 76 px
  static const double spacing19 = 76;
  /// `spacing/20` = Scale/80 → 80 px
  static const double spacing20 = 80;
  /// `spacing/21` = Scale/84 → 84 px
  static const double spacing21 = 84;
  /// `spacing/22` = Scale/88 → 88 px
  static const double spacing22 = 88;
  /// `spacing/23` = Scale/92 → 92 px
  static const double spacing23 = 92;
  /// `spacing/24` = Scale/96 → 96 px
  static const double spacing24 = 96;
}

/// Platform w trybie Mobile (rozwiązany przy generowaniu; Flutter nie przełącza platformy).
/// Promienie kart, kontrolek i chipów oraz obrys i cień karty w kierunku mobilnym.
abstract final class DsPlatform {
  /// `borderWidth/card` = Shape/borderWidth/none → 0 px
  static const double borderWidthCard = 0;
  /// `radius/card` = Shape/borderRadius/xl → 16 px
  static const double radiusCard = 16;
  /// `radius/chip` = Shape/borderRadius/full → 9999 px
  static const double radiusChip = 9999;
  /// `radius/control` = Shape/borderRadius/full → 9999 px
  static const double radiusControl = 9999;
  /// `radius/controlInner` = Shape/borderRadius/full → 9999 px
  static const double radiusControlInner = 9999;
  /// `radius/inset` = Shape/borderRadius/lg → 12 px
  static const double radiusInset = 12;
  /// `shadow/card/ambient` = Semantic/shadow/ambient (#4656671f)
  static const Color shadowCardAmbient = Color(0x1F465667);
  /// `shadow/card/key` = Semantic/shadow/key (#46566714)
  static const Color shadowCardKey = Color(0x14465667);
}

/// Nesting: promień powierzchni zależny od zagnieżdżenia.
/// Root = powierzchnia na tle strony; nested = powierzchnia wewnątrz paper, card albo dialog.
/// W Figmie tryb ustawia slot kontenera; we Flutterze wybierz stałą według miejsca w drzewie.
abstract final class DsNesting {
  /// `radius/surface` w trybie root → 16 px
  static const double radiusSurfaceRoot = 16;
  /// `radius/surface` w trybie nested → 12 px
  static const double radiusSurfaceNested = 12;
}

/// Typography: rodziny, rozmiary, grubości, rozstrzelenie. Widgety używają stylów z [DsTypography].
abstract final class DsTypographyTokens {
  /// `fontFamily`
  static const String fontFamily = 'Plus Jakarta Sans';
  /// `fontFamilyCode`
  static const String fontFamilyCode = 'JetBrains Mono';
  /// `fontSize/100` = wartość stała → 10
  static const double fontSize100 = 10;
  /// `fontSize/200` = wartość stała → 12
  static const double fontSize200 = 12;
  /// `fontSize/300` = wartość stała → 13
  static const double fontSize300 = 13;
  /// `fontSize/400` = wartość stała → 14
  static const double fontSize400 = 14;
  /// `fontSize/500` = wartość stała → 15
  static const double fontSize500 = 15;
  /// `fontSize/600` = wartość stała → 16
  static const double fontSize600 = 16;
  /// `fontSize/700` = wartość stała → 18
  static const double fontSize700 = 18;
  /// `fontSize/800` = wartość stała → 20
  static const double fontSize800 = 20;
  /// `fontSize/900` = wartość stała → 24
  static const double fontSize900 = 24;
  /// `fontSize/1000` = wartość stała → 25
  static const double fontSize1000 = 25;
  /// `fontSize/1100` = wartość stała → 32
  static const double fontSize1100 = 32;
  /// `fontSize/1200` = wartość stała → 34
  static const double fontSize1200 = 34;
  /// `fontSize/1300` = wartość stała → 38
  static const double fontSize1300 = 38;
  /// `fontSize/1400` = wartość stała → 48
  static const double fontSize1400 = 48;
  /// `fontSize/1500` = wartość stała → 56
  static const double fontSize1500 = 56;
  /// `fontSize/1600` = wartość stała → 60
  static const double fontSize1600 = 60;
  /// `fontSize/1700` = wartość stała → 96
  static const double fontSize1700 = 96;
  /// `fontWeight/bold` = wartość stała → 700
  static const double fontWeightBold = 700;
  /// `fontWeight/light` = wartość stała → 300
  static const double fontWeightLight = 300;
  /// `fontWeight/medium` = wartość stała → 500
  static const double fontWeightMedium = 500;
  /// `fontWeight/regular` = wartość stała → 400
  static const double fontWeightRegular = 400;
  /// `fontWeight/semiBold` = wartość stała → 600
  static const double fontWeightSemiBold = 600;
  /// `letterSpacing/lg` = wartość stała → 1
  static const double letterSpacingLg = 1;
  /// `letterSpacing/md` = wartość stała → 0.75
  static const double letterSpacingMd = 0.75;
  /// `letterSpacing/none` = wartość stała → 0
  static const double letterSpacingNone = 0;
  /// `letterSpacing/sm` = wartość stała → 0.5
  static const double letterSpacingSm = 0.5;
  /// `letterSpacing/xl` = wartość stała → 1.5
  static const double letterSpacingXl = 1.5;
  /// `letterSpacing/xs` = wartość stała → 0.25
  static const double letterSpacingXs = 0.25;
  /// `typographySize/bodyCompact` = Typography/fontSize/400 → 14
  static const double typographySizeBodyCompact = 14;
  /// `typographySize/bodyLarge` = Typography/fontSize/700 → 18
  static const double typographySizeBodyLarge = 18;
  /// `typographySize/bodyMedium` = Typography/fontSize/600 → 16
  static const double typographySizeBodyMedium = 16;
  /// `typographySize/bodySmall` = Typography/fontSize/200 → 12
  static const double typographySizeBodySmall = 12;
  /// `typographySize/buttonLarge` = Typography/fontSize/600 → 16
  static const double typographySizeButtonLarge = 16;
  /// `typographySize/buttonMedium` = Typography/fontSize/400 → 14
  static const double typographySizeButtonMedium = 14;
  /// `typographySize/buttonSmall` = Typography/fontSize/200 → 12
  static const double typographySizeButtonSmall = 12;
  /// `typographySize/caption` = Typography/fontSize/200 → 12
  static const double typographySizeCaption = 12;
  /// `typographySize/codeLarge` = Typography/fontSize/600 → 16
  static const double typographySizeCodeLarge = 16;
  /// `typographySize/codeMedium` = Typography/fontSize/400 → 14
  static const double typographySizeCodeMedium = 14;
  /// `typographySize/codeSmall` = Typography/fontSize/200 → 12
  static const double typographySizeCodeSmall = 12;
  /// `typographySize/display` = Typography/fontSize/1100 → 32
  static const double typographySizeDisplay = 32;
  /// `typographySize/h1` = Typography/fontSize/900 → 24
  static const double typographySizeH1 = 24;
  /// `typographySize/h2` = Typography/fontSize/800 → 20
  static const double typographySizeH2 = 20;
  /// `typographySize/h3` = Typography/fontSize/700 → 18
  static const double typographySizeH3 = 18;
  /// `typographySize/h4` = Typography/fontSize/600 → 16
  static const double typographySizeH4 = 16;
  /// `typographySize/h5` = Typography/fontSize/400 → 14
  static const double typographySizeH5 = 14;
  /// `typographySize/h6` = Typography/fontSize/200 → 12
  static const double typographySizeH6 = 12;
  /// `typographySize/helper` = Typography/fontSize/200 → 12
  static const double typographySizeHelper = 12;
  /// `typographySize/labelLarge` = Typography/fontSize/400 → 14
  static const double typographySizeLabelLarge = 14;
  /// `typographySize/labelMedium` = Typography/fontSize/200 → 12
  static const double typographySizeLabelMedium = 12;
  /// `typographySize/labelSmall` = Typography/fontSize/100 → 10
  static const double typographySizeLabelSmall = 10;
  /// `typographySize/overline` = Typography/fontSize/100 → 10
  static const double typographySizeOverline = 10;
}

/// Style tekstu z Figmy (`typography/*`), bez `table/*`. Kolor nie jest częścią stylu: dziedziczy z kontekstu.
/// Interlinia jak w Figmie: `height` + `TextLeadingDistribution.even` (odstęp rozłożony po równo nad i pod tekstem).
/// Fonty są w pakiecie (`package: psei_ds`), bez pobierania w trakcie działania.
abstract final class DsTypography {
  /// `typography/headings/h1`: Plus Jakarta Sans 24/1.4 600, rozstrzelenie 0.25
  /// Odstęp akapitu: 8 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle headingsH1 = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 24, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/headings/h2`: Plus Jakarta Sans 20/1.4 600, rozstrzelenie 0.5
  /// Odstęp akapitu: 8 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle headingsH2 = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 20, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: 0.5, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/headings/h3`: Plus Jakarta Sans 18/1.4 600, rozstrzelenie 0.25
  /// Odstęp akapitu: 8 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle headingsH3 = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 18, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/headings/h4`: Plus Jakarta Sans 16/1.4 600, rozstrzelenie 0.25
  /// Odstęp akapitu: 8 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle headingsH4 = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 16, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/headings/h5`: Plus Jakarta Sans 14/1.4 600, rozstrzelenie 0.25
  /// Odstęp akapitu: 4 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle headingsH5 = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 14, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/headings/h6`: Plus Jakarta Sans 12/1.4 600, rozstrzelenie 0.25
  /// Odstęp akapitu: 4 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle headingsH6 = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 12, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/body/large`: Plus Jakarta Sans 18/1.6 400, rozstrzelenie 0.25
  /// Odstęp akapitu: 4 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle bodyLarge = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 18, fontWeight: FontWeight.w400, height: 1.6, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/body/largeStrong`: Plus Jakarta Sans 18/1.6 600, rozstrzelenie 0.25
  /// Odstęp akapitu: 4 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle bodyLargeStrong = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 18, fontWeight: FontWeight.w600, height: 1.6, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/body/medium`: Plus Jakarta Sans 16/1.4 400, rozstrzelenie 0.25
  /// Odstęp akapitu: 4 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle bodyMedium = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 16, fontWeight: FontWeight.w400, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/body/mediumStrong`: Plus Jakarta Sans 16/1.4 600, rozstrzelenie 0.25
  /// Odstęp akapitu: 4 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle bodyMediumStrong = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 16, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/body/small`: Plus Jakarta Sans 12/1.4 400, rozstrzelenie 0
  static const TextStyle bodySmall = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 12, fontWeight: FontWeight.w400, height: 1.4, letterSpacing: 0, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/body/smallStrong`: Plus Jakarta Sans 12/1.4 600, rozstrzelenie 0
  static const TextStyle bodySmallStrong = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 12, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: 0, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/ui/labelLargeStrong`: Plus Jakarta Sans 14/1.4 600, rozstrzelenie 0.25
  static const TextStyle uiLabelLargeStrong = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 14, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/ui/labelLarge`: Plus Jakarta Sans 14/1.4 500, rozstrzelenie 0.25
  static const TextStyle uiLabelLarge = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 14, fontWeight: FontWeight.w500, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/ui/labelMedium`: Plus Jakarta Sans 12/1.3 500, rozstrzelenie 0.25
  static const TextStyle uiLabelMedium = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 12, fontWeight: FontWeight.w500, height: 1.3, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/ui/labelMediumStrong`: Plus Jakarta Sans 12/1.3 600, rozstrzelenie 0.25
  static const TextStyle uiLabelMediumStrong = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 12, fontWeight: FontWeight.w600, height: 1.3, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/ui/labelSmallStrong`: Plus Jakarta Sans 10/1.3 600, rozstrzelenie 0
  static const TextStyle uiLabelSmallStrong = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 10, fontWeight: FontWeight.w600, height: 1.3, letterSpacing: 0, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/ui/labelSmall`: Plus Jakarta Sans 10/1.3 500, rozstrzelenie 0
  static const TextStyle uiLabelSmall = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 10, fontWeight: FontWeight.w500, height: 1.3, letterSpacing: 0, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/ui/helperText`: Plus Jakarta Sans 12/1.6 400, rozstrzelenie 0.25
  static const TextStyle uiHelperText = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 12, fontWeight: FontWeight.w400, height: 1.6, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/ui/overline`: Plus Jakarta Sans 10/1.5 600, rozstrzelenie 0.5
  /// Wielkie litery: Flutter nie ma text-transform, zamień tekst przez `toUpperCase()`.
  static const TextStyle uiOverline = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 10, fontWeight: FontWeight.w600, height: 1.5, letterSpacing: 0.5, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/ui/caption`: Plus Jakarta Sans 12/1.6 400, rozstrzelenie 0.25
  static const TextStyle uiCaption = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 12, fontWeight: FontWeight.w400, height: 1.6, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/button/large`: Plus Jakarta Sans 16/1.5 600, rozstrzelenie 0.25
  static const TextStyle buttonLarge = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 16, fontWeight: FontWeight.w600, height: 1.5, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/button/medium`: Plus Jakarta Sans 14/1.5 600, rozstrzelenie 0.25
  static const TextStyle buttonMedium = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 14, fontWeight: FontWeight.w600, height: 1.5, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/button/small`: Plus Jakarta Sans 12/1.5 600, rozstrzelenie 0
  static const TextStyle buttonSmall = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 12, fontWeight: FontWeight.w600, height: 1.5, letterSpacing: 0, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/code/large`: JetBrains Mono 16/1.75 400, rozstrzelenie 0
  /// Odstęp akapitu: 4 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle codeLarge = TextStyle(fontFamily: 'JetBrains Mono', package: 'psei_ds', fontSize: 16, fontWeight: FontWeight.w400, height: 1.75, letterSpacing: 0, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/code/medium`: JetBrains Mono 14/1.75 400, rozstrzelenie 0
  /// Odstęp akapitu: 4 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle codeMedium = TextStyle(fontFamily: 'JetBrains Mono', package: 'psei_ds', fontSize: 14, fontWeight: FontWeight.w400, height: 1.75, letterSpacing: 0, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/code/small`: JetBrains Mono 12/1.75 400, rozstrzelenie 0
  static const TextStyle codeSmall = TextStyle(fontFamily: 'JetBrains Mono', package: 'psei_ds', fontSize: 12, fontWeight: FontWeight.w400, height: 1.75, letterSpacing: 0, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/headings/display`: Plus Jakarta Sans 32/1.4 600, rozstrzelenie 0.25
  /// Odstęp akapitu: 8 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle headingsDisplay = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 32, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/body/compact`: Plus Jakarta Sans 14/1.4 400, rozstrzelenie 0.25
  /// Odstęp akapitu: 4 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle bodyCompact = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 14, fontWeight: FontWeight.w400, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
  /// `typography/body/compactStrong`: Plus Jakarta Sans 14/1.4 600, rozstrzelenie 0.25
  /// Odstęp akapitu: 4 px (odstęp między akapitami ustawia rodzic).
  static const TextStyle bodyCompactStrong = TextStyle(fontFamily: 'Plus Jakarta Sans', package: 'psei_ds', fontSize: 14, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: 0.25, leadingDistribution: TextLeadingDistribution.even);
}

/// Style efektów `elevation/level0–4` jako cienie BoxShadow (np. `BoxDecoration(boxShadow: DsElevation.level1)`).
/// `level0` to cień karty z Platform: w trybie Mobile widoczny, na desktopie przezroczysty.
/// Rozmycie przeliczone z Figmy (CSS blur) na blurRadius Fluttera, żeby rozmycie Gaussa było takie samo.
abstract final class DsElevation {
  /// `elevation/level0`: 0 0 4 0 shadow/card/key, 0 0 2 0 shadow/card/ambient (x y blur spread kolor)
  static const List<BoxShadow> level0 = <BoxShadow>[BoxShadow(color: Color(0x14465667), offset: Offset(0, 0), blurRadius: 2.598, spreadRadius: 0), BoxShadow(color: Color(0x1F465667), offset: Offset(0, 0), blurRadius: 0.866, spreadRadius: 0)];
  /// `elevation/level1`: 0 0 6 0 shadow/key, 0 0 4 0 shadow/ambient (x y blur spread kolor)
  static const List<BoxShadow> level1 = <BoxShadow>[BoxShadow(color: Color(0x14465667), offset: Offset(0, 0), blurRadius: 4.33, spreadRadius: 0), BoxShadow(color: Color(0x1F465667), offset: Offset(0, 0), blurRadius: 2.598, spreadRadius: 0)];
  /// `elevation/level2`: 0 0 9 0 shadow/key, 0 0 6 0 shadow/ambient (x y blur spread kolor)
  static const List<BoxShadow> level2 = <BoxShadow>[BoxShadow(color: Color(0x14465667), offset: Offset(0, 0), blurRadius: 6.928, spreadRadius: 0), BoxShadow(color: Color(0x1F465667), offset: Offset(0, 0), blurRadius: 4.33, spreadRadius: 0)];
  /// `elevation/level3`: 0 0 12 0 shadow/key, 0 0 8 0 shadow/ambient (x y blur spread kolor)
  static const List<BoxShadow> level3 = <BoxShadow>[BoxShadow(color: Color(0x14465667), offset: Offset(0, 0), blurRadius: 9.526, spreadRadius: 0), BoxShadow(color: Color(0x1F465667), offset: Offset(0, 0), blurRadius: 6.062, spreadRadius: 0)];
  /// `elevation/level4`: 0 0 24 0 shadow/key, 0 0 16 0 shadow/ambient (x y blur spread kolor)
  static const List<BoxShadow> level4 = <BoxShadow>[BoxShadow(color: Color(0x14465667), offset: Offset(0, 0), blurRadius: 19.919, spreadRadius: 0), BoxShadow(color: Color(0x1F465667), offset: Offset(0, 0), blurRadius: 12.99, spreadRadius: 0)];
}

/// Skrót do kolorów DS z kontekstu. Bez zarejestrowanego rozszerzenia zwraca [DsColors.light].
extension DsBuildContext on BuildContext {
  DsColors get dsColors => Theme.of(this).extension<DsColors>() ?? DsColors.light;
}
