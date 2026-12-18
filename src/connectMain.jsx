import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import "./typography.css";
import ConnectPage from "./pages/ConnectPage.jsx";
import "./pages/ConnectPage.css";

document.title = "Connect Google Drive | Holistic Healthnook";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ConnectPage />
  </StrictMode>
);
