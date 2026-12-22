export type HomeSlideshowPhoto = {
  kind: "photo";
  src: string;
  alt: string;
  caption: string;
};

export type HomeSlideshowVideo = {
  kind: "video";
  src: string;
  label: string;
};

export type HomeSlideshowItem = HomeSlideshowPhoto | HomeSlideshowVideo;

// Videos play first, in this order. The homepage upload folder is public/videos/.
// Add approved files here once they are uploaded; do not reference files that do not exist.
const approvedVideos: HomeSlideshowVideo[] = [];

// Excluded from the slideshow only. The files themselves stay untouched in the project.
const excludedVideoFiles = ["Animate_and_change_camera_angles_87d671a5.mp4"];

// Approved photographs, shown after all videos. Each is displayed for about five seconds.
const approvedPhotos: HomeSlideshowPhoto[] = [
  {
    kind: "photo",
    src: "/images/programmes/Basic Programme.jpg",
    alt: "Students in a natural medicine classroom",
    caption: "Natural Medicine Education",
  },
  {
    kind: "photo",
    src: "/images/programmes/Smiling Students in Natural Medicine Class.jpg",
    alt: "Smiling students in a natural medicine class",
    caption: "Learning in Action",
  },
  {
    kind: "photo",
    src: "/images/programmes/Herbal Medicine Laboratory Research.jpg",
    alt: "Herbal medicine laboratory research",
    caption: "Research and Discovery",
  },
  {
    kind: "photo",
    src: "/images/programmes/Green Centre Botanical Field Research.jpg",
    alt: "Botanical field research at Green Centre",
    caption: "Exploring Medicinal Plants",
  },
  {
    kind: "photo",
    src: "/images/programmes/bsc programme.JPG",
    alt: "Students in a BSc practical session",
    caption: "Practical Learning",
  },
  {
    kind: "photo",
    src: "/images/programmes/Graduates in Green and Blue Rows.jpg",
    alt: "Graduates gathered in rows",
    caption: "Our Activities",
  },
  {
    kind: "photo",
    src: "/images/programmes/post graduate programme.jpg",
    alt: "Post graduate programme activity",
    caption: "Our Activities",
  },
  {
    kind: "photo",
    src: "/images/programmes/Master Programme.jpg",
    alt: "Master programme activity",
    caption: "Our Activities",
  },
];

export const homeSlideshow: HomeSlideshowItem[] = [
  ...approvedVideos.filter(
    (video) => !excludedVideoFiles.some((file) => video.src.endsWith(`/${file}`)),
  ),
  ...approvedPhotos,
];

export const homeFocusAreas = [
  {
    icon: "book",
    title: "Quality Education",
    subtitle: "Specialised Programmes",
  },
  {
    icon: "flask",
    title: "Applied Research",
    subtitle: "Evidence-Based Practice",
  },
  {
    icon: "leaf",
    title: "Natural Medicine",
    subtitle: "From Nature to Wellness",
  },
  {
    icon: "users",
    title: "Student Development",
    subtitle: "Skills, Knowledge and Impact",
  },
] as const;

export type HomeAffiliate = {
  name: string;
  logo?: { src: string; alt: string };
};

// Logo paths match the verified files used on the Affiliates page.
// Beijing Institute of Chinese Traditional Medicine has no logo file in public/, so it is shown as text only.
export const homeAffiliates: HomeAffiliate[] = [
  {
    name: "Federal Ministry of Innovation, Science and Technology (Nigeria)",
    logo: {
      src: "/assets/affiliates/Federal%20Ministry%20of%20Innovation%2C%20Science%20and%20Technology%20(FMIST)%2C%20Nigeria.jpg",
      alt: "Federal Ministry of Innovation, Science and Technology logo",
    },
  },
  {
    name: "Nigerian Natural Medicine Development Agency (NNMDA)",
    logo: { src: "/assets/affiliates/nnmda-logo.png", alt: "NNMDA logo" },
  },
  {
    name: "ICT University",
    logo: { src: "/assets/affiliates/ict-university-logo.png", alt: "ICT University logo" },
  },
  {
    name: "Tianjin University of Traditional Chinese Medicine",
    logo: {
      src: "/assets/affiliates/tianjin-tcm-masthead.jpg",
      alt: "Tianjin University of Traditional Chinese Medicine logo",
    },
  },
  {
    name: "NANTMP",
    logo: { src: "/assets/affiliates/nantmp-logo.png", alt: "NANTMP logo" },
  },
  {
    name: "Beijing Institute of Chinese Traditional Medicine",
  },
];
