import { programmeIds } from "@/lib/programmes";

export const enquiryCategories = [
  { id: "programmes", label: "Programme enquiries", needsProgramme: true },
  { id: "registration", label: "Registration and admission", needsProgramme: true },
  { id: "requirements", label: "Educational requirements", needsProgramme: true },
  { id: "payment", label: "Payment enquiries", needsProgramme: false },
  { id: "student-support", label: "Existing student assistance", needsProgramme: true },
  { id: "general", label: "General enquiries", needsProgramme: false },
  { id: "other", label: "Other enquiries", needsProgramme: false },
] as const;

export type EnquiryCategory = (typeof enquiryCategories)[number]["id"];
export type EnquiryContactMethod = "email" | "phone";

export type EnquirySubmission = {
  category: string;
  name: string;
  programmeId: string;
  message: string;
  wantsFollowUp: boolean;
  contactMethod: string;
  contactValue: string;
  website: string;
};

export type EnquiryErrors = Partial<
  Record<
    | "category"
    | "name"
    | "programmeId"
    | "message"
    | "wantsFollowUp"
    | "contactMethod"
    | "contactValue",
    string
  >
>;

const categoryIds = new Set<string>(
  enquiryCategories.map((category) => category.id),
);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[+()\d.\-\s]+$/;
const controlCharacters = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export function validateEnquiry(enquiry: EnquirySubmission): EnquiryErrors {
  const errors: EnquiryErrors = {};
  const name = enquiry.name.trim();
  const message = enquiry.message.trim();

  if (!categoryIds.has(enquiry.category)) {
    errors.category = "Choose an enquiry category.";
  }

  if (
    name.length < 2 ||
    name.length > 100 ||
    controlCharacters.test(name)
  ) {
    errors.name = "Enter a name between 2 and 100 characters.";
  }

  if (
    enquiry.programmeId &&
    !programmeIds.some((programmeId) => programmeId === enquiry.programmeId)
  ) {
    errors.programmeId = "Choose a programme from the list.";
  }

  if (
    message.length < 10 ||
    message.length > 2000 ||
    controlCharacters.test(message)
  ) {
    errors.message = "Enter an enquiry between 10 and 2,000 characters.";
  }

  if (enquiry.wantsFollowUp !== true) {
    errors.wantsFollowUp = "Confirm that you want an administrator to follow up.";
  }

  if (
    enquiry.contactMethod !== "email" &&
    enquiry.contactMethod !== "phone"
  ) {
    errors.contactMethod = "Choose email or telephone for a reply.";
  } else {
    const contactValue = enquiry.contactValue.trim();

    if (enquiry.contactMethod === "email") {
      if (
        contactValue.length > 254 ||
        !emailPattern.test(contactValue) ||
        controlCharacters.test(contactValue)
      ) {
        errors.contactValue = "Enter a valid email address.";
      }
    } else {
      const digitCount = contactValue.replace(/\D/g, "").length;

      if (
        !phonePattern.test(contactValue) ||
        digitCount < 7 ||
        digitCount > 20
      ) {
        errors.contactValue = "Enter a valid telephone number.";
      }
    }
  }

  return errors;
}

export function getApprovedEnquiryAnswer(
  category: EnquiryCategory,
  message: string,
) {
  if (/\b(fee|fees|tuition|cost|price|charge)\b/i.test(message)) {
    return "Current tuition fees and other charges have not been verified in the published information. Please ask an administrator to confirm them before making any payment.";
  }

  if (/\b(duration|how long|years?|months?|study period)\b/i.test(message)) {
    return "A verified duration for this programme is not published. An administrator will need to confirm the current study period.";
  }

  if (/\b(accredit|award|degree.awarding|university|partner)\b/i.test(message)) {
    return "I can't confirm accreditation, awarding authority, or partnership arrangements from the published information. Please ask an administrator to verify these details.";
  }

  switch (category) {
    case "programmes":
      return "Green Centre's published profile describes training, skills acquisition, capacity development for healthcare providers, and support for natural and alternative medicine practice. Programme-specific curriculum and entry details are awaiting institute confirmation.";
    case "registration":
      return "The online registration is currently a preview and cannot save applications. Please do not enter real personal information in it. An administrator can confirm when registration is available.";
    case "requirements":
      return "Programme-specific admission and educational requirements have not been verified in the published information. An administrator must confirm them; this assistant cannot assess eligibility.";
    case "payment":
      return "Payment is handled separately and manually. Verified payment instructions and payment status are not available through this assistant. Please confirm payment details directly with Green Centre before paying.";
    case "student-support":
      return "I can't access student records, application status, or private account details. Please contact Green Centre directly and share any reference only through a private channel.";
    case "general":
      return "Green Centre's published profile describes a focus on quality, education, research, training, and capacity development in natural and alternative medicine. For details not published on the official website, an administrator will need to confirm.";
    case "other":
      return "I don't have enough verified information to answer that reliably. An administrator will need to confirm it.";
  }
}
