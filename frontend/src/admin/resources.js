// Every editable content type, in sidebar order. `key` = the API resource name.
import { FiAward, FiBookOpen, FiBriefcase, FiCode, FiFilm, FiFolder, FiLayers, FiMap, FiStar } from 'react-icons/fi';

export const RESOURCES = [
  { key: 'projects', label: 'Projects', singular: 'project', icon: FiFolder, section: 'Originals' },
  { key: 'experience', label: 'Experience', singular: 'experience', icon: FiBriefcase, section: 'The Full Story' },
  { key: 'education', label: 'Education', singular: 'education entry', icon: FiBookOpen, section: 'The Full Story' },
  { key: 'achievements', label: 'Achievements', singular: 'achievement', icon: FiAward, section: 'Top Moments' },
  { key: 'certifications', label: 'Certifications', singular: 'certification', icon: FiStar, section: 'Certified strip' },
  { key: 'skills', label: 'Skills', singular: 'skill group', icon: FiCode, section: 'Skill Universe' },
  { key: 'journey', label: 'Journey', singular: 'season', icon: FiMap, section: 'My Journey' },
  { key: 'top-picks', label: 'Top Picks', singular: 'top pick', icon: FiLayers, section: 'Top Picks' },
  { key: 'episodes', label: 'Episodes', singular: 'episode', icon: FiFilm, section: 'Continue Exploring' },
];

export const resourceByKey = Object.fromEntries(RESOURCES.map((r) => [r.key, r]));
