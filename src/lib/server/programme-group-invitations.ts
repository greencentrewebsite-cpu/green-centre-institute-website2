import "server-only";
import type { ProgrammeId } from "@/lib/programmes";

// Do not expose these until saved applications, verified payment, and admin approval are enforced.
export const programmeGroupInvitations: Partial<Record<ProgrammeId, string>> = {
  basic:
    "https://chat.whatsapp.com/K6veLVzAwj01bRW5okUAWu?s=cl&p=i&ilr=4&iam=2",
  diploma:
    "https://chat.whatsapp.com/CWHSfgOecM7G7sBQuGuOyU?s=cl&p=i&ilr=4&iam=2",
  bsc: "https://chat.whatsapp.com/FYJ551N7772A9JIoS3Fitz?s=cl&p=i&ilr=4&iam=2",
  postgraduate:
    "https://chat.whatsapp.com/LiYgAurThYYAR5wJQUis9q?s=cl&p=i&ilr=4&iam=2",
};
