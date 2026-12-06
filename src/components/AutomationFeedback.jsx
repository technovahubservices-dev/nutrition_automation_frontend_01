import { useLayoutEffect, useRef, useState } from "react";
import { createPath, useLocation } from "react-router-dom";
import { AutomationFeedbackContext } from "./useAutomationFeedback.js";
import Modal from "./Modal";

export default function AutomationFeedback({ children }) {
  const route = createPath(useLocation());
  const [confirmation, setConfirmation] = useState(null);
  const [notice, setNotice] = useState(null);
  const pending = useRef(null);

  useLayoutEffect(() => () => {
    const request = pending.current;
    pending.current = null;
    request?.resolve(false);
  }, [route]);

  // Remove the dialog in the route's render. The layout cleanup settles its promise.
  if (confirmation && confirmation.route !== route) {
    setConfirmation(null);
  }

  function confirmDelete(title, message) {
    if (pending.current) return Promise.resolve(false);

    return new Promise((resolve) => {
      const request = { title, message, route };
      pending.current = { request, href: window.location.href, resolve };
      setConfirmation(request);
    });
  }

  function finishConfirmation(request, accepted) {
    const active = pending.current;
    if (active?.request !== request) return;

    pending.current = null;
    setConfirmation(null);
    // Browser history can update the URL before React commits the next route.
    active.resolve(accepted && active.href === window.location.href);
  }

  return (
    <AutomationFeedbackContext.Provider value={{ confirmDelete, notice, setNotice }}>
      {children}
      {confirmation?.route === route && (
        <Modal labelId="delete-dialog-title" onClose={() => finishConfirmation(confirmation, false)}>
          <div className="delete-dialog">
            <h2 id="delete-dialog-title">{confirmation.title}</h2>
            <p>{confirmation.message}</p>
            <div className="modal-actions">
              <button type="button" onClick={() => finishConfirmation(confirmation, false)}>Cancel</button>
              <button type="button" className="confirm-delete-button" onClick={() => finishConfirmation(confirmation, true)}>Delete</button>
            </div>
          </div>
        </Modal>
      )}
    </AutomationFeedbackContext.Provider>
  );
}
