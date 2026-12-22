"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { firebaseAuth, isAuthorisedAdmin, signOutAdmin } from "@/lib/admin-auth";

type GateState = "checking" | "authorised" | "unauthorised";

export function AdminGate({ children }: { children: (user: User) => ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<GateState>("checking");
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let active = true;
    let authVersion = 0;
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (currentUser) => {
      const version = ++authVersion;
      setUser(null);
      setState("checking");
      if (!currentUser) {
        router.replace("/admin/login");
        return;
      }

      try {
        const allowed = await isAuthorisedAdmin(currentUser);
        if (!active || version !== authVersion) return;
        if (allowed) {
          setUser(currentUser);
          setState("authorised");
          return;
        }
      } catch {
        // A failed allow-list check is treated the same as no access.
      }

      if (!active || version !== authVersion) return;
      setUser(null);
      setState("unauthorised");
      await signOutAdmin();
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [router]);

  if (state === "authorised" && user) {
    return <>{children(user)}</>;
  }

  if (state === "unauthorised") {
    return (
      <div className="mx-auto max-w-xl px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-ink">Access not authorised</h1>
        <p className="mt-3 text-muted">
          This account does not have administrator access to the Green Centre dashboard.
        </p>
        <button
          type="button"
          onClick={() => router.replace("/admin/login")}
          className="mt-6 min-h-11 rounded-xl bg-green-primary px-4 py-2 font-bold text-ink"
        >
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-6 py-16 text-center text-muted" role="status">
      Checking administrator access…
    </div>
  );
}
