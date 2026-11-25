export interface RazorpaySuccessPayload {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

export interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: "INR";
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  handler?: (response: RazorpaySuccessPayload) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
}

type RazorpayConstructor = new (
  options: RazorpayCheckoutOptions,
) => RazorpayInstance;

export const UPI_APP_TARGETS = [
  { name: "Google Pay", scheme: "tez://upi/pay" },
  { name: "PhonePe", scheme: "phonepe://pay" },
  { name: "Paytm", scheme: "paytmmp://pay" },
  { name: "BHIM", scheme: "bhim://pay" },
] as const;

export function buildUpiIntentUri(params: {
  amountPaise: number;
  gatewayOrderId: string;
  note: string;
}): string {
  const upiVpa = process.env.NEXT_PUBLIC_UPI_VPA ?? "tick8s@upi";
  const query = new URLSearchParams({
    pa: upiVpa,
    pn: "Tick8s",
    am: (params.amountPaise / 100).toFixed(2),
    cu: "INR",
    tr: params.gatewayOrderId,
    tn: params.note,
  });
  return `upi://pay?${query.toString()}`;
}

export function getRazorpayPublicKey(): string | null {
  const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
  return key && key.length > 0 ? key : null;
}

export async function openRazorpayCheckout(
  options: Omit<RazorpayCheckoutOptions, "key" | "currency">,
): Promise<boolean> {
  const key = getRazorpayPublicKey();
  if (!key || typeof window === "undefined") return false;

  const win = window as Window & { Razorpay?: RazorpayConstructor };
  if (!win.Razorpay) {
    await new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
      );
      if (existing) {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("Razorpay load failed")), {
          once: true,
        });
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Razorpay load failed"));
      document.head.appendChild(script);
    });
  }

  if (!win.Razorpay) return false;
  const instance = new win.Razorpay({
    key,
    currency: "INR",
    ...options,
  });
  instance.open();
  return true;
}

export interface ClientOrderBreakdown {
  grossPaise: number;
  discountPaise: number;
  discountedPaise: number;
  platformFeePaise: number;
  gstPaise: number;
  totalPaise: number;
}

export function computeClientOrderBreakdown(params: {
  unitPriceInr: number;
  quantity: number;
  squadMinQty: number;
  squadDiscountPct: number;
}): ClientOrderBreakdown {
  const unitPaise = Math.round(params.unitPriceInr * 100);
  const grossPaise = unitPaise * params.quantity;
  const discountPaise =
    params.quantity >= params.squadMinQty && params.squadDiscountPct > 0
      ? Math.round((grossPaise * params.squadDiscountPct) / 100)
      : 0;
  const discountedPaise = grossPaise - discountPaise;
  const platformFeePaise = Math.round(discountedPaise * 0.025);
  const gstPaise = Math.round(platformFeePaise * 0.18);
  return {
    grossPaise,
    discountPaise,
    discountedPaise,
    platformFeePaise,
    gstPaise,
    totalPaise: discountedPaise + platformFeePaise + gstPaise,
  };
}

export function formatInrFromPaise(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}
