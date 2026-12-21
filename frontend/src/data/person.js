// =====================================================================
// Dhanush S: personal details. Leave a field '' (or an array []) when it
// doesn't apply and the UI element is hidden.
// =====================================================================

// Hero photo from src/assets. import.meta.glob keeps the build working even
// if the file is missing; it resolves to the bundled image URL when present.
// To swap the photo, change the file name here (one place only).
// A wide banner photo (subject on the right, empty space on the left) is shown
// full-bleed behind the hero text automatically.
const heroPhotoFiles = import.meta.glob('../assets/dhanush-hero.webp', {
  eager: true,
  import: 'default',
});

export const person = {
  heroPhoto: Object.values(heroPhotoFiles)[0] ?? '',
  heroPhotoAlt: 'Dhanush S, smiling, in a black blazer against a deep red backdrop',
  heroPhotoProcessed: true, // true = shown as-is (no black-and-white filter)
  firstName: 'DHANUSH S', // huge hero name
  nameHighlight: 0,
  displayName: 'Dhanush S', // profile tile, finale
  fullName: 'Dhanush S', // resume header, quote byline
  initial: 'D', // red logo square
  role: 'Full Stack Web & Mobile Developer',
  roleLine: ['Software Engineer', 'Full Stack Developer'],
  field: 'Web & Mobile', // small badge at the end of the hero chips row
  since: 2023, // "2023 – Present"
  degree: 'B.Sc. IT',
  summary:
    "I'm Dhanush S, a Full Stack Web and Mobile Developer currently working at Circuitpoint. My journey began in financial operations and evolved into software engineering through curiosity, dedication, and hands-on development. Today, I build web and mobile applications that simplify complex business processes and solve real-world problems.",
  tagline: 'From processing data to building the systems that power it.',
  portrait: './images/dhanush-portrait.webp', // About card + "Who's watching?" tile
  resumeUrl: '', // TODO: add public/resume.pdf then set './resume.pdf' (resume buttons appear)
  location: 'Tiruppur, Tamil Nadu, India',
  email: 'dhanusjd@gmail.com',
  linkedin: 'https://www.linkedin.com/in/dhanush033',
  github: 'https://github.com/Dhanush-coder03',
  phone: '', // kept off the public site for now
  // Floating glass chips beside the hero portrait (max 2). Only true facts.
  heroHighlights: [
    { label: 'Graduated', value: 'B.Sc. IT · 2023' },
    { label: 'Now', value: 'Web Developer · Circuitpoint' },
  ],
  // About Me: "Meet the Character"
  quote:
    "I'm Dhanush S, a Full Stack Web and Mobile Application Developer from Tiruppur, Tamil Nadu. My journey began in financial services, working with data, reporting and business operations, before my passion for technology led me to software development. Today I build responsive websites, mobile apps, REST APIs and business management systems, turning complex requirements into simple, efficient, user-friendly experiences.",
  facts: [
    { label: 'Profession', value: 'Full Stack Web & Mobile Developer', sub: 'Web Developer at Circuitpoint, Neelambur, Coimbatore' },
    { label: 'Hometown', value: 'Tiruppur', sub: 'Tamil Nadu, India' },
    { label: 'Education', value: 'B.Sc. Information Technology', sub: 'KG College of Arts and Science · 2023' },
    { label: 'Languages', value: 'Tamil, English', sub: 'Curious, adaptable, team-oriented' },
  ],
  interests: ['Technology', 'Cricket', 'Travelling', 'Exploring new ideas'],
};
