// Retained draft content; programme details require institute confirmation.
type ProgrammeContent = {
  shortDescription: string;
  intendedFor: string;
  academicLevel: string;
  focus: string;
  learningOutcomes: string[];
  curriculumNote: string;
  curriculumAreas: string[];
  entryRequirements: string;
  importantInfo: string[];
  faqs: { question: string; answer: string }[];
};

export const programmeContentDraft: Record<string, ProgrammeContent> = {
  basic: {
    shortDescription:
      "The Basic Programme introduces learners to the foundations of natural medicine study and the wider context of health, wellness, and practitioner development.",
    intendedFor:
      "Suitable for learners beginning their study in natural medicine or preparing for more structured progression in the field.",
    academicLevel: "Foundation study",
    focus: "Natural medicine foundations and introductory learning",
    learningOutcomes: [
      "Develop a clear understanding of core natural medicine concepts.",
      "Recognise the relationship between health education, practitioner development, and natural medicine practice.",
      "Build confidence in studying natural medicine and healthcare-related learning environments.",
    ],
    curriculumNote:
      "Detailed curriculum details are awaiting Green Centre institutional confirmation. The areas below reflect broad learning themes consistent with Green Centre's public information and are not presented as an approved final syllabus.",
    curriculumAreas: [
      "Proposed academic area – subject to Green Centre Institute approval: foundational natural medicine concepts",
      "Proposed academic area – subject to Green Centre Institute approval: health and wellness awareness",
      "Proposed academic area – subject to Green Centre Institute approval: study skills and professional learning foundations",
      "Proposed academic area – subject to Green Centre Institute approval: introductory research and critical reading",
    ],
    entryRequirements:
      "Entry requirements are subject to confirmation by the Institute. Please contact Green Centre for the current admission guidance.",
    importantInfo: [
      "The Basic Programme is an alternative pathway and not a universal prerequisite for every Diploma applicant.",
      "Programme-specific admission details remain subject to formal institutional confirmation.",
      "Prospective students should contact Green Centre for current guidance before applying.",
    ],
    faqs: [
      {
        question: "Who is this programme for?",
        answer:
          "The programme is intended for learners beginning their study in natural medicine and related health education. This description is general and the final target learner profile remains subject to institute confirmation.",
      },
      {
        question: "Is this a required step before the Diploma?",
        answer:
          "No. The Institute has confirmed that the Basic qualification is an alternative route to Diploma eligibility and is not a compulsory prerequisite for every Diploma applicant.",
      },
      {
        question: "What will students learn?",
        answer:
          "Students are expected to build foundational understanding of natural medicine principles, wellness and health education, and the broader professional context of natural medicine learning. Detailed curriculum details remain under institutional confirmation.",
      },
    ],
  },
  diploma: {
    shortDescription:
      "The Diploma Programme supports structured natural medicine learning, practical awareness, and professional development for learners seeking a more substantial academic pathway.",
    intendedFor:
      "Intended for students who want a stronger natural medicine education foundation and a clearer pathway into professional or further education in the field.",
    academicLevel: "Diploma-level study",
    focus: "Natural medicine education, practical learning, and professional development",
    learningOutcomes: [
      "Strengthen knowledge of natural medicine principles and their wider healthcare context.",
      "Develop practical understanding and critical awareness of natural medicine learning approaches.",
      "Prepare learners for deeper academic study or structured professional practice.",
    ],
    curriculumNote:
      "Green Centre has not published a finalised detailed Diploma curriculum. The areas below reflect approved institutional themes and are presented as proposed academic areas pending final confirmation.",
    curriculumAreas: [
      "Proposed academic area – subject to Green Centre Institute approval: natural medicine theory and practice",
      "Proposed academic area – subject to Green Centre Institute approval: health education and patient-centred awareness",
      "Proposed academic area – subject to Green Centre Institute approval: professional development and communication",
      "Proposed academic area – subject to Green Centre Institute approval: applied learning and research awareness",
    ],
    entryRequirements:
      "Entry requirements are subject to confirmation by the Institute. Please contact Green Centre for the current admission guidance.",
    importantInfo: [
      "Applicants should confirm the current entry guidance with Green Centre before making an application.",
      "Detailed curriculum, fees, and programme duration remain subject to formal confirmation.",
      "The Diploma Programme presentation is intended to be clear and informative while awaiting final institutional approval.",
    ],
    faqs: [
      {
        question: "What makes this programme different from the Basic Programme?",
        answer:
          "The Diploma Programme is intended to provide a more structured and deeper level of study, with a stronger emphasis on learning, professional development, and natural medicine practice foundations. Final curriculum details remain subject to confirmation.",
      },
      {
        question: "Are entry requirements confirmed?",
        answer:
          "Not yet. Green Centre has not published final entry requirements for the individual programme, so applicants should contact the Institute for current guidance.",
      },
      {
        question: "Will the final curriculum be published online?",
        answer:
          "The detailed curriculum is not yet published in an approved form. When Green Centre confirms the final academic structure, it should be reflected here.",
      },
    ],
  },
  bsc: {
    shortDescription:
      "The BSc Degree Programme is positioned as a degree-level pathway that combines natural medicine knowledge with broader academic, scientific, and research-oriented learning.",
    intendedFor:
      "Intended for learners seeking a higher-level natural medicine education pathway with a stronger academic and professional foundation.",
    academicLevel: "Degree-level study",
    focus: "Natural medicine, scientific learning, and research readiness",
    learningOutcomes: [
      "Develop a more advanced understanding of natural medicine and healthcare-related academic inquiry.",
      "Strengthen analytical and reflective capacity in natural medicine learning.",
      "Prepare graduates for further learning, professional development, or advanced study.",
    ],
    curriculumNote:
      "A detailed Green Centre BSc curriculum has not yet been formally published. The areas below are proposed academic themes, subject to Green Centre Institute approval and future academic validation.",
    curriculumAreas: [
      "Proposed academic area – subject to Green Centre Institute approval: natural medicine and health sciences",
      "Proposed academic area – subject to Green Centre Institute approval: research methods and critical inquiry",
      "Proposed academic area – subject to Green Centre Institute approval: health education and practitioner knowledge",
      "Proposed academic area – subject to Green Centre Institute approval: applied learning and scientific reasoning",
    ],
    entryRequirements:
      "Entry requirements are subject to confirmation by the Institute. Please contact Green Centre for the current admission guidance.",
    importantInfo: [
      "Degree-level programme details, including entry requirements and duration, remain subject to institutional confirmation.",
      "This page is designed to present the programme clearly without inventing an approved syllabus.",
      "Applicants should contact Green Centre for the latest admission requirements and academic guidance.",
    ],
    faqs: [
      {
        question: "What does a degree-level natural medicine programme involve?",
        answer:
          "At a degree level, the programme is expected to include a stronger academic and research-oriented foundation in natural medicine learning, health knowledge, and professional preparation. Final curriculum details remain subject to Green Centre confirmation.",
      },
      {
        question: "Are the entry criteria published?",
        answer:
          "No. The Institute has not yet published final official entry requirements for the BSc programme, so applicants should contact Green Centre for current guidance.",
      },
      {
        question: "Will there be a research component?",
        answer:
          "Research and scientific learning are likely to be relevant themes at degree level, but any final research requirements must be confirmed by the Institute before they are considered official.",
      },
    ],
  },
  masters: {
    shortDescription:
      "The Master's Programme is intended for advanced academic study in natural medicine, research engagement, and professional specialisation within the Institute's wider educational mission.",
    intendedFor:
      "Designed for graduates and professionals seeking a more advanced and research-aware approach to natural medicine learning and healthcare development.",
    academicLevel: "Postgraduate study",
    focus: "Advanced natural medicine learning, research, and professional development",
    learningOutcomes: [
      "Advance understanding of natural medicine through deeper academic study and professional reflection.",
      "Develop analytical capacity and informed engagement with health and research-related questions.",
      "Prepare for leadership, teaching, or specialist practice within natural medicine and related fields.",
    ],
    curriculumNote:
      "No final Green Centre Master's curriculum has been published. The academic themes below are presented as proposed areas pending authorised institutional approval and final programme design.",
    curriculumAreas: [
      "Proposed academic area – subject to Green Centre Institute approval: advanced natural medicine theory and practice",
      "Proposed academic area – subject to Green Centre Institute approval: research methods and academic inquiry",
      "Proposed academic area – subject to Green Centre Institute approval: policy, health education, and professional practice",
      "Proposed academic area – subject to Green Centre Institute approval: specialist study and reflective professional development",
    ],
    entryRequirements:
      "Entry requirements are subject to confirmation by the Institute. Please contact Green Centre for the current admission guidance.",
    importantInfo: [
      "Applicants should confirm the final Master's admission requirements before applying.",
      "No thesis, dissertation, supervision, or credit structure has been officially confirmed as part of the published programme information.",
      "Programme design remains subject to institutional approval and any official publication by Green Centre.",
    ],
    faqs: [
      {
        question: "Is this programme research-focused?",
        answer:
          "The Master's level is expected to include a stronger emphasis on advanced study and research engagement, but any final research structure or requirements must be confirmed by the Institute before they are treated as official.",
      },
      {
        question: "What are the admission requirements?",
        answer:
          "Final admissions requirements have not yet been published for the individual programme. Prospective students should contact Green Centre for current guidance.",
      },
      {
        question: "Does the programme include a dissertation or thesis?",
        answer:
          "This is not confirmed in the published Green Centre information and should not be treated as an official programme requirement until the Institute confirms it.",
      },
    ],
  },
  doctorate: {
    shortDescription:
      "The Doctorate Programme is intended for advanced scholarly research and original contribution within the natural medicine and health-oriented academic field.",
    intendedFor:
      "Intended for academically prepared candidates seeking doctoral-level study, research, and scholarly engagement in natural medicine and related areas.",
    academicLevel: "Doctoral study",
    focus: "Research, inquiry, and original academic contribution",
    learningOutcomes: [
      "Develop the ability to pursue rigorous research and original inquiry in natural medicine and related fields.",
      "Strengthen scholarly capability in health-oriented academic investigations.",
      "Prepare for independent research leadership and advanced professional contribution.",
    ],
    curriculumNote:
      "Green Centre has not published final doctoral curriculum details, supervision arrangements, or assessment requirements. The areas below are proposed academic themes only and are presented as such.",
    curriculumAreas: [
      "Proposed academic area – subject to Green Centre Institute approval: advanced research design and inquiry",
      "Proposed academic area – subject to Green Centre Institute approval: scholarly writing and critical literature review",
      "Proposed academic area – subject to Green Centre Institute approval: theory and evidence in natural medicine research",
      "Proposed academic area – subject to Green Centre Institute approval: original contribution and thesis development",
    ],
    entryRequirements:
      "Entry requirements are subject to confirmation by the Institute. Please contact Green Centre for the current admission guidance.",
    importantInfo: [
      "No official doctoral supervision, credit structure, or thesis requirement has been confirmed in public institutional materials.",
      "Applicants should contact Green Centre for the latest guidance before preparing an application.",
      "The Doctorate page is structured to be professional and clear without suggesting an unconfirmed academic framework.",
    ],
    faqs: [
      {
        question: "What does doctoral study here involve?",
        answer:
          "Doctoral study is expected to centre on advanced research and original academic contribution. However, the exact supervision, thesis, and assessment structure remains subject to Green Centre confirmation.",
      },
      {
        question: "Are admission requirements available?",
        answer:
          "Not yet. The Institute has not published final doctoral admission requirements in a verified public form, so prospective applicants should contact Green Centre for current guidance.",
      },
      {
        question: "Is a thesis or dissertation requirement confirmed?",
        answer:
          "No final requirement has been confirmed in the public documentation reviewed. This should not be treated as an official policy until the Institute confirms it.",
      },
    ],
  },
};

