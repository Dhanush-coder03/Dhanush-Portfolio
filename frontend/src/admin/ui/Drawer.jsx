// Side panel for add/edit forms (native <dialog>: focus trap, Esc, inert page).
import { useEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';

export default function Drawer({ open, title, onRequestClose, children, footer, onSubmit }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="adm-drawer"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault(); // Esc: let the page decide (unsaved-changes check)
        onRequestClose();
      }}
      onMouseDown={(e) => e.target === ref.current && onRequestClose()} // backdrop click
    >
      {open && (
        <form
          className="adm-drawer__panel"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          <header className="adm-drawer__head">
            <h2>{title}</h2>
            <button type="button" className="adm-iconbtn" onClick={onRequestClose} aria-label="Close">
              <FiX />
            </button>
          </header>
          <div className="adm-drawer__body">{children}</div>
          <footer className="adm-drawer__foot">{footer}</footer>
        </form>
      )}
    </dialog>
  );
}
