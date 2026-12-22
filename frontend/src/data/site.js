// Site structure: profiles, navigation and the "Continue Exploring" episodes.
// This is layout config, not personal data, so it rarely needs editing.

// Section ids in default ("full series") order
export const SECTION_IDS = ['resume', 'moments', 'skills', 'originals', 'about', 'origin', 'journey', 'strengths', 'beyond', 'goals', 'toppicks'];

// more: true = only in the menu (button on desktop, drawer on mobile)
export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'Meet the Character' },
  { id: 'origin', label: 'Origin Story', more: true },
  { id: 'journey', label: 'My Journey' },
  { id: 'skills', label: 'Tech Universe' },
  { id: 'originals', label: 'My Originals' },
  { id: 'strengths', label: 'My Strengths', more: true },
  { id: 'moments', label: 'Milestones', more: true },
  { id: 'beyond', label: 'Beyond the Code' },
  { id: 'goals', label: 'Next Season', more: true },
  { id: 'resume', label: 'My Resume' },
  { id: 'toppicks', label: 'Top Picks', more: true },
];

// "Who's watching?" profiles. `order` = what plays first for that visitor.
// Content is identical for everyone; only the order changes.
export const profiles = [
  {
    id: 'me',
    kind: 'portrait',
    badge: 'MAIN',
    caption: 'The full series, in order',
    order: SECTION_IDS,
  },
  {
    id: 'recruiter',
    name: 'Recruiter',
    kind: 'letter',
    glyph: 'R',
    caption: 'Resume, achievements & skills first',
    order: ['resume', 'moments', 'skills', 'originals', 'strengths', 'journey', 'origin', 'about', 'goals', 'beyond', 'toppicks'],
  },
  {
    id: 'developer',
    name: 'Developer',
    kind: 'code',
    glyph: '</>',
    caption: 'Projects, stack & GitHub first',
    order: ['originals', 'skills', 'resume', 'toppicks', 'moments', 'strengths', 'journey', 'origin', 'about', 'beyond', 'goals'],
  },
  {
    id: 'creative',
    name: 'Creative',
    kind: 'sparkle',
    caption: 'The story, visuals & personality first',
    order: ['about', 'origin', 'journey', 'beyond', 'goals', 'originals', 'toppicks', 'skills', 'strengths', 'moments', 'resume'],
  },
];

// Continue Exploring cards: one per section
export const episodes = [
  { section: 'resume', title: 'The Full Story', description: 'Experience, skills and selected projects.', glyph: 'CV', color: 'purple' },
  { section: 'moments', title: 'Milestones', description: 'Top moments & credentials.', glyph: '★', color: 'red' },
  { section: 'skills', title: 'Tech Universe', description: 'The stack, by genre.', glyph: '{ }', color: 'blue' },
  { section: 'originals', title: 'My Originals', description: 'Projects I designed & built.', glyph: '</>', color: 'red' },
  { section: 'about', title: 'Meet the Character', description: 'The person behind the code.', glyph: '?', color: 'green' },
  { section: 'origin', title: 'Origin Story', description: 'From data to code.', glyph: '01', color: 'blue' },
  { section: 'journey', title: 'My Journey', description: 'Seasons & episodes so far.', glyph: 'S', color: 'amber' },
  { section: 'strengths', title: 'My Strengths', description: 'What I bring to the team.', glyph: '+', color: 'green' },
  { section: 'beyond', title: 'Beyond the Code', description: 'Cricket, the other side.', glyph: '6', color: 'red' },
  { section: 'goals', title: 'Next Season', description: 'Dreams & goals ahead.', glyph: '→', color: 'amber' },
  { section: 'toppicks', title: 'Top Picks', description: 'The top 10 from the series.', glyph: '10', color: 'purple' },
];
