import type { ProgrammeId } from "@/lib/programmes";
import { ourCentres } from "@/lib/centres";

// Field definitions follow the written field lists supplied for each official paper form.
// Compulsory status for the Basic form, the Diploma/BSc form, the intake and training
// fields, and the Postgraduate form is pending institutional confirmation; see
// the marked `required` flags below.

export const NOT_APPLICABLE = "Not applicable";

export const MIN_REGISTRATION_YEAR = 1960;
export const MAX_REGISTRATION_YEAR = 2060;

export const registrationYears: readonly string[] = Array.from(
  { length: MAX_REGISTRATION_YEAR - MIN_REGISTRATION_YEAR + 1 },
  (_, index) => String(MIN_REGISTRATION_YEAR + index),
);

export const diplomaCategories = [
  "Diploma in Software Engineering",
  "Diploma in Cyber Security",
  "Diploma in Natural Medicine",
  "Diploma in Information Systems and Networking",
  "Diploma in Accounting",
  "Diploma in Accounting Information Technology",
  "Diploma in Renewal Energy",
  "Diploma in Business Management and Sustainable Development",
  "Diploma in Banking and Finance",
  "Diploma in Telecommunications Engineering",
  "Diploma in Information and Communications Technology",
  "Diploma in Computer Science",
] as const;

export const bscCategories = [
  "Bachelor's in Software Engineering",
  "Bachelor's in Cyber Security",
  "Bachelor's in Natural Medicine",
  "Bachelor's in Information Systems and Networking",
  "Bachelor's in Accounting",
  "Bachelor's in Accounting Information Technology",
  "Bachelor's in Renewal Energy",
  "Bachelor's in Business Management and Sustainable Development",
  "Bachelor's in Banking and Finance",
  "Bachelor's in Telecommunications Engineering",
  "Bachelor's in Information and Communications Technology",
  "Bachelor's in Computer Science",
] as const;

export const registrationFormTitles: Record<ProgrammeId, string> = {
  basic: "Basic Programme",
  diploma: "Diploma",
  bsc: "BSc — Bachelor of Science Degree",
  postgraduate: "Postgraduate Programmes",
  proficiency: "Other Certificates Programs (Proficiency)",
};

export type AnswerRow = Record<string, string>;
export type AnswerValue = string | boolean | AnswerRow[];
export type Answers = Record<string, AnswerValue>;

export type FieldDefinition = {
  id: string;
  label: string;
  type: "text" | "textarea" | "email" | "tel" | "date" | "select" | "year" | "checkbox";
  required?: boolean;
  options?: readonly string[];
  maxLength?: number;
  allowNotApplicable?: boolean;
  hint?: string;
};

export type RepeatableDefinition = {
  id: string;
  label: string;
  itemLabel: string;
  initialRows: number;
  maxRows: number;
  fixedRows?: boolean;
  required?: boolean;
  fields: FieldDefinition[];
};

export type SectionDefinition = {
  id: string;
  title: string;
  description?: string;
  fields: FieldDefinition[];
  repeatables?: RepeatableDefinition[];
};

export type RegistrationDefinition = {
  programmeId: ProgrammeId;
  title: string;
  sections: SectionDefinition[];
};

const DEFAULT_MAX_LENGTH = 200;
const centreOptions = ourCentres.map((centre) => centre.name);

function field(
  id: string,
  label: string,
  extra: Partial<FieldDefinition> = {},
): FieldDefinition {
  return { id, label, type: "text", ...extra };
}

const yearFields: FieldDefinition[] = [
  field("fallYear", "Fall — Year", { type: "year", options: registrationYears, hint: "Select the year for the Fall semester." }),
  field("summerYear", "Summer — Year", { type: "year", options: registrationYears, hint: "Select the year for the Summer semester." }),
];

const basicDefinition: RegistrationDefinition = {
  programmeId: "basic",
  title: registrationFormTitles.basic,
  sections: [
    {
      id: "personal",
      title: "Personal Data",
      fields: [
        field("title", "Title"),
        field("gender", "Gender", { type: "select", options: ["Male", "Female"] }),
        field("surname", "Surname", { required: true, maxLength: 100 }),
        field("otherNames", "Other Names", { required: true, maxLength: 150 }),
        field("telephone", "Telephone", { type: "tel", required: true, maxLength: 30 }),
        field("email", "Email Address", { type: "email", required: true, maxLength: 254 }),
        field("contactAddress", "Contact Address", { type: "textarea", required: true, maxLength: 500 }),
        field("stateOfOrigin", "State of Origin", { maxLength: 100 }),
        field("nationality", "Nationality", { maxLength: 100 }),
        field("religion", "Religion", { maxLength: 100 }),
        field("dateOfBirth", "Date of Birth", { type: "date" }),
        field("maritalStatus", "Marital Status", { maxLength: 50 }),
        field("placeOfBirth", "Place of Birth", { maxLength: 150 }),
        field("passportNumber", "International Passport Number", { maxLength: 50 }),
        field("passportPlaceOfIssue", "Place of Issue", { maxLength: 100 }),
        field("passportExpiry", "Expiry Date", { type: "date" }),
        field("occupation", "Profession/Occupation", { maxLength: 150 }),
        field("currentEmployer", "Current Employer", { maxLength: 150 }),
      ],
    },
    {
      id: "education",
      title: "Educational Qualification",
      fields: [
        field("highestQualification", "Highest Academic Qualification", { maxLength: 250 }),
        field("highestInstitution", "Institution", { maxLength: 250 }),
        field("highestDateObtained", "Date Obtained", { maxLength: 50 }),
        field("otherQualification1", "Other Academic Qualification 1", { maxLength: 250 }),
        field("otherQualification1Institution", "Institution", { maxLength: 250 }),
        field("otherQualification1Date", "Date Obtained", { maxLength: 50 }),
        field("otherQualification2", "Other Academic Qualification 2", { maxLength: 250 }),
        field("otherQualification2Institution", "Institution", { maxLength: 250 }),
        field("otherQualification2Date", "Date Obtained", { maxLength: 50 }),
        field("otherQualification3", "Other Academic Qualification 3", { maxLength: 250 }),
        field("otherQualification3Institution", "Institution", { maxLength: 250 }),
        field("otherQualification3Date", "Date Obtained", { maxLength: 50 }),
      ],
    },
    {
      id: "training",
      title: "Other Natural Medicine Training/Certificates",
      fields: [],
      repeatables: [
        {
          id: "otherTraining",
          label: "Natural medicine training or certificates",
          itemLabel: "Entry",
          initialRows: 2,
          maxRows: 2,
          fixedRows: true,
          fields: [
            field("qualification", "Qualification", { maxLength: 250 }),
            field("institution", "Institution", { maxLength: 250 }),
            field("dateObtained", "Date Obtained", { maxLength: 50 }),
          ],
        },
      ],
    },
    {
      id: "registration",
      title: "Registration Details",
      fields: [
        field("trainingLocation", "Training Location of Choice", { type: "select", options: centreOptions }),
        field("heardAbout", "How did you hear about Green Centre Academy?", { maxLength: 200 }),
      ],
    },
  ],
};

const diplomaBscSections = (
  programmeId: "diploma" | "bsc",
  categories: readonly string[],
): SectionDefinition[] => [
  {
    id: "programme",
    title: "Programme and Intake",
    description:
      programmeId === "diploma"
        ? "Programme: Diploma. Choose your category and the Fall and Summer intake years."
        : "Programme: BSc — Bachelor of Science Degree. Choose your category and the Fall and Summer intake years.",
    fields: [
      field("programmeCategory", "Programme Category", { type: "select", required: true, options: categories }),
      ...yearFields,
    ],
  },
  {
    id: "personal",
    title: "Personal Information",
    fields: [
      field("salutation", "Salutation", { maxLength: 20 }),
      field("firstName", "First/Given Names", { required: true, maxLength: 150 }),
      field("lastName", "Last Name", { required: true, maxLength: 100 }),
      field("previousName", "Previous Name", { maxLength: 150 }),
      field("nationality", "Nationality", { maxLength: 100 }),
      field("birthCity", "Birth City", { maxLength: 100 }),
      field("dateOfBirth", "Date of Birth", { type: "date" }),
      field("gender", "Gender", { type: "select", options: ["Male", "Female"] }),
      field("fundingSource", "Funding Source", { maxLength: 200 }),
      field("specialNeeds", "Special Needs", { type: "textarea", maxLength: 500 }),
    ],
  },
  {
    id: "contact",
    title: "Contact Information",
    fields: [
      field("mobile", "Mobile", { type: "tel", required: true, maxLength: 30 }),
      field("otherPhone", "Other Phone", { type: "tel", maxLength: 30 }),
      field("email", "Email Address", { type: "email", required: true, maxLength: 254 }),
      field("primaryAddressStreet", "Primary Address Street", { type: "textarea", required: true, maxLength: 300 }),
      field("primaryAddressCity", "Primary Address City", { maxLength: 100 }),
      field("primaryAddressState", "Primary Address State", { maxLength: 100 }),
      field("primaryAddressPostalCode", "Primary Address Postal Code", { maxLength: 20 }),
      field("primaryAddressCountry", "Primary Address Country", { required: true, maxLength: 100 }),
    ],
  },
  {
    id: "academic",
    title: "Academic History",
    description: "Add one entry for each institution you have attended.",
    fields: [],
    repeatables: [
      {
        id: "academicHistory",
        label: "Academic history",
        itemLabel: "Entry",
        initialRows: 1,
        maxRows: 10,
        fields: [
          field("institutionName", "Institution Name", { maxLength: 250 }),
          field("country", "Country", { maxLength: 100 }),
          field("course", "Course", { maxLength: 200 }),
          field("degree", "Degree/Qualification", { maxLength: 200 }),
          field("startDate", "Start Date", { type: "date" }),
          field("endDate", "End Date", { type: "date" }),
          field("completed", "Completed", { type: "select", options: ["Yes", "No"] }),
          field("finalGpa", "Final GPA", { maxLength: 20 }),
        ],
      },
    ],
  },
  {
    id: "parents",
    title: "Parents/Guardian Details",
    fields: [
      field("parentSalutation", "Salutation", { maxLength: 20 }),
      field("parentRelationship", "Relationship", { maxLength: 100 }),
      field("parentFirstName", "First Name", { maxLength: 150 }),
      field("parentLastName", "Last Name", { maxLength: 100 }),
      field("parentMobile", "Mobile Phone", { type: "tel", maxLength: 30 }),
      field("parentEmail", "Email Address", { type: "email", maxLength: 254 }),
      field("parentOtherPhone", "Other Phone", { type: "tel", maxLength: 30 }),
      field("parentAddress", "Primary Address", { type: "textarea", maxLength: 300 }),
      field("parentCity", "Primary City", { maxLength: 100 }),
      field("parentState", "Primary State", { maxLength: 100 }),
      field("parentCountry", "Primary Address Country", { maxLength: 100 }),
      field("parentPostalCode", "Primary Postal Code", { maxLength: 20 }),
    ],
  },
];

const diplomaDefinition: RegistrationDefinition = {
  programmeId: "diploma",
  title: registrationFormTitles.diploma,
  sections: diplomaBscSections("diploma", diplomaCategories),
};

const bscDefinition: RegistrationDefinition = {
  programmeId: "bsc",
  title: registrationFormTitles.bsc,
  sections: diplomaBscSections("bsc", bscCategories),
};

const postgraduateDefinition: RegistrationDefinition = {
  programmeId: "postgraduate",
  title: registrationFormTitles.postgraduate,
  sections: [
    {
      id: "programme",
      title: "Applicant and Programme Information",
      fields: [
        field("programmeOfChoice", "Programme of study", { required: true, maxLength: 200 }),
        ...yearFields,
      ],
    },
    {
      id: "personal",
      title: "Personal Information",
      fields: [
        field("fullLegalName", "Full legal name", { required: true, maxLength: 150 }),
        field("dateOfBirth", "Date of birth", { type: "date", required: true }),
        field("gender", "Gender", { type: "select", required: true, options: ["Male", "Female"] }),
        field("nationality", "Nationality", { required: true, maxLength: 100 }),
        field("placeOfBirth", "Place and country of birth", { required: true, maxLength: 200 }),
        field("religion", "Religion", { allowNotApplicable: true, maxLength: 100, hint: "Required only where the institution requires it; mark Not applicable otherwise." }),
        field("denomination", "Denomination", { allowNotApplicable: true, maxLength: 100 }),
        field("passportNumber", "International passport number", { allowNotApplicable: true, maxLength: 50 }),
        field("passportPlaceOfIssue", "Passport place of issue", { allowNotApplicable: true, maxLength: 100 }),
        field("passportExpiry", "Passport expiry date", { type: "date", allowNotApplicable: true }),
      ],
    },
    {
      id: "contact",
      title: "Contact and Address Information",
      fields: [
        field("currentAddress", "Current address", { type: "textarea", required: true, maxLength: 500 }),
        field("permanentAddress", "Permanent address", { type: "textarea", allowNotApplicable: true, maxLength: 500 }),
        field("telephone", "Contact telephone", { type: "tel", required: true, maxLength: 30 }),
        field("email", "Email address", { type: "email", required: true, maxLength: 254 }),
      ],
    },
    {
      id: "parent",
      title: "Parent/Guardian Information",
      fields: [
        field("parentName", "Parent/guardian full name", { required: true, allowNotApplicable: true, maxLength: 150 }),
        field("parentRelationship", "Relationship", { required: true, allowNotApplicable: true, maxLength: 100 }),
        field("parentTelephone", "Parent/guardian telephone", { type: "tel", required: true, allowNotApplicable: true, maxLength: 30 }),
        field("parentAddress", "Parent/guardian address", { type: "textarea", allowNotApplicable: true, maxLength: 500 }),
        field("parentOccupation", "Parent/guardian occupation", { allowNotApplicable: true, maxLength: 150 }),
      ],
    },
    {
      id: "emergency",
      title: "Emergency Contact",
      fields: [
        field("emergencyName", "Emergency contact name", { required: true, maxLength: 150 }),
        field("emergencyRelationship", "Relationship", { required: true, maxLength: 100 }),
        field("emergencyTelephone", "Emergency contact telephone", { type: "tel", required: true, maxLength: 30 }),
        field("emergencyAddress", "Emergency contact address", { type: "textarea", allowNotApplicable: true, maxLength: 500 }),
      ],
    },
    {
      id: "education",
      title: "Educational Background and Training",
      fields: [
        field("primarySchool", "Primary/elementary school", { required: true, allowNotApplicable: true, maxLength: 200 }),
        field("primaryYears", "Primary school years attended", { allowNotApplicable: true, maxLength: 50 }),
        field("secondarySchool", "Secondary school", { required: true, allowNotApplicable: true, maxLength: 200 }),
        field("secondaryYears", "Secondary school years attended", { required: true, allowNotApplicable: true, maxLength: 50 }),
        field("languagesRead", "Languages read", { required: true, maxLength: 200 }),
        field("languagesWritten", "Languages written", { required: true, maxLength: 200 }),
      ],
    },
    {
      id: "previous",
      title: "Previous College/University Qualifications",
      fields: [
        field("collegeInstitution", "College/university attended", { required: true, allowNotApplicable: true, maxLength: 250 }),
        field("collegeCourse", "Course of study", { allowNotApplicable: true, maxLength: 200 }),
        field("collegeDegree", "Degree/qualification awarded", { allowNotApplicable: true, maxLength: 200 }),
        field("collegeGraduationDate", "Graduation date", { allowNotApplicable: true, maxLength: 50 }),
      ],
      repeatables: [
        {
          id: "previousQualifications",
          label: "Additional previous qualifications",
          itemLabel: "Qualification",
          initialRows: 0,
          maxRows: 5,
          fields: [
            field("institution", "Institution", { maxLength: 250 }),
            field("qualification", "Qualification", { maxLength: 200 }),
            field("graduationDate", "Graduation date", { maxLength: 50 }),
          ],
        },
      ],
    },
    {
      id: "programmeDetails",
      title: "Programme, Major and Minor",
      fields: [
        field("major", "Major", { allowNotApplicable: true, maxLength: 200 }),
        field("minor", "Minor", { allowNotApplicable: true, maxLength: 200 }),
      ],
    },
    {
      id: "declaration",
      title: "Applicant Declaration",
      fields: [
        field(
          "declarationAccepted",
          "I declare that the information I have provided in this application is true, complete and accurate to the best of my knowledge.",
          { type: "checkbox", required: true },
        ),
      ],
    },
    {
      id: "signature",
      title: "Signature and Date",
      fields: [
        field("signatureName", "Applicant signature (type your full name)", { required: true, maxLength: 150 }),
        field("signatureDate", "Date", { type: "date", required: true }),
      ],
    },
  ],
};

const proficiencyDefinition: RegistrationDefinition = {
  programmeId: "proficiency",
  title: registrationFormTitles.proficiency,
  sections: [
    {
      id: "applicant",
      title: "Applicant Details",
      fields: [
        field("fullName", "Full name", { required: true, maxLength: 150 }),
        field("phone", "Phone number", { type: "tel", required: true, maxLength: 30 }),
        field("whatsapp", "WhatsApp number", { type: "tel", required: true, maxLength: 30 }),
        field("email", "Email address", { type: "email", required: true, maxLength: 254 }),
        field("country", "Country", { required: true, maxLength: 100 }),
        field("residentialAddress", "Residential address", { type: "textarea", required: true, maxLength: 500 }),
        field("previousInstitution", "Previous institution", { required: true, maxLength: 250 }),
        field("qualifications", "Qualifications", { type: "textarea", maxLength: 2000 }),
      ],
    },
  ],
};

export const registrationDefinitions: Record<ProgrammeId, RegistrationDefinition> = {
  basic: basicDefinition,
  diploma: diplomaDefinition,
  bsc: bscDefinition,
  postgraduate: postgraduateDefinition,
  proficiency: proficiencyDefinition,
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const controlCharacterPattern = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

function fieldErrorMessage(
  definition: FieldDefinition,
  rawValue: string,
): string | undefined {
  const value = rawValue.trim();
  if (value === "") {
    return definition.required ? "This field is required." : undefined;
  }
  if (value === NOT_APPLICABLE && definition.allowNotApplicable) return undefined;
  if (controlCharacterPattern.test(value)) return "Remove unsupported control characters.";
  if (value.length > (definition.maxLength ?? DEFAULT_MAX_LENGTH)) {
    return `Keep this answer to ${definition.maxLength ?? DEFAULT_MAX_LENGTH} characters or fewer.`;
  }
  if (definition.type === "email" && !emailPattern.test(value)) {
    return "Enter a valid email address.";
  }
  if (definition.type === "tel") {
    const digits = value.replace(/\D/g, "").length;
    if (!/^[+()\d\s.-]+$/.test(value) || digits < 7 || digits > 15) {
      return "Enter a valid phone number.";
    }
  }
  if (definition.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return "Choose a valid date.";
  }
  if (
    (definition.type === "select" || definition.type === "year") &&
    definition.options &&
    !definition.options.includes(value)
  ) {
    return "Choose a value from the list.";
  }
  return undefined;
}

export function rowKey(repeatableId: string, index: number, fieldId: string) {
  return `${repeatableId}.${index}.${fieldId}`;
}

export function validateSection(
  section: SectionDefinition,
  answers: Answers,
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const definition of section.fields) {
    const value = answers[definition.id];
    if (definition.type === "checkbox") {
      if (definition.required && value !== true) {
        errors[definition.id] = "Tick this box to continue.";
      }
      continue;
    }
    const message = fieldErrorMessage(
      definition,
      typeof value === "string" ? value : "",
    );
    if (message) errors[definition.id] = message;
  }

  for (const repeatable of section.repeatables ?? []) {
    const rows = Array.isArray(answers[repeatable.id])
      ? (answers[repeatable.id] as AnswerRow[])
      : [];
    const filledRows = rows
      .map((row, index) => ({ row, index }))
      .filter(({ row }) => Object.values(row).some((value) => value.trim() !== ""));
    if (repeatable.required && filledRows.length === 0) {
      errors[repeatable.id] = `Add at least one ${repeatable.itemLabel.toLowerCase()}.`;
    }
    for (const { row, index } of filledRows) {
      for (const definition of repeatable.fields) {
        const message = fieldErrorMessage(definition, row[definition.id] ?? "");
        if (message) errors[rowKey(repeatable.id, index, definition.id)] = message;
      }
    }
  }

  return errors;
}

export function validateRegistrationAnswers(
  definition: RegistrationDefinition,
  answers: Answers,
): Record<string, string> {
  return definition.sections.reduce<Record<string, string>>(
    (errors, section) => ({ ...errors, ...validateSection(section, answers) }),
    {},
  );
}

export function createInitialAnswers(definition: RegistrationDefinition): Answers {
  const answers: Answers = {};
  for (const section of definition.sections) {
    for (const item of section.fields) {
      answers[item.id] = item.type === "checkbox" ? false : "";
    }
    for (const repeatable of section.repeatables ?? []) {
      answers[repeatable.id] = Array.from({ length: repeatable.initialRows }, () =>
        Object.fromEntries(repeatable.fields.map((item) => [item.id, ""])),
      );
    }
  }
  return answers;
}

/** Trims text, removes blank repeatable rows, and keeps every defined field so nothing is dropped. */
export function cleanAnswers(definition: RegistrationDefinition, answers: Answers): Answers {
  const cleaned: Answers = {};
  for (const section of definition.sections) {
    for (const item of section.fields) {
      const value = answers[item.id];
      cleaned[item.id] = item.type === "checkbox"
        ? value === true
        : typeof value === "string" ? value.trim() : "";
    }
    for (const repeatable of section.repeatables ?? []) {
      const rows = Array.isArray(answers[repeatable.id])
        ? (answers[repeatable.id] as AnswerRow[])
        : [];
      cleaned[repeatable.id] = rows
        .filter((row) => Object.values(row).some((value) => value.trim() !== ""))
        .map((row) =>
          Object.fromEntries(
            repeatable.fields.map((item) => [item.id, (row[item.id] ?? "").trim()]),
          ),
        );
    }
  }
  return cleaned;
}

function text(answers: Answers, id: string): string {
  const value = answers[id];
  return typeof value === "string" ? value : "";
}

function rows(answers: Answers, id: string): AnswerRow[] {
  const value = answers[id];
  return Array.isArray(value) ? value : [];
}

function joinParts(parts: string[]) {
  return parts.map((part) => part.trim()).filter(Boolean).join(", ");
}

export type RegistrationSummary = {
  fullName: string;
  phone: string;
  whatsapp: string;
  email: string;
  country: string;
  residentialAddress: string;
  previousInstitution: string;
  qualifications: string;
};

/**
 * Derives the summary fields kept at the top level of each registration document so existing
 * admin search and listing continue to work. The full answers are always stored in `answers`.
 */
export function buildRegistrationSummary(
  programmeId: ProgrammeId,
  answers: Answers,
): RegistrationSummary {
  let summary: RegistrationSummary;
  switch (programmeId) {
    case "basic":
      summary = {
        fullName: joinParts([text(answers, "surname"), text(answers, "otherNames")]),
        phone: text(answers, "telephone"),
        whatsapp: "",
        email: text(answers, "email"),
        country: text(answers, "nationality"),
        residentialAddress: text(answers, "contactAddress"),
        previousInstitution: text(answers, "highestInstitution"),
        qualifications: text(answers, "highestQualification"),
      };
      break;
    case "diploma":
    case "bsc":
      summary = {
        fullName: joinParts([text(answers, "firstName"), text(answers, "lastName")]),
        phone: text(answers, "mobile"),
        whatsapp: "",
        email: text(answers, "email"),
        country: text(answers, "primaryAddressCountry"),
        residentialAddress: joinParts([
          text(answers, "primaryAddressStreet"),
          text(answers, "primaryAddressCity"),
          text(answers, "primaryAddressState"),
          text(answers, "primaryAddressPostalCode"),
          text(answers, "primaryAddressCountry"),
        ]),
        previousInstitution: rows(answers, "academicHistory")[0]?.institutionName ?? "",
        qualifications: "",
      };
      break;
    case "postgraduate":
      summary = {
        fullName: text(answers, "fullLegalName"),
        phone: text(answers, "telephone"),
        whatsapp: "",
        email: text(answers, "email"),
        country: text(answers, "nationality"),
        residentialAddress: text(answers, "currentAddress"),
        previousInstitution: text(answers, "collegeInstitution"),
        qualifications: "",
      };
      break;
    case "proficiency":
      summary = {
        fullName: text(answers, "fullName"),
        phone: text(answers, "phone"),
        whatsapp: text(answers, "whatsapp"),
        email: text(answers, "email"),
        country: text(answers, "country"),
        residentialAddress: text(answers, "residentialAddress"),
        previousInstitution: text(answers, "previousInstitution"),
        qualifications: text(answers, "qualifications"),
      };
      break;
  }
  // Limits match the Firestore security rules for these top-level fields.
  return {
    fullName: summary.fullName.slice(0, 150),
    phone: summary.phone.slice(0, 64),
    whatsapp: summary.whatsapp.slice(0, 64),
    email: summary.email.slice(0, 254),
    country: summary.country.slice(0, 100),
    residentialAddress: summary.residentialAddress.slice(0, 500),
    previousInstitution: summary.previousInstitution.slice(0, 250),
    qualifications: summary.qualifications.slice(0, 2000),
  };
}

export type DescribedSection = {
  title: string;
  rows: { label: string; value: string }[];
};

/** Produces labelled, readable rows for the admin dashboard and the review step. */
export function describeRegistrationAnswers(
  definition: RegistrationDefinition,
  answers: Answers,
): DescribedSection[] {
  return definition.sections.map((section) => {
    const described: DescribedSection["rows"] = [];
    for (const item of section.fields) {
      const value = answers[item.id];
      const display = typeof value === "boolean"
        ? (value ? "Yes" : "No")
        : typeof value === "string" && value !== "" ? value : "Not provided";
      described.push({ label: item.label, value: display });
    }
    for (const repeatable of section.repeatables ?? []) {
      const items = rows(answers, repeatable.id);
      if (items.length === 0) {
        described.push({ label: repeatable.label, value: "Not provided" });
      }
      items.forEach((row, index) => {
        const value = repeatable.fields
          .map((item) => (row[item.id] ? `${item.label}: ${row[item.id]}` : ""))
          .filter(Boolean)
          .join("; ");
        described.push({
          label: `${repeatable.itemLabel} ${index + 1}`,
          value: value || "Not provided",
        });
      });
    }
    return { title: section.title, rows: described };
  });
}
