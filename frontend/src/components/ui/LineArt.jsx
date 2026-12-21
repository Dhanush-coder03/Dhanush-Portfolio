// Faint illustrated backdrops for Originals panels + gold laurels.
const ART = {
  shield: (
    <>
      <path d="M100 10 180 40v60c0 50-35 85-80 100-45-15-80-50-80-100V40z" />
      <path d="M100 26 166 51v49c0 41-28 70-66 83-38-13-66-42-66-83V51z" opacity=".6" />
      {[70, 88, 106, 124].map((y) => (
        <line key={y} x1="62" x2="138" y1={y} y2={y} />
      ))}
      <path d="m74 150 18 18 36-40" />
    </>
  ),
  card: (
    <>
      <rect x="20" y="40" width="160" height="100" rx="12" />
      <rect x="38" y="62" width="28" height="22" rx="4" />
      <line x1="38" x2="150" y1="112" y2="112" />
      <circle cx="60" cy="178" r="12" />
      <circle cx="118" cy="178" r="12" />
      <circle cx="176" cy="150" r="8" />
      <path d="M72 178h34M128 172l40-18" />
    </>
  ),
  nodes: (
    <>
      {[
        [40, 50],
        [110, 30],
        [170, 80],
        [70, 130],
        [140, 160],
        [40, 180],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="9" />
      ))}
      <path d="M40 50 110 30 170 80 140 160 70 130 40 50M70 130 40 180M110 30 70 130M170 80 70 130" />
    </>
  ),
  grid: (
    <>
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => <rect key={`${r}-${c}`} x={30 + c * 50} y={30 + r * 50} width="40" height="40" rx="6" opacity={(r + c) % 2 ? 0.5 : 1} />),
      )}
    </>
  ),
};

export function LineArt({ kind = 'grid', className = '' }) {
  return (
    <svg className={`lineart ${className}`} viewBox="0 0 200 210" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      {ART[kind] ?? ART.grid}
    </svg>
  );
}

// One side of a laurel wreath (mirror it with the --flip modifier)
export function Laurel({ flip = false }) {
  // [x, y, rotation] for each leaf along the curved stem
  const leaves = [
    [17, 50, -50],
    [12, 41, -38],
    [10, 31, -24],
    [11, 21, -10],
    [15, 11, 8],
  ];
  return (
    <svg className={`laurel ${flip ? 'laurel--flip' : ''}`} viewBox="0 0 30 60" aria-hidden="true">
      <path d="M24 58C10 48 8 26 18 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      {leaves.map(([x, y, r]) => (
        <ellipse key={y} cx={x} cy={y} rx="3.6" ry="7.5" transform={`rotate(${r} ${x} ${y})`} fill="currentColor" opacity=".9" />
      ))}
    </svg>
  );
}
