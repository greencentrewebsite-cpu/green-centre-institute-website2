import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageContainer } from "@/components/PageContainer";
import { ProgrammeImage } from "@/components/programme-image";
import {
  programmeRegistrationHref,
  programmes,
  type ProgrammeId,
} from "@/lib/programmes";

type ProgrammePageProps = {
  programmeId: ProgrammeId;
};

export function ProgrammePage({ programmeId }: ProgrammePageProps) {
  const programme = programmes[programmeId];

  return (
    <PageContainer className="py-8 sm:py-10">
      <Breadcrumbs
        className="mb-6"
        items={[
          { label: "Home", href: "/" },
          { label: "Programmes", href: "/programmes" },
          { label: programme.title },
        ]}
      />
      <article className="overflow-hidden rounded-2xl border border-green-border bg-white md:grid md:grid-cols-2">
        {programme.id === "diploma" ? (
          <div className="relative aspect-[4/3] bg-green-faded md:aspect-auto">
            <Image
              alt={programme.imageAlt}
              className="object-cover"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              src={programme.image}
            />
          </div>
        ) : (
          <ProgrammeImage
            alt={programme.imageAlt}
            className="relative aspect-[4/3] bg-green-faded md:aspect-auto"
            sizes="(min-width: 768px) 50vw, 100vw"
            src={programme.image}
            title={programme.title}
          />
        )}
        <div className="p-6 sm:p-8 lg:p-10">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {programme.title}
          </h1>
          <p className="mt-5 font-semibold text-ink">
            Duration: {programme.duration}
          </p>
          <p className="mt-4 leading-7 text-muted">{programme.description}</p>
          <p className="mt-3 text-sm leading-6 text-muted">
            Detailed curriculum information is awaiting Institute confirmation.
          </p>
          <Link
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-green-primary px-6 py-3 text-center text-sm font-bold text-ink hover:brightness-95"
            href={programmeRegistrationHref(programme.id)}
          >
            Register
          </Link>
          <div className="mt-8 border-t border-green-border pt-5 text-sm leading-7 text-ink">
            <p className="font-bold">Administration</p>
            <p>
              Phone:{" "}
              <a className="underline underline-offset-4" href="tel:09168276872">
                09168276872
              </a>
            </p>
            <p className="break-all">
              Email:{" "}
              <a
                className="underline underline-offset-4"
                href="mailto:greencentrewebsite@gmail.com"
              >
                greencentrewebsite@gmail.com
              </a>
            </p>
          </div>
        </div>
      </article>
    </PageContainer>
  );
}
