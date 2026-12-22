type Centre = {
  name: string;
  galleryId: string;
  address: string | null;
  // International WhatsApp number, digits only, including country code.
  phone: string | null;
};

// Gallery sections. Kept unchanged so the Gallery page is not modified.
export const centres: readonly Centre[] = [
  { name: "Lagos — Head Office", galleryId: "lagos-centre", address: null, phone: null },
  { name: "Abuja — FCT Centre", galleryId: "abuja-centre", address: null, phone: null },
  { name: "Abia State Centre", galleryId: "abia-centre", address: null, phone: null },
  { name: "Rivers State Centre", galleryId: "rivers-centre", address: null, phone: null },
  { name: "Anambra State Centre", galleryId: "anambra-centre", address: null, phone: null },
  { name: "Akwa Ibom State Centre", galleryId: "akwa-ibom-centre", address: null, phone: null },
];

export type OurCentre = {
  name: string;
  isHeadquarters: boolean;
  address: string;
  // Nigerian local format as published; converted to tel: links on the page.
  phones: readonly string[];
  // Existing gallery section that the "Explore Centre" link points to.
  galleryId: string;
};

export const ourCentres: readonly OurCentre[] = [
  {
    name: "Lagos Centre",
    isHeadquarters: true,
    address: "No. 50/52 Toyin Street, Ikeja, Lagos State.",
    phones: ["08030609728", "09168276872"],
    galleryId: "lagos-centre",
  },
  {
    name: "Onitsha Centre",
    isHeadquarters: false,
    address:
      "Green Centre School Hall, directly opposite Pillars Filling Station, Akwa Road, Onitsha, Anambra State.",
    phones: ["08038450310", "07056378352"],
    galleryId: "anambra-centre",
  },
  {
    name: "Aba Centre",
    isHeadquarters: false,
    address: "39 Okeiwe Road, Aba (First Floor, Front), Abia State.",
    phones: ["08032398069", "09129085510"],
    galleryId: "abia-centre",
  },
  {
    name: "Nnewi Centre",
    isHeadquarters: false,
    address: "Adili Hotel, opposite Motor Parts, Nnewi, Anambra State.",
    phones: ["08036977900", "08030068833"],
    galleryId: "anambra-centre",
  },
  {
    name: "Port Harcourt Centre",
    isHeadquarters: false,
    address:
      "77 Obi Wali Road, Gilbert Plaza, opposite Winner Chapel, Rumuigbo, Port Harcourt, Rivers State.",
    phones: ["08033009282", "08032576574", "08037979604"],
    galleryId: "rivers-centre",
  },
];
