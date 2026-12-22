import type { ReactNode } from "react";

export function AdminSectionPlaceholder({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-green-border bg-white p-6">
      <h1 className="text-2xl font-bold text-ink">{title}</h1>
      <div className="mt-3 text-muted">{children}</div>
    </div>
  );
}
