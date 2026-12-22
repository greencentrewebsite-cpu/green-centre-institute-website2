export const programmeIds = [
  "basic",
  "diploma",
  "bsc",
  "postgraduate",
  "proficiency",
] as const;

export type ProgrammeId = (typeof programmeIds)[number];
export type ApplicationRoute = "standard" | "alternative" | "direct-entry";

export type PostgraduateSpecialisation = {
  code: string;
  title: string;
};

export const postgraduateSpecialisations: PostgraduateSpecialisation[] = [
  {
    code: "msc-public-health-epidemiology",
    title: "M.Sc in Public Health and Epidemiology",
  },
  {
    code: "phd-public-health-epidemiology",
    title: "PhD in Public Health and Epidemiology",
  },
  ...(["Acupuncture", "Naturopathy", "Osteopathy", "Chiropractic", "Herbal Medicine"] as const).flatMap(
    (specialisation) =>
      (["M.Sc", "PhD", "Doctorate"] as const).map((qualification) => ({
        code: `${qualification.toLowerCase().replace(".", "")}-${specialisation.toLowerCase().replaceAll(" ", "-")}`,
        title: `${qualification} in ${specialisation}`,
      })),
  ),
  {
    code: "other-related-specialisations",
    title: "Other related specialisations",
  },
];

export type ProgrammeInfo = {
  id: ProgrammeId;
  title: string;
  route: string;
  aliases?: readonly string[];
  introduction: string;
  duration: string;
  eligibility: string[];
  learningActivities: string[];
  teachingMethod?: string;
  award?: string;
  courses?: string[];
  image: string;
  imageAlt: string;
};

const normalizeProgrammeReference = (value: string) =>
  value.trim().replace(/^\/+/, "").replace(/\/+$/, "").toLowerCase();

export const programmes: Record<ProgrammeId, ProgrammeInfo> = {
  basic: {
    id: "basic",
    title: "BASIC PROFESSIONAL CERTIFICATE PROGRAM IN NATURAL MEDICINE AND TCM",
    route: "/programmes/basic",
    introduction:
      "This program is aimed at bringing students/practitioners to basic knowledge of Natural/Traditional Medicine practice.",
    duration: "6 months",
    eligibility: ["No O-Level result is required."],
    learningActivities: [
      "Lectures",
      "Assignments",
      "Practicals",
      "Group research activities",
    ],
    teachingMethod: "Online and physical classes.",
    award: "Basic Professional Certificate in Natural Medicine.",
    image: "/images/programmes/Basic Programme.jpg",
    imageAlt: "Students writing in a natural medicine classroom",
  },
  diploma: {
    id: "diploma",
    title: "DIPLOMA IN NATURAL AND COMPLEMENTARY MEDICINE",
    route: "/programmes/diploma",
    introduction:
      "This is a full Academic Diploma certificate program which is aimed at making sure that students/practitioners come to terms with the National and International requirements for the practice of Natural Medicine.",
    duration: "16 months regular route; 10 months for Basic Professional Certificate holders.",
    eligibility: [
      "Regular route: five O-Level credit passes.",
      "Alternative route: holders of a Basic Professional Certificate may apply.",
      "A three-month internship at approved Natural Medicine centres follows training.",
    ],
    learningActivities: [
      "Lectures",
      "Assignments",
      "Practicals",
      "Field research works",
      "Individual research on ethnomedicine",
      "Other related academic activities",
    ],
    teachingMethod: "Online and physical classes.",
    award:
      "Diploma in Natural and Complementary Medicine from ICT University, Cameroon campus, on completion.",
    image: "/images/programmes/Graduates in Green and Blue Rows.jpg",
    imageAlt: "Graduates gathered in rows",
  },
  bsc: {
    id: "bsc",
    title: "DEGREE PROGRAM (B.SC IN PUBLIC HEALTH AND COMPLEMENTARY MEDICINE)",
    route: "/programmes/bsc",
    aliases: ["/programmes/bsc-degree", "bsc-degree"],
    introduction:
      "This programme is an integration of public health knowledge and complementary medicine.",
    duration: "Four years regular; two years for Diploma certificate holders through direct entry.",
    eligibility: [
      "Regular route: five O-Level credit passes in Physics, Chemistry, Biology, Mathematics, and English Language.",
      "Direct-entry route: Diploma certificate holders may apply.",
    ],
    learningActivities: [
      "Lectures",
      "Practicals",
      "Research tours",
      "Laboratory practicals",
      "Clinicals",
      "Other related activities",
    ],
    teachingMethod: "Online and physical classes.",
    award:
      "Bachelor of Science degree in Public Health and Complementary Medicine from ICT University, Cameroon campus.",
    image: "/images/programmes/bsc programme.JPG",
    imageAlt:
      "A group in white coats outside the Nigeria Natural Medicine Development Agency",
  },
  postgraduate: {
    id: "postgraduate",
    title: "POSTGRADUATE PROGRAMS",
    route: "/programmes/postgraduate",
    introduction:
      "This programme covers various Natural Medicine and other medicinal specialisations. Some programmes may run concurrently depending on the applicant's application. Programmes run in ICT University and other affiliate universities around the world.",
    duration: "Depends on the selected programme; no fixed duration is specified.",
    eligibility: [
      "Requirements depend on the relevant previous qualification and selected programme.",
      "Applicants should contact the Institute to confirm programme-specific requirements.",
    ],
    learningActivities: [],
    courses: postgraduateSpecialisations.map(({ title }) => title),
    image: "/images/programmes/post graduate programme.jpg",
    imageAlt: "Graduates in academic dress at a ceremony",
  },
  proficiency: {
    id: "proficiency",
    title: "OTHER CERTIFICATES PROGRAMS (Proficiency)",
    route: "/programmes/proficiency",
    introduction:
      "This is a short-term specialty training in other areas of Natural Medicine.",
    duration: "6 weeks",
    eligibility: ["No academic qualification or O-Level requirement."],
    learningActivities: ["Purely practical."],
    award: "Proficiency Certificate.",
    courses: [
      "Natural Diagnostic Methods (QRMA) – Quantum Resonance Analyzer.",
      "Nature Cure Nutrition.",
      "Natural Detoxification Program (GBR).",
      "Massage Therapy.",
      "Applied Acutherapy.",
      "Traditional Chinese Medicine and Acupuncture.",
      "Cupping Therapy.",
      "Reflexology.",
      "Traditional Practices of Natural Medicine.",
      "Other related specialty areas.",
    ],
    image: "/images/programmes/Herbal Medicine Laboratory Research.jpg",
    imageAlt: "Students learning in a herbal medicine laboratory",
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
