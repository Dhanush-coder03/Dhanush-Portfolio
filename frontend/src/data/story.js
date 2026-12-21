// =====================================================================
// The personal chapters: Origin Story, My Strengths, Beyond the Code and
// Next Season. These live only in this file (not in the admin panel);
// edit the text here and rebuild. An empty value hides its section.
// =====================================================================

export const story = {
  // "Origin Story": education and the move from finance into software
  origin: {
    headline: 'From processing data to building the systems that power it.',
    beats: [
      {
        kicker: 'Chapter 01',
        title: 'The Classroom',
        when: '2020 – 2023',
        where: 'KG College of Arts and Science, Coimbatore',
        text: "Earned my Bachelor's degree in Information Technology, building a foundation in programming, database management, computer science and software development.",
      },
      {
        kicker: 'Chapter 02',
        title: 'The Numbers',
        when: 'Nov 2023 – Jun 2025',
        where: 'CAMS, Computer Age Management Services',
        text: 'Worked in financial services on mutual fund data processing, reporting and compliance. It taught me discipline, accuracy and how to read business requirements.',
      },
      {
        kicker: 'Chapter 03',
        title: 'The Switch',
        when: '2024 – 2025',
        where: 'Self-taught, then Glacier Technologies',
        text: 'Explored Cloud Computing and DevOps, found my passion in mobile development, and taught myself Flutter, Dart and Firebase until I landed my first developer role.',
      },
    ],
  },

  // "My Strengths"
  strengths: [
    { title: 'Problem-solving', text: 'Breaking complex business rules into simple, working flows.' },
    { title: 'Adaptability', text: 'From finance to Flutter to full-stack web.' },
    { title: 'Quick learning', text: 'New stack, new domain: productive fast.' },
    { title: 'Team collaboration', text: 'On the pitch and in the codebase.' },
    { title: 'Leadership', text: 'Taking the lead when the game needs it.' },
    { title: 'Creative thinking', text: 'Interfaces that feel simple to use.' },
    { title: 'Attention to detail', text: 'Sharpened by years of financial data validation.' },
    { title: 'Ownership', text: 'Responsible for features from build to production.' },
    { title: 'Continuous improvement', text: 'Every project makes me a better engineer.' },
  ],

  // "Beyond the Code": cricket
  beyond: {
    headline: 'When the laptop closes, the game begins.',
    text: [
      'Beyond software development, cricket is an important part of my life. As an all-rounder, I enjoy contributing with both bat and ball.',
      'Cricket has taught me leadership, teamwork, patience, decision-making and the ability to perform under pressure: qualities I carry into my professional life as well.',
    ],
    stats: [
      { label: 'Team', value: 'Bloodline Blazers' },
      { label: 'Playing role', value: 'All-Rounder' },
      { label: 'Passion', value: 'Cricket' },
    ],
    lessons: ['Leadership', 'Teamwork', 'Patience', 'Decision-making', 'Performing under pressure'],
    interests: ['Travelling', 'Technology', 'Exploring new ideas'],
  },

  // "Next Season": dreams and goals
  goals: {
    cards: [
      {
        kicker: 'Professional goal',
        text: 'To become a highly skilled software engineer capable of designing, developing and deploying scalable applications that create meaningful impact.',
        tone: 'red',
      },
      {
        kicker: 'Personal dream',
        text: 'To build a successful career, gift my parents their dream car, and take them on a journey around the world.',
        tone: 'amber',
      },
    ],
    closing: 'Every milestone I achieve brings me one step closer to giving my parents the life they deserve.',
  },
};
