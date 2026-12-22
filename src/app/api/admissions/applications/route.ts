import { createHash, randomUUID } from "node:crypto";
import {
  validateRegistrationForm,
  type RegistrationFormValues,
} from "@/lib/registration-form-validation";
import { getProgramme } from "@/lib/programmes";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { sendRegistrationNotification } from "@/lib/registration-email";

const maxFileSizeBytes = 10 * 1024 * 1024;
const maxRequestSizeBytes = 20 * 1024 * 1024;
const documentMimeTypes: Record<string, string> = {
  o_level_results: "application/pdf,image/jpeg,image/png",
  basic_certificate: "application/pdf,image/jpeg,image/png",
  diploma_certificate: "application/pdf,image/jpeg,image/png",
};
const documentExtensions: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};

type RegistrationDocument = {
  key: keyof typeof documentMimeTypes;
  file: File;
};

function reply(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function expectedDocumentKey(
  values: RegistrationFormValues,
): keyof typeof documentMimeTypes | undefined {
  if (values.programmeId === "diploma") {
    return values.applicationRoute === "alternative"
      ? "basic_certificate"
      : "o_level_results";
  }
  if (values.programmeId === "bsc") {
    return values.applicationRoute === "direct-entry"
      ? "diploma_certificate"
      : "o_level_results";
  }
  return undefined;
}

async function fileHasMatchingSignature(file: File) {
  const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (file.type === "application/pdf") {
    return String.fromCharCode(...header.slice(0, 5)) === "%PDF-";
  }
  if (file.type === "image/png") {
    return [137, 80, 78, 71, 13, 10, 26, 10].every(
      (byte, index) => header[index] === byte,
    );
  }
  return (
    file.type === "image/jpeg" &&
    header[0] === 255 &&
    header[1] === 216 &&
    header[2] === 255
  );
}

export async function POST(request: Request) {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return reply(
      {
        error: "application_submission_not_configured",
        message:
          "Application submission is not configured on the server. Your application was not submitted; contact the Institute for assistance.",
      },
      503,
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data;")) {
    return reply({ error: "multipart_form_data_required" }, 415);
  }
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxRequestSizeBytes) {
    return reply({ error: "request_too_large" }, 413);
  }

  const bodyReader = request.body?.getReader();
  if (!bodyReader) return reply({ error: "invalid_multipart_form_data" }, 400);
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
          controller.error(new Error("Request body exceeds the allowed size."));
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
      ? reply({ error: "request_too_large" }, 413)
      : reply({ error: "invalid_multipart_form_data" }, 400);
  }

  let oLevelSubjects: RegistrationFormValues["oLevelSubjects"] = [];
  try {
    const parsed: unknown = JSON.parse(readString(formData, "oLevelSubjects"));
    if (
      Array.isArray(parsed) &&
      parsed.every(
        (subject) =>
          typeof subject === "object" &&
          subject !== null &&
          typeof subject.subject === "string" &&
          typeof subject.grade === "string",
      )
    ) {
      oLevelSubjects = parsed;
    }
  } catch {
    return reply(
      {
        error: "validation_failed",
        fields: { oLevelSubjects: "Enter valid O-Level subjects and grades." },
      },
      422,
    );
  }

  const values: RegistrationFormValues = {
    programmeId: readString(formData, "programmeId"),
    applicationRoute: readString(formData, "applicationRoute"),
    fullName: readString(formData, "fullName"),
    phone: readString(formData, "phone"),
    whatsapp: readString(formData, "whatsapp"),
    email: readString(formData, "email"),
    country: readString(formData, "country"),
    residentialAddress: readString(formData, "residentialAddress"),
    previousInstitution: readString(formData, "previousInstitution"),
    qualifications: readString(formData, "qualifications"),
    oLevelSubjects,
  };
  const submissionKey = readString(formData, "submissionKey");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionKey)) {
    return reply({ error: "invalid_submission_key", message: "Refresh the form before submitting." }, 400);
  }
  const fieldErrors = validateRegistrationForm(values);
  const programme = getProgramme(values.programmeId);
  if (!programme) fieldErrors.programmeId = "Choose a valid programme.";

  const expectedKey = expectedDocumentKey(values);
  const uploadedDocuments: RegistrationDocument[] = [];
  const fileErrors: Record<string, string> = {};

  for (const [field, value] of formData.entries()) {
    if (!field.startsWith("documents.")) continue;
    if (typeof value === "string") {
      fileErrors.documents = "Invalid file upload.";
      continue;
    }
    if (value.size === 0 && value.name === "") continue;
    const key = field.slice("documents.".length);
    if (
      key !== "o_level_results" &&
      key !== "basic_certificate" &&
      key !== "diploma_certificate"
    ) {
      fileErrors.documents = "An unsupported document type was included.";
      continue;
    }
    if (key !== expectedKey) {
      fileErrors.documents = "This document does not apply to the selected route.";
      continue;
    }
    const allowedMimeTypes = documentMimeTypes[key].split(",");
    if (
      value.size > maxFileSizeBytes ||
      value.size <= 0 ||
      value.name.length > 500 ||
      !allowedMimeTypes.includes(value.type) ||
      !(await fileHasMatchingSignature(value))
    ) {
      fileErrors.documents =
        "The required document must be a valid PDF, JPG or PNG file under 10 MB.";
      continue;
    }
    uploadedDocuments.push({ key, file: value });
  }
  if (uploadedDocuments.length > 1) {
    fileErrors.documents = "Upload only one document for the selected route.";
  }

  if (expectedKey && !uploadedDocuments.some(({ key }) => key === expectedKey)) {
    fileErrors.documents =
      expectedKey === "o_level_results"
        ? "Upload your O-Level results."
        : expectedKey === "basic_certificate"
          ? "Upload your Basic Professional Certificate."
          : "Upload your Diploma certificate.";
  }
  if (uploadedDocuments.reduce((total, item) => total + item.file.size, 0) > maxRequestSizeBytes) {
    fileErrors.documents = "Uploaded documents must be under 20 MB combined.";
  }

  if (Object.keys(fieldErrors).length > 0 || Object.keys(fileErrors).length > 0) {
    return reply(
      {
        error: "validation_failed",
        fields: { ...fieldErrors, ...fileErrors },
      },
      422,
    );
  }
  if (!programme) {
    return reply(
      {
        error: "validation_failed",
        fields: { programmeId: "Choose a valid programme." },
      },
      422,
    );
  }

  const applicationId = randomUUID();
  const storagePaths: string[] = [];
  const documentMetadata: {
    document_type: string;
    file_name: string;
    file_size: number;
    mime_type: string;
    storage_path: string;
  }[] = [];
  const normalizedValues = {
    ...values,
    fullName: values.fullName.trim(),
    phone: values.phone.trim(),
    whatsapp: values.whatsapp.trim(),
    email: values.email.trim(),
    country: values.country.trim(),
    residentialAddress: values.residentialAddress.trim(),
    previousInstitution: values.previousInstitution.trim(),
    qualifications: values.qualifications.trim(),
    oLevelSubjects: values.oLevelSubjects.map(({ subject, grade }) => ({
      subject: subject.trim(),
      grade: grade.trim(),
    })),
  };
  const hash = createHash("sha256").update(JSON.stringify(normalizedValues));
  try {
    for (const { key, file } of uploadedDocuments) {
      const bytes = Buffer.from(await file.arrayBuffer());
      hash.update(JSON.stringify([key, file.name, file.type])).update(bytes);
      const extension = documentExtensions[file.type];
      const storagePath = `applications/${applicationId}/${key}/${randomUUID()}.${extension}`;
      const { error } = await supabase.storage
        .from("documents")
        .upload(storagePath, bytes, {
          contentType: file.type,
          cacheControl: "0",
          upsert: false,
        });
      if (error) {
        console.error("Admissions document upload failed", {
          code: error.name ?? "unknown",
        });
        throw new Error("application_document_upload_failed");
      }
      storagePaths.push(storagePath);
      documentMetadata.push({
        document_type: key,
        file_name: file.name,
        file_size: file.size,
        mime_type: file.type,
        storage_path: storagePath,
      });
    }
  } catch (error) {
    console.error("Admissions document upload failed", error);
    if (storagePaths.length) {
      const { error: cleanupError } = await supabase.storage.from("documents").remove(storagePaths);
      if (cleanupError) console.error("Admissions document cleanup failed", { code: cleanupError.name });
    }
    return reply({ error: "document_upload_failed", message: "Your document could not be uploaded. Please try again." }, 503);
  }

  const { data: result, error: saveError } = await supabase.rpc("submit_registration", {
    p_key: submissionKey,
    p_hash: hash.digest("hex"),
    p_application_id: applicationId,
    p_values: normalizedValues,
    p_documents: documentMetadata,
  });
  if (saveError || !result) {
    // The database may have committed despite a lost response; never remove its documents.
    console.error("Admissions transaction could not be confirmed", { code: saveError?.code });
    return reply({ error: "submission_unconfirmed", message: "We could not confirm whether your application was saved. Retry with the same information or contact the school." }, 503);
  }
  if (!result.created && storagePaths.length) {
    const { error: cleanupError } = await supabase.storage.from("documents").remove(storagePaths);
    if (cleanupError) console.error("Duplicate upload cleanup failed", { code: cleanupError.name });
  }
  if (result.conflict) {
    return reply({ error: "submission_conflict", message: "This submission has already been attempted with different information. Contact the school before trying again." }, 409);
  }
  if (typeof result.id !== "string" || typeof result.referenceNumber !== "string") {
    console.error("Admissions transaction returned an invalid response");
    return reply({ error: "submission_unconfirmed", message: "We could not confirm your application. Contact the school." }, 503);
  }
  let emailSent = result.notificationStatus === "sent";
  if (result.created) {
    try {
      emailSent = await sendRegistrationNotification(supabase, result.id);
    } catch (error) {
      console.error("Registration notification could not be confirmed", error);
    }
  }
  return reply({ saved: true, referenceNumber: result.referenceNumber, emailSent }, 201);
}
