import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLang } from "../i18n/useLang";
import { Icon } from "./Icon";

/**
 * Accessible panel: a bottom sheet on phones, a side panel on wide screens.
 * Escape, the browser Back button and the close button all close it; focus is trapped inside and
 * returns to the control that opened it. Only one sheet is open at a time (see openSheet below).
 */
let current: (() => void) | null = null;

export function Sheet({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const id = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    // Close any other sheet first so panels never stack.
    if (current && current !== closeRef.current) current();
    const close = () => closeRef.current();
    current = close;
    opener.current = document.activeElement as HTMLElement | null;
    const el = ref.current;
    requestAnimationFrame(() => el?.querySelector<HTMLElement>("[data-autofocus], button, input, select, textarea, a[href]")?.focus());

    // Back button closes the sheet instead of leaving the page.
    let poppedByUs = false;
    history.pushState({ ...(history.state ?? {}), gxSheet: id }, "");
    const onPop = () => { poppedByUs = true; close(); };
    window.addEventListener("popstate", onPop);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab" || !el) return;
      const f = [...el.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex='0']")].filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const first = f[0]!, last = f[f.length - 1]!;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    // Lift the sheet above the on-screen keyboard.
    const vv = window.visualViewport;
    const onVv = () => { if (vv) document.documentElement.style.setProperty("--kb", `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`); };
    vv?.addEventListener("resize", onVv); vv?.addEventListener("scroll", onVv); onVv();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      document.body.style.overflow = prevOverflow;
      vv?.removeEventListener("resize", onVv); vv?.removeEventListener("scroll", onVv);
      document.documentElement.style.removeProperty("--kb");
      if (current === close) current = null;
      // Drop our history entry if the sheet closed some other way.
      if (!poppedByUs && history.state?.gxSheet === id) history.back();
      const back = opener.current;
      if (back && document.contains(back)) requestAnimationFrame(() => back.focus());
    };
  }, [open, id]);

  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className="sheet-layer">
      <div className="sheet-scrim" onClick={() => closeRef.current()} aria-hidden="true" />
      <div ref={ref} className={`sheet ${wide ? "sheet--wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby={`${id}-t`}>
        <div className="sheet__head">
          <h2 id={`${id}-t`} className="sheet__title">{title}</h2>
          <button type="button" className="btn btn--icon btn--quiet" aria-label={t.common.close} onClick={() => closeRef.current()}><Icon name="close" /></button>
        </div>
        <div className="sheet__body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
