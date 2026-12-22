import { AdminSectionPlaceholder } from "@/components/admin/admin-section-placeholder";

export default function AdminNotificationsPage() {
  return (
    <AdminSectionPlaceholder title="Notifications">
      <p>
        Email and SMS delivery status will be shown here in Phases 6 and 7. SMS stays disabled
        until Termii credentials and sender ID approval are supplied.
      </p>
    </AdminSectionPlaceholder>
  );
}
