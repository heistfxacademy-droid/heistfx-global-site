import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { ensureAdminRole } from "@/lib/admin.functions";
import { Bot, Loader2, LogOut, CheckCircle2, Send, ShieldAlert, ExternalLink, RefreshCw, Users, Package, ShoppingBag, Search } from "lucide-react";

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
  const [tab, setTab] = useState<"ea" | "merch" | "users">("ea");
  const [orders, setOrders] = useState<any[]>([]);
  const [merch, setMerch] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const adminFn = useServerFn(ensureAdminRole);

  async function load() {
    const [eaRes, mRes, uRes] = await Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("merch_orders").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
    ]);
    setOrders(eaRes.data || []);
    setMerch(mRes.data || []);
    setUsers(uRes.data || []);
  }

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) { navigate({ to: "/login" }); return; }
      setEmail(u.user.email || "");

      const adminResult = await adminFn({ data: { userId: u.user.id, email: u.user.email || "" } });
      if (adminResult.isAdmin) {
        setIsAdmin(true);
        await load();
        setLoading(false);
        return;
      }

      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
      const admin = roles?.some((r) => r.role === "admin") || false;
      setIsAdmin(admin);
      if (admin) await load();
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

  const stats = {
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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="text-2xl font-bold text-gradient">{stats.totalOrders}</div>
            <div className="text-xs text-muted-foreground mt-1">Total EA Orders</div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="text-2xl font-bold text-yellow-400">{stats.pendingOrders}</div>
            <div className="text-xs text-muted-foreground mt-1">Pending</div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="text-2xl font-bold text-green-400">{stats.deliveredOrders}</div>
            <div className="text-xs text-muted-foreground mt-1">Delivered</div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="text-2xl font-bold text-primary">{stats.totalUsers}</div>
            <div className="text-xs text-muted-foreground mt-1">Registered Users</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex gap-2">
            <button onClick={() => setTab("ea")} className={`rounded-lg px-4 py-2 text-sm font-semibold flex items-center gap-1.5 ${tab === "ea" ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground"}`}>
              <Package className="w-3.5 h-3.5" /> EA Orders ({orders.length})
            </button>
            <button onClick={() => setTab("merch")} className={`rounded-lg px-4 py-2 text-sm font-semibold flex items-center gap-1.5 ${tab === "merch" ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground"}`}>
              <ShoppingBag className="w-3.5 h-3.5" /> Merch Orders ({merch.length})
            </button>
            <button onClick={() => setTab("users")} className={`rounded-lg px-4 py-2 text-sm font-semibold flex items-center gap-1.5 ${tab === "users" ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground"}`}>
              <Users className="w-3.5 h-3.5" /> Users ({users.length})
            </button>
          </div>
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search orders, users..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-2 border border-border text-sm focus:outline-none focus:border-primary" />
            </div>
          </div>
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
        ) : (
          <div className="space-y-3">
            {filteredUsers.length === 0 && <p className="text-muted-foreground text-center py-10">{search ? "No matching users." : "No registered users yet."}</p>}
            {filteredUsers.map((u) => {
              const userOrders = orders.filter((o) => o.user_id === u.user_id);
              const userMerch = merch.filter((o) => o.user_id === u.user_id);
              return (
                <div key={u.id} className="bg-card border border-border rounded-xl p-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="grid place-items-center w-10 h-10 rounded-full bg-primary/15 text-primary font-bold text-sm">
                      {(u.full_name || u.email || "?").charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-[200px]">
                      <div className="font-bold">{u.full_name || "No name"}</div>
                      <div className="text-sm text-muted-foreground">{u.email || "No email"}</div>
                    </div>
                    <div className="flex gap-3 text-xs">
                      {userOrders.length > 0 && (
                        <span className="px-2 py-1 rounded-lg bg-primary/15 text-primary font-semibold">
                          {userOrders.length} EA order{userOrders.length !== 1 ? "s" : ""}
                        </span>
                      )}
                      {userMerch.length > 0 && (
                        <span className="px-2 py-1 rounded-lg bg-primary/15 text-primary font-semibold">
                          {userMerch.length} merch order{userMerch.length !== 1 ? "s" : ""}
                        </span>
                      )}
                      {userOrders.length === 0 && userMerch.length === 0 && (
                        <span className="px-2 py-1 rounded-lg bg-surface-2 text-muted-foreground font-semibold">No orders</span>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-1 mt-3 text-sm">
                    <div><span className="text-muted-foreground">Phone:</span> {u.phone || "—"}</div>
                    <div><span className="text-muted-foreground">Joined:</span> {new Date(u.created_at).toLocaleDateString()}</div>
                    <div><span className="text-muted-foreground">Total spent:</span> ${userOrders.reduce((s: number, o: any) => s + (o.amount_usd || 0), 0)}</div>
                    <div><span className="text-muted-foreground">Status:</span> {userOrders.some((o: any) => o.status === "delivered") ? <span className="text-green-400">Active customer</span> : userOrders.length > 0 ? <span className="text-yellow-400">Has orders</span> : <span className="text-muted-foreground">Browsing</span>}</div>
                  </div>
                  {userOrders.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="text-xs text-muted-foreground mb-2">Order history:</div>
                      <div className="flex flex-wrap gap-2">
                        {userOrders.map((o: any) => (
                          <span key={o.id} className={`px-2 py-1 rounded text-xs font-semibold ${STATUS_COLORS[o.status] || ""}`}>
                            {o.plan} ${o.amount_usd} — {o.status}
                          </span>
                        ))}
                        {userMerch.map((o: any) => (
                          <span key={o.id} className={`px-2 py-1 rounded text-xs font-semibold ${STATUS_COLORS[o.status] || ""}`}>
                            {o.product} KES {o.amount_kes} — {o.status}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
