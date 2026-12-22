import { Timestamp } from "firebase/firestore";
import { isEventCategory, type EventCategory } from "@/lib/events";

export type FirebaseEvent = {
  id: string;
  title: string;
  category: EventCategory;
  description: string;
  startsAt: Timestamp;
  endsAt: Timestamp | null;
  venue: string;
  onlineMeetingDetails: string;
  status: "draft" | "published";
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export function parseFirebaseEvent(id: string, data: Record<string, unknown>): FirebaseEvent {
  const {
    title, category, description, startsAt, endsAt, venue, onlineMeetingDetails,
    status, createdAt, updatedAt,
  } = data;
  if (
    typeof title !== "string"
    || typeof category !== "string" || !isEventCategory(category)
    || typeof description !== "string"
    || !(startsAt instanceof Timestamp)
    || (endsAt !== null && !(endsAt instanceof Timestamp))
    || typeof venue !== "string"
    || typeof onlineMeetingDetails !== "string"
    || (status !== "draft" && status !== "published")
    || !(createdAt instanceof Timestamp)
    || !(updatedAt instanceof Timestamp)
  ) {
    throw new Error("An event contains invalid or unsupported data.");
  }
  return {
    id, title, category, description, startsAt, endsAt, venue, onlineMeetingDetails,
    status, createdAt, updatedAt,
  };
}
