import { createContext, useContext } from "react";

export const AutomationFeedbackContext = createContext(null);

export function useAutomationFeedback() {
  return useContext(AutomationFeedbackContext);
}
