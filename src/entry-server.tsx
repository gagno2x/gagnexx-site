import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import { App } from "./App";

export function render(url: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return renderToString(
    <StaticRouter location={base + url} basename={base || undefined}>
      <App />
    </StaticRouter>,
  );
}
export { pageMeta, routes } from "./meta";
export { langFromPath } from "./i18n/useLang";
