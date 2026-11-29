import 'dart:convert';
import 'dart:typed_data';
import 'package:nearby_connections/nearby_connections.dart';

/// Zero-network P2P BLE/Wi-Fi Direct mesh sync across gate scanners.
class MeshSyncService {
  MeshSyncService({required this.gateName, required this.onPeerTicketReceived});

  final String gateName;
  final void Function(String ticketId) onPeerTicketReceived;
  final Set<String> _connectedPeers = <String>{};

  int get peerCount => _connectedPeers.length;

  Future<void> startMesh(String serviceId) async {
    await Nearby().startAdvertising(
      gateName,
      Strategy.P2P_CLUSTER,
      onConnectionInitiated: (id, info) {
        Nearby().acceptConnection(
          id,
          onPayLoadRecieved: (endpointId, payload) {
            if (payload.type == PayloadType.BYTES && payload.bytes != null) {
              final ticketId = utf8.decode(payload.bytes!);
              onPeerTicketReceived(ticketId);
            }
          },
        );
      },
      onConnectionResult: (id, status) {
        if (status == Status.CONNECTED) {
          _connectedPeers.add(id);
        }
      },
      onDisconnected: (id) {
        _connectedPeers.remove(id);
      },
      serviceId: serviceId,
    );
  }

  Future<void> broadcastScannedTicket(String ticketId) async {
    final bytes = Uint8List.fromList(utf8.encode(ticketId));
    for (final peerId in _connectedPeers) {
      await Nearby().sendBytesPayload(peerId, bytes);
    }
  }
}
