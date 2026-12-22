import "server-only";

import { createClient } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

export async function requireRegistrationAdmin(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return { error: Response.json({ error: "authentication_required" }, { status: 401 }) } as const;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const adminClient = createSupabaseAdminClient();
  if (!url || !anonKey || !adminClient) {
    return { error: Response.json({ error: "admin_not_configured" }, { status: 503 }) } as const;
  }
  const authClient = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) {
    return { error: Response.json({ error: "authentication_required" }, { status: 401 }) } as const;
  }
  const { data: admin, error: adminError } = await authClient
    .from("registration_admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (adminError) {
    console.error("Registration administrator lookup failed", { code: adminError.code });
    return { error: Response.json({ error: "authorization_unavailable" }, { status: 503 }) } as const;
  }
  if (!admin) {
    return { error: Response.json({ error: "admin_access_required" }, { status: 403 }) } as const;
  }
  return { client: adminClient, userId: data.user.id } as const;
}
