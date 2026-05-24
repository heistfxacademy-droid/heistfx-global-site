import { PAYMENT_CONFIG } from "@/lib/payment-config";

export type ExchangeRateResult = { rate: number; source: "live" | "fallback" };

export async function fetchUsdToKesRate(): Promise<ExchangeRateResult> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      headers: { Accept: "application/json" },
    });
    const json: any = await res.json().catch(() => ({}));
    const rate = Number(json?.rates?.KES);
    if (!res.ok || !Number.isFinite(rate) || rate <= 0) {
      return { rate: PAYMENT_CONFIG.fallbackUsdToKes, source: "fallback" };
    }
    return { rate, source: "live" };
  } catch {
    return { rate: PAYMENT_CONFIG.fallbackUsdToKes, source: "fallback" };
  }
}