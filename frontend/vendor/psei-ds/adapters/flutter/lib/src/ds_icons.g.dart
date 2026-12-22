// PSEI Design System – tokeny dla Fluttera 0.14.1 (2026-12-22), platforma: Mobile.
// Wygenerowane z Figmy (9QacDwhimRKFB3KenbBS3G) przez psei-ds-tools/generators/gen_flutter.py. Nie edytuj ręcznie.

import 'package:flutter/widgets.dart';

/// Ikona własna DS (`psei:*`, sekcja icons/custom w Figmie). Ścieżka w układzie 24 × 24.
@immutable
class DsIconData {
  const DsIconData(this.name, this._build);

  /// Nazwa jak w Figmie, np. `psei:round-helicopter`.
  final String name;
  final void Function(Path path) _build;

  /// Ścieżka ikony w układzie 24 × 24 (reguła wypełnienia nonzero, jak w Figmie).
  Path path() {
    final Path p = Path();
    _build(p);
    return p;
  }
}

/// Ikony własne DS. Ikony Material: `Icons.*_rounded` (domyślne) i `Icons.*_outlined` z material_ui, nie stąd.
abstract final class DsIcons {
  /// `psei:round-helicopter`
  static const DsIconData roundHelicopter = DsIconData('psei:round-helicopter', _roundHelicopter);
}

void _roundHelicopter(Path p) {
  p
    ..moveTo(4, 3)
    ..lineTo(18, 3)
    ..cubicTo(18.2652, 3, 18.5196, 3.1054, 18.7071, 3.2929)
    ..cubicTo(18.8946, 3.4804, 19, 3.7348, 19, 4)
    ..cubicTo(19, 4.2652, 18.8946, 4.5196, 18.7071, 4.7071)
    ..cubicTo(18.5196, 4.8946, 18.2652, 5, 18, 5)
    ..lineTo(4, 5)
    ..cubicTo(3.7348, 5, 3.4804, 4.8946, 3.2929, 4.7071)
    ..cubicTo(3.1054, 4.5196, 3, 4.2652, 3, 4)
    ..cubicTo(3, 3.7348, 3.1054, 3.4804, 3.2929, 3.2929)
    ..cubicTo(3.4804, 3.1054, 3.7348, 3, 4, 3)
    ..close()
    ..moveTo(10, 5)
    ..lineTo(12, 5)
    ..lineTo(12, 8)
    ..lineTo(10, 8)
    ..lineTo(10, 5)
    ..close()
    ..moveTo(7, 8)
    ..lineTo(13, 8)
    ..cubicTo(13.5304, 8, 14.0391, 8.2107, 14.4142, 8.5858)
    ..cubicTo(14.7893, 8.9609, 15, 9.4696, 15, 10)
    ..lineTo(15, 14)
    ..cubicTo(15, 14.5304, 14.7893, 15.0391, 14.4142, 15.4142)
    ..cubicTo(14.0391, 15.7893, 13.5304, 16, 13, 16)
    ..lineTo(7, 16)
    ..cubicTo(5.9391, 16, 4.9217, 15.5786, 4.1716, 14.8284)
    ..cubicTo(3.4214, 14.0783, 3, 13.0609, 3, 12)
    ..cubicTo(3, 10.9391, 3.4214, 9.9217, 4.1716, 9.1716)
    ..cubicTo(4.9217, 8.4214, 5.9391, 8, 7, 8)
    ..close()
    ..moveTo(7, 10)
    ..cubicTo(6.7348, 10, 6.4804, 10.1054, 6.2929, 10.2929)
    ..cubicTo(6.1054, 10.4804, 6, 10.7348, 6, 11)
    ..lineTo(6, 12)
    ..cubicTo(6, 12.2652, 6.1054, 12.5196, 6.2929, 12.7071)
    ..cubicTo(6.4804, 12.8946, 6.7348, 13, 7, 13)
    ..lineTo(10, 13)
    ..cubicTo(10.2652, 13, 10.5196, 12.8946, 10.7071, 12.7071)
    ..cubicTo(10.8946, 12.5196, 11, 12.2652, 11, 12)
    ..lineTo(11, 11)
    ..cubicTo(11, 10.7348, 10.8946, 10.4804, 10.7071, 10.2929)
    ..cubicTo(10.5196, 10.1054, 10.2652, 10, 10, 10)
    ..lineTo(7, 10)
    ..close()
    ..moveTo(15, 10)
    ..lineTo(19, 10)
    ..lineTo(19, 12)
    ..lineTo(15, 12)
    ..lineTo(15, 10)
    ..close()
    ..moveTo(20, 7)
    ..cubicTo(20.2652, 7, 20.5196, 7.1054, 20.7071, 7.2929)
    ..cubicTo(20.8946, 7.4804, 21, 7.7348, 21, 8)
    ..lineTo(21, 12)
    ..cubicTo(21, 12.2652, 20.8946, 12.5196, 20.7071, 12.7071)
    ..cubicTo(20.5196, 12.8946, 20.2652, 13, 20, 13)
    ..cubicTo(19.7348, 13, 19.4804, 12.8946, 19.2929, 12.7071)
    ..cubicTo(19.1054, 12.5196, 19, 12.2652, 19, 12)
    ..lineTo(19, 8)
    ..cubicTo(19, 7.7348, 19.1054, 7.4804, 19.2929, 7.2929)
    ..cubicTo(19.4804, 7.1054, 19.7348, 7, 20, 7)
    ..close()
    ..moveTo(7, 16)
    ..lineTo(9, 16)
    ..lineTo(9, 19)
    ..lineTo(7, 19)
    ..lineTo(7, 16)
    ..close()
    ..moveTo(11, 16)
    ..lineTo(13, 16)
    ..lineTo(13, 19)
    ..lineTo(11, 19)
    ..lineTo(11, 16)
    ..close()
    ..moveTo(5, 19)
    ..lineTo(15, 19)
    ..cubicTo(15.2652, 19, 15.5196, 19.1054, 15.7071, 19.2929)
    ..cubicTo(15.8946, 19.4804, 16, 19.7348, 16, 20)
    ..cubicTo(16, 20.2652, 15.8946, 20.5196, 15.7071, 20.7071)
    ..cubicTo(15.5196, 20.8946, 15.2652, 21, 15, 21)
    ..lineTo(5, 21)
    ..cubicTo(4.7348, 21, 4.4804, 20.8946, 4.2929, 20.7071)
    ..cubicTo(4.1054, 20.5196, 4, 20.2652, 4, 20)
    ..cubicTo(4, 19.7348, 4.1054, 19.4804, 4.2929, 19.2929)
    ..cubicTo(4.4804, 19.1054, 4.7348, 19, 5, 19)
    ..close();
}

/// Rysuje [DsIconData] jak `Icon`: rozmiar i kolor domyślnie z `IconTheme` (24 px, kolor tekstu).
class DsIcon extends StatelessWidget {
  const DsIcon(this.icon, {super.key, this.size, this.color, this.semanticLabel});

  final DsIconData icon;
  final double? size;
  final Color? color;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final IconThemeData theme = IconTheme.of(context);
    final double s = size ?? theme.size ?? 24;
    final Color c = color ?? theme.color ?? const Color(0xFF000000);
    final Widget glyph = SizedBox.square(
      dimension: s,
      child: CustomPaint(painter: _DsIconPainter(icon, c.withValues(alpha: c.a * (theme.opacity ?? 1)))),
    );
    if (semanticLabel == null) {
      return ExcludeSemantics(child: glyph);
    }
    return Semantics(label: semanticLabel, child: glyph);
  }
}

class _DsIconPainter extends CustomPainter {
  _DsIconPainter(this.icon, this.color);

  final DsIconData icon;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 24, size.height / 24);
    canvas.drawPath(icon.path(), Paint()..color = color);
  }

  @override
  bool shouldRepaint(_DsIconPainter old) => old.icon != icon || old.color != color;
}
