import {
  documentUploadRules,
  validateRegistration,
  validateUploadedDocuments,
  type DocumentUploadKey,
  type RegistrationValues,
  type UploadedDocument,
} from "@/lib/registration-validation";

const maxRequestSizeBytes = 25 * 1024 * 1024;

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

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.toLowerCase().startsWith("multipart/form-data;")) {
    return Response.json(
      { error: "multipart_form_data_required" },
      { status: 415 },
    );
  }

  const contentLength = Number(request.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > maxRequestSizeBytes) {
    return Response.json({ error: "request_too_large" }, { status: 413 });
  }

  const bodyReader = request.body?.getReader();

  if (!bodyReader) {
    return Response.json({ error: "invalid_multipart_form_data" }, { status: 400 });
  }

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
      ? Response.json({ error: "request_too_large" }, { status: 413 })
      : Response.json({ error: "invalid_multipart_form_data" }, { status: 400 });
  }

  const values: RegistrationValues = {
    programmeId: readString(formData, "programmeId"),
    fullLegalName: readString(formData, "fullLegalName"),
    dateOfBirth: readString(formData, "dateOfBirth"),
    gender: readString(formData, "gender"),
    email: readString(formData, "email"),
    phone: readString(formData, "phone"),
    whatsapp: readString(formData, "whatsapp"),
    residentialAddress: readString(formData, "residentialAddress"),
    stateOrRegion: readString(formData, "stateOrRegion"),
    country: readString(formData, "country"),
    highestQualification: readString(formData, "highestQualification"),
    previousInstitution: readString(formData, "previousInstitution"),
    fieldOfStudy: readString(formData, "fieldOfStudy"),
    graduationYear: readString(formData, "graduationYear"),
    completedProgrammeIds: formData
      .getAll("completedProgrammeIds")
      .filter((value): value is string => typeof value === "string"),
    confirmAccuracy: formData.get("confirmAccuracy") === "on",
  };
  const fieldErrors = validateRegistration(values);

  const documents: UploadedDocument[] = [];
  const uploadedFiles: { field: string; file: File }[] = [];

  for (const [field, value] of formData.entries()) {
    if (!field.startsWith("documents.")) continue;

    if (typeof value === "string") {
      return Response.json(
        { error: "invalid_document_upload", fields: { documents: "Invalid file upload." } },
        { status: 422 },
      );
    }

    if (value.size === 0 && value.name === "") continue;

    uploadedFiles.push({ field, file: value });
    documents.push({
      field,
      name: value.name,
      size: value.size,
      type: value.type,
    });
  }

  const documentErrors = validateUploadedDocuments(documents);
  for (const { field, file } of uploadedFiles) {
    if (await fileHasMatchingSignature(file)) continue;

    const key = field.slice("documents.".length);
    if (!(key in documentUploadRules)) continue;

    const documentKey = key as DocumentUploadKey;
    documentErrors[documentKey] =
      `${documentUploadRules[documentKey].label} does not match its file type.`;
  }

  if (Object.keys(fieldErrors).length > 0 || Object.keys(documentErrors).length > 0) {
    return Response.json(
      { error: "validation_failed", fields: { ...fieldErrors, ...documentErrors } },
      { status: 422 },
    );
  }

  return Response.json(
    {
      error: "application_submission_not_configured",
      message:
        "No application was saved. The application database and secure private document storage are not connected.",
    },
    { status: 503 },
  );
}
