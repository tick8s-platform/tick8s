import {
  BLE_PACKET_BYTES,
  gossipPacketSchema,
  gossipPacketTypeSchema,
  type GossipPacket,
  type GossipPacketType,
} from "@tick8s/types";

function checksum(bytes: Uint8Array): number {
  return bytes.subarray(0, 15).reduce((sum, value) => sum ^ value, 0);
}
export function serializeGossipPacket(packet: GossipPacket): Uint8Array {
  const parsed = gossipPacketSchema.parse(packet);
  const bytes = new Uint8Array(BLE_PACKET_BYTES);
  const view = new DataView(bytes.buffer);
  view.setBigUint64(0, parsed.ticketSerial, false);
  view.setUint32(8, parsed.scannedAtEpoch, false);
  view.setUint16(12, parsed.deviceId, false);
  view.setUint8(14, parsed.gateId);
  view.setUint8(15, checksum(bytes));
  return bytes;
}
export function verifyGossipPacket(bytes: Uint8Array): boolean {
  return bytes.byteLength === BLE_PACKET_BYTES && bytes[15] === checksum(bytes);
}
export function deserializeGossipPacket(
  bytes: Uint8Array,
  packetType: GossipPacketType,
): GossipPacket {
  if (!verifyGossipPacket(bytes))
    throw new Error("Invalid BLE packet checksum or length");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    ticketSerial: view.getBigUint64(0, false),
    scannedAtEpoch: view.getUint32(8, false),
    deviceId: view.getUint16(12, false),
    gateId: view.getUint8(14),
    packetType: gossipPacketTypeSchema.parse(packetType),
  };
}
