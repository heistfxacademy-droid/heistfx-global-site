import { createServerFn } from "@tanstack/react-start";

const FALLBACK_USD_TO_KES = 135;

export const getUsdToKesRate = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      headers: { Accept: "application/json" },
    });
    const json: any = await res.json().catch(() => ({}));
    const rate = Number(json?.rates?.KES);
    if (!res.ok || !Number.isFinite(rate) || rate <= 0) {
      return { rate: FALLBACK_USD_TO_KES, source: "fallback" as const };
    }
    return { rate, source: "live" as const };
  } catch {
    return { rate: FALLBACK_USD_TO_KES, source: "fallback" as const };
  }
});