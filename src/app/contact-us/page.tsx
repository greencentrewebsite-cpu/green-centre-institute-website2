import type { Metadata } from "next";
import Link from "next/link";
import { ContactAssistant } from "@/components/contact-assistant";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Green Centre Institute of Natural Medicine by email, WhatsApp, or the AI agent.",
};

const emailHref = `mailto:greencentrewebsite@gmail.com?subject=${encodeURIComponent(
  "Enquiry for Green Centre Institute of Natural Medicine",
)}&body=${encodeURIComponent(
  "Dear Green Centre Institute of Natural Medicine,\n\nI would like to make an enquiry.\n\nMy name:\nProgramme (if applicable):\n\nKind regards,",
)}`;

const whatsappHref = `https://wa.me/2349168276872?text=${encodeURIComponent(
  "Hello Green Centre, I would like to make an enquiry.",
)}`;

const contactOptions = [
  {
    number: "01",
    label: "Email",
    title: "Write to our team",
    description:
      "Open a pre-addressed email with a clear subject and a professional enquiry template.",
    value: "greencentrewebsite@gmail.com",
    href: emailHref,
    action: "Compose an email",
    external: false,
  },
  {
    number: "02",
    label: "WhatsApp",
    title: "Start a WhatsApp message",
    description:
      "Open WhatsApp with a short introductory message ready for you to review and send.",
    value: "09168276872",
    href: whatsappHref,
    action: "Open WhatsApp",
    external: true,
  },
] as const;

export default function ContactUsPage() {
  return (
    <PageContainer>
      <div className="space-y-8 sm:space-y-10">
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Contact Us" },
          ]}
          description="Choose one of three ways to contact Green Centre, including a conversation with our AI agent."
          title="We’re here to help"
        />

        <section
          aria-labelledby="contact-options"
          className="grid min-w-0 gap-4 lg:grid-cols-3"
        >
          <h2 className="sr-only" id="contact-options">
            Three ways to contact Green Centre
          </h2>
          {contactOptions.map((option) => (
            <article
              className="group flex min-w-0 flex-col rounded-3xl border border-green-border bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none sm:p-7"
              key={option.label}
            >
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-green-faded text-sm font-bold text-green-deep transition-colors group-hover:bg-green-deep group-hover:text-white">
                {option.number}
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-green-primary">
                {option.label}
              </p>
              <h3 className="mt-2 text-xl font-bold text-green-deep">
                {option.title}
              </h3>
              <p className="mt-3 flex-1 text-sm leading-6 text-muted">
                {option.description}
              </p>
              <p className="mt-5 break-words font-semibold text-green-deep">
                {option.value}
              </p>
              <Link
                className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl border border-green-border px-4 py-3 text-center text-sm font-bold text-green-deep transition hover:border-green-primary hover:bg-green-faded"
                href={option.href}
                rel={option.external ? "noreferrer" : undefined}
                target={option.external ? "_blank" : undefined}
              >
                {option.action}
                {option.external && (
                  <span aria-hidden="true" className="ml-2">
                    ↗
                  </span>
                )}
              </Link>
              <p className="mt-3 text-xs leading-5 text-muted">
                The message opens as a draft. Review and send it in your email
                app or WhatsApp.
              </p>
            </article>
          ))}

          <article className="flex min-w-0 flex-col rounded-3xl border border-green-deep bg-green-deep p-6 text-white shadow-lg shadow-green-deep/10 sm:p-7">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-white/10 text-lg text-green-pale">
              ✦
            </span>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-green-pale">
              AI agent
            </p>
            <h3 className="mt-2 text-xl font-bold">
              Start a conversation
            </h3>
            <p className="mt-3 flex-1 text-sm leading-6 text-green-pale">
              Ask a question in the chat. For answers the AI cannot provide,
              contact our administrative officer by email or phone.
            </p>
            <ContactAssistant inlineLauncher />
            <p className="mt-3 text-xs leading-5 text-green-pale">
              This is an AI agent, not a live person. Messages are sent to
              OpenAI and are not automatically forwarded to our team.
            </p>
          </article>
        </section>

        <section className="grid min-w-0 gap-5 rounded-3xl border border-green-border bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-primary">
              A helpful note
            </p>
            <h2 className="mt-2 text-xl font-bold text-green-deep">
              Need programme or student support?
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
              Programme-specific entry requirements, fees, and study details
              must be confirmed by the institute. The AI agent cannot view
              application records or confirm payments.
            </p>
          </div>
          <Link
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-green-faded px-5 py-3 text-center text-sm font-bold text-green-deep transition hover:bg-green-border"
            href="/programmes/basic"
          >
            Explore programmes
          </Link>
        </section>
      </div>
    </PageContainer>
  );
}
