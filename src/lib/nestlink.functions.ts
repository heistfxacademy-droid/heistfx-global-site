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
  if (digits.startsWith("254") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 10) return "254" + digits.slice(1);
  if ((digits.startsWith("7") || digits.startsWith("1")) && digits.length === 9)
    return "254" + digits;
  if (digits.startsWith("254")) return digits.slice(0, 12);
  if (digits.startsWith("0")) return "254" + digits.slice(1);
  if (digits.startsWith("7") || digits.startsWith("1")) return "254" + digits;
  return digits;
}

function isSuccess(json: any, status: number): boolean {
  if (!json || status >= 400) return false;
  if (json.ResponseCode === "0" || json.data?.ResponseCode === "0") return true;
  if (json.success === true || json.status === true || json.status === "success") return true;
  if (json.CheckoutRequestID || json.checkout_request_id || json.data?.CheckoutRequestID) return true;
  if (json.MerchantRequestID || json.data?.MerchantRequestID) return true;
  if (json.response_code === "0" || json.response_code === 0) return true;
  return false;
}

function getSuccessMessage(json: any): string {
  return (
    json?.data?.ResultDesc ||
    json?.message ||
    json?.ResponseDescription ||
    json?.data?.ResponseDescription ||
    "STK push sent. Check your phone."
  );
}

function getErrorMessage(json: any, text: string, status: number): string {
  return (
    json?.msg ||
    json?.message ||
    json?.error ||
    json?.detail ||
    json?.data?.ResultDesc ||
    json?.errorMessage ||
    json?.data?.errorMessage ||
    json?.errors?.[0]?.message ||
    `Unexpected response (${status})`
  );
}

export const sendNestlinkStk = createServerFn({ method: "POST" })
  .inputValidator((data) => Input.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.NESTLINK_API_KEY;
    if (!apiKey) {
      return { ok: false as const, error: "Payment provider not configured. Contact support." };
    }

    const phone = normalizePhone(data.phone);
    if (!/^254[71]\d{8}$/.test(phone)) {
      return {
        ok: false as const,
        error: "Invalid Safaricom number. Use 07XXXXXXXX or 01XXXXXXXX.",
      };
    }

    const siteUrl = process.env.URL || process.env.DEPLOY_URL || "https://heistfx.netlify.app";
    const callbackUrl = `${siteUrl}/.netlify/functions/mpesa-callback`;
    const desc = `${data.description} (${data.reference})`.slice(0, 140);

    const commonBody = {
      phone,
      amount: data.amount,
      callback_url: callbackUrl,
      account_reference: data.reference,
      transaction_desc: desc,
    };

    const attempts: { url: string; headers: Record<string, string>; body: Record<string, unknown> }[] = [
      {
        url: "https://api.nestlink.co.ke/api/stk/push",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "Api-Key": apiKey,
          Authorization: `Bearer ${apiKey}`,
        },
        body: commonBody,
      },
      {
        url: "https://api.nestlink.co.ke/api/stk/push",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "Api-Secret": apiKey,
          Authorization: `Bearer ${apiKey}`,
        },
        body: { ...commonBody, load_response: true },
      },
      {
        url: "https://api.nestlink.co.ke/runPrompt",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "Api-Key": apiKey,
          "Api-Secret": apiKey,
          Authorization: `Bearer ${apiKey}`,
        },
        body: { ...commonBody, load_response: true },
      },
    ];

    const errors: string[] = [];

    for (const attempt of attempts) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);

        const res = await fetch(attempt.url, {
          method: "POST",
          headers: attempt.headers,
          body: JSON.stringify(attempt.body),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        const text = await res.text();
        let json: any;
        try {
          json = JSON.parse(text);
        } catch {
          errors.push(`Non-JSON response (${res.status})`);
          continue;
        }

        if (isSuccess(json, res.status)) {
          return {
            ok: true as const,
            message: getSuccessMessage(json),
            checkoutRequestId:
              json?.data?.CheckoutRequestID ||
              json?.CheckoutRequestID ||
              json?.checkout_request_id,
            mpesaRef: json?.data?.MpesaRef || json?.mpesa_ref,
          };
        }

        errors.push(getErrorMessage(json, text, res.status));
      } catch (e: any) {
        if (e.name === "AbortError") {
          errors.push("Request timed out");
        } else {
          errors.push(e.message || "Network error");
        }
      }
    }

    const meaningful = errors.find(
      (e) =>
        !e.includes("404") &&
        !e.includes("Not Found") &&
        !e.includes("timed out") &&
        !e.includes("Non-JSON") &&
        !e.includes("Network error"),
    );
    return {
      ok: false as const,
      error:
        meaningful ||
        errors[0] ||
        "Could not reach payment provider. Please pay to Till number and upload proof.",
    };
  });
