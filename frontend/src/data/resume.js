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
      'Develop responsive web applications with React.js and REST APIs with Node.js and TypeScript.',
      'Build recruitment and job management workflows, and e-commerce product and order management.',
      'Manage MySQL databases and data synchronisation; implement technical SEO and performance optimisation.',
      'Handle production deployment and live issues.',
    ],
  },
  {
    company: 'Gotoz',
    role: 'Mobile and Web Full Stack Developer',
    dates: 'Oct 2025 – May 2026',
    bullets: [
      'Built Flutter applications and React.js / Next.js web apps.',
      'Built the Accounts, Billing and Voucher modules of the KNXT logistics platform, with GST validation and duplicate-invoice checks.',
      'Contributed to SDB’s National Data Marketplace: approval workflows, role-based access and IDMC integration.',
      'Developed backend APIs and database integrations for business workflows.',
      'Handled application debugging and deployment.',
    ],
  },
  {
    company: 'Glacier Technologies, Coimbatore',
    role: 'Flutter Developer Intern',
    dates: 'Jun 2025 – Sep 2025',
    bullets: [
      'Built cross-platform mobile apps with responsive UI.',
      'Integrated REST APIs, Firebase authentication and local storage.',
      'Managed app state with Provider.',
    ],
  },
  {
    company: 'CAMS – Computer Age Management Services',
    role: 'Executive',
    dates: 'Nov 2023 – Jun 2025',
    bullets: [
      'Processed and validated mutual fund data with a focus on accuracy and quality.',
      'Prepared financial reports and documentation; verified business operations and compliance.',
    ],
  },
];

// Achievements: shown as gold "Top Moments" cards and in the resume.
// kicker = small gold label between the laurels.
export const achievements = []; // TODO: add real achievements (awards, cricket titles, milestones)

// Certifications: compact "Certified · N credentials" rail.
// skills = which skill tiles this certificate links to in Tech Universe.
export const certifications = []; // TODO: add real certificates (issuer, title, url)
