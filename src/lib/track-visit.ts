import { supabase } from "@/integrations/supabase/client";

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let sid = localStorage.getItem("hf_sid");
  if (!sid) {
    sid = crypto.randomUUID();
    localStorage.setItem("hf_sid", sid);
  }
  return sid;
}

let lastPath = "";
export async function trackVisit(path: string) {
  if (typeof window === "undefined") return;
  if (path === lastPath) return;
  lastPath = path;
  try {
    const { data: u } = await supabase.auth.getUser();
    await supabase.from("page_views").insert({
      path,
      user_id: u.user?.id ?? null,
      session_id: getSessionId(),
      user_agent: navigator.userAgent,
      referrer: document.referrer || null,
    });
  } catch (e) {
    // silent
  }
}
