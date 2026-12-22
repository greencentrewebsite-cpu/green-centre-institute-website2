// Gallery structure: programme → year → activity → photographs.
// Photographs are keyed by `${programme}/${year}/${activity}`. Add an entry only for a photograph
// whose programme, year and activity have been verified, so that no media is fabricated.

export const galleryProgrammes = [
  { slug: "basic", title: "Basic Programme" },
  { slug: "diploma", title: "Diploma Programme" },
  { slug: "bsc", title: "BSc Programme" },
  { slug: "postgraduate", title: "Post Graduate Programme" },
  { slug: "proficiency", title: "Proficiency Programme" },
] as const;

export const galleryYears = [2019, 2021, 2022, 2023, 2024, 2025] as const;

export const galleryActivities = [
  { slug: "practicals", title: "Practicals" },
  { slug: "defence", title: "Defence" },
  { slug: "field-trips", title: "Field Trips" },
  { slug: "lectures", title: "Lectures" },
  { slug: "meetings", title: "Meetings" },
  { slug: "seminars", title: "Seminars" },
  { slug: "graduations", title: "Graduations" },
] as const;

export type GalleryProgramme = (typeof galleryProgrammes)[number];
export type GalleryYear = (typeof galleryYears)[number];
export type GalleryActivity = (typeof galleryActivities)[number];

export type GalleryPhoto = {
  src: string;
  alt: string;
  caption: string;
};

const galleryPhotos: Record<string, readonly GalleryPhoto[]> = {};

export function getGalleryPhotos(programme: string, year: number, activity: string) {
  return galleryPhotos[`${programme}/${year}/${activity}`] ?? [];
}

// Percent-encodes each path segment so filenames with spaces or apostrophes resolve correctly.
export function galleryImageSrc(src: string) {
  return src.split("/").map(encodeURIComponent).join("/");
}

export function findGalleryProgramme(slug: string) {
  return galleryProgrammes.find((item) => item.slug === slug);
}

export function findGalleryYear(value: string) {
  const year = Number(value);
  return galleryYears.find((item) => item === year);
}

export function findGalleryActivity(slug: string) {
  return galleryActivities.find((item) => item.slug === slug);
}

// Genuine institutional photographs from public/images/programmes, used only for the billboard.
export const galleryBillboardPhotos: readonly GalleryPhoto[] = [
  {
    src: "/images/programmes/Graduates in Green and Blue Rows.jpg",
    alt: "Graduates seated in rows in green and blue gowns",
    caption: "Graduation",
  },
  {
    src: "/images/programmes/Smiling Students in Natural Medicine Class.jpg",
    alt: "Smiling students in a natural medicine class",
    caption: "Classroom learning",
  },
  {
    src: "/images/programmes/Herbal Medicine Laboratory Research.jpg",
    alt: "Researchers working in the herbal medicine laboratory",
    caption: "Laboratory research",
  },
];

export const galleryBillboardServices = [
  "Lectures",
  "Practicals",
  "Defence",
  "Field Trips",
  "Seminars",
  "Graduations",
] as const;
