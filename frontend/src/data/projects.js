// =====================================================================
// "Originals": featured projects organised into three collections.
// collection: 'professional' | 'freelance' | 'more'
// theme: red | amber | blue | green | purple
// art:   shield | card | nodes | grid  (faint line-art backdrop)
// tech names should match skill names in skills.js to link them.
// link = "View Project" button, repo = "GitHub" button (hidden when '').
// =====================================================================

export const ORIGINAL_COLLECTIONS = [
  { id: 'professional', title: 'Professional Projects', eyebrow: 'Section A · Selected Work' },
  { id: 'freelance', title: 'Freelance Projects', eyebrow: 'Section B · Client Delivery' },
  { id: 'more', title: 'More Originals', eyebrow: 'Section C · Modules & Mobile' },
];

export const projects = [
  {
    id: 'data-marketplace',
    collection: 'professional',
    title: 'SDB – National Data Marketplace',
    badge: 'Government Project',
    subtitle: 'Ministry & Agency Data Sharing',
    category: ['Government Project', 'Ministry & Agency Data Sharing'],
    year: '2025–2026',
    description:
      'I worked on a platform where Social Development Bank departments and government ministries can discover datasets, request access and track approvals.',
    expandedDescription:
      'I helped build configurable approval workflows and role-based access. A reviewer can request changes, and the revised request returns to the same approval stage. I also worked on dataset discovery through Informatica IDMC, subscription requests and status notifications.',
    tech: ['Next.js', 'React.js', 'Node.js', 'Express.js', 'PostgreSQL', 'REST APIs', 'Informatica IDMC'],
    link: '',
    repo: '',
    theme: 'purple',
    art: 'nodes',
  },
  {
    id: 'multi-vendor-platform',
    collection: 'professional',
    title: 'Multi-Vendor Business Platform',
    badge: 'Project Lead',
    subtitle: 'Circuitpoint',
    category: ['Project Lead', 'Circuitpoint', 'Full Stack'],
    year: '2026–Present',
    roles: [
      'Project Lead — E-Commerce & Job Portal',
      'Backend Contributor — Billing, Business Setup, Authentication & Supplier Management',
    ],
    description:
      'I lead development of the online store and recruitment portal for a platform that businesses use to sell products and hire staff.',
    expandedDescription: '',
    expandedBullets: [
      'E-commerce — I led work on catalogue search, product filters, customer enquiries and order tracking. I also worked on synchronising product data across stores and improving technical SEO.',
      'Recruitment — I led the hiring workflow from job posting and shortlisting through interview scheduling, offers and hiring.',
      'Shared services — I contributed to backend APIs for billing, business and store setup, login and supplier records.',
    ],
    tech: ['React.js', 'TypeScript', 'Node.js', 'MySQL', 'REST APIs'],
    link: '',
    repo: '',
    theme: 'purple',
    art: 'nodes',
  },
  {
    id: 'knxt-logistics',
    collection: 'professional',
    title: 'KNXT – Enterprise Logistics Management',
    badge: 'Logistics & Accounting',
    subtitle: 'Enterprise Application',
    category: ['Logistics & Accounting', 'Enterprise Application'],
    year: '2026',
    description:
      'I developed accounting and billing interfaces that link invoices to logistics jobs and help users correct voucher entries before saving.',
    expandedDescription:
      'I built editable ledger rows, checked duplicate invoice numbers within a job and excluded the invoice being edited. I added checks for paired SGST and CGST entries and consistent IGST rates across multiple rows. Project backend uses Node.js, Prisma and PostgreSQL.',
    tech: ['React.js', 'Next.js', 'Material UI', 'REST APIs'],
    link: 'https://www.k-nxt.com/',
    repo: '',
    theme: 'blue',
    art: 'grid',
  },
  {
    id: 'rafi-finance',
    collection: 'freelance',
    title: 'Rafi Finance – Finance Management System',
    badge: 'Freelance',
    roles: ['Independent Full-Stack Developer'],
    category: ['Freelance', 'Finance', 'Full Stack'],
    year: '2026',
    description:
      'I built a lending application for a client to manage borrower and guarantor verification, loan approvals, disbursements and repayments.',
    expandedDescription:
      'I implemented EMI calculations, repayment tracking, late fees, capital ledger entries and profit and loss reports.',
    tech: ['React.js', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB'],
    link: 'https://rafi-finance.onrender.com/',
    repo: 'https://github.com/Dhanush-coder03/Rafi-Finance',
    theme: 'red',
    art: 'shield',
  },
  {
    id: 'candy-crafts',
    collection: 'freelance',
    title: 'Candy Crafts – E-Commerce Platform',
    badge: 'Freelance',
    roles: ['Independent Full-Stack Developer'],
    category: ['Freelance', 'E-Commerce', 'Full Stack'],
    year: '2026',
    description:
      'I built and deployed an online store for a handmade crafts business. Shoppers can browse collections, save favourites and send product enquiries.',
    expandedDescription:
      'I created an admin dashboard for products, categories and orders, integrated email notifications and handled technical SEO and deployment.',
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'Nodemailer', 'Vercel'],
    link: 'https://candycrafts-rrhp.vercel.app/',
    repo: 'https://github.com/Dhanush-coder03/Candycrafts-',
    theme: 'amber',
    art: 'card',
  },
  {
    id: 'electronics-store',
    collection: 'more',
    parentId: 'multi-vendor-platform',
    title: 'Electronics E-Commerce Platform',
    badge: 'Multi-Vendor Module',
    roles: ['Project Lead'],
    category: ['Multi-Vendor Module', 'E-Commerce', 'Full Stack'],
    year: '2026',
    description:
      'I led development of the electronics storefront, including product search and filtering, customer enquiries, order tracking, catalogue synchronisation and technical SEO.',
    tech: ['React.js', 'Node.js', 'TypeScript', 'MySQL', 'Technical SEO'],
    link: '',
    repo: '',
    theme: 'green',
    art: 'card',
  },
  {
    id: 'job-portal',
    collection: 'more',
    parentId: 'multi-vendor-platform',
    title: 'Job Portal Management System',
    badge: 'Multi-Vendor Module',
    roles: ['Project Lead'],
    category: ['Multi-Vendor Module', 'Recruitment', 'Enterprise'],
    year: '2026',
    description:
      'I led development of a recruitment portal that helps businesses post jobs, shortlist applicants, schedule interviews, issue offers and track candidates through hiring.',
    tech: ['React.js', 'Node.js', 'TypeScript', 'MySQL'],
    link: '',
    repo: '',
    theme: 'blue',
    art: 'grid',
  },
  {
    id: 'school-bus-tracking',
    collection: 'more',
    title: 'School Bus Tracking App',
    badge: 'GotoZ · Mobile',
    category: ['GotoZ', 'Mobile', 'Live Tracking'],
    year: '2025–2026',
    description:
      'A Flutter mobile app at GotoZ that helps parents follow school transport with live location tracking, trip updates, student status and notifications.',
    tech: ['Flutter', 'Dart', 'Firebase', 'FCM'],
    link: '',
    repo: '',
    theme: 'amber',
    art: 'nodes',
  },
  {
    id: 'helping-hands',
    collection: 'more',
    title: 'Helping Hands',
    badge: 'Flutter Project',
    category: ['Social Impact', 'Flutter', 'Mobile'],
    year: '2025',
    description:
      'A Flutter community app that connects people with assistance through location-based features and centralised administration.',
    tech: ['Flutter', 'Dart'],
    link: '',
    repo: 'https://github.com/Dhanush-coder03/Helping-Hands',
    theme: 'red',
    art: 'shield',
  },
];
