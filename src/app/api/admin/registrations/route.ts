import { requireRegistrationAdmin } from "@/lib/registration-admin";
import { sendRegistrationNotification } from "@/lib/registration-email";
import { applicationStatuses, paymentStatuses } from "@/lib/registration-admin-types";

const headers = { "Cache-Control": "no-store" };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function reply(body: unknown, status: number) {
  return Response.json(body, { status, headers });
}

export async function GET(request: Request) {
  const auth = await requireRegistrationAdmin(request);
  if ("error" in auth) return auth.error;
  const page = Number(new URL(request.url).searchParams.get("page") ?? "0");
  if (!Number.isSafeInteger(page) || page < 0 || page > 10000) return reply({ error: "invalid_page" }, 400);
  const { data, error } = await auth.client.from("applications")
    .select("id, reference_number, programme_id, application_route, status, payment_status, notification_status, submitted_at, updated_at, notes, applicants!inner(full_legal_name, phone, whatsapp, email, country, residential_address, academic_backgrounds(previous_institution, educational_qualifications, o_level_subjects)), application_documents(id, document_type, file_name)")
    .neq("status", "draft")
    .order("submitted_at", { ascending: false })
    .order("id", { ascending: false })
    .range(page * 100, page * 100 + 99);
  if (error) {
    console.error("Registration list failed", { code: error.code });
    return reply({ error: "registrations_unavailable" }, 503);
  }
  return reply({ registrations: data }, 200);
}

export async function PATCH(request: Request) {
  const auth = await requireRegistrationAdmin(request);
  if ("error" in auth) return auth.error;
  let input: unknown;
  try { input = await request.json(); } catch { return reply({ error: "invalid_json" }, 400); }
  if (!input || typeof input !== "object" || Array.isArray(input)) return reply({ error: "invalid_input" }, 400);
  const body = input as Record<string, unknown>;
  if (typeof body.id !== "string" || !uuid.test(body.id) ||
      typeof body.status !== "string" || !applicationStatuses.some((status) => status === body.status) ||
      typeof body.paymentStatus !== "string" || !paymentStatuses.some((status) => status === body.paymentStatus) ||
      typeof body.notes !== "string" || body.notes.length > 5000 ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(body.notes)) {
    return reply({ error: "validation_failed" }, 422);
  }
  const { data, error } = await auth.client.rpc("update_registration_admin", {
    p_application_id: body.id, p_actor: auth.userId,
    p_status: body.status, p_payment_status: body.paymentStatus, p_notes: body.notes.trim(),
  });
  if (error) {
    console.error("Registration update failed", { code: error.code });
    return reply({ error: "update_failed" }, 503);
  }
  return data ? reply({ updated: true }, 200) : reply({ error: "not_found" }, 404);
}

export async function POST(request: Request) {
  const auth = await requireRegistrationAdmin(request);
  if ("error" in auth) return auth.error;
  let input: unknown;
  try { input = await request.json(); } catch { return reply({ error: "invalid_json" }, 400); }
  if (!input || typeof input !== "object" || Array.isArray(input)) return reply({ error: "invalid_input" }, 400);
  const body = input as Record<string, unknown>;
  if (typeof body.id !== "string" || !uuid.test(body.id)) return reply({ error: "invalid_id" }, 400);
  if (body.action === "retry_notification") {
    try {
      const sent = await sendRegistrationNotification(auth.client, body.id, auth.userId);
      return sent ? reply({ sent: true }, 200) : reply({ error: "notification_not_sent" }, 409);
    } catch (error) {
      console.error("Registration notification retry failed", error);
      return reply({ error: "notification_retry_failed" }, 503);
    }
  }
  if (body.action === "document") {
    const { data, error } = await auth.client.from("application_documents")
      .select("storage_path").eq("id", body.id).maybeSingle();
    if (error) {
      console.error("Registration document lookup failed", { code: error.code });
      return reply({ error: "document_unavailable" }, 503);
    }
    if (!data) return reply({ error: "not_found" }, 404);
    const { data: signed, error: signedError } = await auth.client.storage.from("documents")
      .createSignedUrl(data.storage_path, 60, { download: true });
    if (signedError || !signed) {
      console.error("Registration document access failed", { code: signedError?.name });
      return reply({ error: "document_unavailable" }, 503);
    }
    return reply({ url: signed.signedUrl }, 200);
  }
  return reply({ error: "invalid_action" }, 400);
}
