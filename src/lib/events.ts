export const eventCategories = [
  "Basic programmes",
  "Diploma programmes",
  "BSc programmes",
  "Master's programmes",
  "Postgraduate lectures",
  "Training sessions",
  "Workshops",
  "Seminars",
  "Other institutional activities",
] as const;

export type EventCategory = (typeof eventCategories)[number];
export const eventStatuses = [
  "draft",
  "published",
  "ongoing",
  "unpublished",
  "completed",
] as const;
export type EventStatus = (typeof eventStatuses)[number];

export type InstituteEvent = {
  id: string;
  title: string;
  category: EventCategory;
  description: string;
  starts_at: string;
  ends_at: string | null;
  venue: string;
  online_meeting_details: string | null;
  flyer_path: string | null;
  status: EventStatus;
  created_at: string;
  updated_at: string;
};

export type EventInput = {
  title: string;
  category: string;
  description: string;
  startsAt: string;
  endsAt: string;
  venue: string;
  onlineMeetingDetails: string;
  flyerPath: string;
  status: string;
};

export type EventInputErrors = Partial<Record<keyof EventInput, string>>;

export function isEventCategory(value: string): value is EventCategory {
  return eventCategories.some((category) => category === value);
}

export function isEventStatus(value: string): value is EventStatus {
  return eventStatuses.some((status) => status === value);
}

export function validateEventInput(input: EventInput): EventInputErrors {
  const errors: EventInputErrors = {};
  const title = input.title.trim();
  const description = input.description.trim();
  const venue = input.venue.trim();
  const startsAt = new Date(input.startsAt);
  const endsAt = input.endsAt ? new Date(input.endsAt) : undefined;

  if (!title || title.length > 200) {
    errors.title = "Enter an event title of 1 to 200 characters.";
  }
  if (!isEventCategory(input.category)) {
    errors.category = "Choose a programme category.";
  }
  if (!description || description.length > 5000) {
    errors.description = "Enter a description of 1 to 5,000 characters.";
  }
  if (!input.startsAt || Number.isNaN(startsAt.getTime())) {
    errors.startsAt = "Enter a valid event date and start time.";
  }
  if (
    input.endsAt &&
    (Number.isNaN(endsAt?.getTime()) ||
      (endsAt && !Number.isNaN(startsAt.getTime()) && endsAt <= startsAt))
  ) {
    errors.endsAt = "The event end time must be after its start time.";
  }
  if (!venue || venue.length > 300) {
    errors.venue = "Enter a venue of 1 to 300 characters.";
  }
  if (input.onlineMeetingDetails.trim().length > 2000) {
    errors.onlineMeetingDetails =
      "Keep online meeting details to 2,000 characters or fewer.";
  }
  if (input.flyerPath.length > 500) {
    errors.flyerPath = "The flyer path is too long.";
  }
  if (!isEventStatus(input.status)) {
    errors.status = "Choose a valid event status.";
  }

  return errors;
}

export function toEventRecord(input: EventInput) {
  return {
    title: input.title.trim(),
    category: input.category,
    description: input.description.trim(),
    starts_at: new Date(input.startsAt).toISOString(),
    ends_at: input.endsAt ? new Date(input.endsAt).toISOString() : null,
    venue: input.venue.trim(),
    online_meeting_details: input.onlineMeetingDetails.trim() || null,
    flyer_path: input.flyerPath || null,
    status: input.status,
  };
}
