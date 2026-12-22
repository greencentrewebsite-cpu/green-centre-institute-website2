"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Timestamp,
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { firebaseAuth } from "@/lib/admin-auth";
import { firestore } from "@/lib/firebase";
import { programmeIds, type ProgrammeId } from "@/lib/programmes";
import { isProgrammeId, programmeTitles } from "@/lib/registration-form-validation";
import {
  describeRegistrationAnswers,
  registrationDefinitions,
  type AnswerRow,
  type Answers,
} from "@/lib/registration-programme-forms";

const statuses = ["new", "under_review", "accepted", "rejected", "waitlisted"] as const;
type Status = (typeof statuses)[number];
const statusLabels: Record<Status, string> = {
  new: "New",
  under_review: "Under review",
  accepted: "Accepted",
  rejected: "Rejected",
  waitlisted: "Waitlisted",
};

type Registration = {
  id: string;
  programmeId: ProgrammeId;
  applicationRoute: string;
  fullName: string;
  phone: string;
  whatsapp: string;
  email: string;
  country: string;
  residentialAddress: string;
  previousInstitution: string;
  qualifications: string;
  oLevelSubjects: { subject: string; grade: string }[];
  documents: { documentType: string; fileName: string }[];
  submittedAt: Timestamp;
  status: Status;
  programmeCategory?: string;
  answers?: Answers;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Official-form answers (formVersion 2). Returns undefined when absent and null when malformed. */
function parseAnswers(value: unknown): Answers | undefined | null {
  if (value === undefined) return undefined;
  if (!isRecord(value)) return null;
  const parsed: Answers = {};
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === "string" || typeof item === "boolean") {
      parsed[key] = item;
    } else if (
      Array.isArray(item) &&
      item.every((row: unknown) => isRecord(row) && Object.values(row).every((cell) => typeof cell === "string"))
    ) {
      parsed[key] = item as AnswerRow[];
    } else {
      return null;
    }
  }
  return parsed;
}

function isStatus(value: unknown): value is Status {
  return typeof value === "string" && statuses.some((status) => status === value);
}

function parseRegistration(id: string, data: Record<string, unknown>): Registration {
  const {
    programmeId, applicationRoute, fullName, phone, whatsapp, email, country,
    residentialAddress, previousInstitution, qualifications, oLevelSubjects,
    documents, submittedAt, status, programmeCategory,
  } = data;
  const parsedAnswers = parseAnswers(data.answers);
  if (
    parsedAnswers === null
    || (programmeCategory !== undefined && typeof programmeCategory !== "string")
    || (
    typeof programmeId !== "string" || !isProgrammeId(programmeId)
    || typeof applicationRoute !== "string"
    || typeof fullName !== "string"
    || typeof phone !== "string"
    || typeof whatsapp !== "string"
    || typeof email !== "string"
    || typeof country !== "string"
    || typeof residentialAddress !== "string"
    || typeof previousInstitution !== "string"
    || typeof qualifications !== "string"
    || !Array.isArray(oLevelSubjects)
    || !oLevelSubjects.every((item: unknown) =>
      isRecord(item) && typeof item.subject === "string" && typeof item.grade === "string")
    || !Array.isArray(documents)
    || !documents.every((item: unknown) =>
      isRecord(item) && typeof item.documentType === "string" && typeof item.fileName === "string")
    || !(submittedAt instanceof Timestamp)
    || (status !== undefined && !isStatus(status))
  )) {
    throw new Error("A registration contains invalid or unsupported data.");
  }

  return {
    id, programmeId, applicationRoute, fullName, phone, whatsapp, email, country,
    residentialAddress, previousInstitution, qualifications, oLevelSubjects,
    documents, submittedAt, status: status === undefined ? "new" : status,
    programmeCategory: typeof programmeCategory === "string" ? programmeCategory : undefined,
    answers: parsedAnswers ?? undefined,
  };
}

const controlClass = "mt-1 min-h-11 w-full rounded-xl border border-green-border bg-white px-3 py-2 text-ink";

function localDate(timestamp: Timestamp): string {
  const date = timestamp.toDate();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function AdmissionsDashboard() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [programme, setProgramme] = useState("");
  const [date, setDate] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<Status>("new");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => onSnapshot(
    collection(firestore, "registrations"),
    (snapshot) => {
      try {
        const items = snapshot.docs.map((entry) => parseRegistration(entry.id, entry.data()));
        items.sort((a, b) => b.submittedAt.toMillis() - a.submittedAt.toMillis());
        setRegistrations(items);
        setLoadError("");
      } catch {
        setRegistrations([]);
        setLoadError("A registration has an unsupported format. Review the data in Firebase Console.");
      }
      setLoading(false);
    },
    () => {
      setRegistrations([]);
      setLoadError("Unable to load registrations. Check your administrator access and connection.");
      setLoading(false);
    },
  ), []);

  const selected = registrations.find((registration) => registration.id === selectedId);
  const searchTerm = search.trim().toLowerCase();
  const filtered = registrations.filter((registration) =>
    (!searchTerm || registration.fullName.toLowerCase().includes(searchTerm)
      || `gci-${registration.id}`.toLowerCase().includes(searchTerm))
    && (!programme || registration.programmeId === programme)
    && (!date || localDate(registration.submittedAt) === date),
  );

  function openRegistration(registration: Registration) {
    setSelectedId(registration.id);
    setSelectedStatus(registration.status);
    setSaveMessage("");
  }

  async function saveStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const user = firebaseAuth.currentUser;
    if (!selected || !user) {
      setSaveMessage("Your administrator session is no longer available. Sign in again.");
      return;
    }

    setSaving(true);
    setSaveMessage("");
    try {
      await updateDoc(doc(firestore, "registrations", selected.id), {
        status: selectedStatus,
        statusUpdatedAt: serverTimestamp(),
        statusUpdatedBy: user.uid,
      });
      setSaveMessage("Status saved.");
    } catch {
      setSaveMessage("Unable to save the status. Check your access and connection, then try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-green-border bg-white p-6">
      <h1 className="text-2xl font-bold text-ink">Admissions</h1>
      <p className="mt-2 text-muted">Review registrations and update their application status.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <label className="text-sm font-semibold text-ink">
          Search name or reference
          <input className={controlClass} value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <label className="text-sm font-semibold text-ink">
          Programme
          <select className={controlClass} value={programme} onChange={(event) => setProgramme(event.target.value)}>
            <option value="">All programmes</option>
            {programmeIds.map((id) => <option key={id} value={id}>{programmeTitles[id]}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-ink">
          Submission date
          <input className={controlClass} type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
      </div>

      {loading && <p className="mt-6 text-muted" role="status">Loading registrations...</p>}
      {loadError && <p className="mt-6 text-red-800" role="alert">{loadError}</p>}
      {!loading && !loadError && filtered.length === 0 && (
        <p className="mt-6 text-muted">No registrations match these filters.</p>
      )}
      {!loadError && filtered.length > 0 && (
        <ul className="mt-6 space-y-2" aria-label="Registrations">
          {filtered.map((registration) => (
            <li key={registration.id}>
              <button
                type="button"
                className="w-full rounded-xl border border-green-border p-4 text-left hover:bg-green-faded"
                onClick={() => openRegistration(registration)}
              >
                <span className="block font-bold text-ink">{registration.fullName}</span>
                <span className="block text-sm text-muted">
                  GCI-{registration.id} | {programmeTitles[registration.programmeId]} |{" "}
                  {registration.submittedAt.toDate().toLocaleString()} | {statusLabels[registration.status]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected && !loadError && (
        <section className="mt-8 border-t border-green-border pt-6" aria-label="Application details">
          <h2 className="text-xl font-bold text-ink">{selected.fullName}</h2>
          <dl className="mt-4 grid gap-3 text-sm text-ink sm:grid-cols-2">
            {([
              ["Reference", `GCI-${selected.id}`],
              ["Submitted", selected.submittedAt.toDate().toLocaleString()],
              ["Programme", programmeTitles[selected.programmeId]],
              ["Application route", selected.applicationRoute],
              ["Email", selected.email],
              ["Phone", selected.phone],
              ["WhatsApp", selected.whatsapp],
              ["Country", selected.country],
              ["Residential address", selected.residentialAddress],
              ["Previous institution", selected.previousInstitution],
              ["Qualifications", selected.qualifications || "Not provided"],
              ["O-Level subjects", selected.oLevelSubjects.map(({ subject, grade }) => `${subject}: ${grade}`).join(", ") || "Not applicable"],
              ["Documents", selected.documents.map(({ documentType, fileName }) => `${documentType}: ${fileName}`).join(", ") || "None"],
            ] as const).map(([label, value]) => (
              <div key={label}>
                <dt className="font-bold">{label}</dt>
                <dd className="break-words">{value}</dd>
              </div>
            ))}
          </dl>
          {selected.answers && (
            <div className="mt-8 space-y-6" aria-label="Full application answers">
              {describeRegistrationAnswers(registrationDefinitions[selected.programmeId], selected.answers).map((section) => (
                <section key={section.title}>
                  <h3 className="text-base font-bold text-ink">{section.title}</h3>
                  <dl className="mt-3 grid gap-3 text-sm text-ink sm:grid-cols-2">
                    {section.rows.map((row, index) => (
                      <div key={`${row.label}-${index}`}>
                        <dt className="font-bold">{row.label}</dt>
                        <dd className="whitespace-pre-line break-words">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
          )}
          {selected.documents.length > 0 && (
            <p className="mt-4 text-sm text-muted">Document downloads are not yet available.</p>
          )}
          <form onSubmit={saveStatus} className="mt-6 max-w-sm">
            <label className="block text-sm font-semibold text-ink">
              Application status
              <select
                className={controlClass}
                value={selectedStatus}
                onChange={(event) => {
                  if (isStatus(event.target.value)) setSelectedStatus(event.target.value);
                }}
              >
                {statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
              </select>
            </label>
            <button type="submit" disabled={saving} className="mt-3 min-h-11 rounded-xl bg-green-primary px-4 py-2 font-bold text-ink disabled:opacity-50">
              {saving ? "Saving..." : "Save status"}
            </button>
            {saveMessage && <p className="mt-2 text-sm text-ink" role="status">{saveMessage}</p>}
          </form>
        </section>
      )}
    </div>
  );
}
