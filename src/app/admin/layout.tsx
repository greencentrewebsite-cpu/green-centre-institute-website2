import type { ReactNode } from "react";

export default function AdminPortalLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-green-border bg-white px-6 py-4">
        <p className="font-bold text-ink">Green Centre Institute</p>
        <p className="text-sm text-muted">Private administrator portal</p>
      </header>
      <main>{children}</main>
    </>
  );
}
