import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../services/mesh_sync_service.dart';
import '../services/qr_verifier.dart';
import '../services/sensory_hud.dart';
import '../theme/host_os_theme.dart';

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
  String? _dispatchNotice;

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

  void _triggerAlert(String department) {
    setState(() {
      _dispatchNotice = 'Ping dispatched to $department from ${widget.gateName}';
    });
    Future<void>.delayed(const Duration(seconds: 3), () {
      if (!mounted) return;
      setState(() => _dispatchNotice = null);
    });
  }

  Color _flashColor(HostOsPalette p, ScanValidationResult? result) {
    if (result == null) return p.borderCard;
    if (result.verdict == ScanVerdict.valid) {
      return result.isVip ? p.amber : p.mint;
    }
    return p.crimson;
  }

  HostBadgeTone _verdictTone(ScanValidationResult result) {
    if (result.verdict == ScanVerdict.valid) {
      return result.isVip ? HostBadgeTone.amber : HostBadgeTone.mint;
    }
    return HostBadgeTone.crimson;
  }

  @override
  Widget build(BuildContext context) {
    final p = HostOsThemeScope.of(context).palette;
    final flash = _flashColor(p, _lastResult);

    return Scaffold(
      backgroundColor: p.bgOuter,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(10),
          child: Column(
            children: [
              // Floating Host OS Header
              HostCard(
                radius: 20,
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            widget.gateName,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              color: p.textPrimary,
                              fontSize: 16,
                              fontWeight: FontWeight.w800,
                              letterSpacing: -0.2,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Wrap(
                            spacing: 6,
                            runSpacing: 6,
                            children: [
                              HostStatusBadge(
                                label: 'MESH: ${_mesh.peerCount} PEERS',
                                tone: _mesh.peerCount > 0
                                    ? HostBadgeTone.mint
                                    : HostBadgeTone.amber,
                                showDot: true,
                              ),
                              HostStatusBadge(
                                label: '${_verifier.admittedCount} ADMITTED',
                                tone: HostBadgeTone.blue,
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    const HostThemeToggleButton(),
                  ],
                ),
              ),

              const SizedBox(height: 10),

              // Rounded Host OS Canvas with Camera Viewport
              Expanded(
                child: Container(
                  decoration: BoxDecoration(
                    color: p.bgCanvas,
                    borderRadius: BorderRadius.circular(24),
                    border: Border.all(color: p.borderCard),
                  ),
                  clipBehavior: Clip.antiAlias,
                  child: Stack(
                    children: [
                      MobileScanner(onDetect: _onDetect),
                      Positioned.fill(
                        child: IgnorePointer(
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 180),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(24),
                              border: Border.all(
                                color: flash,
                                width: _lastResult == null ? 2 : 5,
                              ),
                            ),
                          ),
                        ),
                      ),
                      if (_dispatchNotice != null)
                        Positioned(
                          top: 14,
                          left: 14,
                          right: 14,
                          child: HostCard(
                            radius: 16,
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                            borderColor: p.mintBorder,
                            child: Row(
                              children: [
                                Icon(Icons.campaign_rounded, size: 18, color: p.mint),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: Text(
                                    _dispatchNotice!,
                                    style: TextStyle(
                                      color: p.textPrimary,
                                      fontSize: 12.5,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      if (_lastResult != null)
                        Positioned(
                          left: 14,
                          right: 14,
                          bottom: 14,
                          child: HostCard(
                            radius: 18,
                            padding: const EdgeInsets.all(14),
                            borderColor: flash,
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    HostStatusBadge(
                                      label: _lastResult!.verdict.name.toUpperCase(),
                                      tone: _verdictTone(_lastResult!),
                                      showDot: true,
                                    ),
                                    if (_lastResult!.ticketId.isNotEmpty)
                                      Text(
                                        _lastResult!.ticketId,
                                        style: TextStyle(
                                          color: p.textMuted,
                                          fontSize: 11,
                                          fontFeatures: const [FontFeature.tabularFigures()],
                                        ),
                                      ),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  _lastResult!.reason,
                                  style: TextStyle(
                                    color: p.textPrimary,
                                    fontWeight: FontWeight.w700,
                                    fontSize: 14.5,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 10),

              // Bottom Escalation Dock
              HostCard(
                radius: 20,
                padding: const EdgeInsets.all(12),
                child: Row(
                  children: [
                    Expanded(
                      child: SizedBox(
                        height: 46,
                        child: OutlinedButton.icon(
                          onPressed: () => _triggerAlert('Security'),
                          style: OutlinedButton.styleFrom(
                            backgroundColor: p.crimsonSoft,
                            foregroundColor: p.crimsonText,
                            side: BorderSide(color: p.crimsonBorder),
                            shape: const StadiumBorder(),
                          ),
                          icon: const Icon(Icons.shield_rounded, size: 16),
                          label: const Text(
                            'Alert Security',
                            style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: SizedBox(
                        height: 46,
                        child: OutlinedButton.icon(
                          onPressed: () => _triggerAlert('Ticketing'),
                          style: OutlinedButton.styleFrom(
                            backgroundColor: p.amberSoft,
                            foregroundColor: p.amber,
                            side: BorderSide(color: p.amberBorder),
                            shape: const StadiumBorder(),
                          ),
                          icon: const Icon(Icons.confirmation_number_rounded, size: 16),
                          label: const Text(
                            'Alert Ticketing',
                            style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
