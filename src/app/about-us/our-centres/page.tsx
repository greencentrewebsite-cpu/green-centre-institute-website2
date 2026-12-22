import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";
import { centres } from "@/lib/centres";

export const metadata: Metadata = {
  title: "Our Centres",
  description: "Green Centre Institute locations.",
};

export default function OurCentresPage() {
  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-8 sm:space-y-10">
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "About Us", href: "/about-us" },
            { label: "Our Centres" },
          ]}
          title="Our Centres"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {centres.map((centre) => {
            if (centre.phone !== null && !/^[1-9]\d{6,14}$/.test(centre.phone)) {
              throw new Error(`Invalid WhatsApp number for ${centre.name}`);
            }
            return (
            <article className="rounded-2xl border border-green-border bg-white p-5 shadow-sm sm:p-6" key={centre.name}>
              <h2 className="text-lg font-bold text-green-deep">{centre.name}</h2>
              <p className="mt-4 font-semibold leading-7 text-ink">
                {centre.address ?? "Address to be provided"}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {centre.phone ? (
                  <a className="inline-flex min-h-11 items-center justify-center rounded-xl bg-green-primary px-4 py-3 text-sm font-bold text-ink" href={`https://wa.me/${centre.phone}`} rel="noreferrer" target="_blank">
                    Contact Us
                  </a>
                ) : (
                  <button className="min-h-11 cursor-not-allowed rounded-xl border border-green-border bg-green-faded px-4 py-3 text-sm font-bold text-muted" disabled type="button">
                    Contact Us — unavailable
                  </button>
                )}
                <Link className="inline-flex min-h-11 items-center justify-center rounded-xl border border-green-deep px-4 py-3 text-sm font-bold text-green-deep" href={`/gallery#${centre.galleryId}`}>
                  Explore Centre
                </Link>
              </div>
            </article>
            );
          })}
        </div>
      </div>
    </PageContainer>
  );
}
