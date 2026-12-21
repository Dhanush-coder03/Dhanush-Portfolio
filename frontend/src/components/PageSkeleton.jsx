// Light placeholder shown only on a first visit while /api/all loads
// (repeat visits render instantly from the cached copy).
const introPending = () => {
  try {
    return sessionStorage.getItem('series-intro-seen') !== '1';
  } catch {
    return true;
  }
};

export default function PageSkeleton() {
  if (introPending()) {
    return (
      <div className="skel skel--intro" role="status" aria-label="Loading">
        <span className="skel__bar skel__bar--title" />
        <span className="skel__bar skel__bar--line" />
      </div>
    );
  }
  return (
    <div className="skel skel--main" role="status" aria-label="Loading">
      <span className="skel__bar skel__bar--nav" />
      <span className="skel__bar skel__bar--hero" />
      <span className="skel__bar skel__bar--line" />
      <span className="skel__bar skel__bar--line skel__bar--short" />
      <div className="skel__row">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="skel__card" />
        ))}
      </div>
    </div>
  );
}
