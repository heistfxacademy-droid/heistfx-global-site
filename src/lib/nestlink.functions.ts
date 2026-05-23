import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  phone: z.string().min(9).max(15),
  amount: z.number().int().min(1).max(500000),
  reference: z.string().min(1).max(64),
  description: z.string().min(1).max(140),
});

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return "254" + digits.slice(1);
  if (digits.startsWith("7") || digits.startsWith("1")) return "254" + digits;
  return digits;
}

// Best-effort STK push via Nestlink. Tries the most common REST shapes
// since Nestlink does not publish full public API docs. Returns a friendly
// error if all attempts fail so the user can still pay via the hosted link.
export const sendNestlinkStk = createServerFn({ method: "POST" })
  .inputValidator((data) => Input.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.NESTLINK_API_KEY;
    if (!apiKey) {
      return { ok: false as const, error: "Payment provider not configured." };
    }
    const phone = normalizePhone(data.phone);
    const body = {
      phone,
      msisdn: phone,
      amount: data.amount,
      reference: data.reference,
      account_reference: data.reference,
      description: data.description,
      narrative: data.description,
      merchant: "Heistglobal",
    };

    const endpoints = [
      "https://api.nestlink.co.ke/api/v1/stk-push",
      "https://api.nestlink.co.ke/v1/stk-push",
      "https://nestlink.co.ke/api/v1/stk-push",
      "https://api.nestlink.co.ke/api/stk/push",
    ];

    let lastErr = "";
    for (const url of endpoints) {
      const authVariants: Record<string, string>[] = [
        { Authorization: `Bearer ${apiKey}` },
        { "X-API-Key": apiKey },
        { "x-api-key": apiKey },
      ];
      for (const auth of authVariants) {
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json", ...auth },
            body: JSON.stringify(body),
          });
          const text = await res.text();
          if (res.ok) {
            return { ok: true as const, status: res.status, response: text.slice(0, 500) };
          }
          if (res.status !== 404 && res.status !== 405) {
            lastErr = `HTTP ${res.status}: ${text.slice(0, 200)}`;
          }
        } catch (e: any) {
          lastErr = e?.message || "Network error";
        }
      }
    }
    return {
      ok: false as const,
      error:
        lastErr ||
        "Could not reach Nestlink. Please use the payment link button instead — the STK prompt will arrive there.",
    };
  });
