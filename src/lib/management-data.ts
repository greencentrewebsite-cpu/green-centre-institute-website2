export type ManagementLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type ManagementMember = {
  id: string;
  name: string;
  title: string;
  level: ManagementLevel;
  image: string;
  biography: string | null;
};

export type ManagementLevelDetails = {
  level: ManagementLevel;
  title: string;
};

export const managementLevels: readonly ManagementLevelDetails[] = [
  { level: 1, title: "President" },
  { level: 2, title: "Vice-Presidents" },
  { level: 3, title: "Chairman, Board of Directors" },
  { level: 4, title: "Director of Studies" },
  { level: 5, title: "Director, Natural/Traditional Medicine" },
  { level: 6, title: "Directors and Legal Adviser" },
  { level: 7, title: "National and Departmental Leadership" },
  { level: 8, title: "Departmental Leadership" },
  { level: 9, title: "Coordinators" },
];

export const managementMembers = [
  {
    id: "president",
    name: "Mr. Weiwei",
    title: "President",
    level: 1,
    image: "/Management/Mr%20Weiwei.png",
    biography:
      "A Chinese philanthropist passionate about the development of natural medicine in Africa. He has experience in business administration and management and has served as an Asia/Africa director in multinational healthcare companies operating in Nigeria, Ghana, Ivory Coast, Kenya and China.",
  },
  {
    id: "vice-president-programs",
    name: "Dr. Darlington Chukwudi Okafor",
    title: "Vice-President / Executive Director of Programs",
    level: 2,
    image: "/Management/Dr%20Darlington.jpg",
    biography:
      "He holds a BSc in Economics from Imo State University, postgraduate qualifications in Healthcare Management, a Master's in Christian Education, and qualifications in Naturopathy and Natural Medicine. He has advanced training in Traditional Chinese Medicine from Tianjin University. His professional experience includes natural medicine education, healthcare management, professional training and research. He has also served with the Federal Ministry of Science and Technology and professional natural medicine associations and is a licensed practitioner with the Lagos State Traditional Medicine Board.",
  },
  {
    id: "vice-president-international-affairs",
    name: "Jian Yu",
    title: "Vice-President / Executive Director, International Affairs",
    level: 2,
    image: "/Management/Jian%20Yu.jpg",
    biography:
      "He holds a Master's degree in International Banking from Tianjin University and a Master's degree in Philosophy from Nankai University. His professional experience includes international finance, aviation ground operations, international trade, business development and China–Nigeria relations. He has served as Secretary-General of the China-Nigeria Business Association, Chief Coordinator of the Ogun–Guangdong Free Trade Zone and in leadership roles with international business and development organisations. He has also held executive positions in Nigerian technology and development companies.",
  },
  {
    id: "chairman-board",
    name: "HRH Prof. Shettima Abdulkadir Saidu, PhD",
    title: "Chairman, Board of Directors",
    level: 3,
    image: "/Management/Prof%20Shettima.jpg",
    biography:
      "He is a professor, toxicologist, educationist and administrator. He holds BSc, MSc and PhD qualifications in Chemistry and Pharmaceutical Chemistry from Ahmadu Bello University, Zaria, alongside postgraduate qualifications in Education and Public Administration. He has held senior academic and administrative positions, including Deputy Rector and Acting Rector of Federal Polytechnic Damaturu and Rector of Federal Polytechnic Nasarawa. He has also served in leadership positions in professional organisations, including the Chemical Society of Nigeria and the Institute of Chartered Chemists of Nigeria. His recognitions include professional and public-service awards.",
  },
  {
    id: "director-studies",
    name: "Prof. Wole Alakija, PhD",
    title: "Director of Studies",
    level: 4,
    image: "/Management/Prof%20Wole.jpg",
    biography:
      "He obtained his medical education at Trinity College, University of Dublin, and further qualifications from the University of Liverpool. He is a Fellow of the West African College of Physicians and the Medical College of Public Health. He has served as Professor of Community Health at the University of Benin and Babcock University and held academic and departmental leadership positions in Nigeria and internationally. He became a professor in 1987 and has mentored approximately eleven students who later became professors.",
  },
  {
    id: "director-natural-traditional-medicine",
    name: "Dr. Godwin C. Ihesie",
    title: "Director, Natural/Traditional Medicine",
    level: 5,
    image: "/Management/Dr%20ihesie.jpg",
    biography:
      "He obtained a National Diploma in Laboratory Sciences from the University of Jos Teaching Hospital and a Higher Diploma in Medical Laboratory Sciences from the University of Nigeria Teaching Hospital, Enugu. He also holds qualifications in Natural and Complementary Medicine, Herbal Medicine, Botanic Pharmacy and Natural Medicine. He received training in Medical Laboratory Technology in Malta and Public Health and Epidemiology through ICT University in collaboration with Harvard School of Health. He serves as a consultant to the Federal Ministry of Science and Technology and the Nigerian Natural Medicine Development Agency in Herbal Medicine. He is the Medical Director of Ihesie Natural Health Centre, Ogun State.",
  },
  {
    id: "director-basic-medical-sciences",
    name: "Dr. Okafor Ugwuba Izuchukwu Emmanuel, PhD",
    title: "Director, Basic Medical Sciences",
    level: 6,
    image: "/Management/Dr%20Okafor.jpg",
    biography:
      "He obtained his first degree in Geography from the University of Nigeria, Nsukka, followed by postgraduate studies in Urban and Regional Studies. He pursued Medical Science studies at the University of Port Harcourt and clinical studies in Medicine and Surgery. He also undertook postgraduate training in Computer Education and Public Health. His professional experience includes serving as Medical Director/Coordinator of Orthodox and Alternative Medical Services in Rivers State, Senior Lecturer and Head of Medical Physiology at Madonna University, and Deputy Registrar at the College of Medicine, Madonna University. He has also served as a lecturer, registrar and facilitator in natural medicine education.",
  },
  {
    id: "director-community-midwifery",
    name: "Nurse Faith Akabogu, RN, RM, BSc, UKRN",
    title: "Director, Community Midwifery",
    level: 6,
    image: "/Management/Nurse%20Faith.jpg",
    biography:
      "She graduated from the Amadu Bello University Teaching Hospital School of Nursing, Zaria. With a passion for nursing, she advanced to become a Registered Midwife by attending the School of Post Basic Nursing of the same university. With her wealth of experience in patient care and community service, she rose to become the Principal Nursing Officer of National Hospital Abuja. She won the award of Best Staff of the department in 2019. She attended Maryam Abacha American University, Niger, where she obtained a Bachelor of Science degree in Nursing. She also attended the University of Northumbria, Newcastle, where she obtained another Bachelor of Science in Nursing. She is a UK Registered Nurse (UKRN), practising at Newcastle Upon Tyne Hospitals. She also obtained a professional certificate in Natural Medicine from Green Centre Institute of Natural Medicine, Lagos, Nigeria.",
  },
  {
    id: "director-student-affairs",
    name: "Goodness Ihuoma Okafor, BSc, M.Ed.",
    title: "Director, Student Affairs",
    level: 6,
    image: "/Management/Goodness.jpg",
    biography:
      "She is a graduate of Imo State University, where she obtained a B.Ed. in Counselling Psychology. She also attended the University of Ibadan, where she obtained a Master's degree in Education (Counselling Psychology). She obtained a Professional Postgraduate Diploma in Management Consultancy Practice from the International Professional Managers Association, United Kingdom. Her professional experience includes work with La Fayette Financial Institutions, counselling at Sunshine International Group of Schools and Humani Alaga Comprehensive High School in Ibadan, and administration at Longreen Healthcare Limited. She is also a Christian counsellor with Dunamis International Gospel Centre, Ibadan Central.",
  },
  {
    id: "legal-adviser",
    name: "Prof. Doyin Awoyale, SAN, PhD",
    title: "Legal Adviser",
    level: 6,
    image: "/Management/Prof%20Doyin.jpg",
    biography:
      "He is the Principal Counsel of Doyin Awoyale SAN & Co., a full-service law firm. He started his career with Henrie Ituen & Co., Associates, a law firm in Calabar Cross River State, as an Associate. He later joined Longterm Global Capital Limited, Lagos, as Group Company Secretary/Legal Adviser and resigned voluntarily to establish Doyin Awoyale & Co., now Doyin Awoyale SAN & Co. He attended the University of Ilorin and graduated in 2005. He proceeded to the Nigerian Law School and was subsequently called to the Nigerian Bar in 2007. Later, he proceeded to the University of Ibadan, where he obtained a Master's Degree in Law. He also obtained a Doctorate Degree in Arbitration Law from Nnamdi Azikiwe University, Awka. He was conferred with the prestigious rank of Senior Advocate of Nigeria (SAN) in 2022 and became a Notary Public in 2022. He was appointed Professor of Law Practice by Federal University Oye-Ekiti, Ekiti State. He is also Publisher and Editor-in-Chief of Modern Weekly Law Reports and a member of professional legal organisations.",
  },
  {
    id: "national-public-relations-officer",
    name: "Dr. Aminu Wada Abdulkadir",
    title: "National Public Relations Officer",
    level: 7,
    image: "/Management/Dr%20Aminu.jpg",
    biography:
      "He attended Audu Bako Institute of Agriculture, Danbatta, Kano State, where he obtained a Diploma in General Agriculture. He proceeded to Nigeria Police College, Ikeja, Lagos, where he graduated as a police officer. He attended Glasgow University, Scotland, where he obtained a certificate in Botany. He went to Ahmadu Bello University, Zaria, where he obtained his Bachelor of Science in Pharmacognosy. He also attended Beijing Institute of Traditional Chinese Medicine, China. He is a former member of the Governing Board of the National Institute of Pharmaceutical Research and Development (NIPRD), Abuja, and Deputy National President for the Association of Commonwealth Natural and Herbal Medicine Practitioners in Nigeria.",
  },
  {
    id: "head-administration",
    name: "Juliet Osinubi",
    title: "Head of Administration",
    level: 7,
    image: "/Management/juliet.jpg",
    biography:
      "She holds a Bachelor of Science in Computer Science/Statistics from the University of Nigeria, Nsukka, and a Diploma in Complementary/Natural Medicine. She serves as an administrator at Green Centre Institute of Natural Medicine. Her interdisciplinary background combines computer science, statistics, administration and complementary natural medicine.",
  },
  {
    id: "head-pharmacognosy",
    name: "Dr. Esther Olaosho",
    title: "Head of Pharmacognosy",
    level: 7,
    image: "/Management/Dr%20Esther.jpg",
    biography:
      "She is a naturopath, plant scientist and researcher. She holds a BSc in Plant Science from Olabisi Onabanjo University and an MSc in Pharmacognosy from the University of Lagos, where she is pursuing doctoral studies in Pharmacognosy. She holds professional training in Complementary and Alternative Medicine, Traditional Chinese Medicine and Acupuncture. She is a member of several professional and scientific organisations, including the Science Association of Nigeria, ACNHMPN and NANTMP, and is a licensed TCAM practitioner with the Lagos State Traditional Medicine Board.",
  },
  {
    id: "head-traditional-chinese-medicine",
    name: "Dr. Nurudeen Ajibade",
    title: "Head of Traditional Chinese Medicine",
    level: 7,
    image: "/Management/Dr%20Nurudeen.jpg",
    biography:
      "He holds a Higher Diploma in Naturopathy and Complementary Medicine from ICT University, Cameroon, and a BSc in Public Health and Complementary Medicine. He obtained an MSc in Traditional Chinese Medicine and Acupuncture from Ballsbridge University, UK, and a Doctorate in Naturopathic and Physical Therapy from the University of America, Temecula. His additional training includes Public Health and Epidemiology, Acupuncture and Neuroscience. He received a 2019 award for Best Graduating Student in Herbal Medicine Project Research and is a Fellow of the India Institute of Neuroscience. He is the Chief Medical Director of A.N.S Natural Health Care Limited, Ikorodu, Lagos.",
  },
  {
    id: "head-physical-therapy",
    name: "Dr. Abdulquadri Lanre Waju-Jamiyu, DN.PT",
    title: "Head of Physical Therapy",
    level: 7,
    image: "/Management/Dr%20Abdulquadri.jpg",
    biography:
      "He graduated from ICT University, Cameroon Campus, where he obtained a Higher International Diploma in Natural and Complementary Medicine. He also holds a BSc in Public Health and Complementary Medicine and a Master's degree in Public Health from the University of America, Temecula, California. He obtained a Doctorate in Naturopathic and Physical Therapy from the same university. His additional training includes Public Health and Epidemiology with ICT University and Harvard Medical School, TCM and Acupuncture through Green Centre Academy in collaboration with Tianjin University, and Herbal Medicine and Physical Therapy at the Institute of Natural Medicine, Kwara State University. He is the CEO/CMD of Naslam Rehabilitation Clinic.",
  },
  {
    id: "head-natural-medicine-science",
    name: "Dr. Nnaemeka Ivunze",
    title: "Head of Natural Medicine Science",
    level: 8,
    image: "/Management/Dr%20Nnaemeka.jpg",
    biography: null,
  },
  {
    id: "head-entrepreneurship-studies",
    name: "Dr. Aisha-Ime James",
    title: "Head of Entrepreneurship Studies",
    level: 8,
    image: "/Management/Dr%20Aisha.jpg",
    biography:
      "She holds a Postgraduate Diploma in Management from the University of Calabar, a Diploma in Marketing from the Nigerian Marketing Association, and HND/ND qualifications in Marketing from Federal Polytechnic Bida. She has undertaken further training in Natural Medicine, Food Safety, Digital Marketing, Project Management, Advocacy, Procurement, Enterprise Development and Trainer Development. She is a full member of the National Institute of Marketing of Nigeria and a certified MSME Trainer, Facilitator and Coach. Her professional interests include entrepreneurship, business development, strategic marketing, leadership and capacity building.",
  },
  {
    id: "head-holistic-nutrition",
    name: "Dr. Christian Ezenamuo",
    title: "Head of Holistic Nutrition",
    level: 8,
    image: "/Management/Dr%20Christian.jpg",
    biography:
      "He holds a BSc in Microbiology and an MSc in Cellular Parasitology from the University of Ibadan, alongside qualifications in Holistic and Natural Medicine. He has training in Science Laboratory Technology and Management and has undertaken further Natural Medicine and Traditional Chinese Medicine training through Green Centre. He has also received Public Health and Epidemiology training through ICT University and Harvard. His professional experience includes scientific services and pharmaceutical business management. He is a member of NANTMP and ACNHMPN, Secretary of the Board of Directors of Green Centre Institute/Academy, and Founder and Executive Director of Body Heals Holistic and Natural Medicine.",
  },
  {
    id: "coordinator-study-centre",
    name: "Dr. Cajetan Onyeka",
    title: "Coordinator, Green Centre Institute Study Centre",
    level: 9,
    image: "/Management/Dr%20Cajetan.jpg",
    biography:
      "He holds an Advanced Certificate in Traditional Chinese Medicine from Tianjin University of Traditional Chinese Medicine and trained at Daoist Traditional College of Chinese Medical Arts. He obtained a Doctor of Naturopathy through the Indian Board of Alternative Medicine, a BSc in Public Health and Complementary Medicine from ICT University, Cameroon, and a Master's degree in Integrative Medicine from the University of America, Temecula, California. He also received an honorary award in Natural/Herbal Medicine from the Indian Institute of Ayurveda. His professional experience includes TCM consultancy and natural medicine practice, and he has been involved in professional organisations including ACNHMPN, NANTMP and NUPCAM.",
  },
  {
    id: "coordinator-integrative-clinical-services",
    name: "Nelson Lekwuna",
    title: "Coordinator, Integrative Medicine Clinical Services",
    level: 9,
    image: "/Management/Nelson.jpg",
    biography: null,
  },
] satisfies readonly ManagementMember[];
