"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { InstituteEvent } from "@/lib/events";
import { parseFirebaseEvent } from "@/lib/firebase-events";

type PublicEvent = InstituteEvent & {
  flyer_url: string | null;
  flyer_is_pdf: boolean;
  flyer_error: boolean;
};
type EventGroups = {
  upcoming: PublicEvent[];
  ongoing: PublicEvent[];
  past: PublicEvent[];
};

const emptyGroups: EventGroups = { upcoming: [], ongoing: [], past: [] };

function groupEvents(events: PublicEvent[]): EventGroups {
  const groups: EventGroups = { upcoming: [], ongoing: [], past: [] };
  const now = new Date();

  for (const event of events) {
    const startsAt = new Date(event.starts_at);
    const endOfStartDate = new Date(startsAt);
    endOfStartDate.setHours(23, 59, 59, 999);
    const endsAt = event.ends_at ? new Date(event.ends_at) : endOfStartDate;
    const ongoing =
      event.status === "ongoing" ||
      (event.status === "published" && startsAt <= now && endsAt >= now);

    if (event.status === "completed" || (startsAt < now && !ongoing)) {
      groups.past.push(event);
    } else if (ongoing) {
      groups.ongoing.push(event);
    } else {
      groups.upcoming.push(event);
    }
  }

  groups.upcoming.sort(
    (first, second) =>
      new Date(first.starts_at).getTime() - new Date(second.starts_at).getTime(),
  );
  groups.ongoing.sort(
    (first, second) =>
      new Date(first.starts_at).getTime() - new Date(second.starts_at).getTime(),
  );
  groups.past.sort(
    (first, second) =>
      new Date(second.starts_at).getTime() - new Date(first.starts_at).getTime(),
  );
  return groups;
}

function formatEventDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}

function EventCard({ event }: { event: PublicEvent }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-green-border bg-white shadow-sm">
      {event.flyer_url && event.flyer_is_pdf && (
        <a
          className="block border-b border-green-border bg-green-faded px-5 py-4 text-sm font-bold text-green-deep underline underline-offset-4"
          href={event.flyer_url}
          rel="noreferrer"
          target="_blank"
        >
          View event flyer (PDF)
        </a>
      )}
      {event.flyer_url && !event.flyer_is_pdf && (
        <Image
          alt={`Flyer for ${event.title}`}
          className="max-h-80 w-full object-contain"
          height={600}
          src={event.flyer_url}
          unoptimized
          width={900}
        />
      )}
      {event.flyer_error && (
        <p className="border-b border-green-border bg-green-faded px-5 py-3 text-sm text-muted">
          The event flyer could not be loaded right now.
        </p>
      )}
      <div className="p-5 sm:p-6">
        <p className="text-sm font-bold uppercase tracking-wide text-green-deep">
          {event.category}
        </p>
        <h3 className="mt-2 text-xl font-bold text-ink">{event.title}</h3>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted">
          {event.description}
        </p>
        <dl className="mt-5 grid gap-3 border-t border-green-border pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-bold text-ink">Date and start time</dt>
            <dd className="mt-1 text-muted">{formatEventDate(event.starts_at)}</dd>
          </div>
          <div>
            <dt className="font-bold text-ink">Venue</dt>
            <dd className="mt-1 text-muted">{event.venue}</dd>
          </div>
          {event.online_meeting_details && (
            <div className="sm:col-span-2">
              <dt className="font-bold text-ink">Online meeting details</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words text-muted">
                {event.online_meeting_details}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </article>
  );
}

export function EventsListing() {
  const [groups, setGroups] = useState(emptyGroups);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_FIREBASE_EVENTS_ENABLED === "true") {
      let active = true;
      let unsubscribe: (() => void) | undefined;

      async function subscribeToEvents() {
        try {
          const [{ firestore }, { collection, onSnapshot, query, where }] = await Promise.all([
            import("@/lib/firebase"),
            import("firebase/firestore"),
          ]);
          if (!active) return;
          unsubscribe = onSnapshot(
            query(collection(firestore, "events"), where("status", "==", "published")),
            (snapshot) => {
              try {
                const events = snapshot.docs.map((entry): PublicEvent => {
                  const event = parseFirebaseEvent(entry.id, entry.data({ serverTimestamps: "estimate" }));
                  return {
                    id: event.id,
                    title: event.title,
                    category: event.category,
                    description: event.description,
                    starts_at: event.startsAt.toDate().toISOString(),
                    ends_at: event.endsAt?.toDate().toISOString() ?? null,
                    venue: event.venue,
                    online_meeting_details: event.onlineMeetingDetails || null,
                    flyer_path: null,
                    status: event.status,
                    created_at: event.createdAt.toDate().toISOString(),
                    updated_at: event.updatedAt.toDate().toISOString(),
                    flyer_url: null,
                    flyer_is_pdf: false,
                    flyer_error: false,
                  };
                });
                setGroups(groupEvents(events));
                setError("");
              } catch {
                setGroups(emptyGroups);
                setError("An event could not be displayed. Please try again later.");
              }
              setIsLoading(false);
            },
            () => {
              setGroups(emptyGroups);
              setError("Events could not be loaded right now. Please try again later.");
              setIsLoading(false);
            },
          );
        } catch {
          if (!active) return;
          setError("Events could not be loaded right now. Please try again later.");
          setIsLoading(false);
        }
      }

      void subscribeToEvents();
      return () => {
        active = false;
        unsubscribe?.();
      };
    }

    const controller = new AbortController();

    async function loadEvents() {
      try {
        const response = await fetch("/api/events", {
          cache: "no-store",
          signal: controller.signal,
        });
        const result = (await response.json()) as {
          events?: PublicEvent[];
          error?: string;
        };
        if (!response.ok || !result.events) {
          throw new Error(result.error ?? "events_unavailable");
        }
        setGroups(groupEvents(result.events));
      } catch (loadError) {
        if (controller.signal.aborted) return;
        console.error("Could not load published events", loadError);
        setError("Events could not be loaded right now. Please try again later.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadEvents();
    return () => controller.abort();
  }, []);

  const sections: { id: string; title: string; events: PublicEvent[] }[] = [
    { id: "upcoming-events", title: "A. Upcoming Events", events: groups.upcoming },
    { id: "ongoing-events", title: "B. Ongoing Events", events: groups.ongoing },
    { id: "past-events", title: "C. Past Events", events: groups.past },
  ];
  const hasEvents = sections.some(({ events }) => events.length > 0);

  return (
    <div className="space-y-8">
      <p className="max-w-3xl text-base leading-7 text-muted">
        Green Centre regularly conducts Basic programmes, Diploma programmes,
        BSc programmes, Master&apos;s programmes, Postgraduate lectures, Training
        sessions, Workshops, Seminars and other institutional activities.
      </p>
      {error && (
        <p
          className="rounded-xl border border-red-accent bg-red-soft p-4 text-sm font-semibold text-ink"
          role="alert"
        >
          {error}
        </p>
      )}
      {isLoading ? (
        <p aria-live="polite" className="rounded-2xl bg-green-faded p-6 text-muted">
          Loading published events…
        </p>
      ) : !error && !hasEvents ? (
        <div className="rounded-2xl border border-green-border bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-ink">No published events yet</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Upcoming programme announcements and institutional activities will
            appear here when they are published.
          </p>
        </div>
      ) : (
        sections.map(({ id, title, events }) => (
          <section aria-labelledby={id} className="space-y-4" key={id}>
            <h2 className="text-2xl font-bold text-ink" id={id}>
              {title}
            </h2>
            {events.length > 0 ? (
              <div className="grid gap-5 lg:grid-cols-2">
                {events.map((event) => (
                  <EventCard event={event} key={event.id} />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-green-border bg-white px-5 py-4 text-sm text-muted">
                No events in this section at the moment.
              </p>
            )}
          </section>
        ))
      )}
    </div>
  );
}
