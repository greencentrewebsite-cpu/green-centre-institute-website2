"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  documentUploadRules,
  maxDocumentCount,
  maxDocumentSizeBytes,
  maxTotalDocumentSizeBytes,
  registrationStepIds,
  validateRegistration,
  validateRegistrationStep,
  validateUploadedDocuments,
  type DocumentUploadKey,
  type RegistrationErrors,
  type RegistrationStepId,
  type RegistrationValues,
  type UploadedDocument,
} from "@/lib/registration-validation";
import {
  getProgramme,
  programmes,
} from "@/lib/programmes";
import styles from "./registration-wizard.module.css";

type RegistrationWizardProps = {
  initialProgrammeId?: string;
};

const stepLabels: Record<RegistrationStepId, string> = {
  personal: "Personal",
  education: "Education",
  eligibility: "Programme",
  documents: "Documents",
  review: "Review",
};

const initialValues = (programmeId = ""): RegistrationValues => ({
  programmeId,
  fullLegalName: "",
  dateOfBirth: "",
  gender: "",
  email: "",
  phone: "",
  whatsapp: "",
  residentialAddress: "",
  stateOrRegion: "",
  country: "",
  highestQualification: "",
  previousInstitution: "",
  fieldOfStudy: "",
  graduationYear: "",
  completedProgrammeIds: [],
  confirmAccuracy: false,
});

const documentDescriptions: Record<DocumentUploadKey, string> = {
  passport_photograph:
    "Upload a recent passport-sized photograph (JPG or PNG).",
  o_level_results:
    "Upload your O-Level results certificate (PDF, JPG or PNG).",
  basic_certificate:
    "Upload your Basic Professional Certificate (PDF, JPG or PNG).",
  diploma_certificate:
    "Upload your Diploma certificate (PDF, JPG or PNG).",
  postgraduate_credential:
    "Upload your postgraduate credential or qualification (PDF, JPG or PNG).",
};

const documentKeys = Object.keys(documentUploadRules) as DocumentUploadKey[];

function getUploadedDocuments(
  documents: Record<DocumentUploadKey, File[]>,
): UploadedDocument[] {
  return Object.entries(documents).flatMap(([documentKey, files]) =>
    files.map(
      (file): UploadedDocument => ({
        field: `documents.${documentKey}`,
        name: file.name,
        size: file.size,
        type: file.type,
      }),
    ),
  );
}

function inputClass(hasError: boolean) {
  return `mt-2 block min-h-12 w-full min-w-0 rounded-xl border bg-white px-4 py-3 text-base text-ink shadow-sm transition placeholder:text-muted/70 focus:border-green-primary focus:outline-none focus:ring-4 focus:ring-green-primary/10 sm:text-sm ${
    hasError ? "border-red-accent" : "border-green-border"
  }`;
}

function FormField({
  id,
  label,
  description,
  error,
  required = false,
  children,
}: {
  id: string;
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        className="text-sm font-bold text-green-deep"
        htmlFor={id}
      >
        {label}{" "}
        {required ? (
          <span className="font-medium text-red-accent">Required</span>
        ) : (
          <span className="font-medium text-muted">Optional</span>
        )}
      </label>
      {children}
      <p className="mt-1.5 text-sm leading-5 text-muted" id={`${id}-help`}>
        {description}
      </p>
      {error && (
        <p
          className="mt-1 text-sm font-semibold text-red-accent"
          id={`${id}-error`}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

function ReviewRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="grid gap-1 border-b border-green-border/70 py-3 last:border-0 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-xs font-bold uppercase tracking-wide text-muted">
        {label}
      </dt>
      <dd className="break-words text-sm font-medium leading-6 text-ink">
        {value || "Not provided"}
      </dd>
    </div>
  );
}

export function RegistrationWizard({
  initialProgrammeId,
}: RegistrationWizardProps) {
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const previousStepIndexRef = useRef(0);
  const [values, setValues] = useState(() => initialValues(initialProgrammeId));
  const [stepIndex, setStepIndex] = useState(0);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [documentErrors, setDocumentErrors] = useState<
    Partial<Record<DocumentUploadKey | "documents", string>>
  >({});
  const [documents, setDocuments] = useState<
    Record<DocumentUploadKey, File[]>
  >(() => {
    const initialDocs: Record<DocumentUploadKey, File[]> = {
      passport_photograph: [],
      o_level_results: [],
      basic_certificate: [],
      diploma_certificate: [],
      postgraduate_credential: [],
    };
    return initialDocs;
  });

  const currentStep = registrationStepIds[stepIndex];
  const selectedProgramme = getProgramme(values.programmeId);
  const progress = ((stepIndex + 1) / registrationStepIds.length) * 100;

  useEffect(() => {
    if (previousStepIndexRef.current === stepIndex) return;

    previousStepIndexRef.current = stepIndex;
    stepHeadingRef.current?.focus({ preventScroll: true });
    stepHeadingRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }, [stepIndex]);

  function updateValue<Key extends keyof RegistrationValues>(
    key: Key,
    value: RegistrationValues[Key],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function goToStep(index: number) {
    if (index >= stepIndex || index < 0 || index >= registrationStepIds.length) {
      return;
    }
    setStepIndex(index);
  }

  function continueToNextStep() {
    const stepErrors = validateRegistrationStep(currentStep, values);
    setErrors((current) => ({ ...current, ...stepErrors }));
    const uploadErrors =
      currentStep === "documents"
        ? validateUploadedDocuments(getUploadedDocuments(documents))
        : {};

    if (currentStep === "documents") {
      setDocumentErrors(uploadErrors);
    }

    if (
      Object.keys(stepErrors).length > 0 ||
      Object.keys(uploadErrors).length > 0
    ) {
      const firstDocumentError = Object.keys(uploadErrors).find(
        (key): key is DocumentUploadKey => key in documentUploadRules,
      );
      const firstInvalidField = document.getElementById(
        firstDocumentError
          ? `document-${firstDocumentError}`
          : Object.keys(stepErrors)[0] ?? "document-certificates",
      );
      firstInvalidField?.focus();
      firstInvalidField?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "center",
      });
      return;
    }

    if (stepIndex < registrationStepIds.length - 1) {
      setStepIndex((current) => current + 1);
    }
  }

  function selectDocuments(key: DocumentUploadKey, selectedFiles: File[]) {
    const nextDocuments = { ...documents, [key]: selectedFiles.slice(0, 1) };
    const nextErrors = validateUploadedDocuments(
      getUploadedDocuments(nextDocuments),
    );

    setDocumentErrors(nextErrors);
    setDocuments(nextDocuments);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (stepIndex < registrationStepIds.length - 1) {
      continueToNextStep();
      return;
    }

    const validationErrors = validateRegistration(values);
    const uploadErrors = validateUploadedDocuments(
      getUploadedDocuments(documents),
    );

    setErrors(validationErrors);
    setDocumentErrors(uploadErrors);

    const firstInvalidStep = registrationStepIds.findIndex((step) => {
      if (Object.keys(validateRegistrationStep(step, values)).length > 0) {
        return true;
      }

      return step === "documents" && Object.keys(uploadErrors).length > 0;
    });

    if (firstInvalidStep >= 0) {
      setStepIndex(firstInvalidStep);
      return;
    }

    setErrors((current) => ({
      ...current,
      confirmAccuracy:
        "No application was saved. The database and private document storage are not connected.",
    }));
  }

  const describedBy = (id: string, error?: string) =>
    error ? `${id}-help ${id}-error` : `${id}-help`;

  function renderPersonalStep() {
    return (
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField
            description="Enter your name as it appears on official documents."
            error={errors.fullLegalName}
            id="fullLegalName"
            label="Full legal name"
            required
          >
            <input
              autoComplete="name"
              className={inputClass(Boolean(errors.fullLegalName))}
              id="fullLegalName"
              maxLength={150}
              name="fullLegalName"
              onChange={(event) =>
                updateValue("fullLegalName", event.target.value)
              }
              required
              value={values.fullLegalName}
              aria-describedby={describedBy(
                "fullLegalName",
                errors.fullLegalName,
              )}
              aria-invalid={Boolean(errors.fullLegalName)}
            />
          </FormField>
        </div>
        <FormField
          description="Use the date shown on your official identification."
          error={errors.dateOfBirth}
          id="dateOfBirth"
          label="Date of birth"
          required
        >
          <input
            autoComplete="bday"
            className={inputClass(Boolean(errors.dateOfBirth))}
            id="dateOfBirth"
            max={new Date().toISOString().slice(0, 10)}
            name="dateOfBirth"
            onChange={(event) => updateValue("dateOfBirth", event.target.value)}
            required
            type="date"
            value={values.dateOfBirth}
            aria-describedby={describedBy("dateOfBirth", errors.dateOfBirth)}
            aria-invalid={Boolean(errors.dateOfBirth)}
          />
        </FormField>
        <FormField
          description="Optional while the institute confirms its data-collection policy."
          error={errors.gender}
          id="gender"
          label="Gender"
        >
          <input
            className={inputClass(Boolean(errors.gender))}
            id="gender"
            name="gender"
            onChange={(event) => updateValue("gender", event.target.value)}
            maxLength={100}
            placeholder="Optional"
            type="text"
            value={values.gender}
            aria-describedby={describedBy("gender", errors.gender)}
            aria-invalid={Boolean(errors.gender)}
          />
        </FormField>
        <FormField
          description="We will use this address for application-related contact."
          error={errors.email}
          id="email"
          label="Email address"
          required
        >
          <input
            autoComplete="email"
            className={inputClass(Boolean(errors.email))}
            id="email"
            maxLength={254}
            name="email"
            onChange={(event) => updateValue("email", event.target.value)}
            required
            type="email"
            value={values.email}
            aria-describedby={describedBy("email", errors.email)}
            aria-invalid={Boolean(errors.email)}
          />
        </FormField>
        <FormField
          description="Include your country code, for example +233."
          error={errors.phone}
          id="phone"
          label="Phone number"
          required
        >
          <input
            autoComplete="tel"
            className={inputClass(Boolean(errors.phone))}
            id="phone"
            maxLength={30}
            name="phone"
            onChange={(event) => updateValue("phone", event.target.value)}
            required
            type="tel"
            value={values.phone}
            aria-describedby={describedBy("phone", errors.phone)}
            aria-invalid={Boolean(errors.phone)}
          />
        </FormField>
        <FormField
          description="Include your country code. If this is the same as your phone number, enter it again."
          error={errors.whatsapp}
          id="whatsapp"
          label="WhatsApp number"
          required
        >
          <input
            autoComplete="tel"
            className={inputClass(Boolean(errors.whatsapp))}
            id="whatsapp"
            maxLength={30}
            name="whatsapp"
            onChange={(event) => updateValue("whatsapp", event.target.value)}
            required
            type="tel"
            value={values.whatsapp}
            aria-describedby={describedBy("whatsapp", errors.whatsapp)}
            aria-invalid={Boolean(errors.whatsapp)}
          />
        </FormField>
        <div className="sm:col-span-2">
          <FormField
            description="Include street, town or city, and any useful delivery details."
            error={errors.residentialAddress}
            id="residentialAddress"
            label="Residential address"
            required
          >
            <textarea
              autoComplete="street-address"
              className={`${inputClass(Boolean(errors.residentialAddress))} min-h-24 resize-y`}
              id="residentialAddress"
              maxLength={250}
              name="residentialAddress"
              onChange={(event) =>
                updateValue("residentialAddress", event.target.value)
              }
              required
              rows={3}
              value={values.residentialAddress}
              aria-describedby={describedBy(
                "residentialAddress",
                errors.residentialAddress,
              )}
              aria-invalid={Boolean(errors.residentialAddress)}
            />
          </FormField>
        </div>
        <FormField
          description="Enter your state, region, or the nearest equivalent."
          error={errors.stateOrRegion}
          id="stateOrRegion"
          label="State / region"
          required
        >
          <input
            autoComplete="address-level1"
            className={inputClass(Boolean(errors.stateOrRegion))}
            id="stateOrRegion"
            maxLength={250}
            name="stateOrRegion"
            onChange={(event) => updateValue("stateOrRegion", event.target.value)}
            required
            value={values.stateOrRegion}
            aria-describedby={describedBy("stateOrRegion", errors.stateOrRegion)}
            aria-invalid={Boolean(errors.stateOrRegion)}
          />
        </FormField>
        <FormField
          description="Enter your country of residence."
          error={errors.country}
          id="country"
          label="Country"
          required
        >
          <input
            autoComplete="country-name"
            className={inputClass(Boolean(errors.country))}
            id="country"
            maxLength={250}
            name="country"
            onChange={(event) => updateValue("country", event.target.value)}
            required
            value={values.country}
            aria-describedby={describedBy("country", errors.country)}
            aria-invalid={Boolean(errors.country)}
          />
        </FormField>
      </div>
    );
  }

  function renderEducationStep() {
    return (
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField
            description="This is collected for institute review; it does not determine eligibility in this preview."
            error={errors.highestQualification}
            id="highestQualification"
            label="Highest educational qualification"
            required
          >
            <input
              autoComplete="off"
              className={inputClass(Boolean(errors.highestQualification))}
              id="highestQualification"
              maxLength={250}
              name="highestQualification"
              onChange={(event) =>
                updateValue("highestQualification", event.target.value)
              }
              placeholder="For example, certificate, diploma, or degree"
              required
              value={values.highestQualification}
              aria-describedby={describedBy(
                "highestQualification",
                errors.highestQualification,
              )}
              aria-invalid={Boolean(errors.highestQualification)}
            />
          </FormField>
        </div>
        <FormField
          description="Enter the most recent institution where you studied."
          error={errors.previousInstitution}
          id="previousInstitution"
          label="Previous institution"
          required
        >
          <input
            autoComplete="organization"
            className={inputClass(Boolean(errors.previousInstitution))}
            id="previousInstitution"
            maxLength={250}
            name="previousInstitution"
            onChange={(event) =>
              updateValue("previousInstitution", event.target.value)
            }
            required
            value={values.previousInstitution}
            aria-describedby={describedBy(
              "previousInstitution",
              errors.previousInstitution,
            )}
            aria-invalid={Boolean(errors.previousInstitution)}
          />
        </FormField>
        <FormField
          description="Name the course, subject, or field you studied."
          error={errors.fieldOfStudy}
          id="fieldOfStudy"
          label="Course / field of study"
          required
        >
          <input
            autoComplete="off"
            className={inputClass(Boolean(errors.fieldOfStudy))}
            id="fieldOfStudy"
            maxLength={250}
            name="fieldOfStudy"
            onChange={(event) => updateValue("fieldOfStudy", event.target.value)}
            required
            value={values.fieldOfStudy}
            aria-describedby={describedBy("fieldOfStudy", errors.fieldOfStudy)}
            aria-invalid={Boolean(errors.fieldOfStudy)}
          />
        </FormField>
        <FormField
          description="Enter the year you completed this qualification."
          error={errors.graduationYear}
          id="graduationYear"
          label="Graduation year"
          required
        >
          <input
            className={inputClass(Boolean(errors.graduationYear))}
            id="graduationYear"
            inputMode="numeric"
            maxLength={4}
            name="graduationYear"
            onChange={(event) => updateValue("graduationYear", event.target.value)}
            pattern="[0-9]{4}"
            required
            type="text"
            value={values.graduationYear}
            aria-describedby={describedBy(
              "graduationYear",
              errors.graduationYear,
            )}
            aria-invalid={Boolean(errors.graduationYear)}
          />
        </FormField>
        <fieldset
          className="rounded-2xl border border-green-border bg-green-faded/60 p-5 sm:col-span-2"
          id="completedProgrammeIds"
          tabIndex={-1}
        >
          <legend className="px-2 text-sm font-bold text-green-deep">
            Relevant completed Green Centre programmes
          </legend>
          <p className="mb-4 text-xs leading-5 text-muted">
            Optional. This information helps the institute review your
            background; it does not establish eligibility.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.values(programmes).map((programme) => (
              <label
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-green-border bg-white px-4 py-3 text-sm font-medium text-ink transition hover:border-green-primary"
                key={programme.id}
              >
                <input
                  checked={values.completedProgrammeIds.includes(programme.id)}
                  className="size-4 accent-green-primary"
                  name="completedProgrammeIds"
                  onChange={(event) => {
                    const selected = event.target.checked
                      ? [...values.completedProgrammeIds, programme.id]
                      : values.completedProgrammeIds.filter(
                          (id) => id !== programme.id,
                        );
                    updateValue("completedProgrammeIds", selected);
                  }}
                  type="checkbox"
                  value={programme.id}
                />
                {programme.title}
              </label>
            ))}
          </div>
          {errors.completedProgrammeIds && (
            <p className="mt-3 text-sm font-semibold text-red-accent" role="alert">
              {errors.completedProgrammeIds}
            </p>
          )}
        </fieldset>
      </div>
    );
  }

  function renderEligibilityStep() {
    return (
      <div className="space-y-6">
        <FormField
          description="Choose the programme you intend to apply for. This choice is also shown in the summary panel."
          error={errors.programmeId}
          id="programmeId"
          label="Programme"
          required
        >
          <select
            className={inputClass(Boolean(errors.programmeId))}
            id="programmeId"
            name="programmeId"
            onChange={(event) => updateValue("programmeId", event.target.value)}
            required
            value={values.programmeId}
            aria-describedby={describedBy("programmeId", errors.programmeId)}
            aria-invalid={Boolean(errors.programmeId)}
          >
            <option value="">Select a programme</option>
            {Object.values(programmes).map((programme) => (
              <option key={programme.id} value={programme.id}>
                {programme.title}
              </option>
            ))}
          </select>
        </FormField>

        <div className="rounded-2xl border border-red-accent/30 bg-red-accent/5 p-5 sm:p-6">
          <div className="flex gap-3">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-accent/10 text-sm font-bold text-red-accent"
            >
              !
            </span>
            <div>
              <h3 className="font-bold text-green-deep">
                Eligibility criteria awaiting institute confirmation
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Your education details are collected for review only. Official
                admission requirements have not been configured, so this form
                cannot determine or promise eligibility.
              </p>
              {values.programmeId === "diploma" && (
                <p className="mt-3 rounded-xl bg-white/80 p-4 text-sm font-medium leading-6 text-green-deep">
                  The Basic qualification is one alternative route to Diploma
                  eligibility. It is not a compulsory requirement for every
                  Diploma applicant.
                </p>
              )}
              {selectedProgramme && (
                <Link
                  className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-green-primary underline underline-offset-4 hover:text-green-deep"
                  href={selectedProgramme.route}
                >
                  Review {selectedProgramme.title} information
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderDocumentsStep() {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-green-border bg-green-faded/70 p-4 text-sm leading-6 text-muted">
          Only these two documents are required. Upload one file for each;
          selected files remain in this browser and are not sent or saved.
          <span className="mt-2 block text-sm font-semibold">
            Academic certificate: PDF, JPG or PNG. Passport photograph: JPG or
            PNG. Each file must be 10 MB or less.
          </span>
        </div>
        <div className="grid gap-4">
          {documentKeys.map((key) => {
            const rule = documentUploadRules[key];
            const error = documentErrors[key] ?? documentErrors.documents;
            const id = `document-${key}`;

            return (
              <div
                className={`rounded-2xl border border-dashed bg-white p-5 transition hover:border-green-primary sm:p-6 ${
                  error ? "border-red-accent" : "border-green-border"
                }`}
                key={key}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-xl">
                    <label
                      className="font-bold text-green-deep"
                      htmlFor={id}
                    >
                      {rule.label}
                    </label>
                    <p className="mt-1 text-sm leading-6 text-muted">
                      {documentDescriptions[key]}
                    </p>
                    <p className="mt-1 text-xs font-bold text-red-accent">
                      Required
                    </p>
                  </div>
                  <div className="sm:w-64">
                    <input
                      accept={rule.accept}
                      className="block min-h-12 w-full min-w-0 cursor-pointer text-base text-muted file:mr-3 file:min-h-12 file:max-w-full file:cursor-pointer file:rounded-lg file:border-0 file:bg-green-faded file:px-4 file:py-2 file:text-sm file:font-bold file:text-green-deep hover:file:bg-green-border"
                      id={id}
                      name={`documents.${key}`}
                      required={documents[key].length === 0}
                      onChange={(event) => {
                        const selectedFiles = Array.from(
                          event.target.files ?? [],
                        );
                        if (selectedFiles.length > 0) {
                          selectDocuments(key, [selectedFiles[0]]);
                        }
                        event.currentTarget.value = "";
                      }}
                      type="file"
                      aria-describedby={
                        error ? `${id}-help ${id}-error` : `${id}-help`
                      }
                      aria-invalid={Boolean(error)}
                    />
                    <p className="mt-2 text-sm leading-5 text-muted" id={`${id}-help`}>
                      {documents[key].length > 0
                        ? "Choose another file to replace this one."
                        : "Choose one accepted file from your device."}
                    </p>
                    {documents[key].length > 0 && (
                      <ul className="mt-3 space-y-2">
                        {documents[key].map((file, index) => (
                          <li
                            className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-green-faded/70 p-2"
                            key={`${file.name}-${file.lastModified}-${index}`}
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block break-all text-sm leading-5 text-ink">
                                {file.name}
                              </span>
                              <span className="block text-xs text-muted">
                                {(file.size / (1024 * 1024)).toFixed(2)} MB
                              </span>
                            </span>
                            <button
                              aria-label={`Remove ${file.name}`}
                              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg px-3 text-sm font-bold text-red-accent transition hover:bg-red-accent/10"
                              onClick={() =>
                                selectDocuments(
                                  key,
                                  documents[key].filter(
                                    (_, fileIndex) => fileIndex !== index,
                                  ),
                                )
                              }
                              type="button"
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {error && (
                      <p
                        className="mt-1 text-sm font-semibold text-red-accent"
                        id={`${id}-error`}
                        role="alert"
                      >
                        {error}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-sm leading-5 text-muted">
          File type and size are checked in the browser and rechecked by the
          server. No uploads are stored while private document storage is
          unconfigured.
        </p>
        <span className="sr-only">
          Maximum file size {maxDocumentSizeBytes / (1024 * 1024)} MB per file,
          {maxDocumentCount} files, {maxTotalDocumentSizeBytes / (1024 * 1024)}{" "}
          MB total.
        </span>
      </div>
    );
  }

  function renderReviewStep() {
    const completedProgrammes = values.completedProgrammeIds
      .map((id) => getProgramme(id)?.title)
      .filter((title): title is string => Boolean(title));
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-red-accent/25 bg-red-accent/5 p-4 text-sm leading-6 text-muted">
          <strong className="text-green-deep">Submission unavailable:</strong>{" "}
          The application database and private document storage are not
          connected. Do not enter real personal details or upload real
          documents; nothing is sent or saved.
        </div>

        {[
          {
            title: "Personal information",
            editStep: 0,
            rows: [
              ["Full legal name", values.fullLegalName],
              ["Date of birth", values.dateOfBirth],
              ["Gender", values.gender],
              ["Email", values.email],
              ["Phone", values.phone],
              ["WhatsApp", values.whatsapp],
              ["Residential address", values.residentialAddress],
              ["State / region", values.stateOrRegion],
              ["Country", values.country],
            ],
          },
          {
            title: "Education",
            editStep: 1,
            rows: [
              ["Highest qualification", values.highestQualification],
              ["Previous institution", values.previousInstitution],
              ["Course / field", values.fieldOfStudy],
              ["Graduation year", values.graduationYear],
              [
                "Completed Green Centre programmes",
                completedProgrammes.join(", "),
              ],
            ],
          },
          {
            title: "Programme and eligibility",
            editStep: 2,
            rows: [
              ["Selected programme", selectedProgramme?.title ?? ""],
              ["Eligibility", "Not assessed — institute criteria pending"],
            ],
          },
        ].map((section) => (
          <section
            className="rounded-2xl border border-green-border bg-white p-5 sm:p-6"
            key={section.title}
          >
            <div className="flex items-center justify-between gap-3 border-b border-green-border pb-3">
              <h3 className="font-bold text-green-deep">{section.title}</h3>
              <button
                className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-sm font-bold text-green-primary transition hover:bg-green-faded"
                onClick={() => goToStep(section.editStep)}
                type="button"
              >
                Edit
              </button>
            </div>
            <dl className="mt-1">
              {section.rows.map(([label, value]) => (
                <ReviewRow key={label} label={label} value={value} />
              ))}
            </dl>
          </section>
        ))}

        <section className="rounded-2xl border border-green-border bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-green-border pb-3">
            <h3 className="font-bold text-green-deep">Documents</h3>
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-sm font-bold text-green-primary transition hover:bg-green-faded"
              onClick={() => goToStep(3)}
              type="button"
            >
              Edit
            </button>
          </div>
          <dl className="mt-2">
            {documentKeys.map((key) => (
              <ReviewRow
                key={key}
                label={documentUploadRules[key].label}
                value={documents[key][0]?.name ?? "Not selected"}
              />
            ))}
          </dl>
        </section>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-green-border bg-green-faded/60 p-5">
          <input
            checked={values.confirmAccuracy}
            className="mt-1 size-4 shrink-0 accent-green-primary"
            id="confirmAccuracy"
            name="confirmAccuracy"
            onChange={(event) =>
              updateValue("confirmAccuracy", event.target.checked)
            }
            type="checkbox"
            aria-describedby="confirmAccuracy-help"
            aria-invalid={Boolean(errors.confirmAccuracy)}
          />
          <span className="text-sm leading-6 text-ink">
            I confirm that the information shown above is accurate to the best
            of my knowledge.
            <span
              className="mt-1 block text-sm leading-5 text-muted"
              id="confirmAccuracy-help"
            >
              Confirmation is required before an application can be submitted.
            </span>
            {errors.confirmAccuracy && (
              <span className="mt-2 block font-semibold text-red-accent" role="alert">
                {errors.confirmAccuracy}
              </span>
            )}
          </span>
        </label>
      </div>
    );
  }

  const stepContent: Record<RegistrationStepId, () => ReactNode> = {
    personal: renderPersonalStep,
    education: renderEducationStep,
    eligibility: renderEligibilityStep,
    documents: renderDocumentsStep,
    review: renderReviewStep,
  };

  return (
    <div className="space-y-6">
      <div
        className="rounded-2xl border border-red-accent/25 bg-white p-5 shadow-sm sm:flex sm:items-start sm:gap-4 sm:p-6"
        role="status"
      >
        <span
          aria-hidden="true"
          className="mb-3 inline-flex size-10 items-center justify-center rounded-full bg-red-accent/10 text-lg font-bold text-red-accent sm:mb-0"
        >
          !
        </span>
        <div>
          <h2 className="font-bold text-green-deep">
            Application submissions are unavailable
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            The institute has not connected a database or private document
            storage. You can review the form using test information, but do not
            enter real personal details or documents. Nothing is sent or saved.
          </p>
        </div>
      </div>

      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-8">
        <form
          className="min-w-0 rounded-3xl border border-green-border bg-white p-4 shadow-lg shadow-green-deep/5 sm:p-8 lg:p-10"
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm font-bold text-green-deep">
                Step {stepIndex + 1} of {registrationStepIds.length}
              </p>
              <p className="text-xs font-semibold text-muted">
                {Math.round(progress)}% complete
              </p>
            </div>
            <div
              aria-label="Registration progress"
              aria-valuemax={registrationStepIds.length}
              aria-valuemin={1}
              aria-valuenow={stepIndex + 1}
              aria-valuetext={`Step ${stepIndex + 1} of ${registrationStepIds.length}: ${stepLabels[currentStep]}`}
              className="h-2 overflow-hidden rounded-full bg-green-faded"
              role="progressbar"
            >
              <div
                className="h-full rounded-full bg-green-primary transition-[width] duration-500 ease-out motion-reduce:transition-none"
                style={{ width: `${progress}%` }}
              />
            </div>
            <ol className="mt-5 grid grid-cols-5 gap-1 sm:gap-3">
              {registrationStepIds.map((step, index) => {
                const active = stepIndex === index;
                const complete = index < stepIndex;

                return (
                  <li className="min-w-0" key={step}>
                    <button
                      aria-current={active ? "step" : undefined}
                      aria-label={`${stepLabels[step]} step${active ? ", current" : complete ? ", complete" : ""}`}
                      className={`flex min-h-11 min-w-11 w-full flex-col items-center gap-2 rounded-xl px-1 py-2 text-center transition ${
                        active
                          ? "text-green-deep"
                          : complete
                            ? "text-green-primary hover:bg-green-faded"
                            : "cursor-default text-muted"
                      }`}
                      disabled={!complete && !active}
                      onClick={() => goToStep(index)}
                      type="button"
                    >
                      <span
                        className={`flex size-8 items-center justify-center rounded-full border text-xs font-bold ${
                          active
                            ? "border-green-deep bg-green-deep text-white"
                            : complete
                              ? "border-green-primary bg-green-faded"
                              : "border-green-border bg-white"
                        }`}
                      >
                        {complete ? "✓" : index + 1}
                      </span>
                      <span className="hidden text-xs font-semibold sm:block">
                        {stepLabels[step]}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <section
            aria-labelledby={`registration-step-${currentStep}`}
            className={styles.step}
            key={currentStep}
          >
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-primary">
                {stepLabels[currentStep]} details
              </p>
              <h2
                className="mt-2 text-2xl font-bold tracking-tight text-green-deep sm:text-3xl"
                id={`registration-step-${currentStep}`}
                ref={stepHeadingRef}
                tabIndex={-1}
              >
                {
                  {
                    personal: "Tell us about yourself",
                    education: "Your educational background",
                    eligibility: "Programme and eligibility",
                    documents: "Supporting documents",
                    review: "Review your application",
                  }[currentStep]
                }
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                {
                  {
                    personal:
                      "Complete the required contact details so the institute can identify your application.",
                    education:
                      "Share your most recent studies and completed programmes for institute review.",
                    eligibility:
                      "Select a programme and review the current status of its admission criteria.",
                    documents:
                      "Upload the two required documents. They will remain in this browser preview.",
                    review:
                      "Check each section. Editing is available before a real submission service is enabled.",
                  }[currentStep]
                }
              </p>
            </div>

            {Object.keys(errors).length > 0 &&
              (currentStep === "personal" ||
                currentStep === "education" ||
                currentStep === "eligibility") && (
                <div
                  className="mb-5 rounded-xl border border-red-accent/25 bg-red-accent/5 p-4 text-sm font-medium leading-6 text-red-accent"
                  role="alert"
                >
                  Review the highlighted fields before continuing.
                </div>
              )}

            {stepContent[currentStep]()}
          </section>

          <div className="mt-8 flex flex-row gap-3 border-t border-green-border pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 sm:items-center sm:justify-between">
            <button
              className="inline-flex min-h-12 min-w-0 flex-1 items-center justify-center rounded-xl border border-green-border px-3 py-3 text-sm font-bold text-green-deep transition hover:bg-green-faded disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:px-5"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((current) => Math.max(0, current - 1))}
              type="button"
            >
              Back
            </button>
            {stepIndex < registrationStepIds.length - 1 ? (
              <button
                className="inline-flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-green-deep px-3 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-green-primary motion-reduce:transform-none sm:flex-none sm:px-6"
                onClick={continueToNextStep}
                type="button"
              >
                Continue
                <span aria-hidden="true">→</span>
              </button>
            ) : (
              <div className="min-w-0 flex-1 sm:flex-none sm:text-right">
                <button
                  className="inline-flex min-h-12 w-full min-w-0 cursor-not-allowed items-center justify-center rounded-xl bg-green-deep px-3 py-3 text-center text-sm font-bold text-white opacity-50 sm:w-auto sm:px-6"
                  disabled
                  type="submit"
                >
                  Submit application
                </button>
                <p className="mt-2 max-w-sm text-xs leading-5 text-muted sm:ml-auto">
                  Disabled until a database and secure private document
                  storage are connected.
                </p>
              </div>
            )}
          </div>
        </form>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-6">
          <section className="overflow-hidden rounded-3xl border border-green-deep bg-green-deep text-white shadow-lg shadow-green-deep/10">
            <div className="border-b border-white/10 bg-white/5 px-5 py-4 sm:px-6 sm:py-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-pale">
                Application summary
              </p>
              <h2 className="mt-2 text-xl font-bold">
                {selectedProgramme?.title ?? "Choose a programme"}
              </h2>
            </div>
            <div className="space-y-4 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-full bg-white/10 text-sm font-bold"
                >
                  {selectedProgramme ? "✓" : "—"}
                </span>
                <div>
                  <p className="text-xs text-green-pale">Programme choice</p>
                  <p className="text-sm font-semibold">
                    {selectedProgramme ? "Selected" : "Pending"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-full bg-red-accent/25 text-sm font-bold text-red-soft"
                >
                  !
                </span>
                <div>
                  <p className="text-xs text-green-pale">Eligibility</p>
                  <p className="text-sm font-semibold">Institute review required</p>
                </div>
              </div>
              <div className="border-t border-white/15 pt-4 text-xs leading-5 text-green-pale">
                Programme requirements are not yet configured. This summary
                does not confirm admission or eligibility.
              </div>
              {selectedProgramme && (
                <Link
                  className="inline-flex items-center gap-1 text-sm font-bold text-white underline decoration-red-soft underline-offset-4 hover:text-red-soft"
                  href={selectedProgramme.route}
                >
                  Programme information <span aria-hidden="true">↗</span>
                </Link>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-green-border bg-white/80 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-green-deep">
              Need admissions guidance?
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              Contact the institute to confirm entry requirements, documents,
              and the application opening date.
            </p>
            <Link
              className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-green-primary underline underline-offset-4 hover:text-green-deep"
              href="/contact-us"
            >
              Contact Green Centre
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
