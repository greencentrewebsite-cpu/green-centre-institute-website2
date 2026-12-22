"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { FirebaseError } from "firebase/app";
import { collection, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { programmeIds, type ProgrammeId } from "@/lib/programmes";
import { programmeTitles } from "@/lib/registration-form-validation";
import {
  NOT_APPLICABLE,
  buildRegistrationSummary,
  cleanAnswers,
  createInitialAnswers,
  describeRegistrationAnswers,
  registrationDefinitions,
  registrationFormTitles,
  registrationYears,
  rowKey,
  validateSection,
  type AnswerRow,
  type AnswerValue,
  type Answers,
  type FieldDefinition,
  type RegistrationDefinition,
  type RepeatableDefinition,
  type SectionDefinition,
} from "@/lib/registration-programme-forms";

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

type Errors = Record<string, string>;

const inputClass =
  "mt-2 block min-h-12 w-full rounded-xl border border-green-border bg-white px-4 py-3 text-base text-ink shadow-sm focus:border-green-deep focus:outline-none focus:ring-4 focus:ring-green-primary/20 disabled:bg-green-faded disabled:text-muted";

function isProgrammeId(value: string): value is ProgrammeId {
  return programmeIds.some((programmeId) => programmeId === value);
}

function getText(answers: Answers, id: string): string {
  const value = answers[id];
  return typeof value === "string" ? value : "";
}

function getRows(answers: Answers, id: string): AnswerRow[] {
  const value = answers[id];
  return Array.isArray(value) ? value : [];
}

function FieldControl({
  definition,
  id,
  value,
  error,
  onChange,
}: {
  definition: FieldDefinition;
  id: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const isNotApplicable = value === NOT_APPLICABLE;
  const describedBy = [
    definition.hint ? `${id}-hint` : null,
    error ? `${id}-error` : null,
  ]
    .filter(Boolean)
    .join(" ") || undefined;
  const common = {
    id,
    value: isNotApplicable ? "" : value,
    disabled: isNotApplicable,
    "aria-invalid": Boolean(error),
    "aria-required": definition.required || undefined,
    "aria-describedby": describedBy,
    className: inputClass,
  };

  let control: ReactNode;
  if (definition.type === "textarea") {
    control = (
      <textarea
        {...common}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
      />
    );
  } else if (definition.type === "select" || definition.type === "year") {
    const options = definition.options ?? registrationYears;
    control = (
      <select
        {...common}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">
          {definition.type === "year" ? "Select year" : "Select an option"}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  } else {
    control = (
      <input
        {...common}
        onChange={(event) => onChange(event.target.value)}
        type={definition.type === "text" ? "text" : definition.type}
      />
    );
  }

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-bold text-ink" htmlFor={id}>
          {definition.label}
          {definition.required && (
            <span aria-hidden="true" className="ml-1 text-red-700">
              *
            </span>
          )}
        </label>
        {definition.allowNotApplicable && (
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-muted">
            <input
              checked={isNotApplicable}
              className="h-4 w-4 accent-green-deep"
              onChange={(event) =>
                onChange(event.target.checked ? NOT_APPLICABLE : "")
              }
              type="checkbox"
            />
            Not applicable
          </label>
        )}
      </div>
      {control}
      {definition.hint && (
        <p className="text-xs leading-5 text-muted" id={`${id}-hint`}>
          {definition.hint}
        </p>
      )}
      {error && (
        <p className="text-sm font-semibold text-red-800" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function ProgressIndicator({
  labels,
  current,
}: {
  labels: string[];
  current: number;
}) {
  return (
    <nav aria-label="Application progress" className="rounded-2xl border border-green-border bg-white p-4 shadow-sm sm:p-5">
      <p className="text-sm font-bold text-ink">
        Step {current + 1} of {labels.length}: {labels[current]}
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-green-faded">
        <div
          className="h-2 rounded-full bg-green-primary transition-all"
          style={{ width: `${((current + 1) / labels.length) * 100}%` }}
        />
      </div>
      <ol className="mt-4 hidden gap-2 text-xs md:grid md:grid-cols-4">
        {labels.map((label, index) => (
          <li
            aria-current={index === current ? "step" : undefined}
            className={`rounded-lg px-3 py-2 ${
              index === current
                ? "bg-green-deep font-bold text-white"
                : index < current
                  ? "bg-green-faded font-semibold text-green-deep"
                  : "bg-white text-muted ring-1 ring-green-border"
            }`}
            key={`${index}-${label}`}
          >
            {index + 1}. {label}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function RegistrationForm({
  initialProgrammeId,
}: RegistrationFormProps) {
  const startProgramme: ProgrammeId | "" =
    initialProgrammeId && isProgrammeId(initialProgrammeId)
      ? initialProgrammeId
      : "";
  const [programmeId, setProgrammeId] = useState<ProgrammeId | "">(startProgramme);
  const [answers, setAnswers] = useState<Answers>(() =>
    startProgramme ? createInitialAnswers(registrationDefinitions[startProgramme]) : {},
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [confirmed, setConfirmed] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [success, setSuccess] = useState<RegistrationSuccess | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");
  const submissionInFlight = useRef(false);
  const pendingSubmissionId = useRef<string | null>(null);
  const formTopRef = useRef<HTMLDivElement>(null);

  const definition: RegistrationDefinition | undefined = programmeId
    ? registrationDefinitions[programmeId]
    : undefined;
  const sections: SectionDefinition[] = definition?.sections ?? [];
  const reviewIndex = sections.length + 1;
  const isChooser = stepIndex === 0;
  const isReview = definition !== undefined && stepIndex === reviewIndex;
  const currentSection =
    stepIndex >= 1 && stepIndex <= sections.length
      ? sections[stepIndex - 1]
      : undefined;
  const stepLabels = definition
    ? ["Programme", ...sections.map((section) => section.title), "Review"]
    : ["Programme"];

  function clearError(key: string) {
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function focusFirstError(found: Errors) {
    const firstKey = Object.keys(found)[0];
    if (!firstKey) return;
    window.setTimeout(() => {
      document.getElementById(`field-${firstKey}`)?.focus();
    }, 0);
  }

  function moveToStep(index: number, found: Errors = {}) {
    setErrors(found);
    setSubmissionError("");
    setStepIndex(index);
    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    focusFirstError(found);
  }

  function chooseProgramme(next: ProgrammeId) {
    if (next === programmeId) return;
    setProgrammeId(next);
    setAnswers(createInitialAnswers(registrationDefinitions[next]));
    setConfirmed(false);
    clearError("programme");
    setSubmissionError("");
  }

  function changeAnswer(id: string, value: AnswerValue) {
    setAnswers((current) => ({ ...current, [id]: value }));
    clearError(id);
  }

  function changeRow(
    repeatable: RepeatableDefinition,
    index: number,
    fieldId: string,
    value: string,
  ) {
    setAnswers((current) => ({
      ...current,
      [repeatable.id]: getRows(current, repeatable.id).map((row, rowIndex) =>
        rowIndex === index ? { ...row, [fieldId]: value } : row,
      ),
    }));
    clearError(rowKey(repeatable.id, index, fieldId));
  }

  function addRow(repeatable: RepeatableDefinition) {
    setAnswers((current) => ({
      ...current,
      [repeatable.id]: [
        ...getRows(current, repeatable.id),
        Object.fromEntries(repeatable.fields.map((item) => [item.id, ""])),
      ],
    }));
  }

  function removeRow(repeatable: RepeatableDefinition, index: number) {
    setAnswers((current) => ({
      ...current,
      [repeatable.id]: getRows(current, repeatable.id).filter(
        (_, rowIndex) => rowIndex !== index,
      ),
    }));
    setErrors({});
  }

  function continueStep() {
    if (isChooser) {
      if (!definition) {
        setErrors({ programme: "Choose a programme to continue." });
        focusFirstError({ programme: "" });
        return;
      }
      moveToStep(1);
      return;
    }
    if (!currentSection) return;
    const sectionErrors = validateSection(currentSection, answers);
    if (Object.keys(sectionErrors).length > 0) {
      setErrors(sectionErrors);
      focusFirstError(sectionErrors);
      return;
    }
    moveToStep(stepIndex + 1);
  }

  function goBack() {
    moveToStep(stepIndex - 1);
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isReview) {
      void submitRegistration();
    } else {
      continueStep();
    }
  }

  async function submitRegistration() {
    if (!definition || !programmeId || submissionInFlight.current) return;

    for (let index = 0; index < sections.length; index += 1) {
      const sectionErrors = validateSection(sections[index], answers);
      if (Object.keys(sectionErrors).length > 0) {
        moveToStep(index + 1, sectionErrors);
        return;
      }
    }

    if (!confirmed) {
      setSubmissionError(
        "Tick the confirmation box to submit your application.",
      );
      return;
    }

    submissionInFlight.current = true;
    setIsSubmitting(true);
    setSubmissionError("");
    setCopyMessage("");

    const cleaned = cleanAnswers(definition, answers);
    const summary = buildRegistrationSummary(programmeId, cleaned);
    const programmeCategory =
      programmeId === "diploma" || programmeId === "bsc"
        ? getText(cleaned, "programmeCategory")
        : "";

    let stage = "Firebase initialisation";
    try {
      const { firestore } = await import("@/lib/firebase");
      const registrationId =
        pendingSubmissionId.current ??
        doc(collection(firestore, "registrations")).id;
      pendingSubmissionId.current = registrationId;

      stage = "registration save";
      await setDoc(doc(firestore, "registrations", registrationId), {
        programmeId,
        applicationRoute: "standard",
        ...summary,
        oLevelSubjects: [],
        documents: [],
        formVersion: 2,
        programmeCategory,
        answers: cleaned,
        submittedAt: serverTimestamp(),
      });

      setSuccess({
        name: summary.fullName,
        programmeId,
        referenceNumber: `GCI-${registrationId}`,
      });
    } catch (error) {
      const errorCode =
        error instanceof FirebaseError ? error.code : "configuration-or-unknown";
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("Registration submission failed", {
        stage,
        code: errorCode,
        message: errorMessage,
      });
      const code = errorCode.replace(/^firestore\//, "");
      let explanation =
        "We couldn't confirm that your application was saved. Contact the Institute before trying again.";
      if (stage === "Firebase initialisation") {
        explanation = "Registration is not configured correctly. Contact the Institute.";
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
      setSubmissionError(`${explanation} Error code: ${errorCode}.`);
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

  function renderRepeatable(repeatable: RepeatableDefinition) {
    const rows = getRows(answers, repeatable.id);
    const repeatableError = errors[repeatable.id];
    return (
      <fieldset
        className="space-y-4 rounded-2xl border border-green-border bg-green-faded p-4 sm:p-5"
        id={`field-${repeatable.id}`}
        key={repeatable.id}
        tabIndex={-1}
      >
        <legend className="px-1 text-sm font-bold text-ink">
          {repeatable.label}
          {repeatable.required && (
            <span aria-hidden="true" className="ml-1 text-red-700">
              *
            </span>
          )}
        </legend>
        {rows.map((row, index) => (
          <div className="space-y-4 rounded-xl border border-green-border bg-white p-4" key={index}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-green-deep">
                {repeatable.itemLabel} {index + 1}
              </p>
              {!repeatable.fixedRows && (
                <button
                  className="min-h-9 text-sm font-bold text-red-800"
                  onClick={() => removeRow(repeatable, index)}
                  type="button"
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {repeatable.fields.map((item) => {
                const key = rowKey(repeatable.id, index, item.id);
                return (
                  <div className={item.type === "textarea" ? "sm:col-span-2" : undefined} key={item.id}>
                    <FieldControl
                      definition={item}
                      error={errors[key]}
                      id={`field-${key}`}
                      onChange={(value) => changeRow(repeatable, index, item.id, value)}
                      value={row[item.id] ?? ""}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {repeatableError && (
          <p className="text-sm font-semibold text-red-800" role="alert">
            {repeatableError}
          </p>
        )}
        {!repeatable.fixedRows && (
          <button
            className="min-h-11 rounded-xl border border-green-deep px-4 py-2 text-sm font-bold text-green-deep disabled:opacity-50"
            disabled={rows.length >= repeatable.maxRows}
            onClick={() => addRow(repeatable)}
            type="button"
          >
            Add {repeatable.itemLabel.toLowerCase()}
          </button>
        )}
      </fieldset>
    );
  }

  function renderSection(section: SectionDefinition) {
    return (
      <div className="space-y-8">
        {section.description && (
          <p className="text-sm leading-6 text-muted">{section.description}</p>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          {section.fields.map((item) => {
            if (item.type === "checkbox") {
              return (
                <div className="sm:col-span-2" key={item.id}>
                  <label className="flex items-start gap-3 text-sm text-ink" htmlFor={`field-${item.id}`}>
                    <input
                      checked={answers[item.id] === true}
                      className="mt-1 h-5 w-5 accent-green-deep"
                      id={`field-${item.id}`}
                      onChange={(event) => changeAnswer(item.id, event.target.checked)}
                      type="checkbox"
                    />
                    <span>{item.label}</span>
                  </label>
                  {errors[item.id] && (
                    <p className="mt-1 text-sm font-semibold text-red-800" role="alert">
                      {errors[item.id]}
                    </p>
                  )}
                </div>
              );
            }
            return (
              <div className={item.type === "textarea" ? "sm:col-span-2" : undefined} key={item.id}>
                <FieldControl
                  definition={item}
                  error={errors[item.id]}
                  id={`field-${item.id}`}
                  onChange={(value) => changeAnswer(item.id, value)}
                  value={getText(answers, item.id)}
                />
              </div>
            );
          })}
        </div>
        {section.repeatables?.map((repeatable) => renderRepeatable(repeatable))}
      </div>
    );
  }

  function renderReview(activeDefinition: RegistrationDefinition) {
    const described = describeRegistrationAnswers(activeDefinition, answers);
    return (
      <div className="space-y-6">
        <p className="text-sm leading-6 text-muted">
          Check your answers before submitting. Use Edit to correct any section.
        </p>
        {described.map((section, index) => (
          <section className="rounded-2xl border border-green-border p-5" key={section.title}>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-bold text-ink">{section.title}</h3>
              <button
                className="min-h-9 text-sm font-bold text-green-deep underline"
                onClick={() => moveToStep(index + 1)}
                type="button"
              >
                Edit
              </button>
            </div>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {section.rows.map((row, rowIndex) => (
                <div className="min-w-0" key={`${row.label}-${rowIndex}`}>
                  <dt className="text-xs font-bold uppercase tracking-wide text-muted">
                    {row.label}
                  </dt>
                  <dd className="mt-1 break-words text-sm text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <label className="flex items-start gap-3 rounded-2xl bg-green-faded p-4 text-sm leading-6 text-ink">
          <input
            checked={confirmed}
            className="mt-1 h-5 w-5 accent-green-deep"
            onChange={(event) => {
              setConfirmed(event.target.checked);
              setSubmissionError("");
            }}
            type="checkbox"
          />
          <span>
            I confirm that the information in this application is accurate and
            I want to submit it to Green Centre.
          </span>
        </label>
        <p className="text-sm leading-6 text-muted">
          Submitting saves this application. Payment is a separate manual step.
        </p>
      </div>
    );
  }

  const stepTitle = isChooser
    ? "Choose your programme"
    : isReview
      ? "Review your application"
      : currentSection?.title ?? "";

  return (
    <div className="mx-auto max-w-4xl space-y-6" ref={formTopRef}>
      <ProgressIndicator current={isChooser ? 0 : Math.min(stepIndex, stepLabels.length - 1)} labels={stepLabels} />
      <form
        className="space-y-8 rounded-3xl border border-green-border bg-white p-5 shadow-sm sm:p-9"
        noValidate
        onSubmit={handleFormSubmit}
      >
        <header className="space-y-2 border-b border-green-border pb-6">
          {definition && (
            <p className="text-xs font-bold uppercase tracking-widest text-green-deep">
              {definition.title}
            </p>
          )}
          <h2 className="text-2xl font-bold text-ink">{stepTitle}</h2>
          <p className="text-sm leading-6 text-muted">
            Fields marked <span className="font-bold text-red-700">*</span> are
            required. Your application is sent to the school only when you
            submit it on the review step.
          </p>
        </header>

        {isChooser && (
          <fieldset className="space-y-3" id="field-programme" tabIndex={-1}>
            <legend className="sr-only">Programme</legend>
            {programmeIds.map((id) => (
              <label
                className={`flex min-h-14 cursor-pointer items-center gap-4 rounded-2xl border p-4 transition ${
                  programmeId === id
                    ? "border-green-deep bg-green-faded"
                    : "border-green-border bg-white hover:bg-green-faded"
                }`}
                key={id}
              >
                <input
                  checked={programmeId === id}
                  className="h-5 w-5 accent-green-deep"
                  name="programme"
                  onChange={() => chooseProgramme(id)}
                  type="radio"
                  value={id}
                />
                <span className="font-bold text-ink">{registrationFormTitles[id]}</span>
              </label>
            ))}
            {errors.programme && (
              <p className="text-sm font-semibold text-red-800" role="alert">
                {errors.programme}
              </p>
            )}
          </fieldset>
        )}

        {currentSection && renderSection(currentSection)}
        {isReview && definition && renderReview(definition)}

        {submissionError && (
          <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800" role="alert">
            {submissionError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-green-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          {stepIndex > 0 ? (
            <button
              className="min-h-12 rounded-xl border border-green-border px-6 py-3 text-sm font-bold text-ink"
              onClick={goBack}
              type="button"
            >
              Back
            </button>
          ) : (
            <span />
          )}
          {isReview ? (
            <button
              className="min-h-12 rounded-xl bg-green-deep px-6 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isSubmitting || !confirmed}
              type="submit"
            >
              {isSubmitting ? "Submitting..." : "Submit Application"}
            </button>
          ) : (
            <button
              className="min-h-12 rounded-xl bg-green-primary px-6 py-3 text-sm font-bold text-ink"
              type="submit"
            >
              {isChooser ? "Continue" : "Save and Continue"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
