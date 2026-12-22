import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";
import { ourCentres } from "@/lib/centres";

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
          {ourCentres.map((centre) => {
            const [primaryPhone] = centre.phones;
            return (
              <article className="flex flex-col rounded-2xl border border-green-border bg-white p-5 shadow-sm sm:p-6" key={centre.name}>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-green-deep">{centre.name}</h2>
                  {centre.isHeadquarters ? (
                    <span className="rounded-full bg-green-faded px-3 py-1 text-xs font-bold text-green-deep">Headquarters</span>
                  ) : null}
                </div>
                <p className="mt-4 font-semibold leading-7 text-ink">{centre.address}</p>
                <ul className="mt-4 space-y-2">
                  {centre.phones.map((phone) => (
                    <li key={phone}>
                      <a className="font-semibold text-green-deep underline-offset-2 hover:underline" href={`tel:${phone}`}>
                        {phone}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap gap-3 pt-5">
                  {primaryPhone ? (
                    <a className="inline-flex min-h-11 items-center justify-center rounded-xl bg-green-primary px-4 py-3 text-sm font-bold text-ink" href={`https://wa.me/234${primaryPhone.replace(/^0/, "")}`} rel="noreferrer" target="_blank">
                      Contact Us
                    </a>
                  ) : null}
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
