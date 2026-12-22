"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { FirebaseError } from "firebase/app";
import { collection, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { ref, uploadBytes } from "firebase/storage";
import {
  programmeIds,
  type ApplicationRoute,
  type ProgrammeId,
} from "@/lib/programmes";
import {
  programmeTitles,
  requiredBscSubjects,
  validateRegistrationForm,
  type OLevelSubject,
  type RegistrationFormErrors,
  type RegistrationFormValues,
} from "@/lib/registration-form-validation";

const groupInvitations: Partial<Record<ProgrammeId, string>> = {
  basic:
    "https://chat.whatsapp.com/K6veLVzAwj01bRW5okUAWu?s=cl&p=i&ilr=4&iam=2",
  diploma:
    "https://chat.whatsapp.com/CWHSfgOecM7G7sBQuGuOyU?s=cl&p=i&ilr=4&iam=2",
  bsc: "https://chat.whatsapp.com/FYJ551N7772A9JIoS3Fitz?s=cl&p=i&ilr=4&iam=2",
  postgraduate:
    "https://chat.whatsapp.com/LiYgAurThYYAR5wJQUis9q?s=cl&p=i&ilr=4&iam=2",
};

const paymentAccounts: Record<
  ProgrammeId,
  { bank: string; accountNumber: string; accountName: string }
> = {
  basic: {
    bank: "Zenith Bank",
    accountNumber: "1012865962",
    accountName: "GREEN CENTRE (FAMP)",
  },
  diploma: {
    bank: "Zenith Bank",
    accountNumber: "1012865962",
    accountName: "GREEN CENTRE (FAMP)",
  },
  bsc: {
    bank: "Zenith Bank",
    accountNumber: "1014248989",
    accountName: "GREEN CENTRE ACADEMY",
  },
  postgraduate: {
    bank: "Zenith Bank",
    accountNumber: "1014248989",
    accountName: "GREEN CENTRE ACADEMY",
  },
  proficiency: {
    bank: "GTBank",
    accountNumber: "0028929108",
    accountName: "DARLINGTON OKAFOR",
  },
};

type RegistrationFormProps = { initialProgrammeId?: string };

type RegistrationSuccess = {
  name: string;
  programmeId: ProgrammeId;
  referenceNumber: string;
};

const initialValues = (programmeId = ""): RegistrationFormValues => ({
  programmeId,
  applicationRoute: "standard",
  fullName: "",
  phone: "",
  whatsapp: "",
  email: "",
  country: "",
  residentialAddress: "",
  previousInstitution: "",
  qualifications: "",
  oLevelSubjects:
    programmeId === "diploma" || programmeId === "bsc"
      ? oLevelRows(programmeId)
      : [],
});

const inputClass =
  "mt-2 block min-h-12 w-full rounded-xl border border-green-border bg-white px-4 py-3 text-base text-ink shadow-sm focus:border-green-deep focus:outline-none focus:ring-4 focus:ring-green-primary/20";

function Field({
  id,
  label,
  error,
  hint,
  required = true,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-bold text-ink" htmlFor={id}>
        {label} {required && <span className="text-red-700">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs leading-5 text-muted">{hint}</p>}
      {error && (
        <p className="mt-1 text-sm font-semibold text-red-800" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function oLevelRows(programmeId: string): OLevelSubject[] {
  return programmeId === "bsc"
    ? requiredBscSubjects.map((subject) => ({ subject, grade: "" }))
    : Array.from({ length: 5 }, () => ({ subject: "", grade: "" }));
}

function isProgrammeId(value: string): value is ProgrammeId {
  return programmeIds.some((programmeId) => programmeId === value);
}

async function validateRegistrationDocument(file: File) {
  if (
    file.size <= 0 ||
    file.size > 10 * 1024 * 1024 ||
    file.name.length > 500 ||
    !["application/pdf", "image/jpeg", "image/png"].includes(file.type)
  ) {
    return false;
  }

  const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (file.type === "application/pdf") {
    return String.fromCharCode(...header.slice(0, 5)) === "%PDF-";
  }
  if (file.type === "image/png") {
    return [137, 80, 78, 71, 13, 10, 26, 10].every(
      (byte, index) => header[index] === byte,
    );
  }
  return header[0] === 255 && header[1] === 216 && header[2] === 255;
}

export function RegistrationForm({
  initialProgrammeId,
}: RegistrationFormProps) {
  const [values, setValues] = useState(() =>
    initialValues(isProgrammeId(initialProgrammeId ?? "") ? initialProgrammeId : ""),
  );
  const [documents, setDocuments] = useState<
    Partial<Record<"o_level_results" | "basic_certificate" | "diploma_certificate", File>>
  >({});
  const [errors, setErrors] = useState<RegistrationFormErrors>({});
  const [submissionError, setSubmissionError] = useState("");
  const [success, setSuccess] = useState<RegistrationSuccess | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInFlight = useRef(false);
  const pendingSubmissionId = useRef<string | null>(null);
  const uploadedDocumentPath = useRef<string | null>(null);
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  const selectedProgramme = isProgrammeId(values.programmeId)
    ? values.programmeId
    : undefined;
  const route = values.applicationRoute as ApplicationRoute;
  const needsOLevel =
    (selectedProgramme === "diploma" || selectedProgramme === "bsc") &&
    route === "standard";
  const requiredDocument =
    selectedProgramme === "diploma" && route === "alternative"
      ? "basic_certificate"
      : selectedProgramme === "bsc" && route === "direct-entry"
        ? "diploma_certificate"
        : needsOLevel
          ? "o_level_results"
          : undefined;

  function updateValues(patch: Partial<RegistrationFormValues>) {
    pendingSubmissionId.current = null;
    uploadedDocumentPath.current = null;
    setValues((current) => ({ ...current, ...patch }));
    setSubmissionError("");
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(patch)) {
        delete next[key];
      }
      delete next.documents;
      delete next.oLevelSubjects;
      return next;
    });
  }

  function chooseProgramme(programmeId: string) {
    updateValues({
      programmeId,
      applicationRoute: "standard",
      oLevelSubjects:
        programmeId === "diploma" || programmeId === "bsc"
          ? oLevelRows(programmeId)
          : [],
    });
    setDocuments({});
  }

  function chooseRoute(applicationRoute: string) {
    updateValues({
      applicationRoute,
      oLevelSubjects:
        applicationRoute === "standard" &&
        (selectedProgramme === "diploma" || selectedProgramme === "bsc")
          ? oLevelRows(selectedProgramme)
          : [],
    });
    setDocuments({});
  }

  function updateSubject(index: number, patch: Partial<OLevelSubject>) {
    pendingSubmissionId.current = null;
    uploadedDocumentPath.current = null;
    setValues((current) => ({
      ...current,
      oLevelSubjects: current.oLevelSubjects.map((subject, subjectIndex) =>
        subjectIndex === index ? { ...subject, ...patch } : subject,
      ),
    }));
    setErrors((current) => ({ ...current, oLevelSubjects: undefined }));
  }

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionInFlight.current) return;
    submissionInFlight.current = true;
    setIsSubmitting(true);
    setSubmissionError("");
    setCopyMessage("");
    const validationErrors = validateRegistrationForm(values);
    if (requiredDocument && !documents[requiredDocument]) {
      validationErrors.documents = `${requiredDocument === "o_level_results" ? "O-Level results" : requiredDocument === "basic_certificate" ? "Basic Certificate" : "Diploma certificate"} upload is required for this route.`;
    }
    if (requiredDocument && documents[requiredDocument]) {
      try {
        if (!(await validateRegistrationDocument(documents[requiredDocument]!))) {
          validationErrors.documents =
            "The required document must be a valid PDF, JPG or PNG file under 10 MB.";
        }
      } catch {
        validationErrors.documents =
          "The selected document could not be read. Please choose it again.";
      }
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      submissionInFlight.current = false;
      setIsSubmitting(false);
      return;
    }
    if (!selectedProgramme) {
      submissionInFlight.current = false;
      setIsSubmitting(false);
      return;
    }

    setErrors({});
    let stage = "Firebase initialisation";
    try {
      const { firestore, storage } = await import("@/lib/firebase");
      const registrationId =
        pendingSubmissionId.current ??
        doc(collection(firestore, "registrations")).id;
      pendingSubmissionId.current = registrationId;
      const registrationReference = doc(
        firestore,
        "registrations",
        registrationId,
      );
      const file = requiredDocument ? documents[requiredDocument] : undefined;
      const storagePath = file
        ? `registrations/${registrationId}/${requiredDocument}`
        : undefined;

      if (file && storagePath && uploadedDocumentPath.current !== storagePath) {
        stage = "document upload";
        await uploadBytes(ref(storage, storagePath), file, {
          contentType: file.type,
          cacheControl: "private, max-age=0, no-cache",
        });
        uploadedDocumentPath.current = storagePath;
      }

      stage = "registration save";
      await setDoc(registrationReference, {
        programmeId: selectedProgramme,
        applicationRoute: values.applicationRoute,
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        whatsapp: values.whatsapp.trim(),
        email: values.email.trim(),
        country: values.country.trim(),
        residentialAddress: values.residentialAddress.trim(),
        previousInstitution: values.previousInstitution.trim(),
        qualifications: values.qualifications.trim(),
        oLevelSubjects: values.oLevelSubjects.map(({ subject, grade }) => ({
          subject: subject.trim(),
          grade: grade.trim(),
        })),
        documents: file && storagePath
          ? [{
              documentType: requiredDocument,
              fileName: file.name,
              contentType: file.type,
              fileSize: file.size,
              storagePath,
            }]
          : [],
        submittedAt: serverTimestamp(),
      });

      setSuccess({
        name: values.fullName.trim(),
        programmeId: selectedProgramme,
        referenceNumber: `GCI-${registrationId}`,
      });
    } catch (error) {
      const errorCode = error instanceof FirebaseError ? error.code : "configuration-or-unknown";
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("Registration submission failed", {
        stage,
        code: errorCode,
        message: errorMessage,
      });
      const code = errorCode.replace(/^firestore\//, "");
      let explanation = "We couldn't confirm that your application was saved. Contact the Institute before trying again.";
      if (stage === "Firebase initialisation") {
        explanation = "Registration is not configured correctly. Contact the Institute.";
      } else if (errorCode === "storage/unauthorized") {
        explanation = "The document upload was denied, so your registration was not submitted. Contact the Institute.";
      } else if (code === "permission-denied") {
        explanation = "Firebase denied the registration. Your application was not confirmed. Contact the Institute.";
      } else if (code === "unauthenticated") {
        explanation = "Firebase requires authentication for this registration. Your application was not confirmed. Contact the Institute.";
      } else if (code === "unavailable" || code === "deadline-exceeded") {
        explanation = "The registration service is unavailable or timed out. We cannot confirm whether your application was saved. Contact the Institute before trying again.";
      } else if (code === "invalid-argument") {
        explanation = "The registration service rejected the submitted data. Your application was not confirmed. Contact the Institute.";
      } else if (code === "failed-precondition") {
        explanation = "The registration service is not ready to accept the application. Your application was not confirmed. Contact the Institute.";
      }
      setSubmissionError(
        `${explanation} Error code: ${errorCode}.`,
      );
    } finally {
      submissionInFlight.current = false;
      setIsSubmitting(false);
    }
  }

  async function copyPaymentDetails() {
    if (!success) return;
    const account = paymentAccounts[success.programmeId];
    const details = `Bank: ${account.bank}\nAccount number: ${account.accountNumber}\nAccount name: ${account.accountName}`;
    try {
      await navigator.clipboard.writeText(details);
      setCopyMessage("Account details copied.");
    } catch {
      setCopyMessage("Copy was unavailable. Select and copy the account details above.");
    }
  }

  if (success) {
    const groupInvitation = groupInvitations[success.programmeId];
    const paymentAccount = paymentAccounts[success.programmeId];
    const paymentMessage = `Hello, my name is ${success.name}. I have made a payment for the ${programmeTitles[success.programmeId]} programme at Green Centre Training Institute of Natural Medicine. I am sending my payment proof for confirmation. I will manually attach my payment receipt.`;
    const paymentWhatsAppHref = `https://wa.me/2349168276872?text=${encodeURIComponent(paymentMessage)}`;

    return (
      <section className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-green-border bg-white p-6 shadow-sm sm:p-9">
        <div className="rounded-2xl bg-green-faded p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-green-deep">
            Application reference: {success.referenceNumber}
          </p>
          <p className="mt-3 text-lg leading-8 text-ink">
            Congratulations! Your registration details have been received by
            Green Centre Training Institute of Natural Medicine. Your
            application was saved successfully. You can now continue with the
            next steps.
          </p>
        </div>
        <p className="text-sm leading-6 text-muted">
          Registration is not payment verification or formal admission approval.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-2xl border border-green-border p-5">
            <h2 className="text-lg font-bold text-ink">
              Join Programme WhatsApp Group
            </h2>
            {groupInvitation ? (
              <>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Open the invitation and manually tap Join in WhatsApp.
                </p>
                <a
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-green-primary px-4 py-3 text-sm font-bold text-ink"
                  href={groupInvitation}
                  rel="noreferrer"
                  target="_blank"
                >
                  Open group invitation
                </a>
              </>
            ) : (
              <p className="mt-2 text-sm leading-6 text-muted">
                The school will provide the invitation.
              </p>
            )}
          </section>
          <section className="rounded-2xl border border-green-border p-5">
            <h2 className="text-lg font-bold text-ink">Make Payment</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Payment is a separate manual step. Joining the group is not
              required before making payment.
            </p>
            <button
              className="mt-4 min-h-11 w-full rounded-xl border border-green-deep px-4 py-3 text-sm font-bold text-green-deep"
              onClick={() => setShowPaymentDetails(true)}
              type="button"
            >
              Proceed to Make Payment
            </button>
          </section>
        </div>
        {showPaymentDetails && (
          <section
            aria-labelledby="payment-account-heading"
            className="rounded-2xl bg-green-faded p-5 sm:p-6"
          >
            <h2
              className="text-lg font-bold text-ink"
              id="payment-account-heading"
            >
              Payment account for {programmeTitles[success.programmeId]}
            </h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-bold text-muted">Bank</dt>
                <dd className="mt-1 font-semibold text-ink">{paymentAccount.bank}</dd>
              </div>
              <div>
                <dt className="font-bold text-muted">Account number</dt>
                <dd className="mt-1 font-semibold text-ink">
                  {paymentAccount.accountNumber}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-muted">Account name</dt>
                <dd className="mt-1 font-semibold text-ink">
                  {paymentAccount.accountName}
                </dd>
              </div>
            </dl>
            <button
              className="mt-5 min-h-11 rounded-xl bg-white px-4 py-3 text-sm font-bold text-ink"
              onClick={() => void copyPaymentDetails()}
              type="button"
            >
              Copy Account Details
            </button>
            {copyMessage && (
              <p aria-live="polite" className="mt-2 text-sm text-green-deep">
                {copyMessage}
              </p>
            )}
            <p className="mt-5 text-sm leading-6 text-muted">
              After payment, send your payment proof to the school on WhatsApp.
              Attach your receipt manually. Payment is confirmed manually by
              the school.
            </p>
            <a
              className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-green-primary px-4 py-3 text-sm font-bold text-ink"
              href={paymentWhatsAppHref}
              rel="noreferrer"
              target="_blank"
            >
              Submit Payment Proof Through WhatsApp
            </a>
          </section>
        )}
      </section>
    );
  }

  return (
    <form
      className="mx-auto max-w-4xl space-y-8 rounded-3xl border border-green-border bg-white p-5 shadow-sm sm:p-8"
      onSubmit={submitRegistration}
    >
      <fieldset className="space-y-8" disabled={isSubmitting}>
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-ink">Applicant information</h2>
          <p className="mt-1 text-sm text-muted">
            Complete this one-step registration form. Fields marked with * are
            required.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field error={errors.fullName} id="fullName" label="Full name">
            <input
              autoComplete="name"
              className={inputClass}
              id="fullName"
              maxLength={150}
              onChange={(event) =>
                updateValues({ fullName: event.target.value })
              }
              required
              value={values.fullName}
            />
          </Field>
          <Field error={errors.phone} id="phone" label="Phone number">
            <input
              autoComplete="tel"
              className={inputClass}
              id="phone"
              onChange={(event) => updateValues({ phone: event.target.value })}
              required
              type="tel"
              value={values.phone}
            />
          </Field>
          <Field error={errors.whatsapp} id="whatsapp" label="WhatsApp number">
            <input
              autoComplete="tel"
              className={inputClass}
              id="whatsapp"
              onChange={(event) =>
                updateValues({ whatsapp: event.target.value })
              }
              required
              type="tel"
              value={values.whatsapp}
            />
          </Field>
          <Field error={errors.email} id="email" label="Email address">
            <input
              autoComplete="email"
              className={inputClass}
              id="email"
              onChange={(event) => updateValues({ email: event.target.value })}
              required
              type="email"
              value={values.email}
            />
          </Field>
          <Field error={errors.country} id="country" label="Country">
            <input
              autoComplete="country-name"
              className={inputClass}
              id="country"
              maxLength={100}
              onChange={(event) => updateValues({ country: event.target.value })}
              required
              value={values.country}
            />
          </Field>
          <Field
            error={errors.previousInstitution}
            id="previousInstitution"
            label="Previous institution"
          >
            <input
              autoComplete="organization"
              className={inputClass}
              id="previousInstitution"
              maxLength={250}
              onChange={(event) =>
                updateValues({ previousInstitution: event.target.value })
              }
              required
              value={values.previousInstitution}
            />
          </Field>
          <Field
            error={errors.residentialAddress}
            id="residentialAddress"
            label="Residential address"
          >
            <textarea
              autoComplete="street-address"
              className={`${inputClass} min-h-24`}
              id="residentialAddress"
              maxLength={500}
              onChange={(event) =>
                updateValues({ residentialAddress: event.target.value })
              }
              required
              value={values.residentialAddress}
            />
          </Field>
          <Field
            error={errors.qualifications}
            hint={
              values.programmeId === "proficiency"
                ? "Enter any relevant qualifications, if applicable."
                : "List your relevant educational qualifications."
            }
            id="qualifications"
            label="Relevant educational qualifications"
            required={selectedProgramme !== "proficiency"}
          >
            <textarea
              className={`${inputClass} min-h-24`}
              id="qualifications"
              maxLength={2000}
              onChange={(event) =>
                updateValues({ qualifications: event.target.value })
              }
              required={selectedProgramme !== "proficiency"}
              value={values.qualifications}
            />
          </Field>
        </div>
      </section>

      <section className="space-y-5 border-t border-green-border pt-6">
        <h2 className="text-xl font-bold text-ink">Programme selection</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field error={errors.programmeId} id="programmeId" label="Selected programme">
            <select
              className={inputClass}
              id="programmeId"
              onChange={(event) => chooseProgramme(event.target.value)}
              required
              value={values.programmeId}
            >
              <option value="">Select a programme</option>
              {programmeIds.map((programmeId) => (
                <option key={programmeId} value={programmeId}>
                  {programmeTitles[programmeId]}
                </option>
              ))}
            </select>
          </Field>
          {(selectedProgramme === "diploma" || selectedProgramme === "bsc") && (
            <Field
              error={errors.applicationRoute}
              id="applicationRoute"
              label="Entry route"
            >
              <select
                className={inputClass}
                id="applicationRoute"
                onChange={(event) => chooseRoute(event.target.value)}
                value={values.applicationRoute}
              >
                <option value="standard">
                  {selectedProgramme === "diploma"
                    ? "Regular route — five O-Level credit passes"
                    : "Regular route — five specified O-Level credits"}
                </option>
                {selectedProgramme === "diploma" ? (
                  <option value="alternative">
                    10-month route — Basic Certificate holder
                  </option>
                ) : (
                  <option value="direct-entry">
                    Two-year direct entry — Diploma certificate holder
                  </option>
                )}
              </select>
            </Field>
          )}
        </div>

        {needsOLevel && (
          <div className="rounded-2xl bg-green-faded p-4 sm:p-5">
            <h3 className="font-bold text-ink">O-Level subjects and grades</h3>
            <p className="mt-1 text-sm leading-6 text-muted">
              {selectedProgramme === "bsc"
                ? "Five O-Level credits are required in Physics, Chemistry, Biology, Mathematics and English Language."
                : "Enter five O-Level credit subjects and their grades."}
            </p>
            <div className="mt-4 space-y-3">
              {values.oLevelSubjects.map((item, index) => (
                <div
                  className="grid gap-3 sm:grid-cols-[1fr_12rem]"
                  key={`${selectedProgramme}-${index}`}
                >
                  <label className="block text-sm font-semibold text-ink">
                    Subject {index + 1}
                    <input
                      className={inputClass}
                      onChange={(event) =>
                        updateSubject(index, { subject: event.target.value })
                      }
                      readOnly={selectedProgramme === "bsc"}
                      required
                      value={item.subject}
                    />
                  </label>
                  <label className="block text-sm font-semibold text-ink">
                    Grade
                    <input
                      className={inputClass}
                      maxLength={10}
                      onChange={(event) =>
                        updateSubject(index, { grade: event.target.value })
                      }
                      required
                      value={item.grade}
                    />
                  </label>
                </div>
              ))}
            </div>
            {errors.oLevelSubjects && (
              <p className="mt-3 text-sm font-semibold text-red-800" role="alert">
                {errors.oLevelSubjects}
              </p>
            )}
            <label className="mt-5 block text-sm font-bold text-ink">
              Upload O-Level results (PDF, JPG or PNG; up to 10 MB) *
              <input
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                className={inputClass}
                key={`${selectedProgramme}-${values.applicationRoute}-o-level`}
                onChange={(event) =>
                  {
                    pendingSubmissionId.current = null;
                    uploadedDocumentPath.current = null;
                    setDocuments((current) => ({
                      ...current,
                      o_level_results: event.target.files?.[0],
                    }));
                  }
                }
                required={!documents.o_level_results}
                type="file"
              />
            </label>
          </div>
        )}

        {requiredDocument && requiredDocument !== "o_level_results" && (
          <label className="block rounded-2xl bg-green-faded p-4 text-sm font-bold text-ink sm:p-5">
            Upload{" "}
            {requiredDocument === "basic_certificate"
              ? "your Basic Professional Certificate"
              : "your Diploma certificate"}{" "}
            (PDF, JPG or PNG; up to 10 MB) *
            <input
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className={inputClass}
              key={`${selectedProgramme}-${values.applicationRoute}-${requiredDocument}`}
              onChange={(event) =>
                {
                  pendingSubmissionId.current = null;
                  uploadedDocumentPath.current = null;
                  setDocuments((current) => ({
                    ...current,
                    [requiredDocument]: event.target.files?.[0],
                  }));
                }
              }
              required={!documents[requiredDocument]}
              type="file"
            />
          </label>
        )}
        {errors.documents && (
          <p className="text-sm font-semibold text-red-800" role="alert">
            {errors.documents}
          </p>
        )}
      </section>
      </fieldset>

      {submissionError && (
        <div
          className="rounded-xl border border-red-accent bg-red-soft p-4 text-sm leading-6 text-ink"
          role="alert"
        >
          <p>{submissionError}</p>
        </div>
      )}

      <button
        className="min-h-12 w-full rounded-xl bg-green-primary px-6 py-3 font-bold text-ink hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Submitting registration…" : "Submit Registration"}
      </button>
    </form>
  );
}
