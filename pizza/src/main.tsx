import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/oswald/500.css";
import "@fontsource/oswald/700.css";
import "@fontsource-variable/inter";
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
