import { randomUUID } from "node:crypto";
import Razorpay from "razorpay";
import type { OrderBreakdown } from "@tick8s/types";

export interface PricingInput {
  unitPriceInr: number;
  quantity: number;
  squadMinQty: number;
  squadDiscountPct: number;
  promoCode?: string | null | undefined;
}

interface PromoRule {
  minSpendPaise: number;
  minQty?: number;
  pctOff?: number;
  flatPaiseOff?: number;
}

const PROMO_RULES: Record<string, PromoRule> = {
  CAMPUS20: { minSpendPaise: 19900, pctOff: 20 },
  UPI50: { minSpendPaise: 39900, flatPaiseOff: 5000 },
  SQUAD4: { minSpendPaise: 79900, minQty: 4, pctOff: 15 },
  SASARAM10: { minSpendPaise: 14900, pctOff: 10 },
};

export function evaluatePromoDiscountPaise(params: {
  grossPaise: number;
  quantity: number;
  promoCode?: string | null | undefined;
}): number {
  const code = params.promoCode?.trim().toUpperCase();
  if (!code) return 0;
  const rule = PROMO_RULES[code];
  if (!rule) return 0;
  if (params.grossPaise < rule.minSpendPaise) return 0;
  if (rule.minQty && params.quantity < rule.minQty) return 0;
  if (rule.pctOff) {
    return Math.round((params.grossPaise * rule.pctOff) / 100);
  }
  if (rule.flatPaiseOff) {
    return Math.min(params.grossPaise, rule.flatPaiseOff);
  }
  return 0;
}

/**
 * Single authoritative server-side pricing engine:
 * 2.5% flat platform fee + 18% GST on the platform fee,
 * with best-of squad or promo-code discount applied in exact paise.
 */
export function computeOrderBreakdown(input: PricingInput): OrderBreakdown {
  const unitPaise = Math.round(input.unitPriceInr * 100);
  const grossPaise = unitPaise * input.quantity;
  const squadDiscountPaise =
    input.quantity >= input.squadMinQty && input.squadDiscountPct > 0
      ? Math.round((grossPaise * input.squadDiscountPct) / 100)
      : 0;
  const promoDiscountPaise = evaluatePromoDiscountPaise({
    grossPaise,
    quantity: input.quantity,
    promoCode: input.promoCode,
  });
  const discountPaise = Math.min(
    grossPaise,
    Math.max(squadDiscountPaise, promoDiscountPaise),
  );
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
