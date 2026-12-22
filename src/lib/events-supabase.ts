import "server-only";

import { createClient } from "@supabase/supabase-js";

function getSupabaseConfiguration() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(
    /\/rest\/v1\/?$/,
    "",
  ).replace(/\/+$/, "");
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && anonKey ? { url, anonKey } : undefined;
}

export function createPublicSupabaseClient() {
  const configuration = getSupabaseConfiguration();
  if (!configuration) return null;

  return createClient(configuration.url, configuration.anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function requireEventAdmin(request: Request) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const configuration = getSupabaseConfiguration();

  if (!token || !configuration) {
    return {
      error: Response.json(
        { error: "admin_authentication_required" },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      ),
    } as const;
  }

  const client = createClient(configuration.url, configuration.anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: userData, error: userError } = await client.auth.getUser(token);

  if (userError || !userData.user) {
    return {
      error: Response.json(
        { error: "admin_authentication_required" },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      ),
    } as const;
  }

  const { data: admin, error: adminError } = await client
    .from("event_admins")
    .select("user_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (adminError) {
    console.error("Event administrator lookup failed", {
      code: adminError.code ?? "unknown",
    });
    return {
      error: Response.json(
        { error: "event_admin_authorization_unavailable" },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      ),
    } as const;
  }

  if (!admin) {
    return {
      error: Response.json(
        { error: "event_admin_access_required" },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      ),
    } as const;
  }

  return { client, userId: userData.user.id } as const;
}
