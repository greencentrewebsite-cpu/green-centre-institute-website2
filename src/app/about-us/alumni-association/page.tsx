import type { Metadata } from "next";
import Link from "next/link";
import { LeadershipProfile } from "@/components/LeadershipProfile";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Alumni Association",
  description: "The Green Centre Alumni Association and its executive.",
};

const alumniExecutive = [
  { name: "Otunba Akingbade Olufemi", title: "National President", image: "/alumni/otunba.jpg" },
  { name: "Nelson Lekwuna", title: "National Secretary", image: "/alumni/Nelson.jpg" },
  { name: "Angela Ajuogu", title: "National Treasurer", image: "/alumni/angela.jpg" },
  { name: "Zulaikha Iyabode Bolarinwa", title: "National Welfare Officer", image: "/alumni/zulaikha.jpg" },
  { name: "Okeima Uzoma Ruth", title: "National Organizing Secretary", image: "/alumni/okeima.jpg" },
  { name: "Huldah Erumaka", title: "Member, Alumni Advisory Council", image: "/alumni/huldah.jpg" },
  { name: "Ndukwe Uma Ndukwe", title: "National PRO", image: "/alumni/ndukwe.jpg" },
  { name: "Gyan Bright Boafo Suleyman", title: "National Protocol Officer", image: "/alumni/gyan.jpg" },
];

export default function AlumniAssociationPage() {
  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-10 sm:space-y-12">
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Alumni Association" },
          ]}
          description="A place for Green Centre alumni to stay connected with the Institute and one another."
          title="Welcome to Green Centre Alumni Association"
        />
        <section aria-labelledby="alumni-executive">
          <h2 className="mb-5 text-2xl font-bold text-ink" id="alumni-executive">Alumni Executive</h2>
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
            {alumniExecutive.map((member, index) => (
              <LeadershipProfile featured={index === 0} key={member.name} member={member} />
            ))}
          </div>
        </section>
        <div className="space-y-4">
          <p className="leading-7 text-muted">To inquire about joining the Alumni Network, please contact the Institute.</p>
          <div className="flex flex-wrap gap-3">
            <Link className="inline-flex min-h-12 items-center justify-center rounded-xl bg-green-primary px-6 py-3 text-sm font-bold text-ink" href="/contact-us">
              Join the Alumni Network
            </Link>
            <Link className="inline-flex min-h-12 items-center justify-center rounded-xl border border-green-deep px-6 py-3 text-sm font-bold text-green-deep" href="/gallery#alumni-gallery">
              Explore Alumni Activities
            </Link>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
