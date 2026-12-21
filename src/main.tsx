import { Component, StrictMode, type ReactNode } from "react";
import { hydrateRoot, createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./fonts";
import "./styles/base.css";
import "./styles/app.css";
import "./styles/graph.css";
import { App } from "./App";

const root = document.getElementById("root")!;
// iOS Safari shows :active (the press-down state) only when a touch listener exists.
document.addEventListener("touchstart", () => {}, { passive: true });

/** If anything in the app throws, show a way out instead of a blank page: the error text and a settings reset. */
class Guard extends Component<{ children: ReactNode }, { err: string | null }> {
  state = { err: null as string | null };
  static getDerivedStateFromError(e: unknown) { return { err: e instanceof Error ? `${e.name}: ${e.message}` : String(e) }; }
  render() {
    if (!this.state.err) return this.props.children;
    const ru = !location.pathname.includes("/en");
    return (
      <main style={{ maxWidth: 560, margin: "15vh auto", padding: 24, fontFamily: "system-ui, sans-serif", color: "#F2F4F8", background: "#13151A", border: "1px solid #303540", borderRadius: 16 }}>
        <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>{ru ? "Страница не загрузилась" : "The page didn't load"}</h1>
        <p style={{ margin: "0 0 12px", color: "#ADB5C2" }}>{ru ? "Сбрось сохранённое оформление и открой страницу снова." : "Reset the saved appearance and open the page again."}</p>
        <code style={{ display: "block", fontSize: 13, color: "#F2A2A7", marginBottom: 16, overflowWrap: "anywhere" }}>{this.state.err}</code>
        <button type="button" style={{ minHeight: 44, padding: "0 16px", borderRadius: 8, border: 0, background: "#E2BC6A", color: "#1A1306", fontWeight: 600, cursor: "pointer" }}
          onClick={() => { try { localStorage.removeItem("gx-appearance-v2"); localStorage.removeItem("gx-appearance"); } catch { /* blocked */ } location.reload(); }}>
          {ru ? "Сбросить и перезагрузить" : "Reset and reload"}
        </button>
      </main>
    );
  }
}
const tree = (
  <StrictMode>
    <Guard>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || undefined}>
      <App />
    </BrowserRouter>
    </Guard>
  </StrictMode>
);
// Prerendered HTML matches the bare URL. With a query (?module=, ?scenario=, ?q=) the first client
// render differs, so render fresh instead of hydrating mismatched markup.
if (root.hasChildNodes() && !window.location.search) hydrateRoot(root, tree, { onRecoverableError: (e) => console.warn("hydration", e) });
else {
  root.textContent = "";
  createRoot(root).render(tree);
}
