import { randomUUID } from "node:crypto";
import { requireEventAdmin } from "@/lib/events-supabase";

const maxFlyerSizeBytes = 8 * 1024 * 1024;
const maxRequestSizeBytes = maxFlyerSizeBytes + 1024 * 1024;
const allowedTypes: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function hasExpectedSignature(bytes: Uint8Array, mimeType: string) {
  if (mimeType === "application/pdf") {
    return String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-";
  }
  if (mimeType === "image/png") {
    return [137, 80, 78, 71, 13, 10, 26, 10].every(
      (byte, index) => bytes[index] === byte,
    );
  }
  if (mimeType === "image/jpeg") {
    return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  }
  return (
    mimeType === "image/webp" &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  );
}

function jsonResponse(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const authorization = await requireEventAdmin(request);
  if ("error" in authorization) return authorization.error;

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data;")) {
    return jsonResponse({ error: "multipart_form_data_required" }, 415);
  }
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxRequestSizeBytes) {
    return jsonResponse({ error: "request_too_large" }, 413);
  }

  const bodyReader = request.body?.getReader();
  if (!bodyReader) return jsonResponse({ error: "invalid_request_body" }, 400);
  let totalBytes = 0;
  let bodyTooLarge = false;
  const limitedBody = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await bodyReader.read();
        if (done) {
          controller.close();
          return;
        }
        totalBytes += value.byteLength;
        if (totalBytes > maxRequestSizeBytes) {
          bodyTooLarge = true;
          await bodyReader.cancel();
          controller.error(new Error("Flyer request exceeds the allowed size."));
          return;
        }
        controller.enqueue(value);
      } catch (error) {
        controller.error(error);
      }
    },
    cancel(reason) {
      return bodyReader.cancel(reason);
    },
  });

  let formData: FormData;
  try {
    formData = await new Response(limitedBody, {
      headers: { "content-type": contentType },
    }).formData();
  } catch {
    return bodyTooLarge
      ? jsonResponse({ error: "request_too_large" }, 413)
      : jsonResponse({ error: "invalid_multipart_form_data" }, 400);
  }

  const file = formData.get("flyer");
  if (!(file instanceof File) || file.size < 1 || file.size > maxFlyerSizeBytes) {
    return jsonResponse({ error: "invalid_flyer_size" }, 422);
  }

  const extension = allowedTypes[file.type];
  const signature = new Uint8Array(
    await file.slice(0, 12).arrayBuffer(),
  );
  if (!extension || !hasExpectedSignature(signature, file.type)) {
    return jsonResponse({ error: "unsupported_flyer_type" }, 422);
  }

  const path = `${authorization.userId}/${randomUUID()}.${extension}`;
  const { error } = await authorization.client.storage
    .from("event-flyers")
    .upload(path, file, {
      contentType: file.type,
      cacheControl: "0",
      upsert: false,
    });

  if (error) {
    console.error("Event flyer upload failed", { code: error.name ?? "unknown" });
    return jsonResponse({ error: "event_flyer_upload_failed" }, 503);
  }

  return jsonResponse({ path }, 201);
}
