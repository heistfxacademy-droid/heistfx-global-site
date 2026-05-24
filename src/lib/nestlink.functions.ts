import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  phone: z.string().min(9).max(15),
  amount: z.number().int().min(1).max(500000),
  reference: z.string().min(1).max(64),
  description: z.string().min(1).max(140),
});

// Accepts 07XXXXXXXX, 01XXXXXXXX, +2547…, 2547…, 2541… → 2547XXXXXXXX / 2541XXXXXXXX
function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return "254" + digits.slice(1);
  if (digits.startsWith("7") || digits.startsWith("1")) return "254" + digits;
  return digits;
}

type NestlinkResponse = {
  status?: boolean;
  msg?: string;
  message?: string;
  data?: {
    ResponseCode?: string;
    ResultDesc?: string;
    CheckoutRequestID?: string;
    MpesaRef?: string;
  };
};

const NESTLINK_SECRET_NAMES = [
  "NESTLINK_API_KEY",
  "NESTLINK_API_SECRET",
  "NESTLINK_SECRET",
  "NESTLINK_SECRET_KEY",
  "NESTLINK_API_TOKEN",
  "NESTLINK_TOKEN",
  "NESTLINK_API_SECRET_KEY",
] as const;

function getRuntimeSecret(names: readonly string[]): string | undefined {
  const runtime = globalThis as typeof globalThis & {
    Netlify?: { env?: { get?: (key: string) => string | undefined } };
    Deno?: { env?: { get?: (key: string) => string | undefined } };
    process?: { env?: Record<string, string | undefined> };
  };
  for (const name of names) {
    const value =
      runtime.process?.env?.[name] ||
      runtime.Netlify?.env?.get?.(name) ||
      runtime.Deno?.env?.get?.(name);
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return undefined;
}

export const sendNestlinkStk = createServerFn({ method: "POST" })
  .inputValidator((data) => Input.parse(data))
  .handler(async ({ data }) => {
    const apiKey = getRuntimeSecret(NESTLINK_SECRET_NAMES);
    if (!apiKey) {
      console.error(
        `Nestlink API secret is missing in this deployment environment. Set one of: ${NESTLINK_SECRET_NAMES.join(", ")}.`,
      );
      return {
        ok: false as const,
        error:
          "Auto STK is not configured on this live deployment. Use the Till number, pay via USDT (TRC20), or contact support.",
      };
    }

    const phone = normalizePhone(data.phone);
    if (!/^254(7|1)\d{8}$/.test(phone)) {
      return {
        ok: false as const,
        error: "Invalid Safaricom number. Use 07XXXXXXXX or 01XXXXXXXX.",
      };
    }

    try {
      const res = await fetch("https://api.nestlink.co.ke/runPrompt", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "Api-Secret": apiKey,
        },
        body: JSON.stringify({
          phone,
          amount: data.amount,
          load_response: true,
          transaction_desc: `${data.description} (${data.reference})`.slice(0, 140),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as NestlinkResponse;
      if (!res.ok)
        console.error("Nestlink STK failed", {
          status: res.status,
          message: json?.msg || json?.message,
        });
      if (res.ok && json?.status && json?.data?.ResponseCode === "0") {
        return {
          ok: true as const,
          message: json?.data?.ResultDesc || "STK push sent. Check your phone.",
          checkoutRequestId: json?.data?.CheckoutRequestID,
          mpesaRef: json?.data?.MpesaRef,
        };
      }
      return {
        ok: false as const,
        error: json?.msg || json?.data?.ResultDesc || `Payment failed (HTTP ${res.status}). Use the Till number, pay via USDT (TRC20), or contact support.`,
      };
    } catch (error) {
      return {
        ok: false as const,
        error: error instanceof Error ? `${error.message}. Use the Till number, pay via USDT (TRC20), or contact support.` : "Network error reaching payment provider. Use the Till number, pay via USDT (TRC20), or contact support.",
      };
    }
  });
