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
      <text x="16" y="22.2" textAnchor="middle" fontFamily="'Fira Sans Condensed', system-ui, sans-serif" fontWeight="700" fontSize="9.6" letterSpacing="0.2" fill="var(--mark-text, #F0F2F5)">DZE</text>
    </svg>
  );
}

/** Profile avatar: the shard on a ring cut out of the banner. */
const asset = (f: string) => `${import.meta.env.BASE_URL}img/${f}`;

/** Gagnidze's real Discord avatar, cut to a circle. */
export function BotAvatar({ size = 72, label, className, eager }: { size?: number; label?: string; className?: string; eager?: boolean }) {
  const src = size > 120 ? "avatar-512.jpg" : size > 48 ? "avatar-192.jpg" : "avatar-96.jpg";
  return (
    <img className={`bot-avatar ${className ?? ""}`} src={asset(src)} width={size} height={size} alt={label ?? ""} aria-hidden={label ? undefined : true}
      decoding="async" loading={eager ? "eager" : "lazy"} draggable={false} />
  );
}

/** Gagnidze's real Discord banner. Phones get a tighter crop that keeps the wordmark and the dragon readable. */
export function Banner({ className }: { className?: string }) {
  return (
    <picture className={`banner ${className ?? ""}`}>
      <source media="(max-width: 520px)" srcSet={asset("banner-phone.jpg")} />
      <img className="banner__img" src={asset("banner-wide.jpg")} alt="" aria-hidden="true" decoding="async" draggable={false} />
    </picture>
  );
}
