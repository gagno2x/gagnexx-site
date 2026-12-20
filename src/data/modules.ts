import type { L10n } from "../i18n/types";

export type ModuleId =
  | "core" | "setup" | "giveaways" | "moderation" | "tickets" | "roles" | "protection" | "levels"
  | "fun" | "suggestions" | "confessions" | "custom" | "voice" | "announce" | "utility" | "cards";

export type DemoId = "giveaway" | "tickets" | "voice" | "levels" | "fun" | "setup";

export interface BotModule {
  id: ModuleId;
  icon: IconName;
  name: L10n;
  /** Short graph label. */
  short: L10n;
  summary: L10n;
  /** The benefit in one line, for cards. */
  tagline: L10n;
  /** When a server needs it. */
  when: L10n;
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

/** The 16 modules of Gagnidze v0.7.0. Each one is switched on or off per server with /gx modules. */
export const modules: BotModule[] = [
  {
    id: "giveaways", icon: "gift", entry: true, demo: "giveaway", forWhom: "both",
    name: { ru: "Розыгрыши", en: "Giveaways" }, short: { ru: "Розыгрыши", en: "Giveaways" },
    summary: {
      ru: "Условия по ролям, возрасту аккаунта и стажу на сервере, расписание, реролл и кнопка «Получить приз». Перезапуск бота розыгрыш не сбрасывает.",
      en: "Entry rules by role, account age and time on the server, scheduling, rerolls and a Claim prize button. A bot restart doesn't reset a giveaway.",
    },
    tagline: { ru: "Честные розыгрыши с условиями и рероллом", en: "Fair giveaways with entry rules and rerolls" },
    when: { ru: "Когда разыгрываешь призы за активность, ивенты или буст и хочешь честный выбор победителя.", en: "When you give away prizes for activity, events or boosts and want a fair draw." },
    example: "/giveaway start prize:Nitro winners:1 duration:1d",
  },
  {
    id: "tickets", icon: "ticket", entry: true, demo: "tickets", forWhom: "both",
    name: { ru: "Тикеты", en: "Tickets" }, short: { ru: "Тикеты", en: "Tickets" },
    summary: {
      ru: "Панели с темами и формой, приватный канал или ветка, ответственный, приоритет и статусы. Транскрипты видит только стафф.",
      en: "Panels with topics and a form, a private channel or thread, an assignee, priority and statuses. Only staff see transcripts.",
    },
    tagline: { ru: "Приватная поддержка с ответственным и статусами", en: "Private support with assignees and statuses" },
    when: { ru: "Когда вопросы и жалобы теряются в общем чате и стаффу нужно место для разговора один на один.", en: "When questions and reports get lost in chat and staff need a one-to-one space." },
    example: "/ticket transcript",
  },
  {
    id: "moderation", icon: "shield", entry: true, forWhom: "staff",
    name: { ru: "Модерация", en: "Moderation" }, short: { ru: "Модерация", en: "Moderation" },
    summary: {
      ru: "Короткие /ban, /kick, /mute, /warn и полный /mod с номерами дел, заметками, жалобами через ПКМ и апелляциями. Права и иерархия ролей проверяются при каждом действии.",
      en: "Short /ban, /kick, /mute, /warn plus the full /mod with case numbers, notes, right-click reports and appeals. Permissions and role hierarchy are checked on every action.",
    },
    tagline: { ru: "Баны, муты и варны с историей дел", en: "Bans, mutes and warns with case history" },
    when: { ru: "Когда серверу нужны понятные наказания с историей, а участникам — способ пожаловаться и обжаловать.", en: "When the server needs clear actions with history, and members need a way to report and appeal." },
    example: "/mute @Nika",
  },
  {
    id: "voice", icon: "voice", entry: true, demo: "voice", forWhom: "members",
    name: { ru: "Голосовые комнаты", en: "Voice rooms" }, short: { ru: "Голос", en: "Voice" },
    summary: {
      ru: "Канал «Войти, чтобы создать» даёт каждому свою комнату: имя, лимит, закрытый вход, передача владения. Пустые комнаты удаляются сами.",
      en: "A “Join to create” channel gives everyone their own room: name, limit, lock, ownership transfer. Empty rooms clean themselves up.",
    },
    tagline: { ru: "Своя голосовая комната в один заход", en: "Your own voice room in one join" },
    when: { ru: "Когда людям нужны свои голосовые комнаты на вечер без ручной возни с каналами.", en: "When people need their own voice rooms for the evening without manual channel work." },
    example: "/voice limit 5",
  },
  {
    id: "levels", icon: "levels", entry: true, demo: "levels", forWhom: "members",
    name: { ru: "Уровни", en: "Levels" }, short: { ru: "Уровни", en: "Levels" },
    summary: {
      ru: "Опыт за сообщения (не чаще раза в минуту) и за голос, если в канале минимум двое. Карточка /rank, таблица лидеров и роли за уровни.",
      en: "XP for messages (at most once a minute) and for voice when at least two people are in. A /rank card, a leaderboard and level roles.",
    },
    tagline: { ru: "Опыт за общение и роли за уровни", en: "XP for chatting and roles for levels" },
    when: { ru: "Когда хочешь отмечать активных участников и выдавать роли за опыт.", en: "When you want to recognise active members and hand out roles for XP." },
    example: "/rank",
  },
  {
    id: "fun", icon: "spark", entry: true, demo: "fun", forWhom: "members",
    name: { ru: "Развлечения", en: "Fun" }, short: { ru: "Развлечения", en: "Fun" },
    summary: {
      ru: "18 действий вроде /hug, /pat и /bonk: карточки с аниме-GIF, подписи, «Ответить тем же» и счётчик. 21 эмоция в /react, шар 8 с 39 ответами, монетка, кубик и свои GIF сервера.",
      en: "18 actions such as /hug, /pat and /bonk: anime GIF cards, captions, Return the favour and a counter. 21 emotions in /react, an 8-ball with 39 answers, coin, dice and the server's own GIFs.",
    },
    tagline: { ru: "Обнимашки, реакции и мини-игры", en: "Hugs, reactions and mini games" },
    when: { ru: "Когда чату нужно живое общение: обнимашки, реакции и мини-игры.", en: "When chat needs some life: hugs, reactions and mini games." },
    example: "/hug @Nika",
  },
  {
    id: "setup", icon: "setup", demo: "setup", forWhom: "staff",
    name: { ru: "Настройка", en: "Setup" }, short: { ru: "Настройка", en: "Setup" },
    summary: {
      ru: "Мастер /gx setup в три шага с профилями «Игровой сервер», «Сообщество» и «Команда». Сначала показывает изменения, потом применяет. /gx check объясняет, что сломано и как починить.",
      en: "A three-step /gx setup wizard with Gaming server, Community and Team profiles. It shows the changes before applying them. /gx check explains what's broken and how to fix it.",
    },
    tagline: { ru: "Мастер настройки и диагностика сервера", en: "Setup wizard and server diagnostics" },
    when: { ru: "В первый день: бот сам создаст нужное и подскажет, что сломано.", en: "On day one: the bot creates what's needed and tells you what's broken." },
    example: "/gx setup",
  },
  {
    id: "core", icon: "core", forWhom: "both",
    name: { ru: "Ядро", en: "Core" }, short: { ru: "Ядро", en: "Core" },
    summary: {
      ru: "/help показывает только команды, доступные вам, с примерами. /about, /ping и компактное меню /gx menu.",
      en: "/help lists only the commands you can use, with examples. /about, /ping and the compact /gx menu.",
    },
    tagline: { ru: "Справка только по доступным командам", en: "Help that lists only what you can use" },
    when: { ru: "Всегда: справка показывает только то, что доступно конкретному человеку.", en: "Always: help shows only what that person can use." },
    example: "/help",
  },
  {
    id: "roles", icon: "roles", forWhom: "both",
    name: { ru: "Роли и приветствия", en: "Roles & welcome" }, short: { ru: "Роли", en: "Roles" },
    summary: {
      ru: "Панели самовыдачи ролей (несколько, одна из списка, временные), автороль, правила с кнопкой, приветствие и прощание карточкой. Роли с правами админа выдать через панель нельзя.",
      en: "Self-role panels (multiple, pick one, temporary), autorole, rules with a button, welcome and goodbye cards. Roles with admin permissions can't be handed out through a panel.",
    },
    tagline: { ru: "Самовыдача ролей, правила и приветствия", en: "Self roles, rules and welcomes" },
    when: { ru: "Когда новичкам нужны правила, приветствие и роли без помощи модератора.", en: "When newcomers need rules, a welcome and roles without a moderator's help." },
    example: "/roles add",
  },
  {
    id: "protection", icon: "lock", forWhom: "staff",
    name: { ru: "Защита", en: "Protection" }, short: { ru: "Защита", en: "Protection" },
    summary: {
      ru: "/automod ставит готовые правила встроенного AutoMod Discord: спам, массовые упоминания, инвайты, мат. /lockdown закрывает сервер при рейде и точно восстанавливает права после.",
      en: "/automod sets up Discord's built-in AutoMod rules: spam, mass mentions, invites, profanity. /lockdown closes the server during a raid and restores permissions exactly afterwards.",
    },
    tagline: { ru: "AutoMod и lockdown против спама и рейдов", en: "AutoMod and lockdown against spam and raids" },
    when: { ru: "Когда сервер растёт и нужен фильтр спама и быстрый ответ на рейд.", en: "When the server grows and needs spam filtering and a quick answer to raids." },
    example: "/lockdown",
  },
  {
    id: "suggestions", icon: "idea", forWhom: "both",
    name: { ru: "Идеи", en: "Suggestions" }, short: { ru: "Идеи", en: "Ideas" },
    summary: {
      ru: "/suggest публикует идею с голосованием 👍/👎 и веткой обсуждения. Стафф меняет статус, автор получает уведомление.",
      en: "/suggest posts an idea with 👍/👎 voting and a discussion thread. Staff change its status and the author is notified.",
    },
    tagline: { ru: "Идеи участников с голосованием", en: "Members' ideas with voting" },
    when: { ru: "Когда идеи участников хочется собирать в одном месте и честно голосовать.", en: "When you want members' ideas in one place with honest voting." },
    example: "/suggest",
  },
  {
    id: "confessions", icon: "mask", forWhom: "members",
    name: { ru: "Анонимки", en: "Confessions" }, short: { ru: "Анонимки", en: "Confessions" },
    summary: {
      ru: "/confess отправляет текст и картинку анонимно или от своего имени в отдельный канал, можно указать «Кому» простым текстом. Упоминания и @everyone отклоняются, кулдаун 15 минут, премодерация по желанию. Просмотр автора модератором пишется в журнал.",
      en: "/confess posts text and an image anonymously or as yourself to a dedicated channel, with an optional plain-text “To whom”. Mentions and @everyone are refused, a 15-minute cooldown, optional review. A moderator revealing the author is always logged.",
    },
    tagline: { ru: "Анонимные посты под контролем модераторов", en: "Anonymous posts that moderators keep in check" },
    when: { ru: "Когда сообществу хочется писать анонимно, а модераторам — держать это под контролем.", en: "When the community wants to post anonymously and moderators need to keep it in check." },
    example: "/confess text:Спасибо за вчерашнюю игру!",
  },
  {
    id: "custom", icon: "spark", forWhom: "both",
    name: { ru: "Свои команды", en: "Custom commands" }, short: { ru: "Свои команды", en: "Custom" },
    summary: {
      ru: "Стафф создаёт свои ответы с картинкой и цветом, участники запускают их через /c с подсказками. Можно {user}, {server}, {members}, {channel}; упоминания запрещены. Владелец бота добавляет свои эмодзи через /emoji, и бот подставляет их вместо обычных.",
      en: "Staff create their own replies with an image and colour; members run them with /c, with suggestions as they type. {user}, {server}, {members}, {channel} work; mentions are refused. The bot owner adds emojis with /emoji and the bot uses them instead of standard ones.",
    },
    tagline: { ru: "Свои ответы с картинками: /c название", en: "Your own replies with images: /c name" },
    when: { ru: "Когда на сервере есть повторяющиеся ответы: правила, ссылки, приветствия, мемы.", en: "When the server keeps repeating the same answers: rules, links, greetings, memes." },
    example: "/c name:правила",
  },
  {
    id: "announce", icon: "megaphone", forWhom: "staff",
    name: { ru: "Объявления", en: "Announcements" }, short: { ru: "Объявления", en: "Announce" },
    summary: {
      ru: "Форма, предпросмотр и публикация с цветом, картинкой и пингом. ЛС приходят только тем, кто подписался кнопкой.",
      en: "A form, a preview and publishing with colour, image and ping. DMs go only to people who subscribed with a button.",
    },
    tagline: { ru: "Объявления с предпросмотром и ЛС по подписке", en: "Announcements with preview and opt-in DMs" },
    when: { ru: "Когда важные новости должны дойти до всех, а ЛС — только до подписчиков.", en: "When news must reach everyone and DMs only reach subscribers." },
    example: "/announce create",
  },
  {
    id: "utility", icon: "tool", forWhom: "members",
    name: { ru: "Утилиты", en: "Utilities" }, short: { ru: "Утилиты", en: "Utilities" },
    summary: {
      ru: "Напоминания /remind, сведения об участнике и сервере, аватар.",
      en: "Reminders with /remind, member and server info, avatars.",
    },
    tagline: { ru: "Напоминания и быстрые сведения", en: "Reminders and quick info" },
    when: { ru: "Каждый день: напоминания и быстрые сведения о людях и сервере.", en: "Every day: reminders and quick info about people and the server." },
    example: "/remind me",
  },
  {
    id: "cards", icon: "card", forWhom: "both",
    name: { ru: "Карточки", en: "Cards" }, short: { ru: "Карточки", en: "Cards" },
    summary: {
      ru: "/gx profile: уровень, интересы, розыгрыши и активность, профиль можно скрыть. /gx brief: сводка для стаффа за день или неделю со ссылками.",
      en: "/gx profile: level, interests, giveaways and activity, and it can be hidden. /gx brief: a daily or weekly staff digest with links.",
    },
    tagline: { ru: "Профиль участника и сводка для стаффа", en: "Member profile and staff digest" },
    when: { ru: "Когда участникам интересен свой профиль, а стаффу — сводка за неделю.", en: "When members want a profile and staff want a weekly digest." },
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
