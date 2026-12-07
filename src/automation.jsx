import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./index.css";
import "./typography.css";
import App from "./App.jsx";
import "./automationTypography.css";

document.title = "Holistic Healthnook";
document.querySelector('meta[name="description"]')?.remove();
document.querySelector('meta[name="theme-color"]')?.remove();

const icon = document.createElement("link");
icon.rel = "icon";
icon.type = "image/jpeg";
icon.href = "/nutrition_logo.jpeg";
document.head.append(icon);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter basename="/automation">
      <App />
    </BrowserRouter>
  </StrictMode>
);
