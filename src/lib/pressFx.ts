/**
 * Press feedback for controls: a ripple from the point of the press inside buttons, chips and swatches, and a ring
 * that bursts out of the dot on graph modules, hubs and command leaves. Keyboard presses (Enter, Space) start from
 * the centre. Nothing runs with reduced motion; the controls keep their own :active depth either way.
 */
const SURFACE = ".btn, .swatch, .cswatch, .pick, .chip, .rail__btn, .linkrow, .tree__branch, .tree__mod, .dcbtn, .crow__head, .mcard__close, .navrow";
const NODE = ".gnode, .ghub, .gleaf";

function ripple(el: HTMLElement, x: number | null, y: number | null) {
  const r = el.getBoundingClientRect();
  const clip = document.createElement("span");
  clip.className = "pfx-clip";
  const dot = document.createElement("span");
  dot.className = "pfx";
  const px = x ?? r.left + r.width / 2, py = y ?? r.top + r.height / 2;
  const size = Math.hypot(Math.max(px - r.left, r.right - px), Math.max(py - r.top, r.bottom - py)) * 2;
  dot.style.cssText = `left:${px - r.left - size / 2}px;top:${py - r.top - size / 2}px;width:${size}px;height:${size}px`;
  clip.appendChild(dot);
  if (getComputedStyle(el).position === "static") el.classList.add("pfx-host");
  el.appendChild(clip);
  dot.addEventListener("animationend", () => clip.remove(), { once: true });
  window.setTimeout(() => clip.remove(), 900);
}

function burst(el: HTMLElement) {
  const target = el.querySelector<HTMLElement>(".gnode__dot") ?? el;
  const ring = document.createElement("span");
  ring.className = "pfx-ring";
  target.appendChild(ring);
  ring.addEventListener("animationend", () => ring.remove(), { once: true });
  window.setTimeout(() => ring.remove(), 900);
  el.classList.remove("is-pressed");
  void el.offsetWidth;
  el.classList.add("is-pressed");
  window.setTimeout(() => el.classList.remove("is-pressed"), 420);
}

function fire(t: EventTarget | null, x: number | null, y: number | null) {
  if (!(t instanceof Element)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const node = t.closest<HTMLElement>(NODE);
  if (node) { burst(node); return; }
  const el = t.closest<HTMLElement>(SURFACE);
  if (!el || el.matches(":disabled, [aria-disabled=true]")) return;
  ripple(el, x, y);
}

export function installPressFx() {
  const down = (e: PointerEvent) => { if (e.button === 0) fire(e.target, e.clientX, e.clientY); };
  const key = (e: KeyboardEvent) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) fire(e.target, null, null); };
  document.addEventListener("pointerdown", down, { passive: true });
  document.addEventListener("keydown", key);
  return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
}
