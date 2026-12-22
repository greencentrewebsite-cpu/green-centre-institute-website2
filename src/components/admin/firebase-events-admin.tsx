"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Timestamp, collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc,
} from "firebase/firestore";
import { firebaseAuth } from "@/lib/admin-auth";
import { eventCategories, validateEventInput, type EventInput } from "@/lib/events";
import { firestore } from "@/lib/firebase";
import { parseFirebaseEvent, type FirebaseEvent } from "@/lib/firebase-events";

const emptyEvent: EventInput = {
  title: "", category: "", description: "", startsAt: "", endsAt: "",
  venue: "", onlineMeetingDetails: "", flyerPath: "", status: "draft",
};
const fieldClass = "mt-1 block min-h-11 w-full rounded-xl border border-green-border bg-white px-3 py-2 text-ink";

function localDateTime(timestamp: Timestamp | null): string {
  if (!timestamp) return "";
  const date = timestamp.toDate();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function eventPeriod(event: FirebaseEvent, now: number): string {
  const start = event.startsAt.toDate();
  const end = event.endsAt?.toDate() ?? new Date(start);
  if (!event.endsAt) end.setHours(23, 59, 59, 999);
  return start.getTime() > now ? "Upcoming" : end.getTime() >= now ? "Ongoing" : "Past";
}

export function FirebaseEventsAdmin() {
  const [events, setEvents] = useState<FirebaseEvent[]>([]);
  const [now, setNow] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventInput>(emptyEvent);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    const unsubscribe = onSnapshot(collection(firestore, "events"), (snapshot) => {
      try {
        const items = snapshot.docs.map((entry) =>
          parseFirebaseEvent(entry.id, entry.data({ serverTimestamps: "estimate" })),
        );
        items.sort((a, b) => b.startsAt.toMillis() - a.startsAt.toMillis());
        setEvents(items);
        setNow(Date.now());
        setError("");
      } catch {
        setEvents([]);
        setError("An event has an unsupported format. Review the data in Firebase Console.");
      }
      setLoading(false);
    }, () => {
      setEvents([]);
      setError("Events could not be loaded. Check your administrator access and connection.");
      setLoading(false);
    });
    return () => {
      window.clearInterval(timer);
      unsubscribe();
    };
  }, []);

  function editEvent(event: FirebaseEvent) {
    setEditingId(event.id);
    setForm({
      title: event.title, category: event.category, description: event.description,
      startsAt: localDateTime(event.startsAt), endsAt: localDateTime(event.endsAt),
      venue: event.venue, onlineMeetingDetails: event.onlineMeetingDetails,
      flyerPath: "", status: event.status,
    });
    setNotice("");
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyEvent);
  }

  async function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const user = firebaseAuth.currentUser;
    if (!user) {
      setError("Your administrator session is no longer available. Sign in again.");
      return;
    }
    const errors = validateEventInput(form);
    if (Object.keys(errors).length || !["draft", "published"].includes(form.status)) {
      setError(Object.values(errors).join(" ") || "Choose a valid event status.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    const data = {
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      startsAt: Timestamp.fromDate(new Date(form.startsAt)),
      endsAt: form.endsAt ? Timestamp.fromDate(new Date(form.endsAt)) : null,
      venue: form.venue.trim(),
      onlineMeetingDetails: form.onlineMeetingDetails.trim(),
      status: form.status,
      updatedAt: serverTimestamp(),
    };
    try {
      if (editingId) {
        await updateDoc(doc(firestore, "events", editingId), data);
      } else {
        await setDoc(doc(collection(firestore, "events")), {
          ...data, createdAt: serverTimestamp(),
        });
      }
      resetForm();
      setNotice("Event saved.");
    } catch {
      setError("The event could not be saved. Check your access and connection.");
    } finally {
      setBusy(false);
    }
  }

  async function removeEvent(event: FirebaseEvent) {
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await deleteDoc(doc(firestore, "events", event.id));
      if (editingId === event.id) resetForm();
      setNotice("Event deleted.");
    } catch {
      setError("The event could not be deleted. Check your access and connection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-green-border bg-white p-6">
      <h1 className="text-2xl font-bold text-ink">Events Management</h1>
      <p className="mt-2 text-muted">Draft and publish events for the public Events page.</p>
      <p className="mt-2 text-sm text-muted">Flyer and photo uploads are not yet available.</p>
      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={saveEvent}>
        <label className="font-semibold">Title
          <input required maxLength={200} className={fieldClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </label>
        <label className="font-semibold">Category
          <select required className={fieldClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="">Choose a category</option>
            {eventCategories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </label>
        <label className="font-semibold sm:col-span-2">Description
          <textarea required maxLength={5000} className={fieldClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <label className="font-semibold">Start date and time
          <input required type="datetime-local" className={fieldClass} value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
        </label>
        <label className="font-semibold">End date and time
          <input type="datetime-local" className={fieldClass} value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} />
        </label>
        <label className="font-semibold">Venue
          <input required maxLength={300} className={fieldClass} value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
        </label>
        <label className="font-semibold">Status
          <select className={fieldClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="draft">Draft</option><option value="published">Published</option>
          </select>
        </label>
        <label className="font-semibold sm:col-span-2">Online meeting details
          <textarea maxLength={2000} className={fieldClass} value={form.onlineMeetingDetails} onChange={(e) => setForm({ ...form, onlineMeetingDetails: e.target.value })} />
        </label>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button disabled={busy} type="submit" className="min-h-11 rounded-xl bg-green-primary px-4 font-bold text-ink disabled:opacity-50">{editingId ? "Update event" : "Create event"}</button>
          {editingId && <button type="button" onClick={resetForm} className="min-h-11 rounded-xl border border-green-border px-4">Cancel editing</button>}
        </div>
      </form>
      {error && <p className="mt-4 text-red-800" role="alert">{error}</p>}
      {notice && <p className="mt-4 text-ink" role="status">{notice}</p>}
      <h2 className="mt-8 text-xl font-bold text-ink">Events</h2>
      {loading ? <p className="mt-3 text-muted">Loading events...</p> : events.length === 0 && !error ? <p className="mt-3 text-muted">No events yet.</p> : null}
      <ul className="mt-3 space-y-3">
        {events.map((event) => (
          <li key={event.id} className="rounded-xl border border-green-border p-4">
            <p className="font-bold">{event.title}</p>
            <p className="text-sm text-muted">{event.startsAt.toDate().toLocaleString()} | {event.status} | {eventPeriod(event, now)}</p>
            <div className="mt-3 flex gap-3">
              <button type="button" disabled={busy} onClick={() => editEvent(event)} className="min-h-11 rounded-xl border border-green-border px-4">Edit</button>
              <button type="button" disabled={busy} onClick={() => void removeEvent(event)} className="min-h-11 rounded-xl border border-red-accent px-4">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
