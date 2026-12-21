# YOUR NAME: THE SERIES

A cinematic, streaming-inspired portfolio built with React 18, Vite and plain CSS.
Frontend only: every word and number on the page comes from `src/data/`.

> **The content in `src/data/` is SAMPLE content.** Replace it with your real
> details before publishing. Any field left empty (`''` or `[]`) hides its UI
> element, so nothing invented is ever shown.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build -> dist/
npm run preview   # serve the build
```

## Page flow (sections 0–12)

| # | Section | Component |
|---|---------|-----------|
| 0 | Opening title card (skippable, replayable) | `components/IntroCard.jsx` |
| 1 | Who's watching? (4 profiles, remembered) | `components/ProfileGate.jsx` |
| 2 | Navbar with sliding active underline | `components/Navbar.jsx` |
| 3 | Hero | `components/Hero.jsx` |
| 4 | Continue Exploring (watched-progress bars) | `components/ContinueExploring.jsx` |
| 5 | The Full Story (resume) | `sections/FullStory.jsx` |
| 6 | Top Moments + Certified | `sections/TopMoments.jsx` |
| 7 | My Skill Universe | `sections/SkillUniverse.jsx` |
| 8 | Originals (+ scrubber) | `sections/Originals.jsx` |
| 9 | About Me | `sections/About.jsx` |
| 10 | My Journey (season tabs) | `sections/Journey.jsx` |
| 11 | Top Picks (Top 10) | `sections/TopPicks.jsx` |
| 12 | To Be Continued... + footer | `sections/Finale.jsx` |

The profile picked on the "Who's watching?" screen only changes the order of
sections 5–11 and of the Continue Exploring cards (see `profiles` in
`src/data/site.js`). Content is identical for everyone.

## Where your data goes

| File | What |
|------|------|
| `src/data/person.js` | name, role, summary, links, portrait, resume PDF, hero chips, About quote/facts |
| `src/data/resume.js` | education, experience, achievements (Top Moments), certifications |
| `src/data/projects.js` | Originals (featured projects) |
| `src/data/skills.js` | skill genres for My Skill Universe |
| `src/data/journey.js` | seasons + episodes for My Journey |
| `src/data/site.js` | nav, profiles, episode cards (layout config) |

Counts (Originals, Certifications, stats), skill → project/cert links and the
Top Picks are **computed** from these files in `src/utils/derive.js`.

- **Portrait:** put a cut-out PNG (transparent background works best) in
  `public/images/` and set `person.portrait`. The CSS mask fades its edges.
- **Resume:** add `public/resume.pdf` and set `person.resumeUrl: './resume.pdf'`.
  The View/Download buttons then appear.
- **Contact form:** optionally set `FORMSPREE_ENDPOINT` in
  `src/components/ContactForm.jsx`. Otherwise it falls back to `mailto:`.

## Deploy for free

**Netlify:** `npm run build` and drag `dist/` onto https://app.netlify.com/drop,
or connect the repo (build `npm run build`, publish `dist`, already in `netlify.toml`).

**GitHub Pages:** `base: './'` in `vite.config.js` already works. Push the repo,
run `npm run deploy`, then set Settings → Pages → branch `gh-pages`.

## Notes

- Motion uses CSS keyframes + one shared IntersectionObserver (no animation
  library) and switches off under `prefers-reduced-motion`.
- The page never locks scroll; rails scroll horizontally inside sections only.
- Not affiliated with any streaming service.
