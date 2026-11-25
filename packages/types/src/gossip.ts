import { z } from "zod";

export const BLE_PACKET_BYTES = 16;
export const GossipPacketType = {
  PASS_VALIDATED: 0x01,
  PASS_REVOKED: 0x02,
} as const;
export const gossipPacketTypeSchema = z.union([z.literal(1), z.literal(2)]);
export type GossipPacketType = z.infer<typeof gossipPacketTypeSchema>;
// Packet type belongs to the authenticated transport envelope, not these 16 bytes.
export const gossipPacketSchema = z.strictObject({
  ticketSerial: z.bigint().min(0n).max(0xffffffffffffffffn),
  scannedAtEpoch: z.number().int().min(0).max(0xffffffff),
  deviceId: z.number().int().min(0).max(0xffff),
  gateId: z.number().int().min(0).max(0xff),
  packetType: gossipPacketTypeSchema,
});
export type GossipPacket = z.infer<typeof gossipPacketSchema>;
export const BleTombstone = gossipPacketSchema;
export type BleTombstone = GossipPacket;
