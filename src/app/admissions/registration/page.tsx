import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";
import { RegistrationForm } from "@/components/registration-form";
import { programmeIds } from "@/lib/programmes";

type RegistrationPageProps = {
  searchParams: Promise<{ programme?: string | string[] }>;
};

export default async function RegistrationPage({
  searchParams,
}: RegistrationPageProps) {
  const search = await searchParams;
  const requestedProgramme = Array.isArray(search.programme)
    ? search.programme[0]
    : search.programme;
  const initialProgrammeId = programmeIds.find(
    (programmeId) => programmeId === requestedProgramme,
  );

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-8 sm:space-y-10">
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Admissions", href: "/admissions" },
            { label: "Registration" },
          ]}
          description="Submit your registration details in one straightforward form. Programme-specific requirements will appear when you select a programme."
          title="Programme Registration"
        />
        <RegistrationForm initialProgrammeId={initialProgrammeId} />
      </div>
    </PageContainer>
  );
}
