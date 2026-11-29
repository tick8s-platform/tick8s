import 'dart:convert';
import 'package:cryptography/cryptography.dart';

enum ScanVerdict { valid, duplicate, banned, invalid }

class ScanValidationResult {
  const ScanValidationResult({
    required this.verdict,
    required this.ticketId,
    required this.reason,
    this.isVip = false,
  });

  final ScanVerdict verdict;
  final String ticketId;
  final String reason;
  final bool isVip;
}

class OfflineQrVerifier {
  OfflineQrVerifier({
    required List<int> ed25519PublicKeyBytes,
    Set<String>? initialScannedIds,
    Set<String>? initialBannedIds,
  })  : _publicKey = SimplePublicKey(ed25519PublicKeyBytes, type: KeyPairType.ed25519),
        _scannedTicketIds = {...?initialScannedIds},
        _bannedTicketIds = {...?initialBannedIds};

  final SimplePublicKey _publicKey;
  final Set<String> _scannedTicketIds;
  final Set<String> _bannedTicketIds;
  final Ed25519 _ed25519 = Ed25519();

  int get admittedCount => _scannedTicketIds.length;

  void mergePeerScannedIds(Iterable<String> peerIds) {
    _scannedTicketIds.addAll(peerIds);
  }

  void syncBannedIds(Iterable<String> bannedIds) {
    _bannedTicketIds
      ..clear()
      ..addAll(bannedIds);
  }

  /// Validates compact JSON payload: {"ticketId","tier","exp","sig"}
  Future<ScanValidationResult> verifyPayload(String rawQr) async {
    try {
      final decoded = jsonDecode(rawQr) as Map<String, dynamic>;
      final ticketId = decoded['ticketId'] as String?;
      final tier = (decoded['tier'] as String?) ?? 'GA';
      final sigB64 = decoded['sig'] as String?;
      final exp = decoded['exp'] as int?;

      if (ticketId == null || sigB64 == null || exp == null) {
        return const ScanValidationResult(
          verdict: ScanVerdict.invalid,
          ticketId: '',
          reason: 'Malformed ticket QR payload',
        );
      }

      if (_bannedTicketIds.contains(ticketId)) {
        return ScanValidationResult(
          verdict: ScanVerdict.banned,
          ticketId: ticketId,
          reason: 'BANNED BY SECURITY',
        );
      }

      if (_scannedTicketIds.contains(ticketId)) {
        return ScanValidationResult(
          verdict: ScanVerdict.duplicate,
          ticketId: ticketId,
          reason: 'ALREADY SCANNED AT GATE',
        );
      }

      final messageBytes = utf8.encode('$ticketId:$tier:$exp');
      final signature = Signature(base64Decode(sigB64), publicKey: _publicKey);
      final isValidSig = await _ed25519.verify(messageBytes, signature: signature);
      if (!isValidSig) {
        return ScanValidationResult(
          verdict: ScanVerdict.invalid,
          ticketId: ticketId,
          reason: 'INVALID CRYPTOGRAPHIC SIGNATURE',
        );
      }

      _scannedTicketIds.add(ticketId);
      return ScanValidationResult(
        verdict: ScanVerdict.valid,
        ticketId: ticketId,
        reason: tier.toUpperCase(),
        isVip: tier.toLowerCase().contains('vip'),
      );
    } catch (_) {
      return const ScanValidationResult(
        verdict: ScanVerdict.invalid,
        ticketId: '',
        reason: 'Unreadable QR code',
      );
    }
  }
}
