// =====================================================================
// "Originals": featured projects.
// theme: red | amber | blue | green | purple
// art:   shield | card | nodes | grid  (faint line-art backdrop)
// tech names should match skill names in skills.js to link them.
// link = "View Project" button, repo = "GitHub" button (hidden when '').
// =====================================================================

export const projects = [
  {
    id: 'rafi-finance',
    title: 'Rafi Finance',
    category: ['Finance', 'Full Stack', 'Freelance'],
    year: '2026',
    description:
      'A finance management platform for customer verification, loan applications, capital investments, EMI collections, penalties and profitability, all in one digital system.',
    tech: ['React.js', 'TypeScript', 'Node.js', 'MongoDB'],
    link: 'https://rafi-finance.onrender.com/',
    repo: 'https://github.com/Dhanush-coder03/Rafi-Finance',
    theme: 'red',
    art: 'shield',
  },
  {
    id: 'candy-crafts',
    title: 'Candy Crafts',
    category: ['E-Commerce', 'Full Stack', 'Freelance'],
    year: '2026',
    description:
      'A full-stack handmade crafts store with product collections, category management, wishlists, customer enquiries, order management and an admin dashboard.',
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'Nodemailer', 'Vercel'],
    link: 'https://candycrafts-rrhp.vercel.app/',
    repo: 'https://github.com/Dhanush-coder03/Candycrafts-',
    theme: 'amber',
    art: 'card',
  },
  {
    id: 'multi-vendor-platform',
    title: 'Multi-Vendor Business Platform',
    category: ['Multi-Vendor Platform', 'Full Stack', 'Circuitpoint'],
    year: '2026',
    roles: [
      'Project Lead — E-Commerce & Job Portal',
      'Backend Contributor — Business Setup, Authentication, Billing & Supplier Management',
    ],
    description:
      'I led development of the e-commerce and job portal modules for a multi-vendor platform at Circuitpoint. Businesses use the platform to sell products and recruit staff. I also contributed to the backend APIs for business setup, user authentication, billing and supplier management.',
    expandedDescription:
      'The platform lets businesses set up their stores, manage product catalogues and orders, and hire staff. My work covered two areas. I led the development of the storefront and recruitment modules, and I contributed to the backend services that support business operations.',
    expandedBullets: [
      'E-commerce. I led development of product search, catalogue filters, customer enquiries and order tracking. I also worked on synchronising product data across stores and improving technical SEO.',
      'Job portal. I led development of the hiring workflow, from posting vacancies and reviewing applications to scheduling interviews, extending offers and recording hiring decisions.',
      'Business services. I contributed to the backend APIs that handle business and store setup, account login, billing and supplier records.',
    ],
    tech: ['React.js', 'Node.js', 'TypeScript', 'MySQL', 'REST APIs'],
    link: '',
    repo: '',
    theme: 'purple',
    art: 'nodes',
  },
  {
    id: 'electronics-store',
    title: 'Electronics E-Commerce Platform',
    category: ['Multi-Vendor Platform Module', 'E-Commerce', 'Full Stack'],
    year: '2026',
    roles: ['Project Lead'],
    description:
      'I led development of the electronics storefront, including product search and filtering, customer enquiries, order tracking, catalogue synchronisation and technical SEO.',
    tech: ['React.js', 'Node.js', 'TypeScript', 'MySQL', 'Technical SEO'],
    link: '', // TODO: live website URL
    repo: '',
    theme: 'green',
    art: 'card',
  },
  {
    id: 'job-portal',
    title: 'Job Portal Management System',
    category: ['Multi-Vendor Platform Module', 'Recruitment', 'Enterprise'],
    year: '2026',
    roles: ['Project Lead'],
    description:
      'I led development of a recruitment portal that helps businesses post jobs, shortlist applicants, schedule interviews, issue offers and track candidates through hiring.',
    tech: ['React.js', 'Node.js', 'TypeScript', 'MySQL'],
    link: '',
    repo: '',
    theme: 'blue',
    art: 'grid',
  },
  {
    id: 'knxt-logistics',
    title: 'KNXT: Enterprise Logistics Management',
    category: ['Logistics', 'Accounting', 'Enterprise'],
    year: '2026',
    description:
      'Built the Accounts, Billing and Financial Voucher modules of an enterprise logistics platform: dynamic vouchers, SGST/CGST/IGST validation, ledger management, duplicate-invoice detection and business-rule checks that block inconsistent financial entries.',
    tech: ['React.js', 'Next.js', 'Material UI', 'Node.js', 'PostgreSQL', 'Prisma', 'REST APIs'],
    link: 'https://www.k-nxt.com/',
    repo: '',
    theme: 'blue',
    art: 'grid',
  },
  {
    id: 'data-marketplace',
    title: 'SDB: National Data Marketplace',
    category: ['Government', 'Data Governance', 'Enterprise'],
    year: '2025–2026',
    description:
      'A ministry-level data-sharing platform for the Social Development Bank: dataset discovery, access requests and subscriptions through configurable multi-level approval workflows, role-based access control, Informatica IDMC integration and automated notifications.',
    tech: ['Next.js', 'React.js', 'Node.js', 'Express.js', 'PostgreSQL', 'REST APIs', 'Role-Based Access Control'],
    link: '',
    repo: '',
    theme: 'purple',
    art: 'nodes',
  },
  {
    id: 'school-bus-tracking',
    title: 'School Bus Tracking App',
    category: ['Mobile', 'Education', 'Live Tracking'],
    year: '2025–2026',
    description:
      'A mobile app that helps parents follow school transport with live location tracking, trip updates, student status and notifications.',
    tech: ['Flutter', 'Dart', 'Firebase', 'FCM'],
    link: '',
    repo: '',
    theme: 'amber',
    art: 'nodes',
  },
  {
    id: 'helping-hands',
    title: 'Helping Hands',
    category: ['Social Impact', 'Mobile'],
    year: '2025',
    description:
      'A community app that connects people with assistance through location-based features and centralised administration.',
    tech: ['Flutter', 'Dart'],
    link: '',
    repo: 'https://github.com/Dhanush-coder03/Helping-Hands',
    theme: 'red',
    art: 'shield',
  },
];
