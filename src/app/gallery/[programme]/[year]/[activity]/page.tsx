import { notFound } from "next/navigation";
import { GalleryBreadcrumbs } from "@/components/gallery/gallery-breadcrumbs";
import { GalleryPhotoGrid } from "@/components/gallery/gallery-photo-grid";
import { PageContainer } from "@/components/PageContainer";
import {
  findGalleryActivity,
  findGalleryProgramme,
  findGalleryYear,
  galleryActivities,
  galleryProgrammes,
  getGalleryPhotos,
  galleryYears,
} from "@/lib/gallery-content";

type ActivityPageProps = { params: Promise<{ programme: string; year: string; activity: string }> };

export function generateStaticParams() {
  return galleryProgrammes.flatMap((programme) =>
    galleryYears.flatMap((year) =>
      galleryActivities.map((activity) => ({
        programme: programme.slug,
        year: String(year),
        activity: activity.slug,
      })),
    ),
  );
}

export default async function GalleryActivityPage({ params }: ActivityPageProps) {
  const { programme: programmeSlug, year: yearParam, activity: activitySlug } = await params;
  const programme = findGalleryProgramme(programmeSlug);
  const year = findGalleryYear(yearParam);
  const activity = findGalleryActivity(activitySlug);
  if (!programme || !year || !activity) notFound();

  const photos = getGalleryPhotos(programme.slug, year, activity.slug);

  return (
    <div className="gallery-route">
      <PageContainer className="pb-10">
        <GalleryBreadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Gallery", href: "/gallery" },
            { label: programme.title, href: `/gallery/${programme.slug}` },
            { label: String(year), href: `/gallery/${programme.slug}/${year}` },
            { label: activity.title },
          ]}
        />
        <h1 className="mt-4 text-3xl font-bold text-green-deep">
          {activity.title} · {year}
        </h1>
        <GalleryPhotoGrid photos={photos} title={`${programme.title} ${year} ${activity.title}`} />
      </PageContainer>
    </div>
  );
}
