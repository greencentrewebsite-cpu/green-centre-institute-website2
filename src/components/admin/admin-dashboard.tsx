"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "firebase/auth";
import { signOutAdmin } from "@/lib/admin-auth";
import { AdminGate } from "@/components/admin/admin-gate";

export const adminNavigation = [
  { href: "/admin/dashboard", label: "Overview" },
  { href: "/admin/admissions", label: "Admissions" },
  { href: "/admin/events-management", label: "Events Management" },
  { href: "/admin/notifications", label: "Notifications" },
  { href: "/admin/settings", label: "Settings" },
] as const;

function DashboardShell({ user, children }: { user: User; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    await signOutAdmin();
    router.replace("/admin/login");
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 md:flex-row">
      <aside className="md:w-56 md:shrink-0">
        <p className="text-sm text-muted">Signed in as</p>
        <p className="break-all font-semibold text-ink">{user.email}</p>
        <nav aria-label="Dashboard sections" className="mt-4">
          <ul className="flex flex-col gap-1">
            {adminNavigation.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`block min-h-11 rounded-xl px-4 py-2 font-semibold ${
                      active ? "bg-green-primary text-ink" : "text-ink hover:bg-green-faded"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <button
          type="button"
          onClick={handleSignOut}
          className="mt-6 min-h-11 w-full rounded-xl border border-red-accent px-4 py-2 font-semibold text-ink"
        >
          Sign out
        </button>
      </aside>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}

export function AdminDashboard({ children }: { children: ReactNode }) {
  return (
    <AdminGate>
      {(user) => <DashboardShell user={user}>{children}</DashboardShell>}
    </AdminGate>
  );
}
