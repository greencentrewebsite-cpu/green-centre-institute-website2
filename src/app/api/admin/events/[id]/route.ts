import {
  toEventRecord,
  validateEventInput,
  type EventInput,
} from "@/lib/events";
import { requireEventAdmin } from "@/lib/events-supabase";

const noStoreHeaders = { "Cache-Control": "no-store" };
type EventRouteContext = { params: Promise<{ id: string }> };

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

export async function PATCH(
  request: Request,
  context: EventRouteContext,
) {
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

  const { id } = await context.params;
  const { data, error } = await authorization.client
    .from("events")
    .update({ ...toEventRecord(input), updated_at: new Date().toISOString() })
    .eq("id", id)
    .select(
      "id, title, category, description, starts_at, ends_at, venue, online_meeting_details, flyer_path, status, created_at, updated_at",
    )
    .maybeSingle();

  if (error) {
    console.error("Event update failed", { code: error.code ?? "unknown" });
    return jsonResponse({ error: "event_update_failed" }, 503);
  }
  if (!data) return jsonResponse({ error: "event_not_found" }, 404);
  return jsonResponse({ event: data }, 200);
}

export async function DELETE(
  request: Request,
  context: EventRouteContext,
) {
  const authorization = await requireEventAdmin(request);
  if ("error" in authorization) return authorization.error;

  const { id } = await context.params;
  const { data, error } = await authorization.client
    .from("events")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Event deletion failed", { code: error.code ?? "unknown" });
    return jsonResponse({ error: "event_delete_failed" }, 503);
  }
  if (!data) return jsonResponse({ error: "event_not_found" }, 404);
  return jsonResponse({ deleted: true }, 200);
}
