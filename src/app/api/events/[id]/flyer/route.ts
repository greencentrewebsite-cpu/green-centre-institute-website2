import { createPublicSupabaseClient } from "@/lib/events-supabase";

const noStoreHeaders = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
const mimeTypes: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};
type FlyerRouteContext = { params: Promise<{ id: string }> };

function jsonResponse(body: unknown, status: number) {
  return Response.json(body, { status, headers: noStoreHeaders });
}

export async function GET(
  _request: Request,
  context: FlyerRouteContext,
) {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return jsonResponse({ error: "events_database_not_configured" }, 503);
  }

  const { id } = await context.params;
  const { data: event, error } = await supabase
    .from("events")
    .select("flyer_path")
    .eq("id", id)
    .in("status", ["published", "ongoing", "completed"])
    .maybeSingle();

  if (error) {
    console.error("Published event flyer lookup failed", {
      code: error.code ?? "unknown",
    });
    return jsonResponse({ error: "event_flyer_unavailable" }, 503);
  }
  if (!event?.flyer_path) {
    return jsonResponse({ error: "event_flyer_not_found" }, 404);
  }

  const { data: file, error: downloadError } = await supabase.storage
    .from("event-flyers")
    .download(event.flyer_path);
  if (downloadError) {
    console.error("Published event flyer download failed", {
      code: downloadError.name ?? "unknown",
    });
    return jsonResponse({ error: "event_flyer_unavailable" }, 503);
  }

  const extension = event.flyer_path.split(".").at(-1)?.toLowerCase() ?? "";
  const contentType = mimeTypes[extension];
  if (!contentType) {
    return jsonResponse({ error: "event_flyer_type_invalid" }, 415);
  }

  return new Response(file, {
    headers: {
      ...noStoreHeaders,
      "Content-Type": contentType,
      "Content-Disposition":
        contentType === "application/pdf" ? "attachment" : "inline",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
