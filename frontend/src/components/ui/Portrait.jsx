import { usePortfolioData } from '../../hooks/usePortfolioData';

// Cut-out portrait: CSS mask fades the bottom and side edges into the
// background, with a soft red radial glow behind.
export default function Portrait({ className = '', glow = true, eager = false }) {
  const { person } = usePortfolioData();
  if (!person.portrait) return null;
  return (
    <div className={`portrait ${className}`}>
      {glow && <span className="portrait__glow" aria-hidden="true" />}
      <img
        className="portrait__img"
        src={person.portrait}
        alt={`Portrait of ${person.displayName}`}
        loading={eager ? 'eager' : 'lazy'}
        draggable="false"
      />
    </div>
  );
}
