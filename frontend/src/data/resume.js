// =====================================================================
// Resume. Empty arrays hide their section (e.g. no certifications = no
// "Certified" strip, no achievements = no "Top Moments" cards).
// =====================================================================

export const education = [
  {
    institution: 'KG College of Arts and Science, Coimbatore',
    detail: 'Bachelor of Science: Information Technology',
    dates: '2020 – 2023',
    score: '', // e.g. 'CGPA 8.0'. Also shown as a stat when set
  },
];

// Most recent first (the first entry also becomes the "On the job" Top Pick)
export const experience = [
  {
    company: 'Circuitpoint',
    role: 'Web Developer',
    dates: 'May 2026 – Present',
    location: 'Neelambur, Coimbatore',
    bullets: [
      'Lead development of the e-commerce and job portal modules for a multi-vendor business platform.',
      'Contribute to backend APIs for business setup, user authentication, billing and supplier management.',
    ],
  },
  {
    company: 'GotoZ Techno Solutions Private Limited',
    role: 'Mobile and Web Full Stack Developer',
    dates: 'Oct 2025 – May 2026',
    location: 'Erode',
    bullets: [
      'Contributed to SDB National Data Marketplace: configurable approval workflows, role-based access, Informatica IDMC dataset discovery and notifications.',
      'Built KNXT enterprise logistics accounting and billing interfaces with editable ledger rows, duplicate invoice checks and SGST/CGST/IGST validation.',
      'Maintained the Flutter school parent app with live bus tracking, trip updates and notifications.',
    ],
  },
  {
    company: 'Glacier Technologies',
    role: 'Mobile App Developer Intern',
    dates: 'Jun 2025 – Sep 2025',
    location: 'Coimbatore',
    bullets: [
      'Built Flutter product screens, cart features and reusable UI widgets.',
      'Integrated REST APIs, Firebase Authentication and Provider state management.',
    ],
  },
  {
    company: 'CAMS',
    role: 'Executive – Mutual Fund Operations',
    dates: 'Nov 2023 – Jun 2025',
    location: 'Coimbatore',
    bullets: [
      'Checked mutual fund records for accuracy and compliance, and prepared financial reports.',
    ],
  },
];

// Achievements: shown as gold "Top Moments" cards and in the resume.
// kicker = small gold label between the laurels.
export const achievements = []; // TODO: add real achievements (awards, cricket titles, milestones)

// Certifications: compact "Certified · N credentials" rail.
// skills = which skill tiles this certificate links to in Tech Universe.
export const certifications = []; // TODO: add real certificates (issuer, title, url)
