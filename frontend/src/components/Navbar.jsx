import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FaBars, FaTimes } from 'react-icons/fa';
import { useScrollPosition } from '../hooks/useScrollPosition';
import { useActiveSection } from '../hooks/useActiveSection';
import { OPEN_CONTACT_EVENT } from '../utils/links';
import { usePortfolioData } from '../hooks/usePortfolioData';
import Brand from './ui/Brand';
import ProfileArt, { profileName } from './ui/ProfileArt';

// 2. Sticky navbar: transparent, then dark translucent on scroll.
// The red underline slides to the active section's link.
export default function Navbar({ profile, onSwitchProfile }) {
  const { person, derived } = usePortfolioData();
  const LINKS = useMemo(() => derived.availableNav(), [derived]);
  const IDS = useMemo(() => LINKS.map((l) => l.id), [LINKS]);
  // Desktop bar shows the main links; `more` links live in the menu
  const hasMore = LINKS.some((l) => l.more);
  // "Let's build" opens the contact form in the finale (name, email, phone, message)
  const openContact = (e) => {
    e.preventDefault();
    setOpen(false);
    window.dispatchEvent(new Event(OPEN_CONTACT_EVENT));
  };
  const solid = useScrollPosition() > 24;
  const active = useActiveSection(IDS);
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState({ left: 0, width: 0 });
  const linkRefs = useRef({});

  // Measure the active link for the sliding underline
  useLayoutEffect(() => {
    const measure = () => {
      const el = linkRefs.current[active];
      setBar((b) => (el ? { left: el.offsetLeft, width: el.offsetWidth } : { ...b, width: 0 }));
    };
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener('resize', measure);
  }, [active]);

  // Close the drawer with Esc
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  const links = (onClick) =>
    (onClick ? LINKS : LINKS.filter((l) => !l.more)).map((link) => (
      <li key={link.id}>
        <a
          href={`#${link.id}`}
          ref={(el) => {
            if (!onClick) linkRefs.current[link.id] = el;
          }}
          className={active === link.id ? 'is-active' : ''}
          aria-current={active === link.id ? 'true' : undefined}
          onClick={onClick}
        >
          {link.label}
        </a>
      </li>
    ));

  return (
    <header className={`snav ${solid || open ? 'is-solid' : ''}`}>
      <a href="#home" className="snav__brand" aria-label={`${person.displayName}: The Series, home`}>
        <Brand />
      </a>

      <nav className="snav__nav" aria-label="Sections">
        <ul className="snav__links">{links()}</ul>
        <span className="snav__bar" style={{ transform: `translateX(${bar.left}px)`, width: bar.width }} aria-hidden="true" />
      </nav>

      <div className="snav__right">
        <a className="pill pill--small" href="#contact-form" onClick={openContact}>
          Let&apos;s build
        </a>
        <button type="button" className="snav__avatar" onClick={onSwitchProfile} aria-label={`Switch profile (watching as ${profileName(profile, person)})`}>
          <ProfileArt profile={profile} size="sm" />
        </button>
        <button
          type="button"
          className={`snav__burger ${hasMore ? 'snav__burger--always' : ''}`}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="snav-drawer"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      <nav id="snav-drawer" className={`drawer ${open ? 'is-open' : ''}`} aria-label="All sections" hidden={!open}>
        <ul>{links(close)}</ul>
        <a className="pill" href="#contact-form" onClick={openContact}>
          Let&apos;s build
        </a>
      </nav>
    </header>
  );
}
