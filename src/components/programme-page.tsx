import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageContainer } from "@/components/PageContainer";
import {
  programmeRegistrationHref,
  programmes,
  type ProgrammeId,
} from "@/lib/programmes";

type ProgrammePageProps = {
  programmeId: ProgrammeId;
};

function DetailList({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  return (
    <section>
      <h2 className="text-xl font-bold text-green-deep">{title}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted sm:text-base">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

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
      <article className="overflow-hidden rounded-2xl border border-green-border bg-white">
        <div className="relative aspect-[16/9] w-full bg-green-faded sm:aspect-[2/1]">
          <Image
            alt={programme.imageAlt}
            className="object-cover"
            fill
            priority
            sizes="(min-width: 1280px) 76rem, 100vw"
            src={programme.image}
          />
        </div>
        <div className="p-6 sm:p-8 lg:p-10">
          <h1 className="max-w-5xl text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-4xl">
            {programme.title}
          </h1>
          <p className="mt-5 max-w-4xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
            {programme.introduction}
          </p>

          <dl className="mt-7 grid gap-5 rounded-2xl bg-green-faded p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <dt className="text-sm font-bold text-green-deep">Duration</dt>
              <dd className="mt-1 text-sm leading-6 text-ink">
                {programme.duration}
              </dd>
            </div>
            {programme.teachingMethod && (
              <div>
                <dt className="text-sm font-bold text-green-deep">
                  Teaching method
                </dt>
                <dd className="mt-1 text-sm leading-6 text-ink">
                  {programme.teachingMethod}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <DetailList title="Eligibility" items={programme.eligibility} />
            {programme.learningActivities.length > 0 && (
              <DetailList
                title="Learning activities"
                items={programme.learningActivities}
              />
            )}
          </div>

          {programme.courses && (
            <section className="mt-8">
              <h2 className="text-xl font-bold text-green-deep">
                {programme.id === "postgraduate"
                  ? "Programmes and specialisations"
                  : "Courses"}
              </h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted sm:text-base">
                {programme.courses.map((course) => (
                  <li key={course}>{course}</li>
                ))}
              </ol>
              {programme.id === "postgraduate" && (
                <p className="mt-4 text-sm leading-6 text-muted">
                  Requirements depend on the relevant previous qualification
                  and selected programme. Contact the Institute to confirm
                  current details.
                </p>
              )}
            </section>
          )}

          {programme.award && (
            <section className="mt-8 border-t border-green-border pt-6">
              <h2 className="text-lg font-bold text-green-deep">
                Award / qualification
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted sm:text-base">
                {programme.award}
              </p>
            </section>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-green-deep px-6 py-3 text-center text-sm font-bold text-white hover:brightness-95"
              href={programmeRegistrationHref(programme.id)}
            >
              Register Now
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-green-border px-6 py-3 text-center text-sm font-bold text-ink hover:bg-green-faded"
              href="tel:+2349168276872"
            >
              Call / WhatsApp 09168276872
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-green-border px-6 py-3 text-center text-sm font-bold text-ink hover:bg-green-faded"
              href="mailto:greencentrewebsite@gmail.com"
            >
              Email the Institute
            </Link>
          </div>
        </div>
      </article>
    </PageContainer>
  );
}
