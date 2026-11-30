import 'package:flutter/material.dart';
import 'screens/scanner_auth_screen.dart';
import 'theme/host_os_theme.dart';

void main() {
  runApp(const Tick8sGateScannerApp());
}

class Tick8sGateScannerApp extends StatefulWidget {
  const Tick8sGateScannerApp({super.key});

  @override
  State<Tick8sGateScannerApp> createState() => _Tick8sGateScannerAppState();
}

class _Tick8sGateScannerAppState extends State<Tick8sGateScannerApp> {
  bool _isDark = true;

  void _toggleTheme() {
    setState(() => _isDark = !_isDark);
  }

  @override
  Widget build(BuildContext context) {
    final palette = _isDark ? HostOsPalette.dark : HostOsPalette.light;
    return HostOsThemeScope(
      palette: palette,
      onToggleTheme: _toggleTheme,
      child: MaterialApp(
        title: "Tick8's Gate Scanner",
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          brightness: _isDark ? Brightness.dark : Brightness.light,
          scaffoldBackgroundColor: palette.bgOuter,
          useMaterial3: true,
        ),
        home: const ScannerAuthScreen(),
      ),
    );
  }
}
