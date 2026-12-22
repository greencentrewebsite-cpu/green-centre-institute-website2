import { programmeIds, type ProgrammeId } from "@/lib/programmes";

export type OLevelSubject = {
  subject: string;
  grade: string;
};

export type RegistrationFormValues = {
  programmeId: string;
  applicationRoute: string;
  fullName: string;
  phone: string;
  whatsapp: string;
  email: string;
  country: string;
  residentialAddress: string;
  previousInstitution: string;
  qualifications: string;
  oLevelSubjects: OLevelSubject[];
};

export type RegistrationFormErrors = Partial<
  Record<keyof RegistrationFormValues | "documents" | string, string>
>;

export const programmeTitles: Record<ProgrammeId, string> = {
  basic: "Basic Professional Certificate Program in Natural Medicine and TCM",
  diploma: "Diploma in Natural and Complementary Medicine",
  bsc: "Degree Program (B.Sc in Public Health and Complementary Medicine)",
  postgraduate: "Postgraduate Programs",
  proficiency: "Other Certificates Programs (Proficiency)",
};

export const requiredBscSubjects = [
  "Physics",
  "Chemistry",
  "Biology",
  "Mathematics",
  "English Language",
] as const;

const requiredCommonFields: (keyof RegistrationFormValues)[] = [
  "fullName",
  "phone",
  "whatsapp",
  "email",
  "country",
  "residentialAddress",
  "previousInstitution",
];

function isValidPhone(value: string) {
  const digitCount = value.replace(/\D/g, "").length;
  return (
    value.length <= 64 &&
    /^[+()\d.\-\s]+$/.test(value) &&
    digitCount >= 7 &&
    digitCount <= 20
  );
}

export function isProgrammeId(value: string): value is ProgrammeId {
  return programmeIds.some((programmeId) => programmeId === value);
}

export function validateRegistrationForm(
  values: RegistrationFormValues,
): RegistrationFormErrors {
  const errors: RegistrationFormErrors = {};
  const trimmed = {
    ...values,
    fullName: values.fullName.trim(),
    phone: values.phone.trim(),
    whatsapp: values.whatsapp.trim(),
    email: values.email.trim(),
    country: values.country.trim(),
    residentialAddress: values.residentialAddress.trim(),
    previousInstitution: values.previousInstitution.trim(),
    qualifications: values.qualifications.trim(),
  };

  for (const field of requiredCommonFields) {
    if (!trimmed[field]) errors[field] = "This field is required.";
  }

  if (trimmed.fullName.length > 150) {
    errors.fullName = "Keep the name to 150 characters or fewer.";
  }
  if (
    trimmed.email &&
    (trimmed.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.email))
  ) {
    errors.email = "Enter a valid email address.";
  }
  if (trimmed.phone && !isValidPhone(trimmed.phone)) {
    errors.phone = "Enter a valid phone number.";
  }
  if (trimmed.whatsapp && !isValidPhone(trimmed.whatsapp)) {
    errors.whatsapp = "Enter a valid WhatsApp number.";
  }

  const limits: [keyof RegistrationFormValues, number][] = [
    ["country", 100],
    ["residentialAddress", 500],
    ["previousInstitution", 250],
    ["qualifications", 2000],
  ];
  for (const [field, maximum] of limits) {
    if (trimmed[field].length > maximum) {
      errors[field] = `Keep this answer to ${maximum} characters or fewer.`;
    }
  }

  if (!isProgrammeId(values.programmeId)) {
    errors.programmeId = "Choose one of the five available programmes.";
    return errors;
  }

  if (
    values.programmeId !== "proficiency" &&
    !trimmed.qualifications
  ) {
    errors.qualifications = "This field is required.";
  }

  for (const field of [
    "fullName", "phone", "whatsapp", "email", "country",
    "residentialAddress", "previousInstitution", "qualifications",
  ] as const) {
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(trimmed[field])) {
      errors[field] = "Remove unsupported control characters.";
    }
  }

  const validRoutes: Record<ProgrammeId, string[]> = {
    basic: ["standard"],
    diploma: ["standard", "alternative"],
    bsc: ["standard", "direct-entry"],
    postgraduate: ["standard"],
    proficiency: ["standard"],
  };
  if (!validRoutes[values.programmeId].includes(values.applicationRoute)) {
    errors.applicationRoute = "Choose a valid entry route.";
    return errors;
  }

  if (
    !((values.programmeId === "diploma" || values.programmeId === "bsc") &&
      values.applicationRoute === "standard") &&
    values.oLevelSubjects.length > 0
  ) {
    errors.oLevelSubjects = "O-Level subjects do not apply to this route.";
  }

  if (
    values.programmeId === "diploma" &&
    values.applicationRoute === "standard"
  ) {
    if (values.oLevelSubjects.length !== 5) {
      errors.oLevelSubjects = "Enter five O-Level subjects and grades.";
    }
    const subjects = values.oLevelSubjects.map(({ subject }) =>
      subject.trim().toLowerCase(),
    );
    if (
      subjects.some((subject) => !subject) ||
      new Set(subjects).size !== subjects.length
    ) {
      errors.oLevelSubjects = "Enter five different O-Level subjects.";
    }
    if (values.oLevelSubjects.some(({ grade }) => !grade.trim())) {
      errors.oLevelSubjects = "Enter a grade for each O-Level subject.";
    }
  }

  if (
    (values.programmeId === "diploma" || values.programmeId === "bsc") &&
    values.applicationRoute === "standard" &&
    values.oLevelSubjects.some(
      ({ subject, grade }) =>
        subject.trim().length > 100 || grade.trim().length > 10,
    )
  ) {
    errors.oLevelSubjects = "Keep each subject to 100 and grade to 10 characters.";
  }

  if (
    (values.programmeId === "diploma" || values.programmeId === "bsc") &&
    values.applicationRoute === "standard" &&
    values.oLevelSubjects.some(
      ({ subject, grade }) =>
        /[\u0000-\u001f\u007f]/.test(subject) ||
        !/^(?:A1|B[23]|C[456]|[ABC])$/i.test(grade.trim()),
    )
  ) {
    errors.oLevelSubjects = "Enter credit grades (A1, B2, B3, C4, C5, C6, A, B or C).";
  }

  if (
    values.programmeId === "bsc" &&
    values.applicationRoute === "standard"
  ) {
    const bscSubjects = values.oLevelSubjects.map(({ subject }) =>
      subject.trim().toLowerCase(),
    );
    if (
      bscSubjects.length !== requiredBscSubjects.length ||
      new Set(bscSubjects).size !== bscSubjects.length
    ) {
      errors.oLevelSubjects =
        "Enter each of the five required O-Level subjects once.";
    }
    const bySubject = new Map(
      values.oLevelSubjects.map(({ subject, grade }) => [
        subject.trim().toLowerCase(),
        grade.trim(),
      ]),
    );
    if (
      requiredBscSubjects.some(
        (subject) => !bySubject.get(subject.toLowerCase()),
      )
    ) {
      errors.oLevelSubjects =
        "Enter a grade for Physics, Chemistry, Biology, Mathematics and English Language.";
    }
  }

  return errors;
}
