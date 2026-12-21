// Model registry. RESOURCES maps the URL name (/api/<name>) to its model,
// so the public and admin routers stay generic.
import { Profile } from './Profile.js';
import { Achievement, Certification, Education, Episode, Experience, JourneySeason, Project, SkillGroup, TopPick } from './content.js';
import { Message } from './Message.js';
import { User } from './User.js';

export const RESOURCES = {
  episodes: Episode,
  education: Education,
  experience: Experience,
  projects: Project,
  achievements: Achievement,
  certifications: Certification,
  skills: SkillGroup,
  journey: JourneySeason,
  'top-picks': TopPick,
};

// camelCase keys used in the combined /api/all payload
export const PAYLOAD_KEYS = {
  episodes: 'episodes',
  education: 'education',
  experience: 'experience',
  projects: 'projects',
  achievements: 'achievements',
  certifications: 'certifications',
  skills: 'skills',
  journey: 'journey',
  'top-picks': 'topPicks',
};

export { Profile, Achievement, Certification, Education, Episode, Experience, JourneySeason, Project, SkillGroup, TopPick, Message, User };
