import 'package:flutter/material.dart';
import '../theme/host_os_theme.dart';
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

  @override
  void dispose() {
    _pinController.dispose();
    _gateController.dispose();
    super.dispose();
  }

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
    final p = HostOsThemeScope.of(context).palette;

    return Scaffold(
      backgroundColor: p.bgOuter,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: HostCard(
                radius: 24,
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const HostStatusBadge(
                          label: "TICK8'S GATE OS",
                          tone: HostBadgeTone.mint,
                          showDot: true,
                        ),
                        const HostThemeToggleButton(),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Text(
                      'Bouncer & Gate Check-In',
                      style: TextStyle(
                        color: p.textPrimary,
                        fontSize: 22,
                        fontWeight: FontWeight.w800,
                        letterSpacing: -0.4,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      'Offline-first Ed25519 QR verification with BLE P2P mesh sync across gates.',
                      style: TextStyle(
                        color: p.textMuted,
                        fontSize: 13,
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 20),
                    TextField(
                      controller: _gateController,
                      style: TextStyle(color: p.textPrimary, fontSize: 14, fontWeight: FontWeight.w500),
                      decoration: InputDecoration(
                        labelText: 'Gate Name',
                        labelStyle: TextStyle(color: p.textMuted, fontSize: 13),
                        filled: true,
                        fillColor: p.bgInput,
                        enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(14),
                          borderSide: BorderSide(color: p.borderCard, width: 1.5),
                        ),
                        focusedBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(14),
                          borderSide: BorderSide(color: p.mintFill, width: 1.5),
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    TextField(
                      controller: _pinController,
                      keyboardType: TextInputType.number,
                      maxLength: 6,
                      style: TextStyle(
                        color: p.textPrimary,
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        letterSpacing: 6,
                        fontFeatures: const [FontFeature.tabularFigures()],
                      ),
                      decoration: InputDecoration(
                        labelText: '6-Digit Gate PIN',
                        labelStyle: TextStyle(color: p.textMuted, fontSize: 13, letterSpacing: 0),
                        counterStyle: TextStyle(color: p.textMuted, fontSize: 11),
                        filled: true,
                        fillColor: p.bgInput,
                        enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(14),
                          borderSide: BorderSide(color: p.borderCard, width: 1.5),
                        ),
                        focusedBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(14),
                          borderSide: BorderSide(color: p.mintFill, width: 1.5),
                        ),
                      ),
                    ),
                    if (_error != null) ...[
                      const SizedBox(height: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        decoration: BoxDecoration(
                          color: p.crimsonSoft,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: p.crimsonBorder),
                        ),
                        child: Text(
                          _error!,
                          style: TextStyle(
                            color: p.crimsonText,
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ],
                    const SizedBox(height: 18),
                    SizedBox(
                      height: 48,
                      child: ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: p.mintFill,
                          foregroundColor: p.mintInk,
                          elevation: 0,
                          shape: const StadiumBorder(),
                        ),
                        onPressed: _loginWithPin,
                        child: const Text(
                          'Unlock Gate Scanner',
                          style: TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.2,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
