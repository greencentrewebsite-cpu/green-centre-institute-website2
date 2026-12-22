type Centre = {
  name: string;
  galleryId: string;
  address: string | null;
  // International WhatsApp number, digits only, including country code.
  phone: string | null;
};

export const centres: readonly Centre[] = [
  { name: "Lagos — Head Office", galleryId: "lagos-centre", address: null, phone: null },
  { name: "Abuja — FCT Centre", galleryId: "abuja-centre", address: null, phone: null },
  { name: "Abia State Centre", galleryId: "abia-centre", address: null, phone: null },
  { name: "Rivers State Centre", galleryId: "rivers-centre", address: null, phone: null },
  { name: "Anambra State Centre", galleryId: "anambra-centre", address: null, phone: null },
  { name: "Akwa Ibom State Centre", galleryId: "akwa-ibom-centre", address: null, phone: null },
];
