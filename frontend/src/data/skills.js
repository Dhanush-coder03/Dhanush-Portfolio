// =====================================================================
// "Tech Universe" genres.
// color: red | amber | blue | green | purple | cyan | pink
// primary: true marks one skill with a small PRIMARY flag.
// (The 'languages' id feeds the "Primary language" Top Pick.)
// =====================================================================

export const skillGenres = [
  {
    id: 'languages',
    name: 'Frontend',
    sub: 'Interfaces & the web platform',
    color: 'red',
    skills: [
      { name: 'JavaScript', abbr: 'JS', primary: true },
      { name: 'TypeScript', abbr: 'TS' },
      { name: 'React.js', abbr: 'RE' },
      { name: 'Next.js', abbr: 'NX' },
      { name: 'HTML5', abbr: 'HT' },
      { name: 'CSS3', abbr: 'CS' },
      { name: 'Tailwind CSS', abbr: 'TW' },
      { name: 'Material UI', abbr: 'MU' },
    ],
  },
  {
    id: 'mobile',
    name: 'Mobile',
    sub: 'Cross-platform apps',
    color: 'blue',
    skills: [
      { name: 'Flutter', abbr: 'FL' },
      { name: 'Dart', abbr: 'DT' },
    ],
  },
  {
    id: 'backend',
    name: 'Backend & APIs',
    sub: 'Server-side logic',
    color: 'green',
    skills: [
      { name: 'Node.js', abbr: 'NO' },
      { name: 'Express.js', abbr: 'EX' },
      { name: 'FastAPI', abbr: 'FA' },
      { name: 'REST APIs', abbr: 'API' },
      { name: 'FCM', abbr: 'FCM' },
    ],
  },
  {
    id: 'databases',
    name: 'Databases & Storage',
    sub: 'Storing things well',
    color: 'cyan',
    skills: [
      { name: 'MySQL', abbr: 'MY' },
      { name: 'PostgreSQL', abbr: 'PG' },
      { name: 'MongoDB', abbr: 'MG' },
      { name: 'Firebase', abbr: 'FB' },
      { name: 'Prisma', abbr: 'PR' },
      { name: 'ObjectBox', abbr: 'OB' },
      { name: 'SharedPreferences', abbr: 'SP' },
    ],
  },
  {
    id: 'architecture',
    name: 'State & Auth',
    sub: 'App architecture',
    color: 'purple',
    skills: [
      { name: 'Provider', abbr: 'PV' },
      { name: 'ChangeNotifier', abbr: 'CN' },
      { name: 'React Hooks', abbr: 'RH' },
      { name: 'Firebase Authentication', abbr: 'FA' },
      { name: 'Role-Based Access Control', abbr: 'RB' },
    ],
  },
  {
    id: 'tools',
    name: 'Deployment & Tools',
    sub: 'Shipping & workflow',
    color: 'amber',
    skills: [
      { name: 'Git', abbr: 'GT' },
      { name: 'GitHub', abbr: 'GH' },
      { name: 'VS Code', abbr: 'VS' },
      { name: 'Postman', abbr: 'PM' },
      { name: 'XAMPP', abbr: 'XP' },
      { name: 'Vercel', abbr: 'VC' },
      { name: 'Render', abbr: 'RD' },
      { name: 'PM2', abbr: 'P2' },
      { name: 'CWP', abbr: 'CW' },
      { name: 'SPanel', abbr: 'SP' },
    ],
  },
  {
    id: 'extras',
    name: 'AI & More',
    sub: 'Working smarter',
    color: 'pink',
    skills: [
      { name: 'ChatGPT', abbr: 'GP' },
      { name: 'Claude', abbr: 'CL' },
      { name: 'Codex', abbr: 'CX' },
      { name: 'Google Antigravity', abbr: 'AG' },
      { name: 'Technical SEO', abbr: 'SEO' },
      { name: 'Database Synchronization', abbr: 'DS' },
      { name: 'Performance Optimization', abbr: 'PO' },
    ],
  },
];
