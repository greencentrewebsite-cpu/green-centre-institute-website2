import { Suspense } from "react";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";
import { RegistrationWizard } from "@/components/registration-wizard";
import { getProgramme } from "@/lib/programmes";

type RegistrationPageProps = {
  searchParams: Promise<{ programme?: string | string[] }>;
};

async function RegistrationSelection({
  searchParams,
}: RegistrationPageProps) {
  const params = await searchParams;
  const programme = getProgramme(
    Array.isArray(params.programme) ? params.programme[0] : params.programme,
  );

  return <RegistrationWizard initialProgrammeId={programme?.id} />;
}

export default function RegistrationPage({
  searchParams,
}: RegistrationPageProps) {
  return (
    <PageContainer>
      <div className="space-y-8 sm:space-y-10">
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Admissions", href: "/admissions" },
            { label: "Registration" },
          ]}
          description="Complete the five-step application preview and provide the two required documents. Applications cannot be saved until the database and secure private document storage are connected."
          title="Registration"
        />
        <Suspense
          fallback={
            <section
              aria-live="polite"
              className="max-w-3xl rounded-2xl border border-green-border bg-paper/80 p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-green-deep">
                Loading registration details
              </h2>
            </section>
          }
        >
          <RegistrationSelection searchParams={searchParams} />
        </Suspense>
      </div>
    </PageContainer>
  );
}
