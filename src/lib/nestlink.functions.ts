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

export const sendNestlinkStk = createServerFn({ method: "POST" })
  .inputValidator((data) => Input.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.NESTLINK_API_KEY;
    if (!apiKey) return { ok: false as const, error: "Payment provider not configured. Contact support." };

    const phone = normalizePhone(data.phone);
    if (!/^254(7|1)\d{8}$/.test(phone)) {
      return { ok: false as const, error: "Invalid Safaricom number. Use 07XXXXXXXX or 01XXXXXXXX." };
    }

    const endpoints = [
      "https://api.nestlink.co.ke/runPrompt",
      "https://api.nestlink.co.ke/api/stk/push",
    ];

    for (const endpoint of endpoints) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "Api-Secret": apiKey,
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            phone,
            amount: data.amount,
            load_response: true,
            transaction_desc: `${data.description} (${data.reference})`.slice(0, 140),
            account_reference: data.reference,
            callback_url: "https://heistfx.netlify.app/api/mpesa-callback",
          }),
        });

        const text = await res.text();
        let json: any;
        try {
          json = JSON.parse(text);
        } catch {
          continue;
        }

        if (res.ok && json?.status && json?.data?.ResponseCode === "0") {
          return {
            ok: true as const,
            message: json?.data?.ResultDesc || "STK push sent. Check your phone.",
            checkoutRequestId: json?.data?.CheckoutRequestID,
            mpesaRef: json?.data?.MpesaRef,
          };
        }

        if (res.ok && json?.success) {
          return {
            ok: true as const,
            message: json?.message || "STK push sent. Check your phone.",
            checkoutRequestId: json?.checkout_request_id || json?.CheckoutRequestID,
          };
        }

        if (res.ok && json?.ResponseCode === "0") {
          return {
            ok: true as const,
            message: json?.ResponseDescription || "STK push sent. Check your phone.",
            checkoutRequestId: json?.CheckoutRequestID,
          };
        }

        const errMsg = json?.msg || json?.message || json?.data?.ResultDesc || json?.errorMessage;
        if (errMsg) {
          return { ok: false as const, error: errMsg };
        }
      } catch {
        continue;
      }
    }

    return { ok: false as const, error: "Could not reach payment provider. Please pay to Till number and upload proof." };
  });
