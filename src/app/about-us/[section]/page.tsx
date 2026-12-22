import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";
import { EventsListing } from "@/components/events-listing";

const whoWeAreContent = `GREEN CENTRE TRAINING INSTITUTE OF NATURAL MEDICINE.

A. OUR INSTITUTIONAL PROFILE
WHO WE ARE
1. Introduction

Green Centre Training Institute of Natural Medicine is a professional education, research and capacity-development institution dedicated to advancing the knowledge, practice and scientific development of Traditional, Complementary and Alternative Medicine (TCAM).

Established in 2011.

The institute is duly registered with the Corporate Affairs Commission (CAC) Nigeria, with approval from the Federal Ministry of Education through the National Board for Technical Education (NBTE), under Accreditation Number NBTE00123.

With a commitment to academic excellence, professional competence,Skill development, innovation and evidence-informed practice, the Institute provides educational and professional development opportunities for Traditional/ Complementary and Alternative medicine practitioners, healthcare professionals, researchers, educators and individuals interested in the science and practice of natural medicine.

Over the years, Green Centre Institute has contributed to the education, empowerment and professional development of practitioners through specialized training programmes, research initiatives, Skill Development workshops, seminars and exposure to emerging developments in Natural and Traditional Medicine.

B. OUR INSTITUTIONAL MANDATE.

The Institute is committed to advancing the art, science and responsible practice of Traditional, Complementary and Alternative Medicine through structured education, research, professional training and international collaboration.

Our mandate is to strengthen the knowledge, practical competence and professional capacity of practitioners while promoting the integration of relevant scientific, technological and research-based approaches into natural medicine education and practice.

We recognize the importance of traditional knowledge while encouraging continuous learning, scientific inquiry, innovation and responsible healthcare practices.

C. OUR CORE AREAS OF ACTIVITIES.

The Institute delivers a broad range of educational, professional,Skill Empowerment and research-oriented programmes, including

1. Academic and Professional Education: Structured learning programmes in Natural hiMedicine, Traditional Medicine and Complementary Healthcare.

2. Specialized Training Workshops: Practical and competency-based training in various fields of natural and complementary medicine.

3. Continuing Professional Education: Seminars, refresher courses and continuing education programmes for practitioners and healthcare professionals.

4. Research and Innovation: Promotion of scientific research, documentation, knowledge development and evidence-informed natural medicine practices.

5. Clinical Training and Internship: Practical learning opportunities designed to enhance clinical understanding and professional competence but, within appropriate regulatory and supervisory frameworks.

6. Skills Acquisition and Empowerment: Capacity-building initiatives that equip participants with relevant professional and entrepreneurial skills.

7. International Conferences and Academic Engagements: Conferences, research tours, professional exchanges and collaborative learning opportunities.

8. Technology and Modern Developments: Exposure to emerging technologies,Skills, research methods and innovations relevant to natural medicine.

D. OUR PHILOSOPHY.

At Green Centre Training Institute of Natural Medicine, we believe that nature offers valuable resources for promoting health and wellbeing.

Our educational philosophy is guided by the principles of:

*The healing potential of nature.
*The relationship between nutrition, lifestyle and health.
*The importance of food and nutrition in health promotion.
*Respect for traditional medical knowledge.
*Scientific research and evidence-informed practice.
*Responsible application of natural medicine.
*Continuous professional learning and development.

We recognize the principle that "Food is Medicine" as an important component of Holistic health education, while emphasizing that Natural Medicine must be practised responsibly and in accordance with established safety and professional standards.

E. Our Commitment to Africa and the International Community.

Green Centre is committed
committed to supporting the growth and development of Traditional, Complementary and Alternative Medicine across Africa and beyond.

We seek to create opportunities for practitioners, researchers, educators and healthcare professionals to acquire Skills, relevant knowledge, develop practical competencies and participate in the advancement of Natural medicine.

Through Partnerships, Professional networking, Academic exchanges and International engagements, the Institute aspires to contribute to a globally connected community of Traditional Complementary and Alternative Medicine professionals.

Our vision extends beyond training. We seek to contribute to a future where traditional knowledge,Skill acquisition, scientific research, modern technology and responsible healthcare practice work together to advance health education and professional development.

F. Our Institution
Institutional Experience.

Since commencing operations in 2011, Green Centre Training Institute of Natural Medicine has remained committed to educating, training, empowering and developing practitioners across the nations Geo political zones, Africa and other parts of the world in the field of Natural Complementary and Alternative medicine.

Through its programmes and professional engagements, the Institute continues to promote access to contemporary knowledge, emerging natural medicine technologies, research developments and professional learning opportunities.

Our experience reflects a sustained commitment to capacity development, knowledge sharing and the advancement of natural medicine education in Nigeria, Africa and the wider international community.

G. Our Institutional Aspiration.

To become a recognized centre of excellence in Natural Medicine Education, Research, Professional Training and International Collaboration.

We aspire to contribute meaningfully to the development of a competent, knowledgeable and research-oriented community of natural medicine professionals capable of making responsible contributions to healthcare education and development.

RECOMMENDED

GREEN CENTRE
TRAINING INSTITUTE OF NATURAL MEDICINE

EDUCATION • RESEARCH •SKILL ACQUISITION . PROFESSIONAL DEVELOPMENT.

Advancing Natural Medicine Through Education, Skill Development , Science and Research.

Institutional focus:
* Natural Medicine Education
* Traditional and Complementary Medicine
* Research and Innovation
* Professional Training and Certification
* International Academic Collaboration

Established 2011 | Nigeria`;

const anthemContent = `GREEN CENTRE ACADEMY ANTHEM

Green Centre Academy

Our Natural Medicine school committed to the promotion of alternative health

Understanding of nature's voice

The key to healthy life

Research and Development of our Natural medicine science

Green Centre Academy advancing natural ways of quality health-care delivery for all mankind

Green Centre Academy

Meeting the World's standards with food we care, God heals and cures

In God we trust......x3`;

const aboutSections = {
  "who-we-are": {
    title: "Who We Are",
    content: whoWeAreContent,
  },
  mission: {
    title: "Our Mission",
    statement:
      "To train competent, ethical and research-driven natural medicine practitioners through evidence-based education, practical clinical training, and innovation.",
    paragraphs: [
      "We are committed to providing quality learning experiences that strengthen students' knowledge and practical skills in natural medicine. Through professional training, research activities, practical clinical exposure and innovative learning methods, we seek to develop practitioners who understand the responsible application of natural medicine and its contribution to healthcare.",
    ],
  },
  vision: {
    title: "Our Vision",
    statement:
      "To become Africa's foremost institute for evidence-based natural medicine education, integrating indigenous healing systems with modern science for safe, accessible and sustainable healthcare.",
    paragraphs: [
      "We aspire to advance the recognition and development of natural medicine through quality education, scientific research and the responsible preservation of indigenous healing knowledge. We aim to contribute to a future where traditional knowledge and modern scientific understanding work together to improve healthcare for communities across Africa and beyond.",
    ],
  },
  approach: {
    title: "Our Approach",
    statement:
      "Combining traditional Nigerian herbal knowledge with modern scientific research to deliver holistic, safe, and locally relevant healthcare training. Our programs emphasize hands-on clinical practice, community health outreach, and rigorous evidence-based research.",
    paragraphs: [
      "We bring together indigenous knowledge, scientific investigation and practical learning to help students develop a deeper understanding of natural medicine. Through practical demonstrations, clinical learning experiences, community engagement and research activities, we promote responsible knowledge development and the application of natural medicine to relevant healthcare needs.",
    ],
  },
  anthem: {
    title: "Our Anthem",
    content: anthemContent,
  },
  events: {
    title: "Events",
    description:
      "Upcoming, ongoing and past programmes and institutional activities.",
    kind: "events",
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
  return page
    ? {
        title: page.title,
        description: "description" in page ? page.description : page.title,
      }
    : {};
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
          description={"description" in page ? page.description : undefined}
          title={page.title}
        />

        {"content" in page ? (
          <article className="rounded-[2rem] border border-green-border bg-white p-6 shadow-[0_18px_50px_rgba(23,33,11,0.05)] sm:p-8 lg:p-10">
            <p className="whitespace-pre-wrap text-base leading-8 text-ink sm:text-lg">
              {page.content}
            </p>
          </article>
        ) : "kind" in page ? (
          <EventsListing />
        ) : (
          <article className="rounded-[2rem] border border-green-border bg-white p-6 shadow-[0_18px_50px_rgba(23,33,11,0.05)] sm:p-8 lg:p-10">
            <p className="text-lg font-semibold leading-8 text-ink sm:text-xl">
              {page.statement}
            </p>
            <div className="mt-6 space-y-4 text-base leading-8 text-muted sm:text-lg">
              {page.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </article>
        )}
      </div>
    </PageContainer>
  );
}
