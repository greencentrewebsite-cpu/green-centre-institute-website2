import Link from "next/link";
import { notFound } from "next/navigation";
import { GalleryBreadcrumbs } from "@/components/gallery/gallery-breadcrumbs";
import { PageContainer } from "@/components/PageContainer";
import {
  findGalleryProgramme,
  findGalleryYear,
  galleryActivities,
  galleryProgrammes,
  galleryYears,
} from "@/lib/gallery-content";

type YearPageProps = { params: Promise<{ programme: string; year: string }> };

export function generateStaticParams() {
  return galleryProgrammes.flatMap((programme) =>
    galleryYears.map((year) => ({ programme: programme.slug, year: String(year) })),
  );
}

export default async function GalleryYearPage({ params }: YearPageProps) {
  const { programme: programmeSlug, year: yearParam } = await params;
  const programme = findGalleryProgramme(programmeSlug);
  const year = findGalleryYear(yearParam);
  if (!programme || !year) notFound();

  return (
    <div className="gallery-route">
      <PageContainer className="pb-10">
        <GalleryBreadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Gallery", href: "/gallery" },
            { label: programme.title, href: `/gallery/${programme.slug}` },
            { label: String(year) },
          ]}
        />
        <h1 className="mt-4 text-3xl font-bold text-green-deep">
          {programme.title} {year}
        </h1>
        <ul className="gallery-grid">
          {galleryActivities.map((activity) => (
            <li key={activity.slug}>
              <Link className="gallery-card" href={`/gallery/${programme.slug}/${year}/${activity.slug}`}>
                <strong>{activity.title}</strong>
              </Link>
            </li>
          ))}
        </ul>
      </PageContainer>
    </div>
  );
}
