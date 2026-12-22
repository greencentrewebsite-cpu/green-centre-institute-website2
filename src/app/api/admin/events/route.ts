import {
  toEventRecord,
  validateEventInput,
  type EventInput,
} from "@/lib/events";
import { requireEventAdmin } from "@/lib/events-supabase";

const noStoreHeaders = { "Cache-Control": "no-store" };

function jsonResponse(body: unknown, status: number) {
  return Response.json(body, { status, headers: noStoreHeaders });
}

function isEventInput(value: unknown): value is EventInput {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    [
      "title",
      "category",
      "description",
      "startsAt",
      "endsAt",
      "venue",
      "onlineMeetingDetails",
      "flyerPath",
      "status",
    ].every((key) => typeof (value as Record<string, unknown>)[key] === "string")
  );
}

export async function GET(request: Request) {
  const authorization = await requireEventAdmin(request);
  if ("error" in authorization) return authorization.error;

  const { data, error } = await authorization.client
    .from("events")
    .select(
      "id, title, category, description, starts_at, ends_at, venue, online_meeting_details, flyer_path, status, created_at, updated_at",
    )
    .order("starts_at", { ascending: false });

  if (error) {
    console.error("Admin events query failed", {
      code: error.code ?? "unknown",
    });
    return jsonResponse({ error: "events_unavailable" }, 503);
  }

  return jsonResponse({ events: data }, 200);
}

export async function POST(request: Request) {
  const authorization = await requireEventAdmin(request);
  if ("error" in authorization) return authorization.error;

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }

  if (!isEventInput(input)) return jsonResponse({ error: "invalid_event" }, 422);
  const errors = validateEventInput(input);
  if (Object.keys(errors).length > 0) {
    return jsonResponse({ error: "validation_failed", fields: errors }, 422);
  }

  const { data, error } = await authorization.client
    .from("events")
    .insert({ ...toEventRecord(input), created_by: authorization.userId })
    .select(
      "id, title, category, description, starts_at, ends_at, venue, online_meeting_details, flyer_path, status, created_at, updated_at",
    )
    .single();

  if (error) {
    console.error("Event creation failed", { code: error.code ?? "unknown" });
    return jsonResponse({ error: "event_save_failed" }, 503);
  }

  return jsonResponse({ event: data }, 201);
}
