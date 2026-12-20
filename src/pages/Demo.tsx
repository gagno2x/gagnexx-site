import { useLang } from "../i18n/useLang";
import { Layout } from "../components/Layout";
import { DemoShell } from "../demos/DemoShell";

export function Demo() {
  const { t } = useLang();
  return (
    <Layout page="demo">
      <div className="wrap page">
        <header className="page__head">
          <h1>{t.demo.title}</h1>
          <p className="lead">{t.demo.lead}</p>
        </header>
        <DemoShell syncUrl idPrefix="demo" />
      </div>
    </Layout>
  );
}
