import type { L10n } from "../i18n/types";
import type { ModuleId } from "./modules";

/**
 * Command catalog, taken from the bot's registry and module help (v0.7.0: 56 registered, then /emoji → 57).
 * Names stay original in both languages. `perm` is filled only where the bot's code confirms the check.
 * `audience` says who the command is for (members, staff, owners) and drives the role filter.
 *
 * To refresh it after the bot changes, run in the bot repo (after `npm run build`):
 *   node ../gagnexx-site/scripts/extract-commands.mjs > ../gagnexx-site/src/data/commands.generated.json
 * and compare the JSON with this file (see README → "Updating commands").
 */
export interface Command {
  id: string;
  /** How you run it: a slash command, or right-click on a user or a message. */
  kind: "slash" | "user" | "message";
  /** Full invocation as typed, without options. */
  name: string;
  module: ModuleId;
  desc: L10n;
  example?: string;
  perm?: L10n;
  /** Extra search words in each language. */
  keys?: { ru?: string; en?: string };
  audience: Audience;
}

export type Audience = "member" | "staff" | "owner";

const P = {
  manageServer: { ru: "Нужно право «Управление сервером»", en: "Requires Manage Server" },
  manageMessages: { ru: "Нужно право «Управление сообщениями»", en: "Requires Manage Messages" },
  staff: { ru: "Только для стаффа сервера", en: "Server staff only" },
  mod: { ru: "Модераторы; бот проверяет права и иерархию ролей", en: "Moderators; the bot checks permissions and role hierarchy" },
} satisfies Record<string, L10n>;

const OWNER = new Set(["ticket-panel", "welcome", "custom", "emoji", "gx-setup", "gx-settings", "gx-logs", "gx-staff", "gx-modules", "automod", "confession-setup", "voice-setup", "roles-add", "levels", "fun-gif", "fun-sticker"]);
const STAFF = new Set(["ticket-staff", "gx-brief", "mod", "mod-purge", "case", "ticket-transcript", "lockdown", "suggestion", "confession-mod", "announce-create", "announce-panel", "announce-stats", "ban", "kick", "mute", "unmute", "warn"]);
const c = (id: string, name: string, module: ModuleId, ru: string, en: string, extra: Partial<Command> = {}): Command =>
  ({ id, name, module, kind: "slash", desc: { ru, en }, audience: OWNER.has(id) ? "owner" : STAFF.has(id) ? "staff" : "member", ...extra });

const actions: [string, string, string, string][] = [
  ["hug", "Обнять", "Hug", "обнимашки объятия"],
  ["kiss", "Поцеловать", "Kiss", "поцелуй"],
  ["peck", "Чмокнуть", "Give a peck", "чмок"],
  ["pat", "Погладить по голове", "Head pat", "погладить"],
  ["cuddle", "Прижаться", "Cuddle", "обнимашки"],
  ["handhold", "Взять за руку", "Hold hands", "рука"],
  ["highfive", "Дать пять", "High five", "пять"],
  ["poke", "Ткнуть", "Poke", "тык"],
  ["tickle", "Пощекотать", "Tickle", "щекотка"],
  ["feed", "Угостить", "Feed", "еда угощение"],
  ["wave", "Помахать", "Wave", "привет"],
  ["slap", "Шлёпнуть", "Slap", "шлепок"],
  ["bite", "Куснуть", "Bite", "укусить"],
  ["nom", "Перекусить вместе", "Nom", "перекус еда"],
  ["punch", "Стукнуть подушкой", "Pillow punch", "подушка удар"],
  ["yeet", "Выкинуть в космос", "Yeet", "космос"],
  ["bonk", "Бонк", "Bonk", "бонк"],
  ["handshake", "Пожать руку", "Handshake", "рукопожатие"],
];

export const commands: Command[] = [
  // Core
  c("help", "/help", "core", "Команды, которые вам доступны на этом сервере, с примерами", "Commands you can use on this server, with examples", { example: "/help", keys: { ru: "помощь справка список", en: "commands list" } }),
  c("about", "/about", "core", "Версия, активные модули, автор. «Создано Gagnexx»", "Version, active modules and author. “Created by Gagnexx”", { example: "/about", keys: { ru: "о боте версия", en: "version info" } }),
  c("ping", "/ping", "core", "Задержка бота", "Bot latency", { example: "/ping", keys: { ru: "задержка пинг", en: "latency" } }),
  c("gx-menu", "/gx menu", "core", "Компактное меню GAGNEXX", "GAGNEXX quick menu", { example: "/gx menu", keys: { ru: "меню", en: "menu" } }),

  // Setup
  c("gx-setup", "/gx setup", "setup", "Пошаговая настройка сервера: профиль, предпросмотр изменений, применение без дубликатов", "Step-by-step server setup: profile, preview of changes, applying without duplicates", { example: "/gx setup", keys: { ru: "мастер настройка профиль игровой сообщество команда", en: "wizard profile gaming community team" } }),
  c("gx-check", "/gx check", "setup", "Диагностика: что не работает, почему и как починить", "Diagnostics: what's broken, why and how to fix it", { example: "/gx check", keys: { ru: "диагностика проверка права ошибки", en: "diagnostics permissions errors" } }),
  c("gx-settings", "/gx settings", "setup", "Язык бота на сервере и часовой пояс", "Bot language on the server and time zone", { example: "/gx settings language:English timezone:Asia/Tbilisi", keys: { ru: "язык часовой пояс время", en: "language time zone" } }),
  c("gx-logs", "/gx logs", "setup", "Каналы журналов: модерация, входы и выходы, роли, тикеты, настройки", "Log channels: moderation, joins & leaves, roles, tickets, settings", { example: "/gx logs kind:mod", keys: { ru: "журнал логи", en: "logs audit" } }),
  c("gx-staff", "/gx staff", "setup", "Роли стаффа для модерации и тикетов", "Staff roles for moderation and tickets", { example: "/gx staff", keys: { ru: "модераторы стафф роли", en: "moderators staff roles" } }),
  c("gx-modules", "/gx modules", "setup", "Включить или выключить модули. Выключенный модуль молчит, данные сохраняются", "Enable or disable modules. A disabled module stays silent; its data is kept", { example: "/gx modules", perm: P.manageServer, keys: { ru: "модули включить выключить", en: "modules enable disable" } }),

  // Cards
  c("gx-profile", "/gx profile", "cards", "Карточка участника: уровень, интересы, розыгрыши, активность. Профиль можно скрыть", "Member card: level, interests, giveaways, activity. The profile can be hidden", { example: "/gx profile", keys: { ru: "профиль карточка", en: "profile card" } }),
  c("gx-brief", "/gx brief", "cards", "Сводка для стаффа за день или неделю со ссылками", "Staff digest for the day or week, with links", { example: "/gx brief", perm: P.staff, keys: { ru: "сводка отчёт", en: "digest summary report" } }),

  // Giveaways
  c("giveaway-start", "/giveaway start", "giveaways", "Начать розыгрыш: приз, число победителей, длительность, условия входа", "Start a giveaway: prize, winners, duration, entry rules", { example: "/giveaway start prize:Nitro winners:1 duration:1d", keys: { ru: "розыгрыш приз конкурс", en: "contest prize raffle" } }),
  c("giveaway-schedule", "/giveaway schedule", "giveaways", "Запланировать розыгрыш на время в часовом поясе сервера", "Schedule a giveaway at a time in the server's time zone", { example: "/giveaway schedule timezone:Asia/Tbilisi", keys: { ru: "расписание запланировать", en: "schedule later" } }),
  c("giveaway-edit", "/giveaway edit", "giveaways", "Изменить активный розыгрыш: приз, победителей, срок, описание", "Edit an active giveaway: prize, winners, duration, description", { example: "/giveaway edit prize:Nitro Classic" }),
  c("giveaway-end", "/giveaway end", "giveaways", "Завершить досрочно и выбрать победителей", "End now and pick winners", { example: "/giveaway end", keys: { ru: "завершить победитель", en: "finish winner" } }),
  c("giveaway-cancel", "/giveaway cancel", "giveaways", "Отменить без победителей", "Cancel without winners", { example: "/giveaway cancel" }),
  c("giveaway-reroll", "/giveaway reroll", "giveaways", "Перевыбрать победителя. Прежние победители не выбираются снова", "Reroll winners. Previous winners aren't picked again", { example: "/giveaway reroll count:1", keys: { ru: "реролл перевыбрать", en: "reroll redraw" } }),
  c("giveaway-list", "/giveaway list", "giveaways", "Активные и последние розыгрыши", "Active and recent giveaways", { example: "/giveaway list" }),
  c("giveaway-info", "/giveaway info", "giveaways", "Подробности и история розыгрыша", "Giveaway details and history", { example: "/giveaway info" }),

  // Moderation
  c("ban", "/ban", "moderation", "Бан с карточкой в чате: фраза, причина и GIF. silent:true — без карточки", "Ban with a card in chat: a line, the reason and a GIF. silent:true skips the card", { example: "/ban @Nika", perm: P.mod, keys: { ru: "бан забанить", en: "ban" } }),
  c("kick", "/kick", "moderation", "Выгнать с сервера, с карточкой в чате", "Kick from the server, with a card in chat", { example: "/kick @Nika", perm: P.mod, keys: { ru: "кик выгнать", en: "kick" } }),
  c("mute", "/mute", "moderation", "Тайм-аут, по умолчанию 10 минут", "Timeout, 10 minutes by default", { example: "/mute @Nika", perm: P.mod, keys: { ru: "мут тайм-аут заглушить", en: "mute timeout" } }),
  c("unmute", "/unmute", "moderation", "Снять тайм-аут", "Remove a timeout", { example: "/unmute @Nika", perm: P.mod, keys: { ru: "размут", en: "unmute" } }),
  c("warn", "/warn", "moderation", "Предупреждение с номером дела", "Warning with a case number", { example: "/warn @Nika", perm: P.mod, keys: { ru: "варн предупреждение", en: "warn warning" } }),
  c("mod", "/mod warn · timeout · untimeout · kick · ban · unban", "moderation", "Полный набор действий с номером дела, бан бывает временным. Тоже показывает карточку", "The full set of actions with a case number, bans can be temporary. Shows a card too", { example: "/mod timeout @Nika 1h", perm: P.mod, keys: { ru: "бан кик мут тайм-аут предупреждение варн", en: "ban kick mute timeout warn" } }),
  c("mod-purge", "/mod purge · slowmode", "moderation", "Очистка сообщений и медленный режим", "Purge messages and set slowmode", { example: "/mod purge 50", perm: P.mod, keys: { ru: "очистить удалить медленный", en: "clear delete slow" } }),
  c("case", "/case view · history · edit · note", "moderation", "Дела модерации: просмотр, история участника, правка причины, приватные заметки стаффа", "Moderation cases: view, member history, edit reason, private staff notes", { example: "/case history @Nika", perm: P.mod, keys: { ru: "дело история заметка", en: "case history note" } }),
  c("report", "/report", "moderation", "Пожаловаться модераторам", "Report to moderators", { example: "/report", keys: { ru: "жалоба", en: "complaint" } }),
  { id: "report-message", kind: "message", name: "Пожаловаться", module: "moderation", audience: "member", desc: { ru: "Жалоба на конкретное сообщение, уходит в журнал с кнопками", en: "Report a specific message; it lands in the log with buttons" }, keys: { ru: "жалоба пкм", en: "report right click" } },
  c("appeal", "/appeal", "moderation", "Апелляция на наказание, в том числе для забаненных через сервер поддержки", "Appeal a punishment, including banned users via a support server", { example: "/appeal", keys: { ru: "апелляция обжаловать разбан", en: "appeal unban" } }),

  // Tickets
  c("ticket-panel", "/ticket panel create · category · publish · list", "tickets", "Панели обращений: создать панель, добавить тему (приватный канал или ветка, роль стаффа), опубликовать", "Ticket panels: create a panel, add a topic (private channel or thread, staff role), publish", { example: "/ticket panel category panel:1 label:Баг", keys: { ru: "тикет панель тема поддержка", en: "ticket panel topic support" } }),
  c("ticket-close", "/ticket close · reopen", "tickets", "Закрыть тикет с причиной или открыть снова. Закрыть может автор или стафф", "Close a ticket with a reason or reopen it. The opener or staff can close", { example: "/ticket close reason:Решено", keys: { ru: "закрыть тикет", en: "close ticket" } }),
  c("ticket-staff", "/ticket claim · assign · status · add · remove", "tickets", "Работа стаффа: взять тикет, назначить ответственного, сменить статус, добавить или убрать участника", "Staff tools: claim, assign, change status, add or remove a member", { example: "/ticket assign user:@Модератор", perm: { ru: "Только стафф темы", en: "Topic staff only" }, keys: { ru: "назначить ответственный статус", en: "assign status claim" } }),
  c("ticket-transcript", "/ticket transcript", "tickets", "Транскрипт тикета, только для стаффа. Хранится ограниченный срок", "Ticket transcript, staff only. Kept for a limited time", { example: "/ticket transcript", perm: P.staff, keys: { ru: "тикет поддержка обращение транскрипт", en: "ticket support transcript" } }),

  // Roles
  c("roles-add", "/roles create · add · remove · publish · list", "roles", "Панели самовыдачи ролей: создать, добавить роль (можно временную), убрать, опубликовать. Роли с правами админа или модератора отклоняются", "Self-role panels: create, add a role (temporary too), remove, publish. Roles with admin or moderator rights are refused", { example: "/roles add panel:1 role:@Новости emoji:📰", perm: { ru: "Нужно право «Управление ролями»", en: "Requires Manage Roles" }, keys: { ru: "роли панель самовыдача", en: "roles panel self" } }),
  c("welcome", "/welcome setup · autorole · rules · test", "roles", "Приветствие и прощание, начальная роль для новичков, правила с кнопкой принятия, предпросмотр приветствия", "Welcome and goodbye, a starting role for newcomers, rules with an accept button, a welcome preview", { example: "/welcome setup channel:#welcome message:Привет, {user}!", perm: P.manageServer, keys: { ru: "приветствие автороль правила", en: "welcome autorole rules" } }),

  // Protection
  c("automod", "/automod", "protection", "Готовые правила встроенного AutoMod Discord: спам, упоминания, инвайты, мат. Есть режим «только журнал»", "Ready-made Discord AutoMod rules: spam, mentions, invites, profanity. Has a log-only mode", { example: "/automod", keys: { ru: "автомод спам фильтр мат", en: "automod spam filter" } }),
  c("lockdown", "/lockdown", "protection", "Запрет писать при рейде и пауза приглашений. Права восстанавливаются точно", "Stop posting during a raid and pause invites. Permissions are restored exactly", { example: "/lockdown", keys: { ru: "рейд блокировка закрыть", en: "raid lock" } }),

  // Levels
  c("rank", "/rank", "levels", "Ваш уровень и опыт карточкой", "Your level and XP as a card", { example: "/rank", keys: { ru: "уровень опыт ранг", en: "level xp" } }),
  c("leaderboard", "/leaderboard", "levels", "Таблица лидеров сервера", "Server leaderboard", { example: "/leaderboard", keys: { ru: "лидеры топ рейтинг", en: "top ranking" } }),
  c("levels", "/levels reward · rewards · ignore · settings · xp", "levels", "Роли за уровни, игнор каналов, настройки. Ручные правки опыта пишутся в журнал", "Level roles, ignored channels, settings. Manual XP edits are logged", { example: "/levels reward", keys: { ru: "награда роль опыт", en: "reward role xp" } }),

  // Fun
  ...actions.map(([id, ru, en, k]) => c(id, `/${id}`, "fun", `${ru}: карточка с GIF, подписью и кнопкой «Ответить тем же»`, `${en}: a GIF card with a caption and a Return the favour button`, { example: `/${id} @Nika`, keys: { ru: k, en: en.toLowerCase() } })),
  { id: "hug-user", kind: "user", name: "Обнять", module: "fun", audience: "member", desc: { ru: "Обнять участника из его меню", en: "Hug a member from their menu" }, keys: { ru: "обнять пкм", en: "hug right click" } },
  c("react", "/react", "fun", "Реакция на эмоцию: 21 вариант, от танца до «бака»", "Emotion reaction: 21 options, from dance to “baka”", { example: "/react", keys: { ru: "эмоция реакция танец смех", en: "emotion dance laugh" } }),
  c("fun-games", "/fun 8ball · coin · roll · stats · optout", "fun", "Шар 8 (39 ответов, цвет по смыслу), монетка, кубик, статистика. optout отключает действия на вас", "8-ball (39 answers, coloured by meaning), coin, dice, stats. optout turns off actions on you", { example: "/fun roll", keys: { ru: "монетка кубик шар игра", en: "coin dice game" } }),
  c("fun-gif", "/fun gif add · list · remove", "fun", "Свои GIF сервера, можно по прямой ссылке i.pinimg.com", "The server's own GIFs, direct i.pinimg.com links work", { example: "/fun gif add", keys: { ru: "гиф свои", en: "gif custom" } }),
  c("fun-sticker", "/fun sticker set · off · auto · list", "fun", "Стикеры сервера в карточках, бот подбирает их по эмодзи или названию", "Server stickers in cards, picked by emoji or name", { example: "/fun sticker auto", keys: { ru: "стикер", en: "sticker" } }),

  // Suggestions
  c("suggest", "/suggest", "suggestions", "Предложить идею: голосование 👍/👎 и ветка обсуждения", "Suggest an idea: 👍/👎 voting and a discussion thread", { example: "/suggest", keys: { ru: "идея предложение голосование", en: "idea vote" } }),
  c("suggestion", "/suggestion status · channel", "suggestions", "Статус идеи с уведомлением автору, канал идей", "Idea status with a note to the author, the ideas channel", { example: "/suggestion status" }),

  // Confessions
  c("confess", "/confess", "confessions", "Написать анонимно или от своего имени в канал анонимок, можно с картинкой и полем «Кому» текстом. Упоминания отклоняются", "Post anonymously or as yourself to the confessions channel, with an image and a plain-text “To whom”. Mentions are refused", { example: "/confess text:Спасибо за игру! to:тому, кто сидел у окна", keys: { ru: "анонимно анонимка признание", en: "anonymous confession" } }),
  c("confession-setup", "/confession setup · panel", "confessions", "Канал, кулдаун, премодерация, посты от своего имени; панель с кнопками для отправки", "Channel, cooldown, review, named posts; a panel with buttons to post", { example: "/confession setup cooldown_minutes:15 review:True", perm: P.manageServer }),
  c("confession-mod", "/confession block · unblock · reveal · delete", "confessions", "Модерация анонимок. Каждый просмотр автора записывается в журнал", "Confession moderation. Every author reveal is logged", { example: "/confession delete number:12", perm: P.manageMessages, keys: { ru: "удалить заблокировать автор", en: "delete block author" } }),

  // Custom commands
  c("c", "/c", "custom", "Запустить команду сервера; при наборе бот подсказывает список", "Run a server command; the bot suggests names as you type", { example: "/c name:правила", keys: { ru: "своя команда запустить", en: "custom run" } }),
  c("custom", "/custom add · remove · list", "custom", "Создать свою команду: текст, картинка, цвет, {user} {server} {members} {channel}. До 100 на сервер", "Create a command: text, image, colour, {user} {server} {members} {channel}. Up to 100 per server", { example: "/custom add name:привет response:Привет, {user}!", perm: P.manageServer, keys: { ru: "свои команды ответ", en: "custom commands reply" } }),
  c("emoji", "/emoji add · remove · list · server", "custom", "Свои эмодзи бота: он подставляет их вместо обычных. server загружает их на этот сервер", "The bot's own emojis, used instead of standard ones. server uploads them to this server", { example: "/emoji add meaning:cool name:smug", perm: { ru: "Только владелец бота; для server боту нужно право «Управлять выражениями»", en: "Bot owner only; server needs the bot to have Manage Expressions" }, keys: { ru: "эмодзи свои", en: "emoji custom" } }),

  // Voice
  c("voice-setup", "/voice setup", "voice", "Создать канал «Войти, чтобы создать»", "Create a “Join to create” channel", { example: "/voice setup", keys: { ru: "голос войс комната", en: "voice room" } }),
  c("voice-room", "/voice name · limit · lock · unlock", "voice", "Имя комнаты, лимит, закрыть и открыть вход", "Room name, limit, lock and unlock", { example: "/voice limit 5", keys: { ru: "имя лимит закрыть", en: "rename limit lock" } }),
  c("voice-people", "/voice permit · kick · transfer · claim", "voice", "Пустить, выгнать, передать владение или забрать комнату, если владелец ушёл", "Let in, remove, transfer ownership, or claim the room after the owner leaves", { example: "/voice transfer @Nika", keys: { ru: "владелец передать пустить", en: "owner transfer permit" } }),

  // Announcements
  c("announce-create", "/announce create", "announce", "Форма, предпросмотр и публикация: цвет, картинка, пинг", "Form, preview and publish: colour, image, ping", { example: "/announce create", keys: { ru: "объявление новость", en: "news post" } }),
  c("announce-panel", "/announce panel", "announce", "Кнопка подписки на объявления в ЛС", "A button to subscribe to announcements by DM", { example: "/announce panel", keys: { ru: "подписка лс", en: "subscribe dm" } }),
  c("announce-stats", "/announce stats", "announce", "Статистика рассылки", "Delivery stats", { example: "/announce stats" }),

  // Utilities
  c("remind", "/remind me · list · cancel", "utility", "Напоминания, переживают перезапуск бота", "Reminders that survive a bot restart", { example: "/remind me", keys: { ru: "напомнить напоминание", en: "reminder" } }),
  c("userinfo", "/userinfo", "utility", "Сведения об участнике", "Member info", { example: "/userinfo @Nika" }),
  c("serverinfo", "/serverinfo", "utility", "Сведения о сервере", "Server info", { example: "/serverinfo" }),
  c("avatar", "/avatar", "utility", "Аватар участника крупно", "A member's avatar, full size", { example: "/avatar @Nika", keys: { ru: "аватарка", en: "pfp" } }),
];
