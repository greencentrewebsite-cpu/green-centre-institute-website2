import {
  validateEnquiry,
  type EnquirySubmission,
} from "@/lib/enquiries";

const maxRequestSizeBytes = 8 * 1024;
const noStoreHeaders = { "Cache-Control": "no-store" };

function jsonResponse(body: unknown, status: number) {
  return Response.json(body, { status, headers: noStoreHeaders });
}

export async function POST(request: Request) {
  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    return jsonResponse({ error: "application_json_required" }, 415);
  }

  const contentLength = Number(request.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > maxRequestSizeBytes) {
    return jsonResponse({ error: "request_too_large" }, 413);
  }

  const reader = request.body?.getReader();

  if (!reader) {
    return jsonResponse({ error: "invalid_request_body" }, 400);
  }

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let body = "";
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > maxRequestSizeBytes) {
        await reader.cancel();
        return jsonResponse({ error: "request_too_large" }, 413);
      }

      body += decoder.decode(value, { stream: true });
    }

    body += decoder.decode();
  } catch {
    return jsonResponse({ error: "invalid_request_body" }, 400);
  }

  let submitted: unknown;

  try {
    submitted = JSON.parse(body);
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }

  if (!submitted || typeof submitted !== "object" || Array.isArray(submitted)) {
    return jsonResponse({ error: "invalid_enquiry" }, 422);
  }

  const input = submitted as Record<string, unknown>;

  if (
    Object.values(input).some(
      (value) => typeof value !== "string" && typeof value !== "boolean",
    )
  ) {
    return jsonResponse({ error: "invalid_enquiry" }, 422);
  }

  const enquiry: EnquirySubmission = {
    category: typeof input.category === "string" ? input.category : "",
    name: typeof input.name === "string" ? input.name : "",
    programmeId:
      typeof input.programmeId === "string" ? input.programmeId : "",
    message: typeof input.message === "string" ? input.message : "",
    wantsFollowUp: input.wantsFollowUp === true,
    contactMethod:
      typeof input.contactMethod === "string" ? input.contactMethod : "",
    contactValue:
      typeof input.contactValue === "string" ? input.contactValue : "",
    website: typeof input.website === "string" ? input.website : "",
  };

  if (enquiry.website.trim()) {
    return jsonResponse({ error: "invalid_enquiry" }, 422);
  }

  const errors = validateEnquiry(enquiry);

  if (Object.keys(errors).length > 0) {
    return jsonResponse({ error: "validation_failed", fields: errors }, 422);
  }

  return jsonResponse(
    {
      error: "enquiry_submission_not_configured",
      message:
        "This enquiry was not saved or sent. Please contact Green Centre using the email or WhatsApp option.",
    },
    503,
  );
}
