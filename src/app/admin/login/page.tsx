"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { isAuthorisedAdmin, signInAdmin, signOutAdmin } from "@/lib/admin-auth";

const fieldClass = "mt-1 block min-h-11 w-full rounded-xl border border-green-border bg-white px-3 py-2 text-ink";
const buttonClass = "min-h-11 w-full rounded-xl bg-green-primary px-4 py-2 font-bold text-ink disabled:opacity-50";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const user = await signInAdmin(email, password);
      if (await isAuthorisedAdmin(user)) {
        router.replace("/admin/dashboard");
        return;
      }

      await signOutAdmin();
      setError("This account does not have administrator access.");
    } catch {
      setError("Sign-in failed. Check your email and password and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold text-ink">Administrator sign in</h1>
      <p className="mt-2 text-muted">Green Centre Admin Dashboard</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <label className="block font-semibold text-ink">
          Email
          <input
            className={fieldClass}
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="block font-semibold text-ink">
          Password
          <input
            className={fieldClass}
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? (
          <p role="alert" className="rounded-xl bg-red-soft px-4 py-3 text-ink">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={busy} className={buttonClass}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
