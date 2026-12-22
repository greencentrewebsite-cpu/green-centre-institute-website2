import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";
import { ManagementProfile } from "@/components/ManagementProfile";
import { managementLevels, managementMembers } from "@/lib/management-data";

export const metadata: Metadata = {
  title: "Management & Leadership",
  description:
    "The leadership and management team of Green Centre Institute of Natural Medicine.",
};

export default function ManagementPage() {
  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-10 sm:space-y-12">
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Management" },
          ]}
          description="The Institute's management structure is presented below in its approved hierarchy, from executive leadership through its coordinators."
          title="Management & Leadership"
        />

        <p>
          <Link
            className="font-semibold text-green-deep underline decoration-green-primary underline-offset-4 hover:text-muted"
            href="/management/board-of-directors"
          >
            View the Board of Directors
          </Link>
        </p>

        <div className="space-y-10 sm:space-y-12">
          {managementLevels.map(({ level, title }) => {
            const members = managementMembers.filter(
              (member) => member.level === level,
            );
            const gridClass =
              members.length === 1
                ? "mx-auto max-w-3xl"
                : members.length === 2
                  ? "mx-auto max-w-5xl sm:grid-cols-2"
                  : members.length === 5
                    ? "sm:grid-cols-2 lg:grid-cols-3"
                    : "sm:grid-cols-2 xl:grid-cols-4";

            return (
              <section
                aria-labelledby={`management-level-${level}`}
                className="space-y-5"
                key={level}
              >
                <header className="border-b border-green-border pb-3">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-deep">
                    Level {String(level).padStart(2, "0")}
                  </p>
                  <h2
                    className="mt-1 text-xl font-bold text-ink sm:text-2xl"
                    id={`management-level-${level}`}
                  >
                    {title}
                  </h2>
                </header>
                <div className={`grid gap-5 sm:gap-6 ${gridClass}`}>
                  {members.map((member) => (
                    <ManagementProfile
                      featured={level === 1}
                      key={member.id}
                      member={member}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </PageContainer>
  );
}
