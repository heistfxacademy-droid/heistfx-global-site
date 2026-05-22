import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Bot, Loader2, LogOut } from "lucide-react";

export const Route = createFileRoute("/my-orders")({
  component: MyOrders,
  head: () => ({ meta: [{ title: "My Orders — Heistfx Turbo Pro" }, { name: "robots", content: "noindex" }] }),
});

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400",
  paid: "bg-blue-500/20 text-blue-400",
  delivered: "bg-green-500/20 text-green-400",
  rejected: "bg-red-500/20 text-red-400",
};

function MyOrders() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [email, setEmail] = useState("");

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) { navigate({ to: "/login" }); return; }
      setEmail(u.user.email || "");
      const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
      setOrders(data || []);
      setLoading(false);
    })();
  }, [navigate]);

  async function signOut() { await supabase.auth.signOut(); navigate({ to: "/" }); }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2 font-bold"><span className="grid place-items-center w-9 h-9 rounded-xl bg-gradient-primary text-primary-foreground"><Bot className="w-4 h-4" /></span> Heistfx Turbo Pro</Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted-foreground hidden sm:inline">{email}</span>
            <button onClick={signOut} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 hover:bg-surface-2"><LogOut className="w-3.5 h-3.5" /> Sign out</button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold">My Orders</h1>
        <p className="text-muted-foreground mt-1">Track payment & EA delivery status.</p>

        {loading ? <div className="mt-10 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></div>
          : orders.length === 0 ? (
            <div className="mt-10 text-center bg-card border border-border rounded-2xl p-10">
              <p className="text-muted-foreground">No orders yet.</p>
              <Link to="/" className="mt-4 inline-flex rounded-xl bg-primary text-primary-foreground px-5 py-2.5 font-semibold">Browse plans</Link>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="bg-card border border-border rounded-xl p-5 flex flex-wrap items-center gap-4">
                  <div className="flex-1 min-w-[200px]">
                    <div className="font-semibold capitalize">{o.plan} — ${o.amount_usd}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">MT5: {o.mt5_account} · {o.payment_method.toUpperCase()} · {new Date(o.created_at).toLocaleString()}</div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${STATUS_COLORS[o.status] || ""}`}>{o.status}</span>
                  {o.ea_sent_at && <span className="text-xs text-green-400">EA sent {new Date(o.ea_sent_at).toLocaleDateString()}</span>}
                </div>
              ))}
            </div>
          )}
      </main>
    </div>
  );
}
