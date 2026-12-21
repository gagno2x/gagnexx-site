import type { IconName } from "../data/modules";

export type UiIcon = IconName | "copy" | "check" | "search" | "palette" | "close" | "menu" | "link" | "reset" | "discord" | "external" | "arrow"
  | "sun" | "moon" | "monitor" | "chevron" | "list" | "map" | "cube" | "user" | "play" | "server" | "alert"
  | "chat" | "file" | "bell" | "clock" | "target" | "pipette";

/** Line icons on a 24px grid, 1.7px stroke. */
const paths: Record<UiIcon, string> = {
  core: "M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 3v18M4 7.5l8 4.5 8-4.5",
  setup: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M16 4v4M10 10v4M18 16v4",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-3-6-3-6-.5S10 7 12 7zm0 0c2-3 6-3 6-.5S14 7 12 7z",
  shield: "M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3zM9 12l2 2 4-4",
  ticket: "M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4V7zM14 7v10",
  roles: "M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5l1.2 2.4L20 8l-2 1.9.5 2.6L16 11.3l-2.4 1.2.4-2.6L12 8l2.8-.6L16 5z",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3M12 15v2",
  levels: "M4 20V14M10 20V10M16 20V6M4 20h16",
  spark: "M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3",
  idea: "M9 18h6M10 21h4M12 3a6 6 0 00-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0012 3z",
  mask: "M4 6c3 1 13 1 16 0v5c0 4.4-3.6 8-8 8s-8-3.6-8-8V6zM8 11c.8-.7 2.2-.7 3 0M13 11c.8-.7 2.2-.7 3 0M10 15c1.2.8 2.8.8 4 0",
  voice: "M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3M8 21h8",
  megaphone: "M4 10v4h3l7 4V6l-7 4H4zM17 9a4 4 0 010 6M8 14l1 5h2l-1-4.5",
  tool: "M14.5 5.5a4 4 0 00-5 5L4 16l4 4 5.5-5.5a4 4 0 005-5l-2.5 2.5-2.5-.5-.5-2.5 2.5-2.5z",
  card: "M3 6h18v12H3zM7 10h4M7 14h7M15 10h2v4h-2z",
  copy: "M8 8h11v11H8zM5 16V5h11",
  check: "M5 12l5 5 9-10",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5",
  palette: "M12 3a9 9 0 000 18c1.1 0 1.6-.8 1.3-1.7-.4-1 .3-2.3 1.5-2.3H17a4 4 0 004-4c0-5.5-4-10-9-10zM7.5 11a1 1 0 100-2 1 1 0 000 2zM11 7.5a1 1 0 100-2 1 1 0 000 2zM15.5 8.5a1 1 0 100-2 1 1 0 000 2z",
  close: "M6 6l12 12M18 6L6 18",
  menu: "M4 7h16M4 12h16M4 17h16",
  link: "M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1",
  reset: "M4 12a8 8 0 108-8 8 8 0 00-6 2.7M4 4v5h5",
  discord: "M8 7c1.2-.5 2.6-.8 4-.8s2.8.3 4 .8l1.5-1.5c1.8.8 3 2.3 3.5 4 .6 2.3.5 4.8 0 7-1.3 1-2.7 1.7-4.2 2l-1-1.8M8 7L6.5 5.5c-1.8.8-3 2.3-3.5 4-.6 2.3-.5 4.8 0 7 1.3 1 2.7 1.7 4.2 2l1-1.8M7.5 16c2.8 1.3 6.2 1.3 9 0M9.5 13a1 1 0 100-2 1 1 0 000 2zM14.5 13a1 1 0 100-2 1 1 0 000 2z",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  arrow: "M5 12h14M13 6l6 6-6 6",
  sun: "M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19",
  moon: "M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z",
  monitor: "M3 5h18v11H3zM8 20h8M12 16v4",
  chevron: "M6 9l6 6 6-6",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  map: "M12 12m-2.5 0a2.5 2.5 0 105 0 2.5 2.5 0 10-5 0M5 5m-2 0a2 2 0 104 0 2 2 0 10-4 0M19 6m-2 0a2 2 0 104 0 2 2 0 10-4 0M18 19m-2 0a2 2 0 104 0 2 2 0 10-4 0M6.5 6.5l3.6 3.6M17.2 7.2l-3.2 3M16.5 17.5l-2.6-3.6",
  cube: "M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.6-7 8-7s8 3 8 7",
  play: "M7 4l13 8-13 8V4z",
  server: "M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01",
  alert: "M12 3l10 18H2L12 3zM12 10v5M12 18h.01",
  chat: "M4 5h16v11H9l-5 4V5zM8 9h8M8 12h5",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  bell: "M6 16V11a6 6 0 0112 0v5l2 2H4l2-2zM10 20a2 2 0 004 0",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  target: "M12 20a8 8 0 100-16 8 8 0 000 16zM12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3",
  pipette: "M14 4l6 6-2 2-6-6 2-2zM12 6l-8 8v4h4l8-8",
};

export function Icon({ name, size = 20, className }: { name: UiIcon; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[name]} />
    </svg>
  );
}
