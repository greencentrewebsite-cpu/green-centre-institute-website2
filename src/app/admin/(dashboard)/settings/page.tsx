import { AdminSectionPlaceholder } from "@/components/admin/admin-section-placeholder";

export default function AdminSettingsPage() {
  return (
    <AdminSectionPlaceholder title="Settings">
      <p>
        Administrator access is controlled by the <code>admins</code> collection in Firestore. Each
        entry is keyed by a Firebase Auth user ID and can only be created from the Firebase Console
        or Admin SDK.
      </p>
    </AdminSectionPlaceholder>
  );
}
