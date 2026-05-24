import { createServerFn } from "@tanstack/react-start";

let cachedRate: { rate: number; fetchedAt: number } | null = null;
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes
const FALLBACK_RATE = 135;

export const getExchangeRate = createServerFn({ method: "GET" }).handler(
  async () => {
    if (cachedRate && Date.now() - cachedRate.fetchedAt < CACHE_TTL) {
      return { rate: cachedRate.rate, live: true };
    }

    const apis = [
      async () => {
        const res = await fetch(
          "https://open.er-api.com/v6/latest/USD"
        );
        const json: any = await res.json();
        if (json?.result === "success" && json?.rates?.KES) {
          return json.rates.KES as number;
        }
        throw new Error("Invalid response");
      },
      async () => {
        const res = await fetch(
          "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json"
        );
        const json: any = await res.json();
        if (json?.usd?.kes) {
          return json.usd.kes as number;
        }
        throw new Error("Invalid response");
      },
    ];

    for (const apiFn of apis) {
      try {
        const rate = await apiFn();
        cachedRate = { rate, fetchedAt: Date.now() };
        return { rate, live: true };
      } catch {
        continue;
      }
    }

    return { rate: cachedRate?.rate ?? FALLBACK_RATE, live: false };
  }
);
