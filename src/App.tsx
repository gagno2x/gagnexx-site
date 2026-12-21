import { useEffect } from "react";
import { Link, Route, Routes } from "react-router";
import { installPressFx } from "./lib/pressFx";
import { ThemeProvider } from "./theme/ThemeProvider";
import { BusProvider } from "./demos/bus";
import { BackdropProvider } from "./components/Backdrop";
import { Home } from "./pages/Home";
import { Commands } from "./pages/Commands";
import { Demo } from "./pages/Demo";
import { Docs } from "./pages/Docs";
import { Layout } from "./components/Layout";
import { useLang } from "./i18n/useLang";

function NotFound() {
  const { t, to } = useLang();
  return (
    <Layout page="notFound">
      <div className="wrap page">
        <header className="page__head">
          <h1>{t.notFound.title}</h1>
          <p className="lead">{t.notFound.lead}</p>
        </header>
        <Link className="btn" to={to("/")}>{t.notFound.home}</Link>
      </div>
    </Layout>
  );
}

const pages = [
  { path: "", el: <Home /> },
  { path: "commands", el: <Commands /> },
  { path: "demo", el: <Demo /> },
  { path: "docs", el: <Docs /> },
];

export function App() {
  useEffect(() => installPressFx(), []);
  return (
    <ThemeProvider>
      <BusProvider>
      <BackdropProvider>
      <Routes>
        {["/", "/en/"].map((prefix) => pages.map((p) => (
          <Route key={prefix + p.path} path={prefix + p.path} element={p.el} />
        )))}
        <Route path="*" element={<NotFound />} />
      </Routes>
      </BackdropProvider>
      </BusProvider>
    </ThemeProvider>
  );
}
