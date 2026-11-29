import 'package:flutter/material.dart';
import 'screens/scanner_auth_screen.dart';

void main() {
  runApp(const Tick8sGateScannerApp());
}

class Tick8sGateScannerApp extends StatelessWidget {
  const Tick8sGateScannerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: "Tick8's Gate Scanner",
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: const Color(0xFF090D16),
      ),
      home: const ScannerAuthScreen(),
    );
  }
}
