import type { Metadata } from "next";
import Link from "next/link";
import { CallToAction } from "@/components/CallToAction";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Our Services",
  description:
    "Explore Green Centre's work in natural medicine research, training, professional development and healthcare technology.",
};

const serviceAreas = [
  {
    number: "01",
    title: "Research and Development of Natural and Alternative Medicine",
    description:
      "Green Centre promotes research and development aimed at advancing knowledge, understanding and responsible practice in natural and alternative medicine. Our institutional focus includes supporting education, research and the development of natural medicine practices.",
    focus: [
      "Natural and alternative medicine research",
      "Development of natural medicine knowledge",
      "Education and research support",
      "Development and promotion of natural medicine practices",
    ],
  },
  {
    number: "02",
    title: "Natural Medicine Practice and Training",
    description:
      "Green Centre is committed to training, skill acquisition and capacity development for natural and alternative medicine practitioners and healthcare providers. Through professional education and practical learning, the Institute seeks to strengthen knowledge and encourage responsible natural medicine practices. Green Centre also promotes knowledge exchange between orthodox healthcare practitioners and naturopaths.",
    focus: [
      "Natural and alternative medicine education",
      "Practitioner training and skill acquisition",
      "Capacity development",
      "Healthcare provider empowerment",
      "Knowledge exchange between orthodox practitioners and naturopaths",
    ],
  },
  {
    number: "03",
    title: "Modern Biotechnology for Healthcare Development",
    description:
      "Green Centre's institutional vision includes the application of modern biotechnology to support the development and improvement of healthcare delivery. The Institute's published materials describe the use of modern biotechnological equipment to support analysis, improve healthcare knowledge and inform recommendations involving natural alternatives. This area reflects Green Centre's interest in combining traditional and natural medicine knowledge with appropriate modern scientific and technological approaches.",
    focus: [
      "Modern biotechnology in healthcare development",
      "Application of technology to natural medicine",
      "Scientific and technological knowledge",
      "Support for healthcare provider capacity development",
    ],
  },
] as const;

const areasOfFocus = [
  {
    title: "Medicinal Plant Cultivation",
    description:
      "Promoting knowledge and development relating to medicinal plants as part of the wider advancement of natural medicine.",
  },
  {
    title: "Skill Acquisition and Capacity Development",
    description:
      "Supporting the development of practical knowledge and skills among natural medicine practitioners and healthcare providers.",
  },
  {
    title: "Professional Education",
    description:
      "Encouraging professional learning, education and knowledge development in natural and alternative medicine.",
  },
  {
    title: "Collaboration and Knowledge Exchange",
    description:
      "Encouraging collaboration between natural medicine practitioners, orthodox healthcare practitioners, organisations and institutions to advance education and the development of natural medicine.",
  },
] as const;

const combinedApproach = [
  "Education and training",
  "Research and development",
  "Practical knowledge",
  "Modern biotechnology",
  "Medicinal plant development",
  "Professional collaboration",
] as const;

export default function ServicesPage() {
  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-10 sm:space-y-14">
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Services" },
          ]}
          description={
            <div className="space-y-3">
              <p>
                At Green Centre Institute of Natural Medicine, we are committed
                to advancing natural and alternative medicine through
                education, research, professional development and the
                responsible application of modern biotechnology.
              </p>
              <p>
                Our work focuses on building knowledge, developing practical
                skills, supporting healthcare providers and encouraging the
                growth and development of natural medicine practices.
              </p>
            </div>
          }
          title="OUR SERVICES"
        />

        <section aria-labelledby="main-service-areas">
          <div className="mb-6 max-w-3xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-green-primary">
              What we focus on
            </p>
            <h2
              className="text-2xl font-bold leading-tight tracking-tight text-green-deep sm:text-3xl"
              id="main-service-areas"
            >
              Our main areas of work
            </h2>
            <p className="mt-3 leading-7 text-muted">
              These institutional areas reflect Green Centre&apos;s published
              work in natural medicine, learning and healthcare development.
            </p>
          </div>

          <div className="grid min-w-0 gap-5 lg:grid-cols-3">
            {serviceAreas.map((service) => (
              <article
                className="flex min-w-0 flex-col rounded-3xl border border-green-border bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none sm:p-7"
                key={service.number}
              >
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-green-faded text-sm font-bold text-green-deep">
                  {service.number}
                </span>
                <h3 className="mt-5 text-xl font-bold leading-snug text-green-deep sm:text-2xl">
                  {service.title}
                </h3>
                <p className="mt-4 text-sm leading-6 text-muted sm:text-base sm:leading-7">
                  {service.description}
                </p>
                <div className="mt-6 border-t border-green-border pt-5">
                  <h4 className="text-sm font-bold text-green-deep">
                    Areas of focus
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {service.focus.map((item) => (
                      <li
                        className="flex gap-2 text-sm leading-6 text-ink"
                        key={item}
                      >
                        <span
                          aria-hidden="true"
                          className="mt-0.5 text-red-accent"
                        >
                          •
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                {service.number === "02" && (
                  <Link
                    className="mt-auto inline-flex min-h-11 items-center self-start pt-5 font-bold text-green-primary underline underline-offset-4 hover:text-green-deep"
                    href="/programmes/basic"
                  >
                    Explore Our Programmes
                  </Link>
                )}
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="other-areas">
          <div className="mb-6 max-w-3xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-green-primary">
              Supporting our wider work
            </p>
            <h2
              className="text-2xl font-bold leading-tight tracking-tight text-green-deep sm:text-3xl"
              id="other-areas"
            >
              OTHER AREAS OF FOCUS
            </h2>
          </div>
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            {areasOfFocus.map((area) => (
              <article
                className="min-w-0 rounded-2xl border border-green-border bg-paper/75 p-5 shadow-sm sm:p-6"
                key={area.title}
              >
                <h3 className="text-lg font-bold leading-snug text-green-deep">
                  {area.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-muted sm:text-base sm:leading-7">
                  {area.description}
                </p>
              </article>
            ))}
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">
            These are areas of institutional focus, not a list of priced
            services or guaranteed outcomes.
          </p>
        </section>

        <section
          aria-labelledby="combined-approach"
          className="overflow-hidden rounded-3xl border border-green-border bg-green-faded/70 p-5 sm:p-8 lg:p-10"
        >
          <div className="max-w-3xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-green-primary">
              Education · research · development
            </p>
            <h2
              className="text-2xl font-bold leading-tight tracking-tight text-green-deep sm:text-3xl"
              id="combined-approach"
            >
              A COMBINED APPROACH TO NATURAL MEDICINE DEVELOPMENT
            </h2>
            <p className="mt-4 leading-7 text-muted">
              Green Centre brings together these areas of work to support
              learning, knowledge development and responsible collaboration.
              This institutional approach does not represent a promise of
              clinical effectiveness or a medical service to visitors through
              this website.
            </p>
          </div>
          <ul className="mt-7 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {combinedApproach.map((item, index) => (
              <li
                className="flex min-h-16 min-w-0 items-center gap-3 rounded-2xl border border-green-border/80 bg-white px-4 py-3"
                key={item}
              >
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-green-deep text-xs font-bold text-white"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-semibold leading-6 text-green-deep">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <CallToAction
          description={
            <div className="space-y-3">
              <p>
                Whether you are interested in professional training, our
                programmes or learning more about Green Centre&apos;s work in
                natural medicine, our team is available to guide you.
              </p>
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/40 px-4 py-2 text-center text-sm font-bold text-white transition-colors hover:bg-white/10"
                href="/contact-us"
              >
                Contact Us
              </Link>
            </div>
          }
          href="/programmes/basic"
          linkLabel="Explore Programmes"
          title="INTERESTED IN LEARNING MORE?"
        />
      </div>
    </PageContainer>
  );
}
