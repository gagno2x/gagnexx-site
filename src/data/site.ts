/**
 * Public facts and links. Nothing here is secret: the bot token and .env never reach the site.
 * Sources: the bot's v0.7 release (log: "Registered 56 commands", "Logged in as Gagnidze#8717"; /emoji was added
 * right after, so the registry now holds 57), its invite builder, and a GagneXx server invite checked against Discord's API.
 * its invite builder, and a GagneXx server invite checked against Discord's API.
 * A link set to null shows a clear "not available yet" state instead of a broken button.
 */
export const site = {
  /** Bot name as shown in Discord. DZE is its short mark. */
  botName: "Gagnidze",
  botTag: "Gagnidze#8717",
  mark: "DZE",
  /** Discord server of the project. */
  serverName: "Gagnex",
  version: "0.7.0",
  commandCount: 57,
  moduleCount: 16,
  testCount: 54,
  /** Discord application / bot user ID. */
  clientId: "1584161096808403137",
  /** Minimal permission set the bot computes from its modules (no Administrator). */
  inviteUrl:
    "https://discord.com/oauth2/authorize?client_id=1584161096808403137&scope=bot+applications.commands&permissions=1494935137334" as string | null,
  botProfileUrl: "https://discord.com/users/1584161096808403137" as string | null,
  /**
   * GagneXx server invite. It is temporary: Discord's API reports it expires 2026-12-28 17:31 UTC.
   * The site hides the link after this moment. Replace with a permanent invite when there is one.
   */
  serverInvite: { url: "https://discord.gg/xHDt34dDv", expiresAt: "2026-12-28T17:31:04Z" } as { url: string; expiresAt: string | null } | null,
  /** Fill in when public. PRIVACY.md and TERMS.md exist in the bot repo but have no public URL yet. */
  supportUrl: null as string | null,
  repoUrl: "https://github.com/gagno2x/gagnexx-site" as string | null,
  privacyUrl: null as string | null,
  termsUrl: null as string | null,
  /** Real avatar and banner are on the owner's PC, not in this repo, so the site uses the DZE mark. */
  avatarUrl: null as string | null,
  bannerUrl: null as string | null,
} as const;

/** The invite counts only while it is valid. Checked at render time in the browser. */
export function serverInviteUrl(now = Date.now()): string | null {
  const inv = site.serverInvite;
  if (!inv) return null;
  if (inv.expiresAt && Date.parse(inv.expiresAt) <= now) return null;
  return inv.url;
}

export const invitePermissions: { ru: string; en: string; why: { ru: string; en: string } }[] = [
  { ru: "Просмотр каналов", en: "View Channels", why: { ru: "видеть каналы, где работают команды", en: "see channels where commands run" } },
  { ru: "Отправка сообщений", en: "Send Messages", why: { ru: "карточки, ответы и журналы", en: "cards, replies and logs" } },
  { ru: "Встраивание ссылок", en: "Embed Links", why: { ru: "карточки бота", en: "bot cards" } },
  { ru: "Прикрепление файлов", en: "Attach Files", why: { ru: "картинки в анонимках, транскрипты", en: "confession images, transcripts" } },
  { ru: "Чтение истории сообщений", en: "Read Message History", why: { ru: "жалобы на сообщения, очистка", en: "message reports, purge" } },
  { ru: "Упоминание @everyone", en: "Mention Everyone", why: { ru: "объявления с пингом, только по выбору автора", en: "announcement pings, only when the author picks it" } },
  { ru: "Управление каналами", en: "Manage Channels", why: { ru: "тикеты, голосовые комнаты, канал анонимок", en: "tickets, voice rooms, confessions channel" } },
  { ru: "Управление ролями", en: "Manage Roles", why: { ru: "панели ролей, автороль, награды за уровни", en: "role panels, autorole, level rewards" } },
  { ru: "Управление сервером", en: "Manage Server", why: { ru: "правила встроенного AutoMod Discord", en: "Discord's built-in AutoMod rules" } },
  { ru: "Управление сообщениями", en: "Manage Messages", why: { ru: "очистка, модерация анонимок", en: "purge, confession moderation" } },
  { ru: "Управление ветками", en: "Manage Threads", why: { ru: "тикеты в ветках, ветки обсуждения идей", en: "thread tickets, idea discussion threads" } },
  { ru: "Создание публичных веток", en: "Create Public Threads", why: { ru: "обсуждение идей", en: "idea discussions" } },
  { ru: "Создание приватных веток", en: "Create Private Threads", why: { ru: "тикеты в виде веток", en: "tickets as threads" } },
  { ru: "Отправка сообщений в ветках", en: "Send Messages in Threads", why: { ru: "ответы внутри веток", en: "replies inside threads" } },
  { ru: "Тайм-аут участников", en: "Moderate Members", why: { ru: "/mute, /mod timeout", en: "/mute, /mod timeout" } },
  { ru: "Выгонять участников", en: "Kick Members", why: { ru: "/kick", en: "/kick" } },
  { ru: "Банить участников", en: "Ban Members", why: { ru: "/ban, временные баны", en: "/ban, temporary bans" } },
  { ru: "Подключаться", en: "Connect", why: { ru: "голосовые комнаты «Войти, чтобы создать»", en: "“Join to create” voice rooms" } },
  { ru: "Перемещать участников", en: "Move Members", why: { ru: "перенос в созданную комнату, /voice kick", en: "move into the new room, /voice kick" } },
];
