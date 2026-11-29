import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../services/mesh_sync_service.dart';
import '../services/qr_verifier.dart';
import '../services/sensory_hud.dart';

class GateScannerScreen extends StatefulWidget {
  const GateScannerScreen({super.key, required this.gateName});
  final String gateName;

  @override
  State<GateScannerScreen> createState() => _GateScannerScreenState();
}

class _GateScannerScreenState extends State<GateScannerScreen> {
  late final OfflineQrVerifier _verifier;
  late final MeshSyncService _mesh;
  final SensoryHudFeedback _hud = SensoryHudFeedback();
  ScanValidationResult? _lastResult;
  bool _processing = false;

  @override
  void initState() {
    super.initState();
    _verifier = OfflineQrVerifier(ed25519PublicKeyBytes: List<int>.filled(32, 0));
    _mesh = MeshSyncService(
      gateName: widget.gateName,
      onPeerTicketReceived: (ticketId) {
        setState(() => _verifier.mergePeerScannedIds([ticketId]));
      },
    );
    _mesh.startMesh('com.tick8s.gate.mesh');
  }

  Future<void> _onDetect(BarcodeCapture capture) async {
    if (_processing) return;
    final raw = capture.barcodes.firstOrNull?.rawValue;
    if (raw == null || raw.isEmpty) return;

    setState(() => _processing = true);
    final result = await _verifier.verifyPayload(raw);
    await _hud.trigger(result.verdict);
    if (result.verdict == ScanVerdict.valid && result.ticketId.isNotEmpty) {
      await _mesh.broadcastScannedTicket(result.ticketId);
    }
    if (!mounted) return;
    setState(() {
      _lastResult = result;
      _processing = false;
    });
  }

  Color _flashColor(ScanValidationResult? result) {
    if (result == null) return Colors.white12;
    if (result.verdict == ScanVerdict.valid) {
      return result.isVip ? const Color(0xFFFFB800) : const Color(0xFF00FFA3);
    }
    return const Color(0xFFFF3366);
  }

  @override
  Widget build(BuildContext context) {
    final flash = _flashColor(_lastResult);
    return Scaffold(
      backgroundColor: const Color(0xFF090D16),
      body: SafeArea(
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              color: const Color(0xFF121A2B),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    widget.gateName.toUpperCase(),
                    style: const TextStyle(
                      color: Color(0xFFF0F4F8),
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  Text(
                    'BLE MESH: ${_mesh.peerCount} PEERS • ${_verifier.admittedCount} IN',
                    style: const TextStyle(color: Color(0xFF00FFA3), fontSize: 12),
                  ),
                ],
              ),
            ),
            Expanded(
              child: Stack(
                children: [
                  MobileScanner(onDetect: _onDetect),
                  Positioned.fill(
                    child: IgnorePointer(
                      child: Container(
                        decoration: BoxDecoration(
                          border: Border.all(color: flash, width: 6),
                        ),
                      ),
                    ),
                  ),
                  if (_lastResult != null)
                    Positioned(
                      left: 16,
                      right: 16,
                      bottom: 16,
                      child: Container(
                        padding: const EdgeInsets.all(14),
                        color: const Color(0xFF121A2B),
                        child: Text(
                          '${_lastResult!.verdict.name.toUpperCase()}: ${_lastResult!.reason}',
                          style: TextStyle(
                            color: flash,
                            fontWeight: FontWeight.w800,
                            fontSize: 15,
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
            Container(
              padding: const EdgeInsets.all(12),
              color: const Color(0xFF121A2B),
              child: Row(
                children: [
                  Expanded(
                    child: SizedBox(
                      height: 48,
                      child: OutlinedButton(
                        onPressed: () {},
                        child: const Text('ALERT SECURITY', style: TextStyle(color: Color(0xFFFF3366))),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: SizedBox(
                      height: 48,
                      child: OutlinedButton(
                        onPressed: () {},
                        child: const Text('ALERT TICKETING', style: TextStyle(color: Color(0xFFFFB800))),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
