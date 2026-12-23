import { useEffect, useState } from 'react';
import { FaPlay, FaRedo } from 'react-icons/fa';
import { FiArrowUpRight } from 'react-icons/fi';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import { useInView } from '../../hooks/useInView';
import Brand from '../ui/Brand';
import ContactForm from '../ContactForm';
import { OPEN_CONTACT_EVENT } from '../../utils/links';

const HEADLINE = 'TO BE CONTINUED...';
const YEAR = new Date().getFullYear();

// 12. Finale: letter-by-letter "TO BE CONTINUED...", contact actions, footer.
export default function Finale({ onReplay }) {
  const { person } = usePortfolioData();
  const OUTLINKS = [
    { label: 'LinkedIn', href: person.linkedin },
    { label: 'GitHub', href: person.github },
    { label: 'Email', href: person.email && `mailto:${person.email}` },
  ].filter((l) => l.href);
  const [ref, inView] = useInView();
  const [formOpen, setFormOpen] = useState(false);

  const watchAgain = () => window.scrollTo({ top: 0 });
  const openContact = () => {
    setFormOpen(true);
    setTimeout(() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  };

  // The navbar's "Let's build" buttons open the form from anywhere on the page
  useEffect(() => {
    window.addEventListener(OPEN_CONTACT_EVENT, openContact);
    return () => window.removeEventListener(OPEN_CONTACT_EVENT, openContact);
  }, []);

  return (
    <footer id="finale" className={`finale ${inView ? 'is-in' : ''}`} ref={ref}>
      <span className="finale__glow" aria-hidden="true" />
      <p className="eyebrow eyebrow--center">The Next Episode</p>
      <h2 className="tbc" aria-label="To be continued">
        {[...HEADLINE].map((ch, i) => (
          <span key={i} style={{ '--i': i }} aria-hidden="true">
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </h2>
      <span className="finale__horizon" aria-hidden="true" />

      <p className="finale__name">{person.displayName}</p>
      <p className="finale__role">{person.role}</p>

      <div className="finale__actions">
        {person.email && (
          <button type="button" className="pill pill--glow" onClick={openContact} aria-expanded={formOpen} aria-controls="contact-form">
            <FaPlay aria-hidden="true" /> Let&apos;s build
          </button>
        )}
        {OUTLINKS.map((l) => (
          <a key={l.label} className="pill pill--outline" href={l.href} target={l.label === 'Email' ? undefined : '_blank'} rel="noopener noreferrer">
            {l.label} <FiArrowUpRight aria-hidden="true" />
          </a>
        ))}
      </div>

      <div className="finale__links">
        <button type="button" onClick={watchAgain}>
          <FaRedo aria-hidden="true" /> Watch again
        </button>
        <button type="button" onClick={onReplay}>
          <FaPlay aria-hidden="true" /> Replay opening
        </button>
        {person.email && (
          <button type="button" onClick={() => setFormOpen((o) => !o)} aria-expanded={formOpen} aria-controls="contact-form">
            ✉ Write to me
          </button>
        )}
      </div>

      {formOpen && <ContactForm />}

      <div className="finale__foot">
        <Brand size="sm" />
        <p>
          © {YEAR} {person.displayName}. A personal, streaming-inspired portfolio. Not affiliated with any streaming service.
        </p>
      </div>
    </footer>
  );
}
