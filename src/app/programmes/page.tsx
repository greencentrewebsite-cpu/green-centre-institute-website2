import Image from "next/image";
import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";
import { ProgrammeImage } from "@/components/programme-image";
import { programmeRegistrationHref, programmes } from "@/lib/programmes";

export default function ProgrammesPage() {
  return (
    <PageContainer className="py-8 sm:py-10">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Programmes" }]}
        title="Programmes"
      />
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Object.values(programmes).map((programme) => (
          <article
            className="mx-auto flex w-full max-w-md flex-col overflow-hidden rounded-2xl border border-green-border bg-white"
            key={programme.id}
          >
            {programme.id === "diploma" ? (
              <div className="relative aspect-[4/3] w-full bg-green-faded">
                <Image
                  alt={programme.imageAlt}
                  className="object-cover"
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  src={programme.image}
                />
              </div>
            ) : (
              <ProgrammeImage
                alt={programme.imageAlt}
                className="relative aspect-[4/3] w-full bg-green-faded"
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                src={programme.image}
                title={programme.title}
              />
            )}
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <h2 className="text-xl font-bold text-ink">{programme.title}</h2>
              <p className="mt-3 text-sm font-semibold text-ink">
                Duration: {programme.duration}
              </p>
              <p className="mt-3 text-sm leading-6 text-muted">
                {programme.description}
              </p>
              <div className="mt-auto flex flex-col gap-3 pt-6">
                <Link
                  aria-label={`View ${programme.title}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-green-border bg-white px-4 py-2 text-center text-sm font-bold text-ink hover:bg-green-faded"
                  href={programme.route}
                >
                  View Programme
                </Link>
                <Link
                  aria-label={`Register for ${programme.title}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-green-primary px-4 py-2 text-center text-sm font-bold text-ink hover:brightness-95"
                  href={programmeRegistrationHref(programme.id)}
                >
                  Register
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </PageContainer>
  );
}
