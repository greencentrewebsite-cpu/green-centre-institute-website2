"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { AdminGate } from "@/components/admin/admin-gate";
import { programmeIds } from "@/lib/programmes";
import { programmeTitles } from "@/lib/registration-form-validation";
import {
  applicationStatuses,
  filterRegistrations,
  paymentStatuses,
  type RegistrationRecord,
} from "@/lib/registration-admin-types";

const fieldClass = "mt-1 block min-h-11 w-full rounded-xl border border-green-border bg-white px-3 py-2 text-ink";
const buttonClass = "min-h-11 rounded-xl bg-green-primary px-4 py-2 font-bold text-ink disabled:opacity-50";

export default function RegistrationsAdminPage() {
  return <AdminGate>{() => <LegacyRegistrationsAdminPage />}</AdminGate>;
}

function LegacyRegistrationsAdminPage() {
  const supabase = getSupabaseBrowserClient();
  const [session, setSession] = useState<Session | null>(null);
  const sessionRef = useRef<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [records, setRecords] = useState<RegistrationRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selected, setSelected] = useState<RegistrationRecord | null>(null);
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");
  const [programme, setProgramme] = useState("");
  const [date, setDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    let authChanged = false;
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active || authChanged) return;
      if (sessionError) setError("The administrator session could not be loaded.");
      sessionRef.current = data.session;
      setSession(data.session);
      setChecking(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      authChanged = true;
      if (sessionRef.current?.user.id !== nextSession?.user.id) {
        setRecords([]);
        setSelected(null);
        setLoaded(false);
        setError("");
        setNotice("");
      }

      sessionRef.current = nextSession;
      setSession(nextSession);
      setChecking(false);
      if (!nextSession) {
        setRecords([]);
        setSelected(null);
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  const loadRecords = useCallback(async () => {
    if (!session) return;
    const all: RegistrationRecord[] = [];
    for (let page = 0; ; page += 1) {
      const response = await fetch(`/api/admin/registrations?page=${page}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
        cache: "no-store",
      });
      const result = await response.json() as { registrations?: RegistrationRecord[]; error?: string };
      if (!response.ok || !result.registrations) {
        throw new Error(result.error === "admin_access_required"
          ? "This account is not authorized to manage registrations."
          : "Registrations could not be loaded. Check the admin setup and try again.");
      }
      all.push(...result.registrations);
      if (result.registrations.length < 100) break;
    }
    if (sessionRef.current?.user.id === session.user.id) {
      setRecords(all);
      setLoaded(true);
      setSelected((current) => current ? all.find((item) => item.id === current.id) ?? null : null);
    }
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const timer = window.setTimeout(() => {
      void loadRecords().catch((loadError: unknown) => {
        setRecords([]);
        setLoaded(false);
        setError(loadError instanceof Error ? loadError.message : "Registrations could not be loaded.");
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRecords, session]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (signInError) setError("Sign in failed. Check your administrator credentials.");
    else setPassword("");
  }

  function openRecord(record: RegistrationRecord) {
    setSelected(record);
    setStatus(record.status);
    setPayment(record.payment_status);
    setNotes(record.notes ?? "");
    setNotice("");
    setError("");
  }

  async function action(method: "PATCH" | "POST", payload: object) {
    if (!session) throw new Error("Please sign in again.");
    const response = await fetch("/api/admin/registrations", {
      method,
      headers: { Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json() as { error?: string; url?: string };
    if (!response.ok) throw new Error(
      result.error === "notification_not_sent"
        ? "The notification was not sent, is already sent, or another attempt is in progress."
        : "The operation could not be completed. Please check the server setup and try again.",
    );
    return result;
  }

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await action("PATCH", { id: selected.id, status, paymentStatus: payment, notes });
      await loadRecords();
      setNotice("Registration updated. Payment verification remains a manual decision.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "The update failed.");
    } finally { setBusy(false); }
  }

  async function retryNotification() {
    if (!selected) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await action("POST", { action: "retry_notification", id: selected.id });
      await loadRecords();
      setNotice("EmailJS confirmed the notification was sent.");
    } catch (retryError) {
      setError(retryError instanceof Error ? retryError.message : "The notification retry failed.");
      try { await loadRecords(); } catch { setError("The notification and registration refresh could not be confirmed."); }
    } finally { setBusy(false); }
  }

  async function openDocument(id: string) {
    setBusy(true); setError("");
    try {
      const result = await action("POST", { action: "document", id });
      if (!result.url) throw new Error("The document link was not returned.");
      const link = document.createElement("a");
      link.href = result.url;
      link.rel = "noreferrer";
      link.click();
    } catch (documentError) {
      setError(documentError instanceof Error ? documentError.message : "The document could not be opened.");
    } finally { setBusy(false); }
  }

  if (!supabase) return <main className="mx-auto max-w-xl p-6">Supabase authentication is not configured.</main>;
  if (checking) return <main className="mx-auto max-w-xl p-6">Checking administrator session...</main>;
  if (!session) return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-3xl font-bold">Registrations administration</h1>
      <form className="mt-6 space-y-4" onSubmit={signIn}>
        <label className="block font-semibold">Email<input className={fieldClass} type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="block font-semibold">Password<input className={fieldClass} type="password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <p role="alert" className="text-red-800">{error}</p>}
        <button className={buttonClass} disabled={busy} type="submit">Sign in</button>
      </form>
    </main>
  );

  const filtered = filterRegistrations(records, { search, programme, date, status: statusFilter, payment: paymentFilter });
  const cards = [
    ["Total registrations", records.length],
    ...programmeIds.map((id) => [id === "bsc" ? "BSc" : id[0].toUpperCase() + id.slice(1), records.filter((record) => record.programme_id === id).length] as const),
    ["Pending applications", records.filter((record) => record.status === "submitted" || record.status === "under_review").length],
    ["Verified payments", records.filter((record) => record.payment_status === "verified").length],
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-ink">Registrations administration</h1>
        <button className="min-h-11 rounded-xl border border-green-deep px-4" onClick={() => void supabase.auth.signOut().then(({ error: signOutError }) => { if (signOutError) setError("Sign out failed."); })} type="button">Sign out</button>
      </div>
      {error && <p className="rounded-xl bg-red-soft p-4 text-red-800" role="alert">{error}</p>}
      {notice && <p className="rounded-xl bg-green-faded p-4" role="status">{notice}</p>}
      {!loaded ? <p>{error ? "Registration data is unavailable." : "Loading registrations..."}</p> : <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, count]) => <div className="rounded-xl border border-green-border bg-white p-4" key={label}><p className="text-sm text-muted">{label}</p><p className="text-2xl font-bold">{count}</p></div>)}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label>Search name, reference or email<input className={fieldClass} value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <label>Programme<select className={fieldClass} value={programme} onChange={(event) => setProgramme(event.target.value)}><option value="">All</option>{programmeIds.map((id) => <option value={id} key={id}>{programmeTitles[id]}</option>)}</select></label>
        <label>Registration date (UTC)<input className={fieldClass} type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
        <label>Application status<select className={fieldClass} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All</option>{applicationStatuses.map((item) => <option key={item} value={item}>{item.replaceAll("_", " ")}</option>)}</select></label>
        <label>Payment status<select className={fieldClass} value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)}><option value="">All</option>{paymentStatuses.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      </div>
      <div className="overflow-x-auto rounded-xl border border-green-border bg-white">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead><tr>{["Reference", "Applicant", "Programme", "Phone", "Email", "Registered", "Application", "Payment", ""].map((heading, index) => <th className="border-b border-green-border p-3" key={index}>{heading}</th>)}</tr></thead>
          <tbody>{filtered.map((record) => <tr className="border-b border-green-border" key={record.id}>
            <td className="p-3">{record.reference_number}</td><td className="p-3">{record.applicants.full_legal_name}</td>
            <td className="p-3">{programmeTitles[record.programme_id]}</td><td className="p-3">{record.applicants.phone}</td>
            <td className="p-3">{record.applicants.email}</td><td className="p-3">{new Date(record.submitted_at).toLocaleString()}</td>
            <td className="p-3">{record.status.replaceAll("_", " ")}</td><td className="p-3">{record.payment_status}</td>
            <td className="p-3"><button className="font-bold underline" onClick={() => openRecord(record)} type="button">Details</button></td>
          </tr>)}</tbody>
        </table>
        {filtered.length === 0 && <p className="p-4">No matching registrations.</p>}
      </div>
      {selected && <section className="space-y-5 rounded-2xl border border-green-border bg-white p-5" aria-labelledby="registration-details">
        <h2 className="text-2xl font-bold" id="registration-details">Application {selected.reference_number}</h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          {[
            ["Name", selected.applicants.full_legal_name], ["Programme", programmeTitles[selected.programme_id]],
            ["Phone", selected.applicants.phone], ["WhatsApp", selected.applicants.whatsapp],
            ["Email", selected.applicants.email], ["Country", selected.applicants.country],
            ["Address", selected.applicants.residential_address], ["Previous institution", selected.applicants.academic_backgrounds?.previous_institution],
            ["Qualifications", selected.applicants.academic_backgrounds?.educational_qualifications], ["Entry route", selected.application_route],
            ["Submitted", new Date(selected.submitted_at).toLocaleString()], ["Updated", new Date(selected.updated_at).toLocaleString()],
            ["Email notification", selected.notification_status],
          ].map(([label, value]) => <div key={label}><dt className="font-bold">{label}</dt><dd className="whitespace-pre-wrap">{value || "Not provided"}</dd></div>)}
        </dl>
        <div><h3 className="font-bold">O-Level subjects and grades</h3>
          {selected.applicants.academic_backgrounds?.o_level_subjects?.length
            ? <ul>{selected.applicants.academic_backgrounds.o_level_subjects.map((subject, index) => <li key={index}>{subject.subject}: {subject.grade}</li>)}</ul>
            : <p>Not applicable</p>}
        </div>
        <div><h3 className="font-bold">Documents</h3>
          {selected.application_documents.length ? selected.application_documents.map((doc) =>
            <button className="mr-4 underline" key={doc.id} disabled={busy} onClick={() => void openDocument(doc.id)} type="button">{doc.document_type.replaceAll("_", " ")}: {doc.file_name}</button>) : <p>No documents submitted.</p>}
        </div>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={saveRecord}>
          <label>Application status<select className={fieldClass} value={status} onChange={(event) => setStatus(event.target.value)}>{applicationStatuses.map((item) => <option key={item} value={item}>{item.replaceAll("_", " ")}</option>)}</select></label>
          <label>Payment status (manual)<select className={fieldClass} value={payment} onChange={(event) => setPayment(event.target.value)}>{paymentStatuses.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="sm:col-span-2">Internal notes<textarea className={fieldClass} maxLength={5000} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
          <div className="flex flex-wrap gap-3 sm:col-span-2"><button className={buttonClass} disabled={busy} type="submit">Save changes</button>
            <button className="min-h-11 rounded-xl border border-green-deep px-4 disabled:opacity-50" disabled={busy || selected.notification_status === "sent"} onClick={() => void retryNotification()} type="button">Retry email notification</button>
          </div>
        </form>
      </section>}
      </>}
    </main>
  );
}
