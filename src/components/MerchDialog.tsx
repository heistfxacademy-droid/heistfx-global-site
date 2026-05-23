import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { PAYMENT_CONFIG } from "@/lib/payment-config";
import { sendNestlinkStk } from "@/lib/nestlink.functions";
import { X, Copy, Upload, Phone, ExternalLink, CheckCircle2, Loader2 } from "lucide-react";

const PRICE_KES = 3000;
const SIZES = ["S", "M", "L", "XL", "XXL"];

export function MerchDialog({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", address: "", size: "M", color: "Black" });
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [paymentRef, setPaymentRef] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [stkLoading, setStkLoading] = useState(false);
  const [stkMsg, setStkMsg] = useState("");
  const stkFn = useServerFn(sendNestlinkStk);

  async function triggerStk() {
    setStkMsg(""); setError("");
    if (!form.phone) { setError("Enter your phone first."); return; }
    setStkLoading(true);
    try {
      const r = await stkFn({ data: { phone: form.phone, amount: PRICE_KES, reference: `MERCH-${Date.now().toString().slice(-6)}`, description: `Heistglobal Hoodie ${form.size}` } });
      if (r.ok) setStkMsg("STK sent — check your phone and enter your M-Pesa PIN.");
      else setStkMsg(r.error || "Could not auto-send. Use the link below.");
    } catch (e: any) { setStkMsg(e?.message || "Could not auto-send. Use the link below."); }
    finally { setStkLoading(false); }
  }

  async function submit() {
    setError("");
    if (!form.full_name || !form.email || !form.phone || !form.address) { setError("Please fill in all delivery details."); return; }
    setSubmitting(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      const uid = u?.user?.id ?? null;
      let proof_url: string | null = null;
      if (proofFile && uid) {
        const path = `${uid}/${Date.now()}-${proofFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const up = await supabase.storage.from("payment-proofs").upload(path, proofFile);
        if (up.error) throw up.error;
        proof_url = up.data.path;
      }
      const { error: insErr } = await supabase.from("merch_orders").insert({
        user_id: uid, product: "hoodie", size: form.size, color: form.color,
        full_name: form.full_name, email: form.email, phone: form.phone, address: form.address,
        amount_kes: PRICE_KES, proof_url, admin_notes: paymentRef ? `M-Pesa ref: ${paymentRef}` : null,
      });
      if (insErr) throw insErr;
      setDone(true);
    } catch (e: any) { setError(e.message || "Failed"); }
    finally { setSubmitting(false); }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl my-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="font-bold text-lg">Order Hoodie — KES {PRICE_KES.toLocaleString()}</div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>
        {done ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="w-14 h-14 text-primary mx-auto" />
            <h3 className="mt-4 text-2xl font-bold">Order placed!</h3>
            <p className="mt-2 text-muted-foreground">We'll WhatsApp you to confirm delivery details.</p>
            <button onClick={onClose} className="mt-6 rounded-xl bg-primary text-primary-foreground px-6 py-2.5 font-semibold">Close</button>
          </div>
        ) : (
          <div className="p-6 space-y-3">
            {[
              { k: "full_name", label: "Full name", ph: "Your name" },
              { k: "email", label: "Email", ph: "you@example.com", type: "email" },
              { k: "phone", label: "Phone", ph: "07XXXXXXXX", type: "tel" },
              { k: "address", label: "Delivery address", ph: "Town, area, landmark" },
            ].map((f) => (
              <div key={f.k}>
                <label className="text-xs font-medium text-muted-foreground">{f.label}</label>
                <input type={f.type || "text"} value={(form as any)[f.k]}
                  onChange={(e) => setForm({ ...form, [f.k]: e.target.value })} placeholder={f.ph}
                  className="mt-1 w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary" />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Size</label>
                <select value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}
                  className="mt-1 w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm">
                  {SIZES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Color</label>
                <input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="mt-1 w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary" />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface-2 p-3 text-sm space-y-2">
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Pay to Till</span>
                <button onClick={() => navigator.clipboard.writeText(PAYMENT_CONFIG.mpesaTill)} className="font-mono font-bold flex items-center gap-1.5">{PAYMENT_CONFIG.mpesaTill} <Copy className="w-3.5 h-3.5" /></button>
              </div>
              <button onClick={triggerStk} disabled={stkLoading} className="flex items-center justify-center gap-2 w-full rounded-lg bg-primary text-primary-foreground py-2 font-semibold text-xs disabled:opacity-60">
                {stkLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Phone className="w-3.5 h-3.5" />} Send STK Push to my phone
              </button>
              {stkMsg && <p className="text-xs text-primary">{stkMsg}</p>}
              <a href={PAYMENT_CONFIG.nestlinkUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full rounded-lg border border-border py-2 font-semibold text-xs">
                Or open Nestlink page <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <input value={paymentRef} onChange={(e) => setPaymentRef(e.target.value)} placeholder="M-Pesa confirmation code"
              className="w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary" />
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><Upload className="w-3.5 h-3.5" /> Payment screenshot (optional)</label>
            <input type="file" accept="image/*" onChange={(e) => setProofFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground file:px-3 file:py-2 file:text-sm file:font-semibold" />
            {error && <div className="text-sm text-red-400">{error}</div>}
            <button onClick={submit} disabled={submitting} className="w-full rounded-xl bg-primary text-primary-foreground py-3 font-semibold disabled:opacity-60 flex items-center justify-center gap-2">
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />} Place order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
