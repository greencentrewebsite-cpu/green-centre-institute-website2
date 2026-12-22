"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  eventCategories,
  eventStatuses,
  type EventInput,
  type EventStatus,
  type InstituteEvent,
} from "@/lib/events";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { AdminGate } from "@/components/admin/admin-gate";

const blankEvent: EventInput = {
  title: "",
  category: "",
  description: "",
  startsAt: "",
  endsAt: "",
  venue: "",
  onlineMeetingDetails: "",
  flyerPath: "",
  status: "draft",
};

const fieldClass =
  "mt-2 block min-h-12 w-full rounded-xl border border-green-border bg-white px-4 py-3 text-base text-ink focus:border-green-deep focus:outline-none focus:ring-4 focus:ring-green-primary/20";

function toLocalDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function eventToInput(event: InstituteEvent): EventInput {
  return {
    title: event.title,
    category: event.category,
    description: event.description,
    startsAt: toLocalDateTime(event.starts_at),
    endsAt: toLocalDateTime(event.ends_at),
    venue: event.venue,
    onlineMeetingDetails: event.online_meeting_details ?? "",
    flyerPath: event.flyer_path ?? "",
    status: event.status,
  };
}

function bearerHeaders(session: Session) {
  return { Authorization: `Bearer ${session.access_token}` };
}

function statusLabel(status: EventStatus) {
  return status[0].toUpperCase() + status.slice(1);
}

export default function EventsAdminPage() {
  return <AdminGate>{() => <LegacyEventsAdminPage />}</AdminGate>;
}

function LegacyEventsAdminPage() {
  const supabase = getSupabaseBrowserClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [events, setEvents] = useState<InstituteEvent[]>([]);
  const [form, setForm] = useState<EventInput>(blankEvent);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedFlyer, setSelectedFlyer] = useState<File | null>(null);
  const [clearFlyer, setClearFlyer] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) setError("Your admin session could not be loaded.");
      setSession(data.session);
      setIsCheckingSession(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setError("");
      setNotice("");
    });
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  const loadEvents = useCallback(async () => {
    if (!session) return;
    const response = await fetch("/api/admin/events", {
      headers: bearerHeaders(session),
      cache: "no-store",
    });
    const result = (await response.json()) as {
      events?: InstituteEvent[];
      error?: string;
    };
    if (!response.ok || !result.events) {
      throw new Error(
        result.error === "event_admin_access_required"
          ? "This authenticated account is not authorized to manage events."
          : "Events could not be loaded. Confirm the Events database setup.",
      );
    }
    setEvents(result.events);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const timer = window.setTimeout(() => {
      void loadEvents().catch((loadError: unknown) => {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Events could not be loaded.",
        );
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadEvents, session]);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setError("");
    setIsBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setIsBusy(false);
    if (signInError) setError("Sign in failed. Check your admin credentials.");
  }

  function startEditing(event: InstituteEvent) {
    setEditingId(event.id);
    setForm(eventToInput(event));
    setSelectedFlyer(null);
    setClearFlyer(false);
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(blankEvent);
    setSelectedFlyer(null);
    setClearFlyer(false);
  }

  async function uploadFlyer() {
    if (!session || !selectedFlyer) return form.flyerPath;
    const data = new FormData();
    data.set("flyer", selectedFlyer);
    const response = await fetch("/api/admin/events/upload", {
      method: "POST",
      headers: bearerHeaders(session),
      body: data,
    });
    const result = (await response.json()) as { path?: string; error?: string };
    if (!response.ok || !result.path) {
      throw new Error("The event flyer could not be securely uploaded.");
    }
    return result.path;
  }

  async function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setError("");
    setNotice("");
    setIsBusy(true);

    try {
      const flyerPath = clearFlyer ? "" : await uploadFlyer();
      const payload = {
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : "",
        flyerPath,
      };
      const response = await fetch(
        editingId ? `/api/admin/events/${editingId}` : "/api/admin/events",
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            ...bearerHeaders(session),
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(
          result.error === "validation_failed"
            ? "Check the event details and try again."
            : "The event could not be saved.",
        );
      }

      await loadEvents();
      setNotice(editingId ? "Event updated." : "Event created.");
      resetForm();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "The event could not be saved.",
      );
    } finally {
      setIsBusy(false);
    }
  }

  async function deleteEvent(event: InstituteEvent) {
    if (!session || !window.confirm(`Delete "${event.title}" permanently?`)) {
      return;
    }
    setError("");
    setNotice("");
    setIsBusy(true);
    try {
      const response = await fetch(`/api/admin/events/${event.id}`, {
        method: "DELETE",
        headers: bearerHeaders(session),
      });
      if (!response.ok) throw new Error("The event could not be deleted.");
      await loadEvents();
      if (editingId === event.id) resetForm();
      setNotice("Event deleted.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "The event could not be deleted.",
      );
    } finally {
      setIsBusy(false);
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError("The admin session could not be closed.");
  }

  if (!supabase) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <p className="rounded-2xl border border-red-accent bg-red-soft p-5 text-ink">
          Supabase authentication is not configured for this website.
        </p>
      </main>
    );
  }

  if (isCheckingSession) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p aria-live="polite">Checking administrator session…</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-green-border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-bold uppercase tracking-widest text-green-deep">
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Events Management</h1>
          <p className="mt-3 leading-7 text-muted">
            Sign in with an authorized Supabase administrator account.
          </p>
          <form className="mt-6 space-y-4" onSubmit={handleSignIn}>
            <label className="block text-sm font-semibold text-ink">
              Email
              <input
                autoComplete="username"
                className={fieldClass}
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label className="block text-sm font-semibold text-ink">
              Password
              <input
                autoComplete="current-password"
                className={fieldClass}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            {error && (
              <p className="rounded-xl bg-red-soft p-3 text-sm text-ink" role="alert">
                {error}
              </p>
            )}
            <button
              className="min-h-12 w-full rounded-xl bg-green-primary px-5 py-3 font-bold text-ink disabled:opacity-60"
              disabled={isBusy || !supabase}
              type="submit"
            >
              {isBusy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-green-deep">
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Events Management</h1>
          <p className="mt-2 text-sm text-muted">{session.user.email}</p>
        </div>
        <button
          className="min-h-11 rounded-xl border border-green-border bg-white px-4 py-2 text-sm font-bold text-ink"
          onClick={() => void signOut()}
          type="button"
        >
          Sign out
        </button>
      </header>

      {(error || notice) && (
        <p
          className={`rounded-xl p-4 text-sm font-semibold ${
            error
              ? "border border-red-accent bg-red-soft text-ink"
              : "border border-green-border bg-green-faded text-green-deep"
          }`}
          role={error ? "alert" : "status"}
        >
          {error || notice}
        </p>
      )}

      <section className="rounded-3xl border border-green-border bg-white p-5 shadow-sm sm:p-8">
        <h2 className="text-xl font-bold text-ink">
          {editingId ? "Edit event" : "Create event"}
        </h2>
        <form className="mt-6 grid gap-5 md:grid-cols-2" onSubmit={saveEvent}>
          <label className="block text-sm font-semibold text-ink">
            Event title
            <input
              className={fieldClass}
              maxLength={200}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
              required
              value={form.title}
            />
          </label>
          <label className="block text-sm font-semibold text-ink">
            Programme category
            <select
              className={fieldClass}
              onChange={(event) =>
                setForm({ ...form, category: event.target.value })
              }
              required
              value={form.category}
            >
              <option value="">Select a category</option>
              {eventCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold text-ink">
            Event date and start time
            <input
              className={fieldClass}
              onChange={(event) =>
                setForm({ ...form, startsAt: event.target.value })
              }
              required
              type="datetime-local"
              value={form.startsAt}
            />
          </label>
          <label className="block text-sm font-semibold text-ink">
            End date and time (optional)
            <input
              className={fieldClass}
              onChange={(event) =>
                setForm({ ...form, endsAt: event.target.value })
              }
              type="datetime-local"
              value={form.endsAt}
            />
          </label>
          <label className="block text-sm font-semibold text-ink md:col-span-2">
            Description
            <textarea
              className={`${fieldClass} min-h-32`}
              maxLength={5000}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              required
              value={form.description}
            />
          </label>
          <label className="block text-sm font-semibold text-ink">
            Venue
            <input
              className={fieldClass}
              maxLength={300}
              onChange={(event) =>
                setForm({ ...form, venue: event.target.value })
              }
              required
              value={form.venue}
            />
          </label>
          <label className="block text-sm font-semibold text-ink">
            Event status
            <select
              className={fieldClass}
              onChange={(event) =>
                setForm({ ...form, status: event.target.value })
              }
              value={form.status}
            >
              {eventStatuses.map((status) => (
                <option key={status} value={status}>
                  {statusLabel(status)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold text-ink md:col-span-2">
            Online meeting details (optional)
            <textarea
              className={`${fieldClass} min-h-24`}
              maxLength={2000}
              onChange={(event) =>
                setForm({ ...form, onlineMeetingDetails: event.target.value })
              }
              value={form.onlineMeetingDetails}
            />
          </label>
          <label className="block text-sm font-semibold text-ink md:col-span-2">
            Event flyer or image (PDF, JPG, PNG or WebP; up to 8 MB)
            <input
              accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
              className={fieldClass}
              onChange={(event) =>
                setSelectedFlyer(event.target.files?.[0] ?? null)
              }
              type="file"
            />
          </label>
          {form.flyerPath && !clearFlyer && (
            <label className="flex items-center gap-2 text-sm text-muted md:col-span-2">
              <input
                checked={clearFlyer}
                onChange={(event) => setClearFlyer(event.target.checked)}
                type="checkbox"
              />
              Remove the current flyer
            </label>
          )}
          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button
              className="min-h-12 rounded-xl bg-green-primary px-5 py-3 font-bold text-ink disabled:opacity-60"
              disabled={isBusy}
              type="submit"
            >
              {isBusy ? "Saving…" : editingId ? "Save changes" : "Save event"}
            </button>
            {editingId && (
              <button
                className="min-h-12 rounded-xl border border-green-border px-5 py-3 font-bold text-ink"
                onClick={resetForm}
                type="button"
              >
                Cancel editing
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-ink">All events</h2>
        {events.length === 0 ? (
          <p className="rounded-2xl border border-green-border bg-white p-6 text-muted">
            There are no events in the database yet.
          </p>
        ) : (
          <div className="grid gap-4">
            {events.map((event) => (
              <article
                className="flex flex-col justify-between gap-4 rounded-2xl border border-green-border bg-white p-5 sm:flex-row sm:items-center"
                key={event.id}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-green-deep">
                    {event.category} · {statusLabel(event.status)}
                  </p>
                  <h3 className="mt-1 break-words text-lg font-bold text-ink">
                    {event.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    {new Date(event.starts_at).toLocaleString("en-NG")}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    className="min-h-10 rounded-lg border border-green-border px-4 py-2 text-sm font-bold"
                    disabled={isBusy}
                    onClick={() => startEditing(event)}
                    type="button"
                  >
                    Edit
                  </button>
                  <button
                    className="min-h-10 rounded-lg border border-red-accent px-4 py-2 text-sm font-bold text-ink"
                    disabled={isBusy}
                    onClick={() => void deleteEvent(event)}
                    type="button"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
