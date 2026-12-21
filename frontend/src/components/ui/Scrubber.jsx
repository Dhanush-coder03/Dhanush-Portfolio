import { useRef } from 'react';

const KEY_STEP = 0.1;

// Thin red progress line with a draggable knob that scrubs a rail.
export default function Scrubber({ label, progress, onSeek }) {
  const barRef = useRef(null);

  const ratioFromEvent = (event) => {
    const rect = barRef.current.getBoundingClientRect();
    return (event.clientX - rect.left) / rect.width;
  };

  const handlePointerDown = (event) => {
    event.preventDefault();
    onSeek(ratioFromEvent(event), false);
    const onMove = (e) => onSeek(ratioFromEvent(e), false);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleKeyDown = (event) => {
    const moves = { ArrowRight: KEY_STEP, ArrowUp: KEY_STEP, ArrowLeft: -KEY_STEP, ArrowDown: -KEY_STEP };
    if (event.key in moves) {
      event.preventDefault();
      onSeek(progress + moves[event.key]);
    } else if (event.key === 'Home') onSeek(0);
    else if (event.key === 'End') onSeek(1);
  };

  const percent = Math.round(progress * 100);

  return (
    <div className="scrubber">
      <span className="scrubber__label">{label}</span>
      <div
        ref={barRef}
        className="scrubber__bar"
        role="slider"
        tabIndex={0}
        aria-label={`${label} scroll position`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        style={{ '--p': progress }}
      >
        <span className="scrubber__fill" />
        <span className="scrubber__knob" />
      </div>
    </div>
  );
}
