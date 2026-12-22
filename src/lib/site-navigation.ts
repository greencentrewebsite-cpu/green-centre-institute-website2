export type SiteLink = {
  label: string;
  href: string;
};

export type SiteNavigationItem =
  | SiteLink
  | {
      id: "leadership" | "about-us" | "programmes";
      label: string;
      links: SiteLink[];
    };

export const mainNavigation: SiteNavigationItem[] = [
  { label: "Home", href: "/" },
  {
    id: "leadership",
    label: "Leadership & Governance",
    links: [
      { label: "Management", href: "/management" },
      { label: "Board of Directors", href: "/management/board-of-directors" },
    ],
  },
  {
    id: "about-us",
    label: "About Us",
    links: [
      { label: "Who We Are", href: "/about-us/who-we-are" },
      { label: "Our Mission", href: "/about-us/mission" },
      { label: "Our Vision", href: "/about-us/vision" },
      { label: "Our Approach", href: "/about-us/approach" },
      { label: "Our Anthem", href: "/about-us/anthem" },
      { label: "Events", href: "/about-us/events" },
      { label: "Our Centres", href: "/about-us/our-centres" },
    ],
  },
  { label: "Affiliates", href: "/affiliates" },
  { label: "Alumni Association", href: "/about-us/alumni-association" },
  { label: "Gallery", href: "/gallery" },
  {
    id: "programmes",
    label: "Programmes",
    links: [
      { label: "All Programmes", href: "/programmes" },
      { label: "Basic Professional Certificate", href: "/programmes/basic" },
      { label: "Diploma", href: "/programmes/diploma" },
      { label: "B.Sc Degree", href: "/programmes/bsc" },
      { label: "Postgraduate Programs", href: "/programmes/postgraduate" },
      { label: "Other Certificates Programs (Proficiency)", href: "/programmes/proficiency" },
    ],
  },
  { label: "Contact Us", href: "/contact-us" },
];

export const footerNavigation: SiteLink[] = [
  { label: "Home", href: "/" },
  { label: "Management", href: "/management" },
  { label: "About Us", href: "/about-us" },
  { label: "Affiliates", href: "/affiliates" },
  { label: "Gallery", href: "/gallery" },
  { label: "Programmes", href: "/programmes" },
  { label: "Contact Us", href: "/contact-us" },
];
