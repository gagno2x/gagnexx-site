import { useEffect, useState } from "react";
import { useLang } from "../i18n/useLang";
import { Icon } from "./Icon";

/** Copies text and confirms right on the button: the icon turns into a check and a short label appears. */
export function CopyButton({ text, withLabel = false }: { text: string; withLabel?: boolean }) {
  const { t } = useLang();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(id);
  }, [done]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    setDone(true);
  };

  return (
    <button type="button" className={`btn btn--sm copy ${withLabel ? "" : "btn--icon"} ${done ? "is-done" : ""}`} onClick={copy} aria-label={withLabel ? undefined : t.common.copyLabel(text)}>
      <Icon name={done ? "check" : "copy"} size={16} />
      {withLabel && <span>{done ? t.common.copied : t.common.copy}</span>}
      {!withLabel && done && <span className="copy__tip" aria-hidden="true">{t.common.copied}</span>}
      <span className="sr-only" role="status">{done ? t.common.copied : ""}</span>
    </button>
  );
}
