import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { PAYMENT_CONFIG } from "@/lib/payment-config";
import { sendNestlinkStk } from "@/lib/nestlink.functions";
import { fetchUsdToKesRate } from "@/lib/rates";
import { X, Copy, Upload, Phone, CheckCircle2, Loader2, ShieldAlert } from "lucide-react";

type Method = "mpesa" | "usdt";
const SERVICE_FEE_USD = 19;
const MIN_DEPOSIT_USD = 200;

export function AccountManagementDialog({ onClose }: { onClose: () => void }) {
  const [usdToKes, setUsdToKes] = useState(PAYMENT_CONFIG.fallbackUsdToKes);
  const [rateSource, setRateSource] = useState<"live" | "fallback">("fallback");
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [step, setStep] = useState<"details" | "pay" | "done">("details");
  const [method, setMethod] = useState<Method>("mpesa");
  const [acceptRisk, setAcceptRisk] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    broker: "",
    mt5_account: "",
    mt5_password: "",
    mt5_server: "",
    initial_deposit_usd: String(MIN_DEPOSIT_USD),
  });
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [paymentRef, setPaymentRef] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [stkLoading, setStkLoading] = useState(false);
  const [stkMsg, setStkMsg] = useState("");
  const stkFn = useServerFn(sendNestlinkStk);
  const amountKes = Math.round(SERVICE_FEE_USD * usdToKes);

  useEffect(() => {
    fetchUsdToKesRate().then((r) => { setUsdToKes(r.rate); setRateSource(r.source); });
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email || "" });
        setForm((f) => ({ ...f, email: data.user!.email || "" }));
      }
      setCheckingAuth(false);
    });
  }, []);

  async function triggerStk() {
    setStkMsg(""); setError("");
    if (!form.phone) { setError("Enter your M-Pesa phone first."); return; }
    setStkLoading(true);
    try {
      const r = await stkFn({ data: { phone: form.phone, amount: amountKes, reference: `MGMT-${Date.now().toString().slice(-6)}`, description: `Heistfx Account Management Fee` } });
      if (r.ok) setStkMsg("STK sent — check your phone and enter your M-Pesa PIN.");
      else setStkMsg(r.error || "STK push failed. Use the Till number below, switch to USDT (TRC20), or contact support.");
    } catch (e: any) {
      setStkMsg(e?.message || "STK push failed. Use the Till number below, switch to USDT (TRC20), or contact support.");
    } finally { setStkLoading(false); }
  }

  if (checkingAuth) return <Backdrop onClose={onClose}><div className="p-10 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></div></Backdrop>;

  if (!user) {
    return (
      <Backdrop onClose={onClose}>
        <div className="p-8 text-center">
          <h3 className="text-xl font-bold">Sign in to continue</h3>
          <p className="mt-2 text-sm text-muted-foreground">Create an account to submit your managed-account request securely.</p>
          <a href={`/login?next=/`} className="mt-6 inline-flex rounded-xl bg-primary text-primary-foreground px-6 py-3 font-semibold">Sign in / Sign up</a>
        </div>
      </Backdrop>
    );
  }

  function validateDetails(): string | null {
    if (!form.full_name || !form.email || !form.phone || !form.broker || !form.mt5_account || !form.mt5_password || !form.mt5_server) {
      return "Please fill in all account details.";
    }
    const dep = Number(form.initial_deposit_usd);
    if (!Number.isFinite(dep) || dep < MIN_DEPOSIT_USD) return `Minimum deposit is $${MIN_DEPOSIT_USD} USD.`;
    if (!acceptRisk) return "You must accept the risk disclaimer before continuing.";
    return null;
  }

  async function submitOrder() {
    setError("");
    setSubmitting(true);
    try {
      let proof_url: string | null = null;
      if (proofFile) {
        const path = `${user!.id}/${Date.now()}-${proofFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const up = await supabase.storage.from("payment-proofs").upload(path, proofFile, { upsert: false });
        if (up.error) throw up.error;
        proof_url = up.data.path;
      }
      const { error: insErr } = await supabase.from("managed_accounts").insert({
        user_id: user!.id,
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        broker: form.broker,
        mt5_account: form.mt5_account,
        mt5_password: form.mt5_password,
        mt5_server: form.mt5_server,
        initial_deposit_usd: Number(form.initial_deposit_usd),
        service_fee_usd: SERVICE_FEE_USD,
        amount_kes: amountKes,
        payment_method: method,
        payment_ref: paymentRef || null,
        proof_url,
        status: proof_url || paymentRef ? "paid" : "pending",
      });
      if (insErr) throw insErr;
      setStep("done");
    } catch (e: any) {
      setError(e.message || "Failed to submit request");
    } finally { setSubmitting(false); }
  }

  return (
    <Backdrop onClose={onClose}>
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Account Management</div>
          <div className="font-bold text-lg">One-time service fee — ${SERVICE_FEE_USD} (KES {amountKes.toLocaleString()})</div>
          <div className="text-xs text-muted-foreground">Min deposit ${MIN_DEPOSIT_USD} · 50/50 profit split · daily withdrawals · {rateSource} rate</div>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
      </div>

      {step === "done" ? (
        <div className="p-8 text-center">
          <CheckCircle2 className="w-14 h-14 text-primary mx-auto" />
          <h3 className="mt-4 text-2xl font-bold">Request submitted!</h3>
          <p className="mt-2 text-muted-foreground">We've received your account management request. Once payment is confirmed, we'll log in and start trading. Updates will be sent to <strong>{form.email}</strong>.</p>
          <div className="mt-6 flex gap-3 justify-center">
            <a href={PAYMENT_CONFIG.whatsapp} target="_blank" rel="noreferrer" className="rounded-xl bg-primary text-primary-foreground px-5 py-2.5 font-semibold">Message us</a>
          </div>
        </div>
      ) : step === "details" ? (
        <div className="p-6 space-y-4">
          <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-xs text-amber-200 flex gap-3">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-amber-100">Risk Disclaimer</strong>
              <p className="mt-1 leading-relaxed">
                Trading is risky. Profits are <strong>not guaranteed</strong>. We do not control the markets and on a bad day in the office your account can lose money. <strong>No refunds or compensation</strong> will be issued for losses incurred while trading. The service fee is non-refundable.
              </p>
              <ul className="mt-2 list-disc list-inside space-y-0.5">
                <li>Minimum deposit: ${MIN_DEPOSIT_USD} USD on your MT5 account</li>
                <li>Profit split: 50/50 between you and Heist Global</li>
                <li>Withdrawals: daily on any profits made</li>
                <li>One-time service fee: ${SERVICE_FEE_USD} (non-refundable)</li>
              </ul>
            </div>
          </div>

          {[
            { k: "full_name", label: "Full name", ph: "John Doe" },
            { k: "email", label: "Email", ph: "you@example.com", type: "email" },
            { k: "phone", label: "Phone (M-Pesa number)", ph: "07XXXXXXXX", type: "tel" },
            { k: "broker", label: "Broker name", ph: "e.g. JustMarkets, Exness" },
            { k: "mt5_server", label: "MT5 server", ph: "e.g. JustMarkets-Live" },
            { k: "mt5_account", label: "MT5 account number (login)", ph: "e.g. 87654321" },
            { k: "mt5_password", label: "MT5 password", ph: "Trading account password", type: "password" },
            { k: "initial_deposit_usd", label: `Initial deposit (USD, min ${MIN_DEPOSIT_USD})`, ph: "200", type: "number" },
          ].map((f) => (
            <div key={f.k}>
              <label className="text-xs font-medium text-muted-foreground">{f.label}</label>
              <input type={f.type || "text"} value={(form as any)[f.k]} placeholder={f.ph}
                onChange={(e) => setForm({ ...form, [f.k]: e.target.value })}
                className="mt-1 w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary" />
            </div>
          ))}

          <label className="flex items-start gap-2 text-xs text-muted-foreground cursor-pointer">
            <input type="checkbox" checked={acceptRisk} onChange={(e) => setAcceptRisk(e.target.checked)} className="mt-0.5" />
            <span>I understand trading is risky, profits are not guaranteed, and <strong>no refunds or compensation</strong> will be made for any losses incurred in the market.</span>
          </label>

          {error && <div className="text-sm text-red-400">{error}</div>}
          <button onClick={() => { const v = validateDetails(); if (v) { setError(v); return; } setError(""); setStep("pay"); }}
            className="w-full rounded-xl bg-primary text-primary-foreground py-3 font-semibold">Continue to payment</button>
        </div>
      ) : (
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-surface-2 p-1">
            <button onClick={() => setMethod("mpesa")} className={`rounded-lg py-2 text-sm font-semibold ${method === "mpesa" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>M-Pesa STK Push</button>
            <button onClick={() => setMethod("usdt")} className={`rounded-lg py-2 text-sm font-semibold ${method === "usdt" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>USDT (TRC20)</button>
          </div>

          {method === "mpesa" ? (
            <div className="space-y-3 text-sm">
              <div className="rounded-xl border border-border bg-surface-2 p-4 space-y-2">
                <div className="flex justify-between"><span className="text-muted-foreground">Service fee</span><strong>KES {amountKes.toLocaleString()}</strong></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Rate</span><span>1 USD = KES {usdToKes.toFixed(2)}</span></div>
                <div className="flex justify-between items-center"><span className="text-muted-foreground">M-Pesa Till</span>
                  <button onClick={() => navigator.clipboard.writeText(PAYMENT_CONFIG.mpesaTill)} className="font-mono font-bold flex items-center gap-1.5">{PAYMENT_CONFIG.mpesaTill} <Copy className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <button onClick={triggerStk} disabled={stkLoading}
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-primary text-primary-foreground py-3 font-semibold disabled:opacity-60">
                {stkLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Phone className="w-4 h-4" />}
                Send STK Push to {form.phone || "my phone"}
              </button>
              {stkMsg && (
                <div className={`text-xs rounded-lg px-3 py-2 ${stkMsg.toLowerCase().includes("sent") ? "text-green-400 bg-green-400/10" : "text-amber-400 bg-amber-400/10 border border-amber-400/20"}`}>
                  {stkMsg}
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-muted-foreground">M-Pesa confirmation code (optional)</label>
                <input value={paymentRef} onChange={(e) => setPaymentRef(e.target.value)} placeholder="e.g. SI9X..."
                  className="mt-1 w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary" />
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              <div className="rounded-xl border border-border bg-surface-2 p-4 space-y-2">
                <div className="flex justify-between"><span className="text-muted-foreground">Service fee</span><strong>{SERVICE_FEE_USD} USDT</strong></div>
                <div className="flex justify-between items-center gap-3"><span className="text-muted-foreground">Wallet (TRC20)</span>
                  <button onClick={() => navigator.clipboard.writeText(PAYMENT_CONFIG.trc20Wallet)} className="font-mono text-xs font-bold flex items-center gap-1.5 break-all">{PAYMENT_CONFIG.trc20Wallet} <Copy className="w-3.5 h-3.5 shrink-0" /></button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Send exactly {SERVICE_FEE_USD} USDT on the TRON (TRC20) network only.</p>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Phone number (for contact)</label>
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="07XXXXXXXX"
                  className="mt-1 w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Transaction hash</label>
                <input value={paymentRef} onChange={(e) => setPaymentRef(e.target.value)} placeholder="TRC20 tx hash"
                  className="mt-1 w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-primary" />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><Upload className="w-3.5 h-3.5" /> Upload payment screenshot</label>
            <input type="file" accept="image/*" onChange={(e) => setProofFile(e.target.files?.[0] || null)}
              className="mt-1 w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground file:px-3 file:py-2 file:text-sm file:font-semibold" />
            {proofFile && <p className="mt-1 text-xs text-primary">✓ {proofFile.name}</p>}
          </div>

          {error && <div className="text-sm text-red-400">{error}</div>}
          <div className="flex gap-2">
            <button onClick={() => setStep("details")} className="rounded-xl border border-border px-4 py-3 text-sm font-semibold">Back</button>
            <button onClick={submitOrder} disabled={submitting} className="flex-1 rounded-xl bg-primary text-primary-foreground py-3 font-semibold disabled:opacity-60 flex items-center justify-center gap-2">
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />} Submit request
            </button>
          </div>
        </div>
      )}
    </Backdrop>
  );
}

function Backdrop({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl my-8" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
