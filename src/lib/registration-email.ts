import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { programmeTitles, isProgrammeId } from "@/lib/registration-form-validation";

type NotificationApplication = {
  id: string;
  reference_number: string;
  programme_id: string;
  submitted_at: string;
  applicants: {
    full_legal_name: string;
    email: string;
    phone: string;
  };
};

export async function sendRegistrationNotification(
  client: SupabaseClient,
  applicationId: string,
  actorId?: string,
): Promise<boolean> {
  const { data: claimed, error: claimError } = await client.rpc(
    "claim_registration_notification",
    { p_application_id: applicationId, p_actor: actorId ?? null },
  );
  if (claimError) {
    console.error("Registration notification claim failed", { code: claimError.code });
    throw new Error("notification_claim_failed");
  }
  if (!claimed) return false;

  const { data, error } = await client
    .from("applications")
    .select("id, reference_number, programme_id, submitted_at, applicants!inner(full_legal_name, email, phone)")
    .eq("id", applicationId)
    .single();
  const application = data as NotificationApplication | null;
  let sent = false;
  if (error || !application || !isProgrammeId(application.programme_id)) {
    console.error("Registration notification details unavailable", { code: error?.code });
  } else {
    const serviceId = process.env.EMAILJS_SERVICE_ID;
    const templateId = process.env.EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.EMAILJS_PUBLIC_KEY;
    const privateKey = process.env.EMAILJS_PRIVATE_KEY;
    if (!serviceId || !templateId || !publicKey || !privateKey) {
      console.error("Registration notification is not configured");
    } else {
      const programme = programmeTitles[application.programme_id];
      const message = [
        `Application reference: ${application.reference_number}`,
        `Applicant name: ${application.applicants.full_legal_name}`,
        `Email: ${application.applicants.email}`,
        `Phone: ${application.applicants.phone}`,
        `Selected programme: ${programme}`,
        `Submission date: ${application.submitted_at}`,
      ].join("\n");
      try {
        const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
          method: "POST",
          cache: "no-store",
          signal: AbortSignal.timeout(10000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            service_id: serviceId,
            template_id: templateId,
            user_id: publicKey,
            accessToken: privateKey,
            template_params: {
              to_email: "greencentrewebsite@gmail.com",
              subject: `New registration ${application.reference_number}`,
              message,
              reference_number: application.reference_number,
            },
          }),
        });
        sent = response.ok;
        if (!sent) console.error("Registration email dispatch failed", { status: response.status });
      } catch (sendError) {
        console.error("Registration email dispatch could not reach the email provider", sendError);
      }
    }
  }

  const { data: updated, error: updateError } = await client.from("applications")
    .update({ notification_status: sent ? "sent" : "failed" })
    .eq("id", applicationId)
    .eq("notification_status", "sending")
    .select("id")
    .maybeSingle();
  if (updateError || !updated) {
    console.error("Registration notification status update failed", { code: updateError?.code ?? "not_updated" });
    throw new Error("notification_status_update_failed");
  }
  return sent;
}
