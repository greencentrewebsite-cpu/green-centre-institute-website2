export type SiteLink = {
  label: string;
  href: string;
};

export type SiteNavigationItem =
  | SiteLink
  | {
      id: "about-us";
      label: string;
      links: SiteLink[];
    };

export const mainNavigation: SiteNavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "Affiliates", href: "/affiliates" },
  { label: "Programmes", href: "/programmes" },
  { label: "Gallery", href: "/gallery" },
  { label: "Management", href: "/management" },
  {
    id: "about-us",
    label: "About Us",
    links: [
      { label: "Our Anthem", href: "/about-us/anthem" },
      { label: "Who We Are", href: "/about-us/who-we-are" },
      { label: "Our Vision", href: "/about-us/vision" },
      { label: "Our Mission", href: "/about-us/mission" },
      { label: "Our Goal", href: "/about-us/goal" },
    ],
  },
  { label: "Contact Us", href: "/contact-us" },
];

export const footerNavigation: SiteLink[] = [
  { label: "Home", href: "/" },
  { label: "Affiliates", href: "/affiliates" },
  { label: "Gallery", href: "/gallery" },
  { label: "Programmes", href: "/programmes" },
  { label: "Management", href: "/management" },
  { label: "About Us", href: "/about-us" },
  { label: "Contact Us", href: "/contact-us" },
];
