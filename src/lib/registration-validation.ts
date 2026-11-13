import { programmeIds } from "@/lib/programmes";

export const registrationStepIds = [
  "personal",
  "education",
  "eligibility",
  "documents",
  "review",
] as const;

export type RegistrationStepId = (typeof registrationStepIds)[number];

export type RegistrationValues = {
  programmeId: string;
  fullLegalName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  phone: string;
  whatsapp: string;
  residentialAddress: string;
  stateOrRegion: string;
  country: string;
  highestQualification: string;
  previousInstitution: string;
  fieldOfStudy: string;
  graduationYear: string;
  completedProgrammeIds: string[];
  confirmAccuracy: boolean;
};

export type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>;

export const documentUploadRules = {
  passport_photograph: {
    label: "Passport photograph",
    formats: "JPG or PNG",
    accept: ".jpg,.jpeg,.png",
    mimeTypes: ["image/jpeg", "image/png"],
    extensions: [".jpg", ".jpeg", ".png"],
  },
  o_level_results: {
    label: "O-Level results",
    formats: "PDF, JPG or PNG",
    accept: ".pdf,.jpg,.jpeg,.png",
    mimeTypes: ["application/pdf", "image/jpeg", "image/png"],
    extensions: [".pdf", ".jpg", ".jpeg", ".png"],
  },
  basic_certificate: {
    label: "Basic certificate",
    formats: "PDF, JPG or PNG",
    accept: ".pdf,.jpg,.jpeg,.png",
    mimeTypes: ["application/pdf", "image/jpeg", "image/png"],
    extensions: [".pdf", ".jpg", ".jpeg", ".png"],
  },
  diploma_certificate: {
    label: "Diploma certificate",
    formats: "PDF, JPG or PNG",
    accept: ".pdf,.jpg,.jpeg,.png",
    mimeTypes: ["application/pdf", "image/jpeg", "image/png"],
    extensions: [".pdf", ".jpg", ".jpeg", ".png"],
  },
  postgraduate_credential: {
    label: "Postgraduate credential",
    formats: "PDF, JPG or PNG",
    accept: ".pdf,.jpg,.jpeg,.png",
    mimeTypes: ["application/pdf", "image/jpeg", "image/png"],
    extensions: [".pdf", ".jpg", ".jpeg", ".png"],
  },
} as const;

export type DocumentUploadKey = keyof typeof documentUploadRules;

export type UploadedDocument = {
  field: string;
  name: string;
  size: number;
  type: string;
};

export const maxDocumentSizeBytes = 10 * 1024 * 1024;
export const maxDocumentCount = 2;
export const maxTotalDocumentSizeBytes = 20 * 1024 * 1024;
const mimeTypeByExtension: Record<string, string> = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

const personalFields: (keyof RegistrationValues)[] = [
  "fullLegalName",
  "dateOfBirth",
  "gender",
  "email",
  "phone",
  "whatsapp",
  "residentialAddress",
  "stateOrRegion",
  "country",
];

const educationFields: (keyof RegistrationValues)[] = [
  "highestQualification",
  "previousInstitution",
  "fieldOfStudy",
  "graduationYear",
  "completedProgrammeIds",
];

const requiredTextFields: (keyof RegistrationValues)[] = [
  "fullLegalName",
  "dateOfBirth",
  "email",
  "phone",
  "whatsapp",
  "residentialAddress",
  "stateOrRegion",
  "country",
  "highestQualification",
  "previousInstitution",
  "fieldOfStudy",
  "graduationYear",
];

function isValidDateOfBirth(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  const normalizedDate = Number.isNaN(parsedDate.getTime())
    ? ""
    : parsedDate.toISOString().slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);

  return normalizedDate === value && value <= today;
}

function isValidPhoneNumber(value: string) {
  const digitCount = value.replace(/\D/g, "").length;
  return /^[+()\d.\-\s]+$/.test(value) && digitCount >= 7 && digitCount <= 20;
}

export function validateRegistration(
  values: RegistrationValues,
): RegistrationErrors {
  const errors: RegistrationErrors = {};
  const trimmedValues = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      typeof value === "string" ? value.trim() : value,
    ]),
  ) as RegistrationValues;

  for (const field of requiredTextFields) {
    if (!trimmedValues[field]) {
      errors[field] = "This field is required.";
    }
  }

  if (
    trimmedValues.fullLegalName &&
    (trimmedValues.fullLegalName.length < 2 ||
      trimmedValues.fullLegalName.length > 150)
  ) {
    errors.fullLegalName = "Enter a name between 2 and 150 characters.";
  }

  if (
    trimmedValues.email &&
    (trimmedValues.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValues.email))
  ) {
    errors.email = "Enter a valid email address.";
  }

  if (trimmedValues.gender.length > 100) {
    errors.gender = "Please keep this answer under 100 characters.";
  }

  if (trimmedValues.dateOfBirth && !isValidDateOfBirth(trimmedValues.dateOfBirth)) {
    errors.dateOfBirth = "Enter a valid date of birth that is not in the future.";
  }

  if (trimmedValues.phone && !isValidPhoneNumber(trimmedValues.phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  if (trimmedValues.whatsapp && !isValidPhoneNumber(trimmedValues.whatsapp)) {
    errors.whatsapp = "Enter a valid WhatsApp number, or leave it blank.";
  }

  const limitedTextFields = [
    "residentialAddress",
    "stateOrRegion",
    "country",
    "highestQualification",
    "previousInstitution",
    "fieldOfStudy",
  ] as const;

  for (const field of limitedTextFields) {
    if (trimmedValues[field].length > 250) {
      errors[field] = "Please keep this answer under 250 characters.";
    }
  }

  if (trimmedValues.graduationYear) {
    const year = Number(trimmedValues.graduationYear);
    const currentYear = new Date().getFullYear();

    if (
      !/^\d{4}$/.test(trimmedValues.graduationYear) ||
      year < 1900 ||
      year > currentYear
    ) {
      errors.graduationYear = `Enter a year from 1900 to ${currentYear}.`;
    }
  }

  if (
    values.completedProgrammeIds.some(
      (programmeId) => !programmeIds.some((knownId) => knownId === programmeId),
    )
  ) {
    errors.completedProgrammeIds = "Choose only programmes in the list.";
  }

  if (!programmeIds.some((knownId) => knownId === values.programmeId)) {
    errors.programmeId = "Choose a programme to continue.";
  }

  if (!values.confirmAccuracy) {
    errors.confirmAccuracy = "Please confirm your information before submission.";
  }

  return errors;
}

export function validateRegistrationStep(
  step: RegistrationStepId,
  values: RegistrationValues,
): RegistrationErrors {
  const allErrors = validateRegistration(values);
  const fields: (keyof RegistrationValues)[] =
    step === "personal"
      ? personalFields
      : step === "education"
        ? educationFields
        : step === "eligibility"
          ? ["programmeId"]
          : step === "review"
            ? ["confirmAccuracy"]
            : [];

  return Object.fromEntries(
    Object.entries(allErrors).filter(([field]) =>
      fields.includes(field as keyof RegistrationValues),
    ),
  ) as RegistrationErrors;
}

export function validateUploadedDocuments(
  documents: UploadedDocument[],
  programmeId?: string,
) {
  const errors: Partial<Record<DocumentUploadKey | "documents", string>> = {};
  const allowedFields = new Set(
    Object.keys(documentUploadRules).map((key) => `documents.${key}`),
  );
  const seenFields = new Set<string>();

  // Document count validation: allow unlimited documents per application
  // Programme-specific requirements are validated at application submission

  if (
    documents.reduce((total, document) => total + document.size, 0) >
    maxTotalDocumentSizeBytes
  ) {
    errors.documents = "The uploaded files combined must be 20 MB or less.";
  }

  for (const document of documents) {
    const key = document.field.replace(/^documents\./, "");

    if (!allowedFields.has(document.field)) {
      errors.documents = "An unsupported document type was included.";
      continue;
    }

    const rule = documentUploadRules[key as DocumentUploadKey];
    const normalizedName = document.name.toLowerCase();
    const extension = rule.extensions.find((extension) =>
      normalizedName.endsWith(extension),
    );

    if (seenFields.has(document.field)) {
      errors[key as DocumentUploadKey] = `Choose only one ${rule.label.toLowerCase()}.`;
      continue;
    }
    seenFields.add(document.field);

    if (
      document.size <= 0 ||
      document.size > maxDocumentSizeBytes ||
      !rule.mimeTypes.some((mimeType) => mimeType === document.type) ||
      !extension ||
      mimeTypeByExtension[extension] !== document.type
    ) {
      errors[key as DocumentUploadKey] =
        `${rule.label} must be a ${rule.formats} file under 10 MB.`;
    }
  }

  // NOTE: Programme-specific document requirements must be validated at application submission
  // Example requirements:
  // - basic: passport_photograph only
  // - diploma: passport_photograph + (o_level_results OR basic_certificate)
  // - bsc: passport_photograph + (o_level_results OR diploma_certificate)
  // - postgraduate: passport_photograph + postgraduate_credential (specialization-specific)
  // - proficiency: passport_photograph only

  return errors;
}
