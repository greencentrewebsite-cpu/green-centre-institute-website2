export const programmeIds = [
  "basic",
  "diploma",
  "bsc",
  "postgraduate",
  "proficiency",
] as const;

export type ProgrammeId = (typeof programmeIds)[number];

export type ProgrammeInfo = {
  id: ProgrammeId;
  title: string;
  route: string;
  aliases?: readonly string[];
  overview: string;
  duration: string;
  description: string;
  image: string;
  imageAlt: string;
};

const normalizeProgrammeReference = (value: string) =>
  value.trim().replace(/^\/+/, "").replace(/\/+$/, "").toLowerCase();

export const programmes: Record<ProgrammeId, ProgrammeInfo> = {
  basic: {
    id: "basic",
    title: "Basic Professional Certificate Program in Natural Medicine and TCM",
    route: "/programmes/basic",
    overview:
      "Programme-specific information for the Basic Professional Certificate Programme is being prepared for institute approval.",
    duration: "4 months",
    description: "An introduction to the foundations of natural medicine and traditional Chinese medicine.",
    image: "/images/programmes/Basic Programme.jpg",
    imageAlt: "Students writing in a natural medicine classroom",
  },
  diploma: {
    id: "diploma",
    title: "Diploma in Natural and Complementary Medicine",
    route: "/programmes/diploma",
    overview:
      "Programme-specific information for the Diploma Programme is being prepared for institute approval.",
    duration: "8 months",
    description: "Structured learning in natural medicine and professional development. Available via standard route (O-Level results) or alternative route (Basic certificate).",
    image: "/images/programmes/Graduates in Green and Blue Rows.jpg",
    imageAlt: "Graduates gathered in rows",
  },
  bsc: {
    id: "bsc",
    title: "Degree Program (B.Sc in Public Health and Complementary Medicine)",
    route: "/programmes/bsc",
    aliases: ["/programmes/bsc-degree", "bsc-degree"],
    overview:
      "Programme-specific information for the B.Sc Degree Programme is being prepared for institute approval.",
    duration: "1 year",
    description: "Degree-level study in public health and complementary medicine with academic inquiry. Available via standard route (O-Level results) or direct-entry route (Diploma certificate).",
    image: "/images/programmes/bsc programme.JPG",
    imageAlt: "A group in white coats outside the Nigeria Natural Medicine Development Agency",
  },
  postgraduate: {
    id: "postgraduate",
    title: "Post Graduate Programs",
    route: "/programmes/postgraduate",
    overview:
      "Programme-specific information for Post Graduate Programs is being prepared for institute approval.",
    duration: "Duration to be decided by the Institute",
    description: "Advanced postgraduate qualifications including Masters, PhD, and specialized certifications. Specific document requirements depend on the chosen specialization.",
    image: "/images/programmes/Master Programme.jpg",
    imageAlt: "Graduates in academic dress at a ceremony",
  },
  proficiency: {
    id: "proficiency",
    title: "Other Certificates Programs (Proficiency)",
    route: "/programmes/proficiency",
    overview:
      "Programme-specific information for Proficiency Certificate Programs is being prepared for institute approval.",
    duration: "Varies by programme",
    description: "Professional certifications and proficiency-level qualifications in specialized areas of natural and complementary medicine.",
    image: "/images/programmes/doctotare programme.jpg",
    imageAlt: "A group in academic dress gathered outside a building",
  },
};

export function programmeRegistrationHref(id: ProgrammeId) {
  return `/admissions/registration?programme=${id}`;
}

export const publishedLearningThemes = [
  "Training and skill acquisition",
  "Capacity development for healthcare providers",
  "Exposure to modern biotechnological equipment used to support analysis and advice on natural alternatives",
];

export const programmeSourceUrls = [
  "https://greencentre.org/",
  "https://greencentre.org/our-programs/",
] as const;

export function getProgramme(id: string | undefined) {
  if (!id) return undefined;

  const normalizedId = normalizeProgrammeReference(id);

  return Object.values(programmes).find((programme) => {
    if (normalizeProgrammeReference(programme.id) === normalizedId) {
      return true;
    }

    if (normalizeProgrammeReference(programme.route) === normalizedId) {
      return true;
    }

    return (programme.aliases ?? []).some(
      (alias) => normalizeProgrammeReference(alias) === normalizedId,
    );
  });
}
