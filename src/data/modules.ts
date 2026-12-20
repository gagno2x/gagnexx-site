import type { L10n } from "../i18n/types";

export type ModuleId =
  | "core" | "setup" | "giveaways" | "moderation" | "tickets" | "roles" | "protection" | "levels"
  | "fun" | "suggestions" | "confessions" | "voice" | "announce" | "utility" | "cards";

export type DemoId = "giveaway" | "tickets" | "voice" | "levels" | "fun" | "setup";

export interface BotModule {
  id: ModuleId;
  icon: IconName;
  name: L10n;
  /** Short graph label. */
  short: L10n;
  summary: L10n;
  /** Who gets value from it: owners/staff or every member. */
  forWhom: "staff" | "members" | "both";
  example: string;
  demo?: DemoId;
  /** Shown on the graph from the start. */
  entry?: boolean;
}

export type IconName =
  | "core" | "setup" | "gift" | "shield" | "ticket" | "roles" | "lock" | "levels" | "spark"
  | "idea" | "mask" | "voice" | "megaphone" | "tool" | "card";

/** The 15 modules of GAGNEXX v0.5.0. Each one is switched on or off per server with /gx modules. */
export const modules: BotModule[] = [
  {
    id: "giveaways", icon: "gift", entry: true, demo: "giveaway", forWhom: "both",
    name: { ru: "Розыгрыши", en: "Giveaways" }, short: { ru: "Розыгрыши", en: "Giveaways" },
    summary: {
      ru: "Условия по ролям, возрасту аккаунта и стажу на сервере, расписание, реролл и кнопка «Получить приз». Перезапуск бота розыгрыш не сбрасывает.",
      en: "Entry rules by role, account age and time on the server, scheduling, rerolls and a Claim prize button. A bot restart doesn't reset a giveaway.",
    },
    example: "/giveaway start prize:Nitro winners:1 duration:1d",
  },
  {
    id: "tickets", icon: "ticket", entry: true, demo: "tickets", forWhom: "both",
    name: { ru: "Тикеты", en: "Tickets" }, short: { ru: "Тикеты", en: "Tickets" },
    summary: {
      ru: "Панели с темами и формой, приватный канал или ветка, ответственный, приоритет и статусы. Транскрипты видит только стафф.",
      en: "Panels with topics and a form, a private channel or thread, an assignee, priority and statuses. Only staff see transcripts.",
    },
    example: "/ticket transcript",
  },
  {
    id: "moderation", icon: "shield", entry: true, forWhom: "staff",
    name: { ru: "Модерация", en: "Moderation" }, short: { ru: "Модерация", en: "Moderation" },
    summary: {
      ru: "Предупреждения, тайм-ауты, баны с номерами дел, приватные заметки, жалобы через ПКМ и апелляции. Права и иерархия ролей проверяются при каждом действии.",
      en: "Warnings, timeouts and bans with case numbers, private notes, right-click reports and appeals. Permissions and role hierarchy are checked on every action.",
    },
    example: "/mod timeout @Nika 1h",
  },
  {
    id: "voice", icon: "voice", entry: true, demo: "voice", forWhom: "members",
    name: { ru: "Голосовые комнаты", en: "Voice rooms" }, short: { ru: "Голос", en: "Voice" },
    summary: {
      ru: "Канал «Войти, чтобы создать» даёт каждому свою комнату: имя, лимит, закрытый вход, передача владения. Пустые комнаты удаляются сами.",
      en: "A “Join to create” channel gives everyone their own room: name, limit, lock, ownership transfer. Empty rooms clean themselves up.",
    },
    example: "/voice limit 5",
  },
  {
    id: "levels", icon: "levels", entry: true, demo: "levels", forWhom: "members",
    name: { ru: "Уровни", en: "Levels" }, short: { ru: "Уровни", en: "Levels" },
    summary: {
      ru: "Опыт за сообщения (не чаще раза в минуту) и за голос, если в канале минимум двое. Карточка /rank, таблица лидеров и роли за уровни.",
      en: "XP for messages (at most once a minute) and for voice when at least two people are in. A /rank card, a leaderboard and level roles.",
    },
    example: "/rank",
  },
  {
    id: "fun", icon: "spark", entry: true, demo: "fun", forWhom: "members",
    name: { ru: "Развлечения", en: "Fun" }, short: { ru: "Развлечения", en: "Fun" },
    summary: {
      ru: "/hug, /pat, /highfive и ещё девять действий: карточки с GIF, подписи, «Ответить тем же» и счётчик. Реакции, 8ball, монетка, кубик и свои GIF сервера.",
      en: "/hug, /pat, /highfive and nine more actions: GIF cards, captions, Return the favour and a counter. Reactions, 8ball, coin, dice and the server's own GIFs.",
    },
    example: "/hug @Nika",
  },
  {
    id: "setup", icon: "setup", demo: "setup", forWhom: "staff",
    name: { ru: "Настройка", en: "Setup" }, short: { ru: "Настройка", en: "Setup" },
    summary: {
      ru: "Мастер /gx setup в три шага с профилями «Игровой сервер», «Сообщество» и «Команда». Сначала показывает изменения, потом применяет. /gx check объясняет, что сломано и как починить.",
      en: "A three-step /gx setup wizard with Gaming server, Community and Team profiles. It shows the changes before applying them. /gx check explains what's broken and how to fix it.",
    },
    example: "/gx setup",
  },
  {
    id: "core", icon: "core", forWhom: "both",
    name: { ru: "Ядро", en: "Core" }, short: { ru: "Ядро", en: "Core" },
    summary: {
      ru: "/help показывает только команды, доступные вам, с примерами. /about, /ping и компактное меню /gx menu.",
      en: "/help lists only the commands you can use, with examples. /about, /ping and the compact /gx menu.",
    },
    example: "/help",
  },
  {
    id: "roles", icon: "roles", forWhom: "both",
    name: { ru: "Роли и приветствия", en: "Roles & welcome" }, short: { ru: "Роли", en: "Roles" },
    summary: {
      ru: "Панели самовыдачи ролей (несколько, одна из списка, временные), автороль, правила с кнопкой, приветствие и прощание карточкой. Роли с правами админа выдать через панель нельзя.",
      en: "Self-role panels (multiple, pick one, temporary), autorole, rules with a button, welcome and goodbye cards. Roles with admin permissions can't be handed out through a panel.",
    },
    example: "/roles add",
  },
  {
    id: "protection", icon: "lock", forWhom: "staff",
    name: { ru: "Защита", en: "Protection" }, short: { ru: "Защита", en: "Protection" },
    summary: {
      ru: "/automod ставит готовые правила встроенного AutoMod Discord: спам, массовые упоминания, инвайты, мат. /lockdown закрывает сервер при рейде и точно восстанавливает права после.",
      en: "/automod sets up Discord's built-in AutoMod rules: spam, mass mentions, invites, profanity. /lockdown closes the server during a raid and restores permissions exactly afterwards.",
    },
    example: "/lockdown",
  },
  {
    id: "suggestions", icon: "idea", forWhom: "both",
    name: { ru: "Идеи", en: "Suggestions" }, short: { ru: "Идеи", en: "Ideas" },
    summary: {
      ru: "/suggest публикует идею с голосованием 👍/👎 и веткой обсуждения. Стафф меняет статус, автор получает уведомление.",
      en: "/suggest posts an idea with 👍/👎 voting and a discussion thread. Staff change its status and the author is notified.",
    },
    example: "/suggest",
  },
  {
    id: "confessions", icon: "mask", forWhom: "members",
    name: { ru: "Анонимки", en: "Confessions" }, short: { ru: "Анонимки", en: "Confessions" },
    summary: {
      ru: "/confess отправляет текст и картинку анонимно или от своего имени в отдельный канал. Ответы в ветках, кулдаун 15 минут, премодерация по желанию. Просмотр автора модератором пишется в журнал.",
      en: "/confess posts text and an image anonymously or as yourself to a dedicated channel. Replies in threads, a 15-minute cooldown, optional review. A moderator revealing the author is always logged.",
    },
    example: "/confess text:Спасибо за вчерашнюю игру!",
  },
  {
    id: "announce", icon: "megaphone", forWhom: "staff",
    name: { ru: "Объявления", en: "Announcements" }, short: { ru: "Объявления", en: "Announce" },
    summary: {
      ru: "Форма, предпросмотр и публикация с цветом, картинкой и пингом. ЛС приходят только тем, кто подписался кнопкой.",
      en: "A form, a preview and publishing with colour, image and ping. DMs go only to people who subscribed with a button.",
    },
    example: "/announce create",
  },
  {
    id: "utility", icon: "tool", forWhom: "members",
    name: { ru: "Утилиты", en: "Utilities" }, short: { ru: "Утилиты", en: "Utilities" },
    summary: {
      ru: "Напоминания /remind, сведения об участнике и сервере, аватар.",
      en: "Reminders with /remind, member and server info, avatars.",
    },
    example: "/remind me",
  },
  {
    id: "cards", icon: "card", forWhom: "both",
    name: { ru: "Карточки", en: "Cards" }, short: { ru: "Карточки", en: "Cards" },
    summary: {
      ru: "/gx profile: уровень, интересы, розыгрыши и активность, профиль можно скрыть. /gx brief: сводка для стаффа за день или неделю со ссылками.",
      en: "/gx profile: level, interests, giveaways and activity, and it can be hidden. /gx brief: a daily or weekly staff digest with links.",
    },
    example: "/gx profile",
  },
];

export const moduleById = Object.fromEntries(modules.map((m) => [m.id, m])) as Record<ModuleId, BotModule>;

/**
 * Graph edges. "link" means the modules really share data or one triggers the other in the bot.
 * "scenario" means they are used together in a common flow but are not integrated.
 */
export interface GraphEdge { from: ModuleId; to: ModuleId; kind: "link" | "scenario"; label: L10n }

export const edges: GraphEdge[] = [
  { from: "giveaways", to: "announce", kind: "scenario", label: { ru: "Событие: объявить и разыграть приз", en: "Event: announce it, then run a giveaway" } },
  { from: "confessions", to: "moderation", kind: "link", label: { ru: "Жалоба 🚩 на анонимку уходит модераторам", en: "A 🚩 report on a confession goes to moderators" } },
  { from: "levels", to: "roles", kind: "link", label: { ru: "/levels reward выдаёт роль за уровень", en: "/levels reward grants a role at a level" } },
  { from: "voice", to: "levels", kind: "link", label: { ru: "Опыт за время в голосе", en: "XP for time in voice" } },
  { from: "cards", to: "levels", kind: "link", label: { ru: "/gx profile показывает уровень", en: "/gx profile shows the level" } },
  { from: "cards", to: "moderation", kind: "link", label: { ru: "/gx brief собирает жалобы для стаффа", en: "/gx brief collects reports for staff" } },
  { from: "setup", to: "moderation", kind: "link", label: { ru: "/gx logs и /gx staff: журнал и роли стаффа", en: "/gx logs and /gx staff: log channel and staff roles" } },
  { from: "setup", to: "tickets", kind: "scenario", label: { ru: "Первый запуск: настроить сервер, открыть поддержку", en: "First run: set up the server, open support" } },
  { from: "moderation", to: "protection", kind: "scenario", label: { ru: "Рейд: /lockdown, потом разбор дел", en: "Raid: /lockdown, then review the cases" } },
  { from: "suggestions", to: "announce", kind: "scenario", label: { ru: "Идею приняли: рассказать всем", en: "Idea accepted: tell everyone" } },
  { from: "roles", to: "setup", kind: "scenario", label: { ru: "Новичкам: правила, автороль и приветствие", en: "For newcomers: rules, autorole and a welcome" } },
];
