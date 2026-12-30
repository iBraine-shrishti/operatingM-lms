// Initial student profile prefill + professional editable dummy resume data

export const formatUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export const DEFAULT_SECTION_ORDERS = {
  "modern-executive": [
    "summary",
    "experience",
    "skills",
    "education",
    "projects",
    "certifications",
    "languages",
  ],
  "creative-marketer": [
    "summary",
    "experience",
    "projects",
    "skills",
    "education",
    "certifications",
  ],
  "minimalist-tech": [
    "summary",
    "experience",
    "projects",
    "skills",
    "education",
    "certifications",
  ],
  "classic-ats": [
    "summary",
    "skills",
    "experience",
    "projects",
    "education",
    "certifications",
    "languages",
  ],
  "dual-arch-creative": [
    "summary",
    "projects",
    "experience",
    "skillsSummary",
    "expertise",
    "education",
  ],
};

export const createInitialResumeData = (currentUser, crmProfile, crmBatch, crmCertificates = []) => {
  const studentName =
    currentUser?.name ||
    currentUser?.fullName ||
    crmProfile?.name ||
    crmProfile?.fullName ||
    "";

  const studentEmail =
    currentUser?.email ||
    crmProfile?.email ||
    "";

  const studentPhone =
    currentUser?.phone ||
    crmProfile?.phone ||
    crmProfile?.mobile ||
    "";

  const studentBranch =
    crmProfile?.branch ||
    crmBatch?.branch ||
    "Mumbai, India";

  const batchCourseName =
    crmBatch?.courseName ||
    crmProfile?.course ||
    "Diploma in Advanced Digital Marketing & AI Strategy";

  // Fetch avatar from backend/CRM/localStorage or fallback to sample portrait
  const backendAvatar =
    currentUser?.avatar ||
    crmProfile?.photo ||
    crmProfile?.avatar ||
    localStorage.getItem("om_lms_student_avatar") ||
    null;

  // Only include real certificates from student CRM record (never invent fake certs)
  const defaultCerts = (crmCertificates && crmCertificates.length > 0)
    ? crmCertificates.map((cert, index) => ({
        id: `cert-${index}`,
        name: cert.title || cert.name || "",
        issuer: cert.issuer || "Operating Media",
        year: cert.issueDate ? new Date(cert.issueDate).getFullYear().toString() : "",
        url: cert.verificationUrl || cert.url || cert.certificateUrl || "",
      })).filter((c) => c.name)
    : [];

  return {
    personalInfo: {
      fullName: studentName,
      jobTitle: "",
      photo: backendAvatar,
      email: studentEmail,
      phone: studentPhone,
      location: studentBranch,
      linkedin: "",
      portfolio: "",
      github: "",
    },
    summary: "",
    experiences: [],
    education: batchCourseName
      ? [
          {
            id: "edu-1",
            degree: batchCourseName,
            institution: "Operating Media • Digital Career Academy",
            location: studentBranch || "",
            year: "",
            score: "",
            details: "",
          },
        ]
      : [],
    skills: {
      paidAds: [],
      seoContent: [],
      analyticsTools: [],
      coreMarketing: [],
    },
    skillsSummary: [],
    expertiseList: [],
    projects: [],
    certifications: defaultCerts,
    languages: [],
    skillsSummaryText: "",
    pageMode: "auto",
    hiddenSections: {},
    sectionOrders: { ...DEFAULT_SECTION_ORDERS },
    showSpecializationBadge: true,
    showExpertiseColHeaders: false,
    expertiseGridCols: 2,
    footerInfo: {
      fullName: studentName,
      jobTitle: "",
      companyLocation: studentBranch || "",
      showLogo: true,
      showPageNumber: true,
    },
    sectionHeadings: {
      eyebrow: "Creative & Growth Strategist",
      summary: "About Me",
      experience: "Work Experience",
      skills: "Skills Summary",
      education: "Education",
      projects: "Key Projects & Case Studies",
      certifications: "Certifications & Badges",
      expertise: "Expertise",
      expertiseCol1: "Core Competencies",
      expertiseCol2: "Tools & Platforms",
      expertiseCol3: "Execution",
      languages: "Languages",
      contact: "Contact Details",
      specializationTitle: "Specialization",
      specializationValue: "Digital Acquisition & Growth",
      skillCat1: "Paid Acquisition & Ads",
      skillCat2: "SEO & Content Architecture",
      skillCat3: "Analytics & MarTech Tools",
    },
  };
};

export const TEMPLATES_CONFIG = [
  {
    id: "modern-executive",
    name: "Modern Executive",
    tagline: "2-Column Sidebar • Photo Badge & Corporate Layout",
    badge: "Photo Ready",
    thumbnailColor: "#003873",
  },
  {
    id: "creative-marketer",
    name: "Creative Marketer",
    tagline: "Dynamic Accent Header • Portfolio Cards & Photo",
    badge: "Photo Ready",
    thumbnailColor: "#7c3aed",
  },
  {
    id: "minimalist-tech",
    name: "Minimalist Tech",
    tagline: "Clean Header Banner • Metric & Skill Centered",
    badge: "High ATS Score",
    thumbnailColor: "#065f46",
  },
  {
    id: "classic-ats",
    name: "Classic ATS Standard",
    tagline: "Single-Column Timeless Format • MNC & Scanner Optimized",
    badge: "Corporate Standard",
    thumbnailColor: "#1e293b",
  },
];
