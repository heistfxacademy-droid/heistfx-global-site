import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { ensureAdminRole } from "@/lib/admin.functions";
import { Bot, Loader2 } from "lucide-react";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({ meta: [{ title: "Sign in — Heistfx Turbo Pro" }, { name: "robots", content: "noindex" }] }),
});

function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const adminFn = useServerFn(ensureAdminRole);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/my-orders" });
    });
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: fullName }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      const { data: u } = await supabase.auth.getUser();
      if (u.user) {
        const adminResult = await adminFn({ data: { userId: u.user.id, email: u.user.email || "" } });
        if (adminResult.isAdmin) {
          navigate({ to: "/admin" });
          return;
        }
        const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
        const isAdmin = roles?.some((r) => r.role === "admin");
        navigate({ to: isAdmin ? "/admin" : "/my-orders" });
      }
    } catch (e: any) {
      setError(e.message || "Authentication failed");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 font-bold text-xl mb-8">
          <span className="grid place-items-center w-10 h-10 rounded-xl bg-gradient-primary text-primary-foreground"><Bot className="w-5 h-5" /></span>
          Heistfx Turbo Pro
        </Link>
        <div className="bg-card border border-border rounded-2xl p-8">
          <div className="flex gap-1 p-1 bg-surface-2 rounded-xl mb-6">
            {(["signin", "signup"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`flex-1 rounded-lg py-2 text-sm font-semibold ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                {m === "signin" ? "Sign in" : "Sign up"}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name" required
                className="w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary" />
            )}
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required
              className="w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required minLength={6}
              className="w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary" />
            {error && <div className="text-sm text-red-400">{error}</div>}
            <button disabled={loading} className="w-full rounded-xl bg-primary text-primary-foreground py-3 font-semibold disabled:opacity-60 flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />} {mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>
          <p className="text-xs text-muted-foreground text-center mt-6">
            <Link to="/" className="hover:text-foreground">← Back to site</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
