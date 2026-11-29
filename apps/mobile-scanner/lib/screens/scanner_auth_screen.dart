import 'package:flutter/material.dart';
import 'gate_scanner_screen.dart';

class ScannerAuthScreen extends StatefulWidget {
  const ScannerAuthScreen({super.key});

  @override
  State<ScannerAuthScreen> createState() => _ScannerAuthScreenState();
}

class _ScannerAuthScreenState extends State<ScannerAuthScreen> {
  final _pinController = TextEditingController();
  final _gateController = TextEditingController(text: 'Main Gate A');
  String? _error;

  void _loginWithPin() {
    final pin = _pinController.text.trim();
    if (!RegExp(r'^\d{6}$').hasMatch(pin)) {
      setState(() => _error = 'Enter a valid 6-digit Event PIN');
      return;
    }
    Navigator.of(context).pushReplacement(
      MaterialPageRoute<void>(
        builder: (_) => GateScannerScreen(gateName: _gateController.text.trim()),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF090D16),
      body: Center(
        child: Container(
          constraints: const BoxConstraints(maxWidth: 420),
          margin: const EdgeInsets.all(24),
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: const Color(0xFF121A2B),
            border: Border.all(color: Colors.white12),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text(
                "TICK8'S GATE SCANNER",
                style: TextStyle(
                  color: Color(0xFF00FFA3),
                  fontSize: 11,
                  letterSpacing: 1.6,
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 6),
              const Text(
                'Bouncer & Gate Check-In',
                style: TextStyle(
                  color: Color(0xFFF0F4F8),
                  fontSize: 22,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(height: 16),
              TextField(
                controller: _gateController,
                style: const TextStyle(color: Color(0xFFF0F4F8)),
                decoration: const InputDecoration(
                  labelText: 'Gate Name',
                  labelStyle: TextStyle(color: Color(0xFF8B9BB4)),
                  filled: true,
                  fillColor: Color(0xFF172236),
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _pinController,
                keyboardType: TextInputType.number,
                maxLength: 6,
                style: const TextStyle(color: Color(0xFFF0F4F8), letterSpacing: 4),
                decoration: const InputDecoration(
                  labelText: '6-Digit Gate PIN',
                  labelStyle: TextStyle(color: Color(0xFF8B9BB4)),
                  filled: true,
                  fillColor: Color(0xFF172236),
                ),
              ),
              if (_error != null) ...[
                const SizedBox(height: 8),
                Text(_error!, style: const TextStyle(color: Color(0xFFFF3366), fontSize: 12)),
              ],
              const SizedBox(height: 16),
              SizedBox(
                height: 48,
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF00FFA3),
                    foregroundColor: const Color(0xFF090D16),
                  ),
                  onPressed: _loginWithPin,
                  child: const Text(
                    'UNLOCK SCANNER',
                    style: TextStyle(fontWeight: FontWeight.w800),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
