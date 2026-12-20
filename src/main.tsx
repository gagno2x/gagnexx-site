import { StrictMode } from "react";
import { hydrateRoot, createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./fonts";
import "./styles/base.css";
import "./styles/app.css";
import { App } from "./App";

const root = document.getElementById("root")!;
const tree = (
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || undefined}>
      <App />
    </BrowserRouter>
  </StrictMode>
);
// Prerendered HTML matches the bare URL. With a query (?module=, ?scenario=, ?q=) the first client
// render differs, so render fresh instead of hydrating mismatched markup.
if (root.hasChildNodes() && !window.location.search) hydrateRoot(root, tree);
else {
  root.textContent = "";
  createRoot(root).render(tree);
}
