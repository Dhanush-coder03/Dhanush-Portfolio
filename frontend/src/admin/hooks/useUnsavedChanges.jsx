// Warns before leaving a page with unsaved edits:
//   • in-app navigation (sidebar links, back button) -> confirm dialog
//   • closing / reloading the tab -> the browser's own "Leave site?" prompt
import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import ConfirmDialog from '../ui/ConfirmDialog';

export function useUnsavedChanges(dirty) {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);

  useEffect(() => {
    if (!dirty) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  // Render this somewhere in the page
  const dialog = (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      title="Discard unsaved changes?"
      message="You have edits that haven't been saved. If you leave now they will be lost."
      confirmLabel="Discard changes"
      cancelLabel="Keep editing"
      danger
      onConfirm={() => blocker.proceed?.()}
      onCancel={() => blocker.reset?.()}
    />
  );

  return dialog;
}
