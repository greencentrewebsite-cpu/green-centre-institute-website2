import { createPublicSupabaseClient } from "@/lib/events-supabase";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET() {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return Response.json(
      { error: "events_database_not_configured" },
      { status: 503, headers: noStoreHeaders },
    );
  }

  const { data: events, error } = await supabase
    .from("events")
    .select(
      "id, title, category, description, starts_at, ends_at, venue, online_meeting_details, flyer_path, status, created_at, updated_at",
    )
    .in("status", ["published", "ongoing", "completed"])
    .order("starts_at", { ascending: true });

  if (error) {
    console.error("Public events query failed", {
      code: error.code ?? "unknown",
    });
    return Response.json(
      { error: "events_unavailable" },
      { status: 503, headers: noStoreHeaders },
    );
  }

  const eventsWithFlyers = events.map((event) => ({
    ...event,
    flyer_url: event.flyer_path
      ? `/api/events/${encodeURIComponent(event.id)}/flyer`
      : null,
    flyer_is_pdf: event.flyer_path?.toLowerCase().endsWith(".pdf") ?? false,
    flyer_error: false,
  }));

  return Response.json(
    { events: eventsWithFlyers },
    { headers: noStoreHeaders },
  );
}
