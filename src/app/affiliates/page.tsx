import type { Metadata } from "next";
import Image from "next/image";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Our Affiliates",
  description:
    "Organisations listed as affiliates of Green Centre Institute of Natural Medicine.",
};

type Affiliate = {
  id: string;
  name: string;
  country: string;
  logo?: {
    src: string;
    width: number;
    height: number;
    alt: string;
  };
};

// Affiliates without a verified logo file keep their name and show a placeholder.
const affiliates: readonly Affiliate[] = [
  {
    id: "ict-u",
    name: "Information and Communication Technology University (ICT-U)",
    country: "Cameroon",
    logo: {
      src: "/assets/affiliates/ict-university-logo.png",
      width: 1390,
      height: 694,
      alt: "The ICT University logo",
    },
  },
  {
    id: "fmist",
    name: "Federal Ministry of Innovation, Science and Technology (FMIST)",
    country: "Nigeria",
    logo: {
      src: "/assets/affiliates/Federal%20Ministry%20of%20Innovation%2C%20Science%20and%20Technology%20(FMIST)%2C%20Nigeria.jpg",
      width: 225,
      height: 225,
      alt: "Federal Ministry of Innovation, Science and Technology logo",
    },
  },
  {
    id: "nnmda",
    name: "Nigeria Natural Medicine Development Agency (NNMDA)",
    country: "Nigeria",
    logo: {
      src: "/assets/affiliates/nnmda-logo.png",
      width: 200,
      height: 187,
      alt: "Nigeria Natural Medicine Development Agency logo",
    },
  },
  {
    id: "nantmp",
    name: "National Association of Nigerian Traditional Medicine Practitioners (NANTMP)",
    country: "Nigeria",
    logo: {
      src: "/assets/affiliates/nantmp-logo.png",
      width: 2784,
      height: 688,
      alt: "National Association of Nigerian Traditional Medicine Practitioners logo",
    },
  },
  {
    id: "acnhmpn",
    name: "Association of Commonwealth Natural and Herbal Medicine Practitioners in Nigeria (ACNHMPN)",
    country: "Nigeria",
    logo: {
      src: "/assets/affiliates/%28ACNHMPN%29.jpg",
      width: 225,
      height: 225,
      alt: "Association of Commonwealth Natural and Herbal Medicine Practitioners in Nigeria logo",
    },
  },
  {
    id: "niconmtech",
    name: "Nigeria College of Natural Medicine Technology (NICONMTECH)",
    country: "Nigeria",
    logo: {
      src: "/assets/affiliates/niconmtech.jpg",
      width: 792,
      height: 621,
      alt: "Nigeria College of Natural Medicine Technology logo",
    },
  },
  {
    id: "highstone",
    name: "Highstone International University",
    country: "USA",
    logo: {
      src: "/assets/affiliates/Highstone.jpg",
      width: 447,
      height: 447,
      alt: "Highstone International University logo",
    },
  },
  {
    id: "tutcm",
    name: "Tianjin University of Traditional Chinese Medicine (TUTCM)",
    country: "China",
    logo: {
      src: "/assets/affiliates/tianjin-tcm-masthead.jpg",
      width: 1000,
      height: 240,
      alt: "Tianjin University of Traditional Chinese Medicine logo",
    },
  },
  {
    id: "tianjin-sport",
    name: "Tianjin University of Sport",
    country: "China",
    logo: {
      src: "/assets/affiliates/tianjin-university-of-sport.jpg",
      width: 900,
      height: 650,
      alt: "Tianjin University of Sport logo",
    },
  },
  {
    id: "kaatsu",
    name: "Kaatsu International University",
    country: "Sri Lanka",
    logo: {
      src: "/assets/affiliates/Kaatsu%20logo.png",
      width: 228,
      height: 148,
      alt: "Kaatsu International University logo",
    },
  },
  {
    id: "sidcain",
    name: "Strategies for Improving Diabetes Care in Nigeria (SIDCAIN)",
    country: "Nigeria",
    logo: {
      src: "/assets/affiliates/sidcain.jpg",
      width: 855,
      height: 555,
      alt: "SIDCAIN logo",
    },
  },
  {
    id: "liiong",
    name: "Liiong Healthcare International",
    country: "China",
    logo: {
      src: "/assets/affiliates/lilong.jpg",
      width: 457,
      height: 437,
      alt: "Liiong Healthcare International logo",
    },
  },
];

function AffiliateCard({ affiliate }: { affiliate: Affiliate }) {
  return (
    <article className="flex h-full flex-col items-center gap-5 rounded-2xl border border-green-border bg-white p-5 sm:p-6">
      <div className="flex h-40 w-full items-center justify-center rounded-xl bg-green-faded/30 p-4">
        {affiliate.logo ? (
          <Image
            alt={affiliate.logo.alt}
            className="h-auto max-h-full w-auto max-w-full object-contain"
            height={affiliate.logo.height}
            src={affiliate.logo.src}
            width={affiliate.logo.width}
          />
        ) : (
          <p className="text-center text-sm font-medium text-muted">
            Official logo not yet available
          </p>
        )}
      </div>
      <div className="min-w-0 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-green-deep">
          {affiliate.country}
        </p>
        <h2 className="mt-1 text-lg font-bold leading-snug text-ink">
          {affiliate.name}
        </h2>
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
            { label: "Affiliates" },
          ]}
          description="The following organizations are listed as affiliates of Green Centre Institute of Natural Medicine."
          title="Our Affiliates"
        />

        <section aria-label="Approved affiliate organizations">
          <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {affiliates.map((affiliate) => (
              <li key={affiliate.id}>
                <AffiliateCard affiliate={affiliate} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageContainer>
  );
}
