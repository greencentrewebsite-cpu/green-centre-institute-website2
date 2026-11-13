import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";

const aboutSections = {
  anthem: {
    title: "Our Anthem",
    description:
      "The official anthem of Green Centre Academy celebrating our commitment to natural medicine and health.",
    intro:
      "Green Centre Academy - Our Natural Medicine school committed to the promotion of alternative health",
    paragraphs: [
      "Understanding of nature's voice is the key to healthy life.",
      "Research and Development of our Natural medicine science.",
      "Green Centre Academy is advancing natural ways of quality health-care delivery for all mankind.",
      "Meeting the World's standards with food we care, God heals and cures. In God we trust.",
    ],
    highlights: [
      "Commitment to natural medicine education",
      "Research and scientific development",
      "Quality healthcare delivery for humanity",
      "Global standards and trust in divine healing",
    ],
  },
  "who-we-are": {
    title: "Who We Are",
    description:
      "Green Centre Institute of Natural Medicine is committed to education, research, training and capacity development in natural and alternative medicine.",
    intro:
      "Green Centre Institute of Natural Medicine is an institution committed to the advancement of natural and alternative medicine through education, research, training and capacity development.",
    paragraphs: [
      "The Institute seeks to support African traditional and alternative medicine practitioners through knowledge, professional education and opportunities for skills development.",
      "We believe that responsible natural medicine development requires learning, research, collaboration and the appropriate application of modern scientific and technological knowledge.",
      "Our work encourages meaningful interaction between natural medicine practitioners, naturopaths and orthodox healthcare professionals in the advancement of natural and alternative medicine.",
    ],
    highlights: [
      "Knowledge and skills for practitioner development",
      "Professional education and practical learning",
      "Responsible development and collaboration",
    ],
  },
  vision: {
    title: "Our Vision",
    description:
      "Our vision is to advance natural and alternative medicine through training, education and modern biotechnology.",
    intro:
      "To advance the research, development, reorientation and promotion of natural and alternative medicine through training, education and modern biotechnology, contributing to quality, accessible and affordable healthcare delivery for humanity.",
    paragraphs: [
      "This vision reflects Green Centre's commitment to responsible knowledge-building and the wider development of natural medicine practice.",
      "It places emphasis on education, research, professional development and the careful application of modern scientific and technological tools to improve healthcare delivery.",
    ],
    highlights: [
      "Research and development in natural medicine",
      "Education, training and knowledge exchange",
      "Accessible and affordable healthcare impact",
    ],
  },
  mission: {
    title: "Our Mission",
    description:
      "Green Centre supports professional training, skill development, medicinal plant cultivation and collaboration across institutions.",
    intro:
      "To provide professional training and education, promote skill acquisition and capacity development, support the cultivation of medicinal plants for natural medicine practitioners, and collaborate with organisations and international institutions to advance natural and alternative medicine.",
    paragraphs: [
      "The mission reflects the Institute's practical commitment to building the capabilities of natural medicine practitioners and healthcare providers.",
      "It also highlights the role of collaboration and institutional partnership in strengthening the wider development of natural and alternative medicine.",
    ],
    highlights: [
      "Professional education and training",
      "Skill acquisition and capacity development",
      "Medicinal plant cultivation and institutional collaboration",
    ],
  },
  goal: {
    title: "Our Goal",
    description:
      "Our goal is to contribute to the advancement of natural and alternative medicine through education, research and professional development.",
    intro:
      "Our goal is to contribute to the advancement of natural and alternative medicine by supporting education, research, practitioner development and the responsible application of modern technology.",
    paragraphs: [
      "Education and training remain central to Green Centre's work, helping practitioners and healthcare providers build relevant knowledge and professional capability.",
      "The Institute also aims to strengthen practical skills, encourage scientific and technological advancement, and promote knowledge exchange through collaboration.",
    ],
    highlights: [
      "Education and training",
      "Skill acquisition and capacity development",
      "Research, medicinal plant development and collaboration",
    ],
  },
} as const;

type AboutSectionSlug = keyof typeof aboutSections;
type AboutSectionPageProps = { params: Promise<{ section: string }> };

function isAboutSectionSlug(section: string): section is AboutSectionSlug {
  return Object.hasOwn(aboutSections, section);
}

function getAboutSection(section: string) {
  return isAboutSectionSlug(section) ? aboutSections[section] : undefined;
}

export function generateStaticParams() {
  return Object.keys(aboutSections).map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: AboutSectionPageProps): Promise<Metadata> {
  const { section } = await params;
  const page = getAboutSection(section);
  return page ? { title: page.title, description: page.description } : {};
}

export default async function AboutSectionPage({
  params,
}: AboutSectionPageProps) {
  const { section } = await params;
  const page = getAboutSection(section);
  if (!page) notFound();

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-8 sm:space-y-10">
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "About Us", href: "/about-us" },
            { label: page.title },
          ]}
          description={page.description}
          title={page.title}
        />

        <div className="overflow-hidden rounded-[2rem] border border-green-border bg-white shadow-[0_18px_50px_rgba(23,33,11,0.05)]">
          <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="p-6 sm:p-8 lg:p-10">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-green-deep">
                Focused perspective
              </p>
              <p className="text-lg leading-8 text-ink sm:text-xl">
                {page.intro}
              </p>
              <div className="mt-6 space-y-4 text-base leading-8 text-muted sm:text-lg">
                {page.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="bg-[#f1f7d8] p-6 sm:p-8 lg:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-deep">
                Key themes
              </p>
              <ul className="mt-5 space-y-4">
                {page.highlights.map((item, index) => (
                  <li
                    className="flex gap-3 rounded-[1.1rem] border border-green-border bg-white p-4 shadow-sm"
                    key={item}
                  >
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-green-primary text-sm font-bold text-ink">
                      {index + 1}
                    </span>
                    <span className="text-sm leading-7 text-ink sm:text-base">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
