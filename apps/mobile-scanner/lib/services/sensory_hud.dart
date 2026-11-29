import 'package:vibration/vibration.dart';
import 'qr_verifier.dart';

class SensoryHudFeedback {
  Future<void> trigger(ScanVerdict verdict) async {
    final hasVibrator = await Vibration.hasVibrator();
    if (hasVibrator != true) return;

    switch (verdict) {
      case ScanVerdict.valid:
        await Vibration.vibrate(duration: 90);
      case ScanVerdict.duplicate:
      case ScanVerdict.banned:
      case ScanVerdict.invalid:
        await Vibration.vibrate(pattern: [0, 120, 80, 180]);
    }
  }
}
