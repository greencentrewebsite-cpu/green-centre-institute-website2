import type { ProgrammeId } from "@/lib/programmes";
import type { OLevelSubject } from "@/lib/registration-form-validation";

export const applicationStatuses = ["submitted", "under_review", "approved", "rejected", "enrolled"] as const;
export const paymentStatuses = ["pending", "verified"] as const;
export type RegistrationRecord = {
  id: string;
  reference_number: string;
  programme_id: ProgrammeId;
  application_route: string;
  status: string;
  payment_status: string;
  notification_status: string;
  submitted_at: string;
  updated_at: string;
  notes: string | null;
  applicants: {
    full_legal_name: string;
    phone: string;
    whatsapp: string;
    email: string;
    country: string;
    residential_address: string;
    academic_backgrounds: {
      previous_institution: string | null;
      educational_qualifications: string | null;
      o_level_subjects: OLevelSubject[];
    } | null;
  };
  application_documents: {
    id: string;
    document_type: string;
    file_name: string;
  }[];
};

export function filterRegistrations(
  records: RegistrationRecord[],
  filters: { search: string; programme: string; date: string; status: string; payment: string },
) {
  const query = filters.search.trim().toLowerCase();
  return records.filter((record) =>
    (!query || [record.reference_number, record.applicants.full_legal_name, record.applicants.email]
      .some((value) => value?.toLowerCase().includes(query))) &&
    (!filters.programme || record.programme_id === filters.programme) &&
    (!filters.date || record.submitted_at.slice(0, 10) === filters.date) &&
    (!filters.status || record.status === filters.status) &&
    (!filters.payment || record.payment_status === filters.payment),
  );
}
