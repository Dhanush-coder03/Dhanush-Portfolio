import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useRail } from '../../hooks/useRail';
import Scrubber from './Scrubber';

// Generic horizontal rail: edge arrows (or a toolbar), mouse drag with
// inertia, touch swipe, scroll-snap, optional dots and scrubber.
export default function Rail({
  items,
  renderItem,
  label,
  className = '',
  getKey = (item, i) => item.id ?? i,
  toolbar = null, // node: puts arrows + dots in a header row instead of edges
  scrubber = '', // label text: shows a draggable progress line under the rail
}) {
  const rail = useRail();
  const { trackRef, canPrev, canNext, scrollPrev, scrollNext, onPointerDown, pages, page } = rail;

  const prevButton = (
    <button type="button" className="rail__arrow rail__arrow--prev" onClick={scrollPrev} disabled={!canPrev} aria-label={`Scroll ${label} left`}>
      <FaChevronLeft aria-hidden="true" />
    </button>
  );
  const nextButton = (
    <button type="button" className="rail__arrow rail__arrow--next" onClick={scrollNext} disabled={!canNext} aria-label={`Scroll ${label} right`}>
      <FaChevronRight aria-hidden="true" />
    </button>
  );

  return (
    <div className={`rail ${toolbar ? 'rail--toolbar' : ''} ${className}`}>
      {toolbar && (
        <div className="rail__toolbar">
          {toolbar}
          {pages > 1 && (
            <div className="rail__controls">
              <span className="rail__dots" aria-hidden="true">
                {Array.from({ length: pages }, (_, i) => (
                  <span key={i} className={i === page ? 'is-on' : ''} />
                ))}
              </span>
              {prevButton}
              {nextButton}
            </div>
          )}
        </div>
      )}

      <div className="rail__viewport">
        {!toolbar && pages > 1 && prevButton}
        <ul className="rail__track" ref={trackRef} onPointerDown={onPointerDown} aria-label={label}>
          {items.map((item, i) => (
            <li className="rail__item" key={getKey(item, i)} style={{ '--i': i }}>
              {renderItem(item, i)}
            </li>
          ))}
        </ul>
        {!toolbar && pages > 1 && nextButton}
      </div>

      {scrubber && <Scrubber label={scrubber} progress={rail.progress} onSeek={rail.scrollToProgress} />}
    </div>
  );
}
