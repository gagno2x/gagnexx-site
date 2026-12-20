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
 * Banner: a slice of volcanic glass. Layered facets in the theme's dark tones and one thin sheen line.
 * Flat fills only; the shape of the facets gives the depth.
 */
export function Banner({ className }: { className?: string }) {
  return (
    <svg className={`banner ${className ?? ""}`} viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="600" height="200" fill="var(--bn-0)" />
      <path d="M0 200V96l120-52 96 40 132-70 120 46L600 18v182z" fill="var(--bn-1)" />
      <path d="M0 200v-58l150-46 108 58 128-84 110 66 104-40v104z" fill="var(--bn-2)" />
      <path d="M120 44l96 40-56 70-90-58z" fill="var(--bn-3)" />
      <path d="M348 14l120 46-82 50-38-48z" fill="var(--bn-3)" />
      <path d="M386 110l110 66-152 24z" fill="var(--bn-1)" />
      <path d="M0 96l120-52 96 40 132-70 120 46L600 18" fill="none" stroke="var(--sheen)" strokeWidth="1.2" opacity="0.85" />
      <path d="M216 84l-56 70M348 14l38 48 82-2" fill="none" stroke="var(--sheen)" strokeWidth="0.7" opacity="0.45" />
      <path d="M430 46c38 10 82 6 120-14" fill="none" stroke="var(--sheen)" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
      <text x="560" y="132" textAnchor="end" fontFamily="Manrope, system-ui, sans-serif" fontWeight="800" fontSize="64" letterSpacing="2" fill="none" stroke="var(--sheen)" strokeWidth="1" opacity="0.35">DZE</text>
    </svg>
  );
}
