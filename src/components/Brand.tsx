/**
 * Gagnidze brand pieces. DZE is the bot's short mark: a chipped shard of black glass with the three letters cut in.
 * Real avatar and banner files aren't in this repo yet, so these neutral marks stand in (see site.avatarUrl).
 */
const SHARD = "M7 1.5h18l5.5 9-2.5 15.5-9 4.5H9L2 22.5l-.5-12z";

export function DzeMark({ size = 32, className, title }: { size?: number; className?: string; title?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title} focusable="false">
      <path d={SHARD} fill="var(--mark-fill, #0E0F13)" stroke="var(--mark-edge, var(--edge))" strokeWidth="1" strokeLinejoin="round" />
      <path d="M7 1.5l5 8.5h11l2-8.5M12 10l-10.5.5M23 10l7.5.5" fill="none" stroke="var(--sheen)" strokeWidth="0.6" opacity="0.7" />
      <text x="16" y="22.2" textAnchor="middle" fontFamily="Manrope, system-ui, sans-serif" fontWeight="800" fontSize="9.6" letterSpacing="0.2" fill="var(--mark-text, #F0F2F5)">DZE</text>
    </svg>
  );
}

/** Profile avatar: the shard on a ring cut out of the banner. */
export function DzeAvatar({ size = 72, label }: { size?: number; label: string }) {
  return (
    <span className="avatar-dze" style={{ width: size, height: size }} role="img" aria-label={label}>
      <DzeMark size={Math.round(size * 0.72)} />
    </span>
  );
}

/**
 * Banner: black obsidian in a studio. A large fragment on the right runs off the frame, with smooth conchoidal
 * fracture arcs and a thin silver highlight along its top edge; the light comes from one cold side source.
 * The left side stays calm and dark for the DZE letters. Flat fills plus a few translucent glints, no gradients.
 * Two crops: wide for cards above 380 px, narrow so the highlight and the fragment stay visible at 280–350 px.
 */
function Fragment({ w, h }: { w: number; h: number }) {
  // The fragment lives in the right part of the crop; P maps (0..1, 0..1) into it so both crops keep the whole shape.
  const L = w * (w < 400 ? 0.42 : 0.5), R = w + 12;
  const P = (x: number, y: number) => `${(L + (R - L) * x).toFixed(1)} ${(h * y).toFixed(1)}`;
  const top = `M${P(0, 1.02)} C ${P(0.1, 0.62)}, ${P(0.3, 0.3)}, ${P(0.55, 0.18)} C ${P(0.72, 0.1)}, ${P(0.88, 0.05)}, ${P(1, 0.03)}`;
  const facet = `M${P(0.2, 1.02)} C ${P(0.3, 0.72)}, ${P(0.48, 0.52)}, ${P(0.7, 0.46)} C ${P(0.84, 0.42)}, ${P(0.94, 0.42)}, ${P(1, 0.43)}`;
  const low = `M${P(0.5, 1.02)} C ${P(0.6, 0.84)}, ${P(0.8, 0.74)}, ${P(1, 0.72)}`;
  return (
    <>
      <path d={`${top} L ${P(1, 1.02)} Z`} fill="var(--bn-frag)" />
      <path d={`${facet} L ${P(1, 1.02)} Z`} fill="var(--bn-facet)" />
      <path d={`${low} L ${P(1, 1.02)} Z`} fill="var(--bn-frag)" />
      {/* Conchoidal fracture arcs. */}
      <path d={facet} fill="none" stroke="var(--bn-arc)" strokeWidth="0.9" opacity="0.6" />
      <path d={low} fill="none" stroke="var(--bn-arc)" strokeWidth="0.8" opacity="0.45" />
      <path d={`M${P(0.42, 0.34)} C ${P(0.55, 0.42)}, ${P(0.7, 0.4)}, ${P(0.84, 0.3)}`} fill="none" stroke="var(--bn-arc)" strokeWidth="0.8" opacity="0.4" />
      {/* Cool lavender reflection on the lit face. */}
      <path d={`M${P(0.36, 0.78)} C ${P(0.5, 0.6)}, ${P(0.7, 0.54)}, ${P(0.9, 0.55)} C ${P(0.74, 0.66)}, ${P(0.56, 0.76)}, ${P(0.36, 0.78)} Z`} fill="var(--bn-glint)" opacity="var(--bn-glint-op)" />
      {/* Silver highlight along the top edge, brightest where the cold light hits. */}
      <path d={top} fill="none" stroke="var(--bn-arc)" strokeWidth="1.2" />
      <path d={`M${P(0.24, 0.42)} C ${P(0.34, 0.3)}, ${P(0.44, 0.23)}, ${P(0.58, 0.17)}`} fill="none" stroke="var(--sheen)" strokeWidth="2.4" strokeLinecap="round" />
    </>
  );
}

export function Banner({ className }: { className?: string }) {
  return (
    <span className={`banner ${className ?? ""}`} aria-hidden="true">
      {([["wide", 600, 200], ["narrow", 340, 112]] as const).map(([k, w, h]) => (
        <svg key={k} className={`banner__svg banner--${k}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMaxYMid slice" focusable="false">
          <rect width={w} height={h} fill="var(--bn-0)" />
          <path d={`M0 ${h * 0.74} C ${w * 0.16} ${h * 0.68}, ${w * 0.3} ${h * 0.78}, ${w * 0.44} ${h} L0 ${h} Z`} fill="var(--bn-low)" />
          <Fragment w={w} h={h} />
          <text x="22" y={k === "wide" ? 44 : 36} fontFamily="Manrope, system-ui, sans-serif" fontWeight="800" fontSize={k === "wide" ? 24 : 20} letterSpacing="3" fill="var(--bn-mark)">DZE</text>
        </svg>
      ))}
    </span>
  );
}
