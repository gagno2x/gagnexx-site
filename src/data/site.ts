/**
 * Public facts and links for the site. Nothing here is secret: the bot token and .env never reach the site.
 * Source: GAGNEXX v0.5.0 report (20.12.2026) and the bot's own invite builder (core/inviteUrl).
 * A link set to null shows a clear "not available yet" state instead of a broken button.
 */
export const site = {
  name: "GAGNEXX",
  version: "0.5.0",
  /** Counted by the bot's registry (allCommandData) for v0.5.0. Slash commands + context-menu actions. */
  commandCount: 43,
  moduleCount: 15,
  /** Discord application / bot user ID. */
  clientId: "1584161096808403137",
  /**
   * Invite with the minimal permission set the bot computes from its modules (no Administrator):
   * Kick/Ban Members, Manage Channels, Manage Server (AutoMod rules), View Channels, Send Messages,
   * Manage Messages, Embed Links, Attach Files, Read Message History, Mention Everyone, Connect,
   * Move Members, Manage Roles, Manage Threads, Create Public/Private Threads, Send Messages in Threads,
   * Moderate Members.
   */
  inviteUrl:
    "https://discord.com/oauth2/authorize?client_id=1584161096808403137&scope=bot+applications.commands&permissions=1494935137334" as string | null,
  /** Discord profile of the bot. */
  botProfileUrl: "https://discord.com/users/1584161096808403137" as string | null,
  /** Fill in when public. PRIVACY.md and TERMS.md exist in the bot repo but have no public URL yet. */
  supportUrl: null as string | null,
  repoUrl: null as string | null,
  privacyUrl: null as string | null,
  termsUrl: null as string | null,
  /**
   * Public site URL for canonical links and the absolute og:image Discord needs.
   * Not decided yet: set SITE_URL when building (SITE_URL=https://example.com npm run build).
   */
  siteUrl: null as string | null,
} as const;

export const invitePermissions: { ru: string; en: string; why: { ru: string; en: string } }[] = [
  { ru: "Просмотр каналов", en: "View Channels", why: { ru: "видеть каналы, где работают команды", en: "see channels where commands run" } },
  { ru: "Отправка сообщений", en: "Send Messages", why: { ru: "карточки, ответы и журналы", en: "cards, replies and logs" } },
  { ru: "Встраивание ссылок", en: "Embed Links", why: { ru: "карточки GAGNEXX", en: "GAGNEXX cards" } },
  { ru: "Прикрепление файлов", en: "Attach Files", why: { ru: "картинки в анонимках, транскрипты", en: "confession images, transcripts" } },
  { ru: "Чтение истории сообщений", en: "Read Message History", why: { ru: "жалобы на сообщения, очистка", en: "message reports, purge" } },
  { ru: "Упоминание @everyone", en: "Mention Everyone", why: { ru: "объявления с пингом, только по выбору автора", en: "announcement pings, only when the author picks it" } },
  { ru: "Управление каналами", en: "Manage Channels", why: { ru: "тикеты, голосовые комнаты, канал анонимок", en: "tickets, voice rooms, confessions channel" } },
  { ru: "Управление ролями", en: "Manage Roles", why: { ru: "панели ролей, автороль, награды за уровни", en: "role panels, autorole, level rewards" } },
  { ru: "Управление сервером", en: "Manage Server", why: { ru: "правила встроенного AutoMod Discord", en: "Discord's built-in AutoMod rules" } },
  { ru: "Управление сообщениями", en: "Manage Messages", why: { ru: "очистка, модерация анонимок", en: "purge, confession moderation" } },
  { ru: "Управление ветками", en: "Manage Threads", why: { ru: "тикеты в ветках, ветки ответов", en: "thread tickets, reply threads" } },
  { ru: "Создание публичных веток", en: "Create Public Threads", why: { ru: "обсуждение идей и анонимок", en: "discussion of suggestions and confessions" } },
  { ru: "Создание приватных веток", en: "Create Private Threads", why: { ru: "тикеты в виде веток", en: "tickets as threads" } },
  { ru: "Отправка сообщений в ветках", en: "Send Messages in Threads", why: { ru: "ответы внутри веток", en: "replies inside threads" } },
  { ru: "Тайм-аут участников", en: "Moderate Members", why: { ru: "/mod timeout", en: "/mod timeout" } },
  { ru: "Выгонять участников", en: "Kick Members", why: { ru: "/mod kick", en: "/mod kick" } },
  { ru: "Банить участников", en: "Ban Members", why: { ru: "/mod ban, временные баны", en: "/mod ban, temporary bans" } },
  { ru: "Подключаться", en: "Connect", why: { ru: "голосовые комнаты «Войти, чтобы создать»", en: "“Join to create” voice rooms" } },
  { ru: "Перемещать участников", en: "Move Members", why: { ru: "перенос в созданную комнату, /voice kick", en: "move into the new room, /voice kick" } },
];
