import 'package:flutter/material.dart';

/// Mirrors the Tick8's Host OS dual-theme design tokens from packages/ui/src/host-os.css.
class HostOsPalette {
  const HostOsPalette({
    required this.isDark,
    required this.bgOuter,
    required this.bgCanvas,
    required this.bgCard,
    required this.bgRaised,
    required this.bgInput,
    required this.borderSubtle,
    required this.borderCard,
    required this.borderStrong,
    required this.textPrimary,
    required this.textSecondary,
    required this.textMuted,
    required this.mint,
    required this.mintFill,
    required this.mintInk,
    required this.mintSoft,
    required this.mintBorder,
    required this.amber,
    required this.amberSoft,
    required this.amberBorder,
    required this.crimson,
    required this.crimsonText,
    required this.crimsonSoft,
    required this.crimsonBorder,
    required this.blue,
    required this.blueSoft,
    required this.blueBorder,
  });

  final bool isDark;
  final Color bgOuter;
  final Color bgCanvas;
  final Color bgCard;
  final Color bgRaised;
  final Color bgInput;
  final Color borderSubtle;
  final Color borderCard;
  final Color borderStrong;
  final Color textPrimary;
  final Color textSecondary;
  final Color textMuted;
  final Color mint;
  final Color mintFill;
  final Color mintInk;
  final Color mintSoft;
  final Color mintBorder;
  final Color amber;
  final Color amberSoft;
  final Color amberBorder;
  final Color crimson;
  final Color crimsonText;
  final Color crimsonSoft;
  final Color crimsonBorder;
  final Color blue;
  final Color blueSoft;
  final Color blueBorder;

  static const dark = HostOsPalette(
    isDark: true,
    bgOuter: Color(0xFF070A10),
    bgCanvas: Color(0xFF0E131B),
    bgCard: Color(0xFF151C27),
    bgRaised: Color(0xFF1C2432),
    bgInput: Color(0xFF0F141D),
    borderSubtle: Color(0xFF1E2634),
    borderCard: Color(0xFF263040),
    borderStrong: Color(0xFF3B475C),
    textPrimary: Color(0xFFF0F4F8),
    textSecondary: Color(0xFFCBD5E1),
    textMuted: Color(0xFF94A3B8),
    mint: Color(0xFF00FFA3),
    mintFill: Color(0xFF00E699),
    mintInk: Color(0xFF06140D),
    mintSoft: Color(0x1C00FFA3),
    mintBorder: Color(0x4700FFA3),
    amber: Color(0xFFFFB800),
    amberSoft: Color(0x1FFFB800),
    amberBorder: Color(0x4DFFB800),
    crimson: Color(0xFFFF3366),
    crimsonText: Color(0xFFFF6B8F),
    crimsonSoft: Color(0x1FFF3366),
    crimsonBorder: Color(0x4DFF3366),
    blue: Color(0xFF38BDF8),
    blueSoft: Color(0x1C38BDF8),
    blueBorder: Color(0x4738BDF8),
  );

  static const light = HostOsPalette(
    isDark: false,
    bgOuter: Color(0xFFE9EBE9),
    bgCanvas: Color(0xFFF5F6F5),
    bgCard: Color(0xFFFDFDFC),
    bgRaised: Color(0xFFEFF2EF),
    bgInput: Color(0xFFFDFDFC),
    borderSubtle: Color(0xFFE3E7E4),
    borderCard: Color(0xFFDDE2DE),
    borderStrong: Color(0xFFB6C0B9),
    textPrimary: Color(0xFF131A15),
    textSecondary: Color(0xFF334037),
    textMuted: Color(0xFF646D67),
    mint: Color(0xFF1D7347),
    mintFill: Color(0xFF1D7347),
    mintInk: Color(0xFFF2F8F4),
    mintSoft: Color(0xFFEAF5EE),
    mintBorder: Color(0xFFB6DEC6),
    amber: Color(0xFFB06D0A),
    amberSoft: Color(0xFFFDF3E2),
    amberBorder: Color(0xFFF3D6A2),
    crimson: Color(0xFFC23B3B),
    crimsonText: Color(0xFFC23B3B),
    crimsonSoft: Color(0xFFFDECEB),
    crimsonBorder: Color(0xFFF6C2BE),
    blue: Color(0xFF2F55C9),
    blueSoft: Color(0xFFE8EEFD),
    blueBorder: Color(0xFFC5D4FA),
  );
}

enum HostBadgeTone { mint, amber, crimson, blue, neutral }

class HostOsThemeScope extends InheritedWidget {
  const HostOsThemeScope({
    super.key,
    required this.palette,
    required this.onToggleTheme,
    required super.child,
  });

  final HostOsPalette palette;
  final VoidCallback onToggleTheme;

  static HostOsThemeScope of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<HostOsThemeScope>();
    assert(scope != null, 'HostOsThemeScope not found in widget tree');
    return scope!;
  }

  @override
  bool updateShouldNotify(HostOsThemeScope oldWidget) =>
      palette.isDark != oldWidget.palette.isDark;
}

class HostStatusBadge extends StatelessWidget {
  const HostStatusBadge({
    super.key,
    required this.label,
    this.tone = HostBadgeTone.neutral,
    this.showDot = false,
  });

  final String label;
  final HostBadgeTone tone;
  final bool showDot;

  @override
  Widget build(BuildContext context) {
    final p = HostOsThemeScope.of(context).palette;
    final (bg, border, fg) = switch (tone) {
      HostBadgeTone.mint => (p.mintSoft, p.mintBorder, p.mint),
      HostBadgeTone.amber => (p.amberSoft, p.amberBorder, p.amber),
      HostBadgeTone.crimson => (p.crimsonSoft, p.crimsonBorder, p.crimsonText),
      HostBadgeTone.blue => (p.blueSoft, p.blueBorder, p.blue),
      HostBadgeTone.neutral => (p.bgRaised, p.borderCard, p.textSecondary),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: border),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (showDot) ...[
            Container(
              width: 6,
              height: 6,
              decoration: BoxDecoration(color: fg, shape: BoxShape.circle),
            ),
            const SizedBox(width: 6),
          ],
          Text(
            label,
            style: TextStyle(
              color: fg,
              fontSize: 11,
              fontWeight: FontWeight.w600,
              letterSpacing: 0.3,
              fontFeatures: const [FontFeature.tabularFigures()],
            ),
          ),
        ],
      ),
    );
  }
}

class HostCard extends StatelessWidget {
  const HostCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.radius = 20,
    this.borderColor,
    this.backgroundColor,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final double radius;
  final Color? borderColor;
  final Color? backgroundColor;

  @override
  Widget build(BuildContext context) {
    final p = HostOsThemeScope.of(context).palette;
    return Container(
      padding: padding,
      decoration: BoxDecoration(
        color: backgroundColor ?? p.bgCard,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: borderColor ?? p.borderCard),
      ),
      child: child,
    );
  }
}

class HostThemeToggleButton extends StatelessWidget {
  const HostThemeToggleButton({super.key});

  @override
  Widget build(BuildContext context) {
    final scope = HostOsThemeScope.of(context);
    final p = scope.palette;
    return InkWell(
      onTap: scope.onToggleTheme,
      borderRadius: BorderRadius.circular(999),
      child: Container(
        height: 32,
        padding: const EdgeInsets.symmetric(horizontal: 10),
        decoration: BoxDecoration(
          color: p.bgRaised,
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: p.borderCard),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              p.isDark ? Icons.dark_mode_rounded : Icons.light_mode_rounded,
              size: 14,
              color: p.isDark ? p.mint : p.amber,
            ),
            const SizedBox(width: 5),
            Text(
              p.isDark ? 'Dark' : 'Light',
              style: TextStyle(
                color: p.textSecondary,
                fontSize: 11.5,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
