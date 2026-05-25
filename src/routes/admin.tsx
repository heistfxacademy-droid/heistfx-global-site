import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { Bot, Loader2, LogOut, CheckCircle2, Send, ShieldAlert, ExternalLink, RefreshCw, Eye, Users, UserPlus, Activity, Eye as EyeIcon, Briefcase } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: Admin,
  head: () => ({ meta: [{ title: "Admin — Heistfx Turbo Pro" }, { name: "robots", content: "noindex" }] }),
});

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400",
  paid: "bg-blue-500/20 text-blue-400",
  delivered: "bg-green-500/20 text-green-400",
  rejected: "bg-red-500/20 text-red-400",
};

function Admin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [tab, setTab] = useState<"ea" | "merch" | "managed" | "signups">("ea");
  const [orders, setOrders] = useState<any[]>([]);
  const [merch, setMerch] = useState<any[]>([]);
  const [managed, setManaged] = useState<any[]>([]);
  const [signups, setSignups] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalVisits: 0, visits24h: 0, uniqueVisitors: 0, signups: 0, activeUsers24h: 0 });
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  async function load() {
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const [eaRes, mRes, mgmtRes, vTotal, v24, vUniq, signupsRes, active24] = await Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("merch_orders").select("*").order("created_at", { ascending: false }),
      supabase.from("managed_accounts").select("*").order("created_at", { ascending: false }),
      supabase.from("page_views").select("*", { count: "exact", head: true }),
      supabase.from("page_views").select("*", { count: "exact", head: true }).gte("created_at", since24h),
      supabase.from("page_views").select("session_id"),
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("page_views").select("session_id").gte("created_at", since24h),
    ]);
    setOrders(eaRes.data || []);
    setMerch(mRes.data || []);
    setManaged(mgmtRes.data || []);
    setSignups(signupsRes.data || []);
    const uniqueAll = new Set((vUniq.data || []).map((r: any) => r.session_id).filter(Boolean)).size;
    const uniqueActive = new Set((active24.data || []).map((r: any) => r.session_id).filter(Boolean)).size;
    setStats({
      totalVisits: vTotal.count || 0,
      visits24h: v24.count || 0,
      uniqueVisitors: uniqueAll,
      signups: signupsRes.data?.length || 0,
      activeUsers24h: uniqueActive,
    });
  }

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) { navigate({ to: "/login" }); return; }
      setEmail(u.user.email || "");

      const adminResult = await adminFn({ data: { userId: u.user.id, email: u.user.email || "" } });
      setIsAdmin(adminResult.isAdmin);
      if (adminResult.isAdmin) await load();
      setLoading(false);
    })();
  }, [navigate]);

  async function viewProof(path: string) {
    const { data } = await supabase.storage.from("payment-proofs").createSignedUrl(path, 300);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  }

  async function updateOrder(id: string, patch: any) {
    const { error } = await supabase.from("orders").update(patch).eq("id", id);
    if (error) { alert(error.message); return; }
    await load();
  }
  async function updateMerch(id: string, patch: any) {
    const { error } = await supabase.from("merch_orders").update(patch).eq("id", id);
    if (error) { alert(error.message); return; }
    await load();
  }
  async function updateManaged(id: string, patch: any) {
    const { error } = await supabase.from("managed_accounts").update(patch).eq("id", id);
    if (error) { alert(error.message); return; }
    await load();
  }

  async function signOut() { await supabase.auth.signOut(); navigate({ to: "/" }); }

  const filteredOrders = orders.filter((o) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return [o.full_name, o.email, o.mpesa_phone, o.mt5_account, o.payment_ref, o.plan, o.status].some((v) => v?.toLowerCase?.()?.includes(s));
  });
  const filteredMerch = merch.filter((o) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return [o.full_name, o.email, o.phone, o.address, o.product, o.status].some((v) => v?.toLowerCase?.()?.includes(s));
  });
  const filteredUsers = users.filter((u) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return [u.full_name, u.email, u.phone].some((v) => v?.toLowerCase?.()?.includes(s));
  });

  if (loading) return <div className="min-h-screen bg-background grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-primary" /></div>;

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background grid place-items-center px-4">
        <div className="text-center max-w-md">
          <ShieldAlert className="w-12 h-12 text-red-400 mx-auto" />
          <h1 className="mt-4 text-2xl font-bold">Access denied</h1>
          <p className="mt-2 text-muted-foreground">You're signed in as <strong>{email}</strong> but this account isn't an admin.</p>
          <Link to="/" className="mt-6 inline-flex rounded-xl bg-primary text-primary-foreground px-5 py-2.5 font-semibold">Back to site</Link>
        </div>
      </div>
    );
  }

  const orderStats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === "pending").length,
    paidOrders: orders.filter((o) => o.status === "paid").length,
    deliveredOrders: orders.filter((o) => o.status === "delivered").length,
    totalMerch: merch.length,
    totalUsers: users.length,
    totalRevenue: orders.filter((o) => o.status === "paid" || o.status === "delivered").reduce((s, o) => s + (o.amount_usd || 0), 0),
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2 font-bold"><span className="grid place-items-center w-9 h-9 rounded-xl bg-gradient-primary text-primary-foreground"><Bot className="w-4 h-4" /></span> Admin Dashboard</Link>
          <div className="flex items-center gap-3 text-sm">
            <button onClick={load} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 hover:bg-surface-2"><RefreshCw className="w-3.5 h-3.5" /> Refresh</button>
            <span className="text-muted-foreground hidden sm:inline">{email}</span>
            <button onClick={signOut} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 hover:bg-surface-2"><LogOut className="w-3.5 h-3.5" /> Sign out</button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
          <StatCard icon={<Eye className="w-4 h-4" />} label="Total visits" value={stats.totalVisits} />
          <StatCard icon={<Activity className="w-4 h-4" />} label="Visits (24h)" value={stats.visits24h} />
          <StatCard icon={<Users className="w-4 h-4" />} label="Unique visitors" value={stats.uniqueVisitors} />
          <StatCard icon={<UserPlus className="w-4 h-4" />} label="Signups" value={stats.signups} />
          <StatCard icon={<Activity className="w-4 h-4" />} label="Active (24h)" value={stats.activeUsers24h} />
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          <button onClick={() => setTab("ea")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === "ea" ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground"}`}>EA Orders ({orders.length})</button>
          <button onClick={() => setTab("merch")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === "merch" ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground"}`}>Merch Orders ({merch.length})</button>
          <button onClick={() => setTab("managed")} className={`rounded-lg px-4 py-2 text-sm font-semibold flex items-center gap-1.5 ${tab === "managed" ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground"}`}><Briefcase className="w-3.5 h-3.5" /> Managed Accounts ({managed.length})</button>
          <button onClick={() => setTab("signups")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === "signups" ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground"}`}>Signups ({signups.length})</button>
        </div>

        {tab === "ea" ? (
          <div className="space-y-3">
            {filteredOrders.length === 0 && <p className="text-muted-foreground text-center py-10">{search ? "No matching EA orders." : "No EA orders yet."}</p>}
            {filteredOrders.map((o) => (
              <div key={o.id} className="bg-card border border-border rounded-xl p-5">
                <div className="flex flex-wrap items-start gap-4">
                  <div className="flex-1 min-w-[250px]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold capitalize">{o.plan}</span>
                      <span className="text-primary font-bold">${o.amount_usd}</span>
                      <span className="text-xs text-muted-foreground">≈ KES {Number(o.amount_kes).toLocaleString()}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${STATUS_COLORS[o.status] || ""}`}>{o.status}</span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-surface-2 uppercase">{o.payment_method}</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1 mt-3 text-sm">
                      <div><span className="text-muted-foreground">Name:</span> {o.full_name}</div>
                      <div><span className="text-muted-foreground">Email:</span> {o.email}</div>
                      <div><span className="text-muted-foreground">Phone:</span> {o.mpesa_phone || "—"}</div>
                      <div><span className="text-muted-foreground">MT5:</span> <span className="font-mono">{o.mt5_account}</span></div>
                      <div><span className="text-muted-foreground">Ref:</span> <span className="font-mono">{o.payment_ref || "—"}</span></div>
                      <div><span className="text-muted-foreground">Date:</span> {new Date(o.created_at).toLocaleString()}</div>
                    </div>
                    {o.ea_sent_at && <div className="text-xs text-green-400 mt-2">EA sent {new Date(o.ea_sent_at).toLocaleString()}</div>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border">
                  {o.proof_url && <button onClick={() => viewProof(o.proof_url)} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"><ExternalLink className="w-3.5 h-3.5" /> View proof</button>}
                  {o.status !== "paid" && o.status !== "delivered" && (
                    <button onClick={() => updateOrder(o.id, { status: "paid" })} className="rounded-lg bg-blue-500/20 text-blue-300 px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Approve payment</button>
                  )}
                  {o.status !== "delivered" && (
                    <button onClick={() => updateOrder(o.id, { status: "delivered", ea_sent_at: new Date().toISOString() })} className="rounded-lg bg-green-500/20 text-green-300 px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"><Send className="w-3.5 h-3.5" /> Mark EA sent</button>
                  )}
                  {o.status !== "rejected" && (
                    <button onClick={() => { if (confirm("Reject this order?")) updateOrder(o.id, { status: "rejected" }); }} className="rounded-lg bg-red-500/20 text-red-300 px-3 py-1.5 text-xs font-semibold">Reject</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : tab === "merch" ? (
          <div className="space-y-3">
            {filteredMerch.length === 0 && <p className="text-muted-foreground text-center py-10">{search ? "No matching merch orders." : "No merch orders yet."}</p>}
            {filteredMerch.map((o) => (
              <div key={o.id} className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold capitalize">{o.product}</span>
                  <span className="text-primary font-bold">KES {Number(o.amount_kes).toLocaleString()}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${STATUS_COLORS[o.status] || ""}`}>{o.status}</span>
                  <span className="text-xs bg-surface-2 px-2 py-0.5 rounded">{o.size} · {o.color}</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1 mt-3 text-sm">
                  <div><span className="text-muted-foreground">Name:</span> {o.full_name}</div>
                  <div><span className="text-muted-foreground">Phone:</span> {o.phone}</div>
                  <div><span className="text-muted-foreground">Email:</span> {o.email}</div>
                  <div className="md:col-span-2"><span className="text-muted-foreground">Address:</span> {o.address}</div>
                  <div><span className="text-muted-foreground">Date:</span> {new Date(o.created_at).toLocaleString()}</div>
                  {o.admin_notes && <div className="md:col-span-3"><span className="text-muted-foreground">Notes:</span> {o.admin_notes}</div>}
                </div>
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border">
                  {o.proof_url && <button onClick={() => viewProof(o.proof_url)} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"><ExternalLink className="w-3.5 h-3.5" /> View proof</button>}
                  {o.status !== "paid" && o.status !== "delivered" && <button onClick={() => updateMerch(o.id, { status: "paid" })} className="rounded-lg bg-blue-500/20 text-blue-300 px-3 py-1.5 text-xs font-semibold">Confirm payment</button>}
                  {o.status !== "delivered" && <button onClick={() => updateMerch(o.id, { status: "delivered" })} className="rounded-lg bg-green-500/20 text-green-300 px-3 py-1.5 text-xs font-semibold">Mark delivered</button>}
                </div>
              </div>
            ))}
          </div>
        ) : tab === "managed" ? (
          <div className="space-y-3">
            {managed.length === 0 && <p className="text-muted-foreground text-center py-10">No managed-account requests yet.</p>}
            {managed.map((m) => {
              const show = !!revealed[m.id];
              return (
                <div key={m.id} className="bg-card border border-border rounded-xl p-5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold">{m.full_name}</span>
                    <span className="text-primary font-bold">${m.service_fee_usd} fee</span>
                    <span className="text-xs text-muted-foreground">Deposit ${Number(m.initial_deposit_usd).toLocaleString()}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${STATUS_COLORS[m.status] || ""}`}>{m.status}</span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-surface-2 uppercase">{m.payment_method}</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1 mt-3 text-sm">
                    <div><span className="text-muted-foreground">Email:</span> {m.email}</div>
                    <div><span className="text-muted-foreground">Phone:</span> {m.phone}</div>
                    <div><span className="text-muted-foreground">Broker:</span> {m.broker}</div>
                    <div><span className="text-muted-foreground">MT5 login:</span> <span className="font-mono">{m.mt5_account}</span></div>
                    <div><span className="text-muted-foreground">Server:</span> <span className="font-mono">{m.mt5_server}</span></div>
                    <div><span className="text-muted-foreground">Date:</span> {new Date(m.created_at).toLocaleString()}</div>
                    <div className="md:col-span-3 flex items-center gap-2">
                      <span className="text-muted-foreground">Password:</span>
                      <span className="font-mono">{show ? m.mt5_password : "••••••••"}</span>
                      <button onClick={() => setRevealed((r) => ({ ...r, [m.id]: !r[m.id] }))} className="text-xs text-primary inline-flex items-center gap-1"><EyeIcon className="w-3.5 h-3.5" /> {show ? "Hide" : "Reveal"}</button>
                      {show && <button onClick={() => navigator.clipboard.writeText(m.mt5_password)} className="text-xs text-muted-foreground underline">Copy</button>}
                    </div>
                    {m.payment_ref && <div className="md:col-span-3"><span className="text-muted-foreground">Payment ref:</span> <span className="font-mono">{m.payment_ref}</span></div>}
                    {m.approved_at && <div className="md:col-span-3 text-xs text-green-400">✓ Approved {new Date(m.approved_at).toLocaleString()}</div>}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border">
                    {m.proof_url && <button onClick={() => viewProof(m.proof_url)} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"><ExternalLink className="w-3.5 h-3.5" /> View proof</button>}
                    {m.status !== "paid" && m.status !== "active" && (
                      <button onClick={() => updateManaged(m.id, { status: "paid" })} className="rounded-lg bg-blue-500/20 text-blue-300 px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Confirm payment</button>
                    )}
                    {m.status !== "active" && (
                      <button onClick={() => updateManaged(m.id, { status: "active", approved_at: new Date().toISOString() })} className="rounded-lg bg-green-500/20 text-green-300 px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"><Send className="w-3.5 h-3.5" /> Approve & start trading</button>
                    )}
                    {m.status !== "rejected" && (
                      <button onClick={() => { if (confirm("Reject this request?")) updateManaged(m.id, { status: "rejected" }); }} className="rounded-lg bg-red-500/20 text-red-300 px-3 py-1.5 text-xs font-semibold">Reject</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {signups.length === 0 && <p className="text-muted-foreground text-center py-10">No signups yet.</p>}
            {signups.map((s) => (
              <div key={s.id} className="bg-card border border-border rounded-xl p-5 flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <span className="font-bold text-sm">{s.full_name || s.email || "Unnamed user"}</span>
                  <span className="text-xs text-muted-foreground">{s.email || "—"}</span>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{new Date(s.created_at).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="flex items-center gap-2 text-muted-foreground text-xs font-semibold uppercase tracking-wide">{icon} {label}</div>
      <div className="mt-2 text-2xl font-bold">{value.toLocaleString()}</div>
    </div>
  );
}
