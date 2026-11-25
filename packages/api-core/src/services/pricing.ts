import { randomUUID } from "node:crypto";
import Razorpay from "razorpay";
import type { OrderBreakdown } from "@tick8s/types";

export interface PricingInput {
  unitPriceInr: number;
  quantity: number;
  squadMinQty: number;
  squadDiscountPct: number;
}

/**
 * Single authoritative server-side pricing engine:
 * 2.5% flat platform fee + 18% GST on the platform fee,
 * with tier-configured squad discounts.
 */
export function computeOrderBreakdown(input: PricingInput): OrderBreakdown {
  const unitPaise = Math.round(input.unitPriceInr * 100);
  const grossPaise = unitPaise * input.quantity;
  const discountPaise =
    input.quantity >= input.squadMinQty && input.squadDiscountPct > 0
      ? Math.round((grossPaise * input.squadDiscountPct) / 100)
      : 0;
  const discountedPaise = grossPaise - discountPaise;
  const platformFeePaise = Math.round(discountedPaise * 0.025);
  const gstPaise = Math.round(platformFeePaise * 0.18);
  const totalPaise = discountedPaise + platformFeePaise + gstPaise;

  return {
    grossPaise,
    discountPaise,
    platformFeePaise,
    gstPaise,
    totalPaise,
  };
}

export interface GatewayOrderResult {
  gatewayOrderId: string;
  sandbox: boolean;
}

export async function createGatewayOrder(params: {
  amountPaise: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<GatewayOrderResult> {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    if (process.env.NODE_ENV === "production") {
      throw Object.assign(new Error("Payment gateway is not configured"), {
        statusCode: 503,
      });
    }
    return {
      gatewayOrderId: `order_dev_${randomUUID().replace(/-/g, "").slice(0, 14)}`,
      sandbox: true,
    };
  }

  const client = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const created = await client.orders.create({
    amount: params.amountPaise,
    currency: "INR",
    receipt: params.receipt.slice(0, 40),
    notes: params.notes,
  });

  return {
    gatewayOrderId: created.id,
    sandbox: keyId.startsWith("rzp_test_"),
  };
}
