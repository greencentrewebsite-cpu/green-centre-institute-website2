import type { Metadata } from "next";
import Image from "next/image";
import { ContentSection } from "@/components/ContentSection";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Our Affiliates",
  description:
    "Learn about the organisations listed as affiliates of Green Centre Institute of Natural Medicine.",
};

type Affiliate = {
  name: string;
  country: string;
  description: string;
  areas: string[];
  links: { label: string; href: string }[];
  connection?: string;
  historicalNote?: string;
  logo?: {
    src: string;
    width: number;
    height: number;
    alt: string;
  };
};

const affiliates: Affiliate[] = [
  {
    name: "Federal Ministry of Innovation, Science and Technology (FMIST), Nigeria",
    country: "Nigeria",
    logo: {
      src: "/assets/affiliates/Federal Ministry of Innovation%2C Science and Technology (FMIST)%2C Nigeria.jpg",
      width: 225,
      height: 225,
      alt: "Federal Ministry of Science, Technology and Innovation logo",
    },
    description:
      "The Federal Ministry of Innovation, Science and Technology is a government ministry responsible for promoting science, technology and innovation as drivers of Nigeria's national development. Its responsibilities include supporting scientific research, technological advancement, innovation, technology transfer and the application of science and technology across different sectors of the Nigerian economy. The ministry's work includes strengthening research and development, promoting a knowledge-based economy and encouraging scientific and technological solutions to national challenges.",
    areas: [
      "Science and technology policy",
      "Research and development",
      "Innovation and technology transfer",
      "Scientific capacity development",
      "Technology application for national development",
    ],
    links: [{ label: "Official website", href: "https://fmist.gov.ng/" }],
    historicalNote:
      "Green Centre's original affiliate listing used the name Federal Ministry of Science and Technology. This profile uses the current name confirmed by Green Centre.",
  },
  {
    name: "Nigeria Natural Medicine Development Agency (NNMDA), Nigeria",
    country: "Nigeria",
    logo: {
      src: "/assets/affiliates/nnmda-logo.png",
      width: 200,
      height: 187,
      alt: "Nigeria Natural Medicine Development Agency logo",
    },
    description:
      "The Nigeria Natural Medicine Development Agency (NNMDA) is a Nigerian government agency established in 1997 to research, develop, document, preserve, conserve and promote Nigeria's indigenous natural medicine. Its work supports knowledge of traditional and indigenous healthcare systems and the integration of natural medicine into national healthcare. Activities include medicinal-plant research, conservation, laboratory research, herbal product development, training and public awareness.",
    areas: [
      "Indigenous and traditional medicine research",
      "Medicinal and aromatic plant documentation",
      "Medicinal plant cultivation and conservation",
      "Herbal product and natural medicine development",
      "Research laboratories and scientific documentation",
      "Training, public awareness and capacity development",
      "Promotion of indigenous medicine knowledge",
    ],
    links: [{ label: "Official website", href: "https://nnmda.gov.ng/" }],
  },
  {
    name: "The ICT University (ICT-U), Cameroon",
    country: "Cameroon",
    logo: {
      src: "/assets/affiliates/ict-university-logo.png",
      width: 1390,
      height: 694,
      alt: "The ICT University logo",
    },
    description:
      "The ICT University is a higher-education institution based in Yaoundé, Cameroon. It focuses on education, research, innovation and the application of information and communication technology across academic disciplines. Its offerings include undergraduate, postgraduate and doctoral programmes, as well as diploma and professional development opportunities. The university describes its learning model as combining online and on-campus education.",
    areas: [
      "Higher education",
      "Information and communication technology",
      "Research and innovation",
      "Online and on-campus learning",
      "Undergraduate and postgraduate education",
      "Professional development",
    ],
    links: [{ label: "Official website", href: "https://ictuniversity.org/" }],
    historicalNote:
      "Green Centre's original website displayed material about an ICT University International Conference in 2024. This is a historical event reference, not evidence of a current agreement.",
  },
  {
    name: "Tianjin University of Traditional Chinese Medicine",
    country: "China",
    logo: {
      src: "/assets/affiliates/tianjin-tcm-masthead.jpg",
      width: 1000,
      height: 240,
      alt: "Tianjin University of Traditional Chinese Medicine official masthead",
    },
    description:
      "Tianjin University of Traditional Chinese Medicine is a specialist higher-education institution dedicated to the teaching, study and research of traditional Chinese medicine. It provides academic education and professional development at bachelor's, master's and doctoral levels. Its work includes traditional medicine scholarship, scientific research, clinical education and international academic cooperation.",
    areas: [
      "Traditional Chinese medicine education",
      "Academic research",
      "Clinical and professional training",
      "Herbal medicine and traditional medicine studies",
      "International academic cooperation",
      "Undergraduate and postgraduate education",
    ],
    links: [
      {
        label: "International education website",
        href: "https://iec.tjutcm.edu.cn/english.htm",
      },
    ],
    historicalNote:
      "The university is distinct from Tianjin University, a separate institution.",
  },
  {
    name: "National Association of Nigerian Traditional Medicine Practitioners (NANTMP), Nigeria",
    country: "Nigeria",
    logo: {
      src: "/assets/affiliates/nantmp-logo.png",
      width: 2784,
      height: 688,
      alt: "National Association of Nigerian Traditional Medicine Practitioners logo",
    },
    description:
      "The National Association of Nigerian Traditional Medicine Practitioners (NANTMP) is a professional association providing a national platform for traditional medicine practitioners and their organisations. Its published history says it was inaugurated in Abuja in 2006 to bring associations together and provide a collective voice for practitioners. Its stated objectives include representation, professional development, continuing education and research, ethical conduct, protection of traditional knowledge and medicinal-plant conservation.",
    areas: [
      "Representation of traditional medicine practitioners",
      "Professional coordination and development",
      "Continuing education and training",
      "Traditional medicine research and documentation",
      "Professional conduct and ethics",
      "Medicinal-plant conservation",
      "Protection of traditional knowledge",
    ],
    links: [
      { label: "NANTMP website", href: "https://nantmp.com/" },
      {
        label: "Published history and objectives",
        href: "https://nantmpoyo.com.ng/constitute.php",
      },
    ],
    connection:
      "Green Centre's published July 2024 announcement describes a partnership involving training and education for indigenous traditional medicine practitioners, including herbal formulations and preparations. This statement reflects Green Centre's published account.",
  },
  {
    name: "Beijing Institute of Chinese Traditional Medicine",
    country: "China",
    logo: {
      src: "/assets/affiliates/Beijing Institute of Chinese Traditional Medicine.jpg",
      width: 278,
      height: 299,
      alt: "Beijing University of Chinese Medicine logo",
    },
    description:
      "Green Centre's affiliate listing uses this institute name, which Green Centre has confirmed as the approved display name for this page. A Beijing government profile describes a public-interest research institution specialising in traditional Chinese medicine research, including clinical and basic experimental research, traditional medicine theory, clinical trials, herbal pharmacology and pharmaceutical chemistry, preparation methods and public education. The identity match between the affiliate listing and the institution described in that government profile has not been independently confirmed.",
    areas: [
      "Traditional Chinese medicine research",
      "Clinical and experimental research",
      "Herbal pharmacology and pharmaceutical chemistry",
      "Traditional medicine formulation and preparation research",
      "Traditional medicine education and public awareness",
    ],
    links: [
      {
        label: "Beijing government institutional reference",
        href: "https://wjw.beijing.gov.cn/sy_20013/zsdwjs/202109/t20210915_2493567.html",
      },
    ],
    connection:
      "Green Centre's published announcement of 14 July 2024 describes an educational and training relationship with a Chinese institute listed under this name. It states that Professor Liu Fen was sent from the institute to train Green Centre practitioners in health preservation. This is a historical account published by Green Centre, not a claim of accreditation, a degree programme or a formal research agreement.",
  },
];

function AffiliateCard({ affiliate }: { affiliate: Affiliate }) {
  const slug = affiliate.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return (
    <article
      aria-labelledby={`${slug}-heading`}
      className="grid min-w-0 gap-5 border-b border-green-border py-6 first:pt-0 last:border-b-0 md:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)] md:gap-8 md:py-8"
    >
      <div className="flex h-36 items-center justify-center rounded-xl border border-green-border bg-white p-4 md:h-40">
        {affiliate.logo ? (
          <Image
            alt={affiliate.logo.alt}
            className="h-full max-h-32 w-full object-contain md:max-h-36"
            height={affiliate.logo.height}
            src={affiliate.logo.src}
            width={affiliate.logo.width}
          />
        ) : (
          <p
            aria-label="Official logo not verified"
            className="text-center text-sm font-medium text-muted"
          >
            Official logo not verified
          </p>
        )}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-green-primary">
          {affiliate.country}
        </p>
        <h2
          className="mt-2 break-words text-xl font-bold leading-snug text-green-deep sm:text-2xl"
          id={`${slug}-heading`}
        >
          {affiliate.name}
        </h2>
        <p className="mt-4 text-sm leading-6 text-ink sm:text-base sm:leading-7">
          {affiliate.description}
        </p>

        <div className="mt-5">
          <h3 className="text-sm font-bold text-green-deep">Main areas of work</h3>
          <ul className="mt-3 space-y-2">
            {affiliate.areas.map((area) => (
              <li
                className="flex gap-2 text-sm leading-6 text-ink"
                key={area}
              >
                <span aria-hidden="true" className="text-red-accent">
                  •
                </span>
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>

        {affiliate.connection && (
          <div className="mt-5 rounded-xl border-l-4 border-red-accent bg-green-faded p-4">
            <h3 className="text-sm font-bold text-green-deep">
              Green Centre connection
            </h3>
            <p className="mt-2 text-sm leading-6 text-ink">
              {affiliate.connection}
            </p>
          </div>
        )}

        {affiliate.historicalNote && (
          <p className="mt-5 border-t border-green-border pt-4 text-sm leading-6 text-muted">
            {affiliate.historicalNote}
          </p>
        )}

        <div className="flex flex-wrap gap-x-5 gap-y-2 pt-6">
          {affiliate.links.map((link) => (
            <a
              className="inline-flex min-h-11 items-center font-semibold text-green-deep underline decoration-green-border underline-offset-4 hover:text-green-primary hover:decoration-green-primary"
              href={link.href}
              key={link.href}
              rel="noreferrer"
              target="_blank"
            >
              {link.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function AffiliatesPage() {
  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-8 sm:space-y-10">
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Our Affiliates" },
          ]}
          description={
            <>
              <p>
                Green Centre Institute of Natural Medicine recognises the
                importance of collaboration, knowledge exchange, research and
                professional development in advancing natural and traditional
                medicine. Our published affiliates include government
                institutions, research organisations, universities and
                professional associations whose areas of work relate to
                science, education, healthcare and traditional medicine.
              </p>
              <p className="mt-3">
                Explore the organisations featured in our affiliate network
                and learn about their respective roles and areas of
                contribution.
              </p>
            </>
          }
          title="OUR AFFILIATES"
        />

        <section aria-label="Affiliate organisations">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-bold leading-tight tracking-tight text-green-deep sm:text-3xl">
              Organisations and institutions
            </h2>
            <p className="hidden text-sm font-medium text-muted sm:block">
              6 profiles
            </p>
          </div>
          <div>
            {affiliates.map((affiliate) => (
              <AffiliateCard affiliate={affiliate} key={affiliate.name} />
            ))}
          </div>
        </section>

        <ContentSection
          id="growing-through-knowledge"
          title="Growing Through Knowledge and Collaboration"
        >
          <p>
            Green Centre believes that knowledge exchange, research, education
            and responsible collaboration can contribute to the development of
            natural and traditional medicine. We value the opportunity to learn
            from institutions and organisations working in related fields.
          </p>
          <p>
            Inclusion on this page introduces the organisations listed as
            affiliates; it does not, by itself, imply an active operational
            partnership or institutional endorsement.
          </p>
        </ContentSection>
      </div>
    </PageContainer>
  );
}
