import Link from "next/link";
import { notFound } from "next/navigation";
import { GalleryBreadcrumbs } from "@/components/gallery/gallery-breadcrumbs";
import { PageContainer } from "@/components/PageContainer";
import { findGalleryProgramme, galleryProgrammes, galleryYears } from "@/lib/gallery-content";

type ProgrammePageProps = { params: Promise<{ programme: string }> };

export function generateStaticParams() {
  return galleryProgrammes.map((programme) => ({ programme: programme.slug }));
}

export default async function GalleryProgrammePage({ params }: ProgrammePageProps) {
  const { programme: programmeSlug } = await params;
  const programme = findGalleryProgramme(programmeSlug);
  if (!programme) notFound();

  return (
    <div className="gallery-route">
      <PageContainer className="pb-10">
        <GalleryBreadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Gallery", href: "/gallery" }, { label: programme.title }]}
        />
        <h1 className="mt-4 text-3xl font-bold text-green-deep">{programme.title}</h1>
        <ul className="gallery-grid">
          {galleryYears.map((year) => (
            <li key={year}>
              <Link className="gallery-card" href={`/gallery/${programme.slug}/${year}`}>
                <strong>{year}</strong>
                <small>View activities</small>
              </Link>
            </li>
          ))}
        </ul>
      </PageContainer>
    </div>
  );
}
