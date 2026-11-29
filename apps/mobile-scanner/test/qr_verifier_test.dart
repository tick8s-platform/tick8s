import 'package:flutter_test/flutter_test.dart';
import 'package:tick8s_mobile_scanner/services/qr_verifier.dart';

void main() {
  test('rejects banned tickets immediately', () async {
    final verifier = OfflineQrVerifier(
      ed25519PublicKeyBytes: List<int>.filled(32, 1),
      initialBannedIds: {'tkt-banned-1'},
    );
    final res = await verifier.verifyPayload(
      '{"ticketId":"tkt-banned-1","tier":"GA","exp":9999999999,"sig":"AAAA"}',
    );
    expect(res.verdict, ScanVerdict.banned);
  });

  test('rejects duplicate scanned tickets', () async {
    final verifier = OfflineQrVerifier(
      ed25519PublicKeyBytes: List<int>.filled(32, 1),
      initialScannedIds: {'tkt-dup-1'},
    );
    final res = await verifier.verifyPayload(
      '{"ticketId":"tkt-dup-1","tier":"GA","exp":9999999999,"sig":"AAAA"}',
    );
    expect(res.verdict, ScanVerdict.duplicate);
  });
}
