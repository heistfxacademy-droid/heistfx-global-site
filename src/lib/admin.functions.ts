import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const ADMIN_EMAIL = "heistfxacademy@gmail.com";

export const ensureAdminRole = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({ userId: z.string(), email: z.string().email() }).parse(data)
  )
  .handler(async ({ data }) => {
    if (data.email.toLowerCase() !== ADMIN_EMAIL) {
      return { isAdmin: false };
    }

    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
      return { isAdmin: false, error: "Server configuration missing" };
    }

    const admin = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: existing } = await admin
      .from("user_roles")
      .select("id")
      .eq("user_id", data.userId)
      .eq("role", "admin")
      .maybeSingle();

    if (existing) {
      return { isAdmin: true };
    }

    const { error } = await admin.from("user_roles").insert({
      user_id: data.userId,
      role: "admin",
    });

    if (error) {
      return { isAdmin: false, error: error.message };
    }

    return { isAdmin: true };
  });
