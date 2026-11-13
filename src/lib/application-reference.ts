import { randomUUID } from "node:crypto";

// Call only after an application is persisted; enforce uniqueness in the database too.
export function generateApplicationReference(date = new Date()) {
  const year = date.getUTCFullYear();
  const uniqueId = randomUUID().replaceAll("-", "").toUpperCase();

  return `GCI-${year}-${uniqueId}`;
}
