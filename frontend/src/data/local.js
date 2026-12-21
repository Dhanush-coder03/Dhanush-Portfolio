// The local data files bundled as one object: the site's FALLBACK.
// Used whenever the API is unreachable, so visitors never see a blank page.
// (These files are also what `npm run seed` imports into MongoDB.)
import { person } from './person';
import { achievements, certifications, education, experience } from './resume';
import { projects } from './projects';
import { skillGenres } from './skills';
import { seasons } from './journey';
import { episodes, profiles } from './site';
import { story } from './story';

export const localData = {
  person,
  education,
  experience,
  achievements,
  certifications,
  projects,
  skillGenres,
  seasons,
  episodes,
  profiles,
  story,
  topPicks: null, // null = computed from the data (see utils/derive.js)
};
