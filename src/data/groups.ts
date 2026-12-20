import type { ModuleId } from "./modules";

export type GroupId = "events" | "support" | "order";

/** The three branches of the module map. Every module belongs to exactly one group. */
type T = { ru: string; en: string };
/** Each branch has its own job: a short caption for the map and a sentence for the side panel. */
export const groups: { id: GroupId; name: T; caption: T; task: T; items: ModuleId[] }[] = [
  { id: "events", name: { ru: "События и активность", en: "Events and activity" }, caption: { ru: "Оживляет сервер", en: "Keeps it alive" },
    task: { ru: "Даёт людям повод заходить каждый день: розыгрыши, игры и реакции, уровни за общение, свои голосовые комнаты, идеи и анонимки.", en: "Gives people a reason to come back every day: giveaways, games and reactions, levels for chatting, their own voice rooms, ideas and confessions." },
    items: ["giveaways", "fun", "levels", "voice", "suggestions", "confessions", "cards"] },
  { id: "support", name: { ru: "Поддержка", en: "Support" }, caption: { ru: "Помогает людям", en: "Helps people" },
    task: { ru: "Отвечает на вопросы без хаоса в общем чате: приватные тикеты, самовыдача ролей, объявления с подпиской и справка только по доступным командам.", en: "Answers questions without chaos in the main chat: private tickets, self-assigned roles, announcements with opt-in and help that lists only what you can use." },
    items: ["tickets", "roles", "announce", "custom", "utility", "core"] },
  { id: "order", name: { ru: "Модерация и настройка", en: "Moderation and setup" }, caption: { ru: "Держит порядок", en: "Keeps order" },
    task: { ru: "Держит сервер в порядке: наказания с историей дел, AutoMod и lockdown против рейдов, мастер настройки и диагностика.", en: "Keeps the server in order: punishments with case history, AutoMod and lockdown against raids, a setup wizard and diagnostics." },
    items: ["moderation", "protection", "setup"] },
];
export const groupOf = (m: ModuleId): GroupId => groups.find((g) => g.items.includes(m))!.id;

/** Modules that have a demo scenario, and its id. */
export const DEMO_FOR: Partial<Record<ModuleId, string>> = { giveaways: "giveaway", tickets: "tickets", voice: "voice", levels: "levels", fun: "fun-actions", setup: "setup" };
