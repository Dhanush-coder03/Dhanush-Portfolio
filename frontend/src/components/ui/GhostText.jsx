// Big heading text with two offset "ghost" copies (chromatic glitch).
// The copies collapse into the main text once the parent .reveal is in view.
export default function GhostText({ text }) {
  return (
    <>
      <span className="ghost__main">{text}</span>
      <span className="ghost__a" aria-hidden="true">
        {text}
      </span>
      <span className="ghost__b" aria-hidden="true">
        {text}
      </span>
    </>
  );
}
