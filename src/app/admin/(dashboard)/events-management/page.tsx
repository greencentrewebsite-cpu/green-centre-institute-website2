import { AdminSectionPlaceholder } from "@/components/admin/admin-section-placeholder";
import { FirebaseEventsAdmin } from "@/components/admin/firebase-events-admin";

export default function AdminEventsManagementPage() {
  if (process.env.NEXT_PUBLIC_FIREBASE_EVENTS_ENABLED === "true") {
    return <FirebaseEventsAdmin />;
  }

  return (
    <AdminSectionPlaceholder title="Events Management">
      <p>
        Firebase Events management is awaiting approval and deployment of its security rules.
        Event image uploads remain disabled until Firebase Storage is approved.
      </p>
    </AdminSectionPlaceholder>
  );
}
