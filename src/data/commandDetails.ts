import type { L10n } from "../i18n/types";
import type { ModuleId } from "./modules";

/**
 * What a person wants to do (to group commands inside a module) and what Gagnidze sends back.
 * Replies follow the behaviour described in the bot's command help (v0.7.0); options are read from each example.
 */
type I = [L10n, string[]];
const L = (ru: string, en: string): L10n => ({ ru, en });

/** Intents per module, in the order a person usually needs them. */
export const INTENTS: Partial<Record<ModuleId, I[]>> = {
  giveaways: [
    [L("Запустить розыгрыш", "Start a giveaway"), ["giveaway-start", "giveaway-schedule"]],
    [L("Изменить или отменить", "Edit or cancel"), ["giveaway-edit", "giveaway-cancel"]],
    [L("Завершить", "End it"), ["giveaway-end"]],
    [L("Перевыбрать победителя", "Reroll the winner"), ["giveaway-reroll"]],
    [L("Посмотреть розыгрыши", "See giveaways"), ["giveaway-list", "giveaway-info"]],
  ],
  moderation: [
    [L("Наказать участника", "Punish a member"), ["warn", "mute", "kick", "ban", "mod"]],
    [L("Снять наказание", "Lift a punishment"), ["unmute"]],
    [L("Навести порядок в чате", "Clean up the chat"), ["mod-purge"]],
    [L("Работать с делами", "Work with cases"), ["case"]],
    [L("Пожаловаться или обжаловать", "Report or appeal"), ["report", "report-message", "appeal"]],
  ],
  setup: [
    [L("Настроить сервер", "Set up the server"), ["gx-setup", "gx-settings", "gx-modules"]],
    [L("Найти и починить проблему", "Find and fix a problem"), ["gx-check"]],
    [L("Журналы и стафф", "Logs and staff"), ["gx-logs", "gx-staff"]],
  ],
  fun: [
    [L("Сделать что-то с участником", "Do something with a member"), ["hug", "kiss", "peck", "pat", "cuddle", "handhold", "highfive", "poke", "tickle", "feed", "wave", "slap", "bite", "nom", "punch", "yeet", "bonk", "handshake", "hug-user"]],
    [L("Показать эмоцию", "Show an emotion"), ["react"]],
    [L("Сыграть", "Play"), ["fun-games"]],
    [L("Свои GIF и стикеры сервера", "The server's own GIFs and stickers"), ["fun-gif", "fun-sticker"]],
  ],
  levels: [
    [L("Узнать свой уровень", "Check your level"), ["rank", "leaderboard"]],
    [L("Настроить уровни", "Configure levels"), ["levels"]],
  ],
  voice: [
    [L("Включить комнаты", "Turn rooms on"), ["voice-setup"]],
    [L("Управлять своей комнатой", "Manage your room"), ["voice-room"]],
    [L("Люди и владелец", "People and owner"), ["voice-people"]],
  ],
  core: [[L("Справка и состояние бота", "Help and bot status"), ["help", "about", "ping", "gx-menu"]]],
  cards: [[L("Профиль и сводка", "Profile and digest"), ["gx-profile", "gx-brief"]]],
  suggestions: [[L("Предложить идею", "Suggest an idea"), ["suggest"]], [L("Ответить на идею", "Answer an idea"), ["suggestion"]]],
  confessions: [[L("Написать анонимно", "Post anonymously"), ["confess"]], [L("Настроить и модерировать", "Set up and moderate"), ["confession-setup", "confession-mod"]]],
  announce: [[L("Сделать объявление", "Make an announcement"), ["announce-create"]], [L("Подписка и охват", "Subscriptions and reach"), ["announce-panel", "announce-stats"]]],
  custom: [[L("Запустить свою команду", "Run a custom command"), ["c"]], [L("Создать и управлять", "Create and manage"), ["custom"]], [L("Эмодзи бота", "The bot's emojis"), ["emoji"]]],
  utility: [[L("Напомнить", "Get reminded"), ["remind"]], [L("Узнать сведения", "Look things up"), ["userinfo", "serverinfo", "avatar"]]],
  tickets: [[L("Настроить панель", "Set up a panel"), ["ticket-panel"]], [L("Работать с тикетом", "Work on a ticket"), ["ticket-staff", "ticket-close"]], [L("Сохранить переписку", "Keep the conversation"), ["ticket-transcript"]]],
  roles: [[L("Панель ролей", "Role panel"), ["roles-add"]], [L("Приветствие и правила", "Welcome and rules"), ["welcome"]]],
  protection: [[L("Защитить от спама и рейда", "Protect from spam and raids"), ["automod", "lockdown"]]],
};

const action = L("Карточка с GIF и подписью «Ты обнял(а) Nika», кнопка «Ответить тем же» и счётчик", "A GIF card with a caption such as “You hugged Nika”, a Return the favour button and a counter");

/** What the bot sends back. */
export const REPLY: Record<string, L10n> = {
  help: L("Список команд, доступных именно тебе на этом сервере, с примерами", "The commands you can use on this server, with examples"),
  about: L("Карточка: версия, включённые модули, автор", "A card with the version, enabled modules and author"),
  ping: L("Задержка бота в миллисекундах", "Bot latency in milliseconds"),
  "gx-menu": L("Компактное меню с кнопками разделов", "A compact menu with section buttons"),
  "gx-setup": L("Предпросмотр того, что бот создаст, и кнопка «Применить»", "A preview of what the bot will create and an Apply button"),
  "gx-check": L("Список проблем с причиной и способом починить каждую", "A list of problems, each with the cause and how to fix it"),
  "gx-settings": L("Подтверждение нового языка и часового пояса", "Confirmation of the new language and time zone"),
  "gx-logs": L("Подтверждение: какие события и куда теперь пишутся", "Confirmation of which events now go to which channel"),
  "gx-staff": L("Список ролей стаффа с кнопками изменить", "The staff roles with buttons to change them"),
  "gx-modules": L("Переключатели модулей; выключенный модуль замолкает", "Module switches; a disabled module goes silent"),
  "gx-profile": L("Карточка участника: уровень, интересы, розыгрыши, активность", "A member card: level, interests, giveaways, activity"),
  "gx-brief": L("Сводка за день или неделю со ссылками на события", "A daily or weekly digest with links to events"),
  "giveaway-start": L("Карточка розыгрыша в канале с кнопкой «Участвовать» и счётчиком", "A giveaway card in the channel with an Enter button and a counter"),
  "giveaway-schedule": L("Подтверждение времени старта; карточка появится сама", "Confirmation of the start time; the card appears on its own"),
  "giveaway-edit": L("Обновлённая карточка розыгрыша", "The updated giveaway card"),
  "giveaway-end": L("Итог на карточке: победители и кнопка «Получить приз»", "The result on the card: winners and a Claim prize button"),
  "giveaway-cancel": L("Карточка помечается как отменённая, без победителей", "The card is marked cancelled, with no winners"),
  "giveaway-reroll": L("Новый победитель на карточке; прежние не выбираются снова", "A new winner on the card; previous winners can't be picked again"),
  "giveaway-list": L("Список активных и последних розыгрышей со ссылками", "Active and recent giveaways with links"),
  "giveaway-info": L("Подробности: условия, участники, история изменений", "Details: rules, entrants, change history"),
  ban: L("Карточка в чате с причиной и номером дела; silent:true — без карточки", "A card in chat with the reason and case number; silent:true skips it"),
  kick: L("Карточка в чате с причиной и номером дела", "A card in chat with the reason and case number"),
  mute: L("Карточка тайм-аута со сроком и номером дела", "A timeout card with the duration and case number"),
  unmute: L("Подтверждение, что тайм-аут снят", "Confirmation that the timeout is lifted"),
  warn: L("Предупреждение с номером дела; участник получает уведомление", "A warning with a case number; the member is notified"),
  mod: L("Карточка действия с номером дела и записью в журнал", "An action card with a case number and a log entry"),
  "mod-purge": L("Сколько сообщений удалено или какой включён режим", "How many messages were removed or which slowmode is set"),
  case: L("Дело: участник, действие, причина, заметки стаффа", "The case: member, action, reason, staff notes"),
  report: L("Подтверждение тебе; модераторы получают жалобу в журнал", "A confirmation for you; moderators get the report in the log"),
  "report-message": L("Подтверждение тебе; жалоба с кнопками уходит в журнал", "A confirmation for you; the report with buttons goes to the log"),
  appeal: L("Форма апелляции; ответ стаффа придёт в личные сообщения", "An appeal form; the staff answer arrives in DMs"),
  "ticket-transcript": L("Файл переписки тикета, виден только стаффу", "The ticket transcript as a file, visible to staff only"),
  "roles-add": L("Обновлённая панель ролей; опасные роли отклоняются", "The updated role panel; dangerous roles are refused"),
  automod: L("Список созданных правил AutoMod и их режим", "The AutoMod rules created and their mode"),
  lockdown: L("Сообщение о закрытии сервера; после снятия права возвращаются как были", "A lockdown notice; afterwards permissions return exactly as they were"),
  rank: L("Карточка с уровнем, опытом и прогрессом до следующего", "A card with level, XP and progress to the next"),
  leaderboard: L("Таблица лидеров сервера", "The server leaderboard"),
  levels: L("Подтверждение настройки: роль за уровень, игнор канала и т. п.", "Confirmation of the setting: a level role, an ignored channel and so on"),
  react: L("Карточка с выбранной эмоцией и GIF", "A card with the chosen emotion and a GIF"),
  "fun-games": L("Ответ шара 8, сторона монетки или число на кубике", "The 8-ball answer, the coin side or the dice number"),
  "fun-gif": L("Список GIF сервера или подтверждение добавления", "The server's GIF list or a confirmation"),
  "fun-sticker": L("Подтверждение: какие стикеры бот теперь подставляет", "Confirmation of which stickers the bot now uses"),
  suggest: L("Карточка идеи с голосованием 👍/👎 и веткой обсуждения", "An idea card with 👍/👎 voting and a discussion thread"),
  suggestion: L("Новый статус на карточке; автор получает уведомление", "The new status on the card; the author is notified"),
  "ticket-panel": L("Панель с меню тем; по выбору темы открывается форма", "A panel with a topic menu; picking a topic opens the form"),
  "ticket-close": L("«Тикет закрыт»; доступ автора снимается, канал удалится позже", "“Ticket closed”; the opener loses access, the channel is deleted later"),
  "ticket-staff": L("Подтверждение: «Ответственный: …» или «Статус: …»", "Confirmation: “Assignee: …” or “Status: …”"),
  confess: L("Пост в канале анонимок, со строкой «Кому», если она заполнена", "A post in the confessions channel, with a “To” line if filled in"),
  c: L("Карточка с ответом команды, картинкой и цветом; никого не пингует", "A card with the command's reply, image and colour; pings no one"),
  custom: L("Подтверждение: «Команда создана: /c имя», список или удаление", "Confirmation: “Command created: /c name”, the list, or the removal"),
  emoji: L("Добавленный эмодзи или итог: «Добавлено на сервер: N»", "The added emoji, or a summary: “Added to the server: N”"),
  welcome: L("Подтверждение настроек; test показывает приветствие тебе", "Confirmation of the settings; test shows the welcome to you"),
  "confession-setup": L("Подтверждение настроек канала анонимок", "Confirmation of the confessions settings"),
  "confession-mod": L("Результат действия; просмотр автора пишется в журнал", "The result; every author reveal is logged"),
  "voice-setup": L("Канал «Войти, чтобы создать» в выбранной категории", "A Join to create channel in the chosen category"),
  "voice-room": L("Новое имя, лимит или статус входа у твоей комнаты", "Your room's new name, limit or lock state"),
  "voice-people": L("Кого пустили или выгнали; при передаче — кто теперь владелец", "Who was let in or removed; on transfer, who owns the room now"),
  "announce-create": L("Форма и предпросмотр; после «Опубликовать» — объявление в канале", "A form and a preview; after Publish, the announcement in the channel"),
  "announce-panel": L("Панель с кнопкой подписки на личные сообщения", "A panel with a button to subscribe to DMs"),
  "announce-stats": L("Охват объявлений и число подписчиков", "Announcement reach and subscriber count"),
  remind: L("Подтверждение; в нужное время придёт напоминание", "A confirmation; the reminder arrives on time"),
  userinfo: L("Карточка участника: даты, роли", "A member card: dates and roles"),
  serverinfo: L("Карточка сервера: участники, каналы, роли", "A server card: members, channels, roles"),
  avatar: L("Аватар участника в полном размере", "The member's avatar in full size"),
  "hug-user": action,
};
for (const id of ["hug", "kiss", "peck", "pat", "cuddle", "handhold", "highfive", "poke", "tickle", "feed", "wave", "slap", "bite", "nom", "punch", "yeet", "bonk", "handshake"]) REPLY[id] = action;

/** Options typed after the command, read from the example: `prize:Nitro winners:1` → prize, winners; a mention → member. */
export function paramsOf(example?: string): string[] {
  if (!example) return [];
  const rest = example.replace(/^\/[\w-]+( [a-z]+(?![:\w]))?/, "").trim();
  const out: string[] = [];
  for (const tok of rest.split(/\s+/)) {
    if (!tok) continue;
    const m = tok.match(/^([a-z_]+):/);
    if (m) out.push(m[1]!);
    else if (tok.startsWith("@")) out.push("@member");
    else if (/^\d+$/.test(tok)) out.push("number");
  }
  return [...new Set(out)];
}
