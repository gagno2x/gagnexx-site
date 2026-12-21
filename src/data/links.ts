import type { L10n } from "../i18n/types";
import type { ModuleId } from "./modules";

/**
 * Connections between modules that the bot's code actually makes. Each one was checked against the bot's source
 * (Gagnidze v0.7.0, src/modules/*) before it was added here; a link only appears on the graph if it is listed.
 *   levels → roles        levels/index.ts: /levels reward, rewardRoles() adds the role on level-up
 *   voice → levels        levels/index.ts: voiceTick(), 8 XP a minute with 2+ people, not deafened
 *   levels → cards        gx/profile.ts: level and rank on /gx profile
 *   roles → cards         gx/profile.ts: panel roles shown as interests
 *   giveaways → roles     giveaway/service.ts: requiredRoleIds entry rule
 *   giveaways → cards     gx/profile.ts: entries and wins
 *   fun → cards           gx/profile.ts: "warm moments" from received actions
 *   tickets → setup       tickets/service.ts: private channel overwrites; /gx check lists missing permissions
 *   setup → tickets       gx/setup.ts: each profile creates its ticket topics
 *   confessions → moderation  confessions/index.ts: moderators can reveal the author; it is logged
 *   announce → roles      announce/index.ts: ping a role when publishing
 */
export type LinkId =
  | "levels-roles" | "voice-levels" | "levels-cards" | "roles-cards" | "giveaways-roles" | "giveaways-cards"
  | "fun-cards" | "tickets-setup" | "setup-tickets" | "confessions-moderation" | "announce-roles";

export interface ModuleLink { id: LinkId; from: ModuleId; to: ModuleId; label: L10n; why: L10n }

export const links: ModuleLink[] = [
  { id: "levels-roles", from: "levels", to: "roles", label: { ru: "роль за уровень", en: "role for a level" },
    why: { ru: "Когда участник доходит до уровня из /levels reward, бот сам выдаёт ему роль.", en: "When a member reaches a level set with /levels reward, the bot gives them the role." } },
  { id: "voice-levels", from: "voice", to: "levels", label: { ru: "опыт за голос", en: "voice XP" },
    why: { ru: "Минута в голосовом канале даёт 8 XP, если там минимум двое и никто не заглушён.", en: "A minute in a voice channel gives 8 XP when at least two people are there and not deafened." } },
  { id: "levels-cards", from: "levels", to: "cards", label: { ru: "уровень в карточке", en: "level on the card" },
    why: { ru: "Уровень и место в рейтинге видны в карточке /gx profile.", en: "Level and rank show on the /gx profile card." } },
  { id: "roles-cards", from: "roles", to: "cards", label: { ru: "интересы", en: "interests" },
    why: { ru: "Роли, взятые на панелях, показываются в карточке как интересы.", en: "Roles taken from panels show on the card as interests." } },
  { id: "giveaways-roles", from: "giveaways", to: "roles", label: { ru: "условие по роли", en: "role requirement" },
    why: { ru: "Розыгрыш может пускать только участников с нужной ролью.", en: "A giveaway can let in only members who have a given role." } },
  { id: "giveaways-cards", from: "giveaways", to: "cards", label: { ru: "участия и победы", en: "entries and wins" },
    why: { ru: "Сколько раз человек участвовал и выигрывал, видно в его карточке.", en: "How often someone entered and won shows on their card." } },
  { id: "fun-cards", from: "fun", to: "cards", label: { ru: "тёплые моменты", en: "warm moments" },
    why: { ru: "Полученные /hug, /pat и другие действия считаются в карточке.", en: "Received /hug, /pat and other actions are counted on the card." } },
  { id: "tickets-setup", from: "tickets", to: "setup", label: { ru: "права канала", en: "channel permissions" },
    why: { ru: "Тикет — приватный канал: @everyone его не видит, автор и стафф видят. /gx check скажет, каких прав боту не хватает.", en: "A ticket is a private channel: @everyone can't see it, the opener and staff can. /gx check says which permissions the bot is missing." } },
  { id: "setup-tickets", from: "setup", to: "tickets", label: { ru: "темы тикетов", en: "ticket topics" },
    why: { ru: "Профиль в /gx setup сразу создаёт темы тикетов: поддержка, баг, жалоба и другие.", en: "A /gx setup profile creates ticket topics right away: support, bug, report and more." } },
  { id: "confessions-moderation", from: "confessions", to: "moderation", label: { ru: "раскрытие автора", en: "author reveal" },
    why: { ru: "При нарушении модератор может узнать автора анонимки. Это всегда пишется в журнал.", en: "On a rule break a moderator can reveal a confession's author. It is always logged." } },
  { id: "announce-roles", from: "announce", to: "roles", label: { ru: "пинг роли", en: "role ping" },
    why: { ru: "Объявление может упомянуть роль, которую люди берут на панели подписки.", en: "An announcement can ping a role that people take from a subscription panel." } },
];

export const linkById = Object.fromEntries(links.map((l) => [l.id, l])) as Record<LinkId, ModuleLink>;
export const linksOf = (m: ModuleId) => links.filter((l) => l.from === m || l.to === m);
