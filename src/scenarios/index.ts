import type { ComponentType } from "react";
import type { ModuleId } from "../data/modules";
import { GiveawaysScenario } from "./Giveaways";
import { TicketsScenario } from "./Tickets";
import { LevelsScenario } from "./Levels";
import { FunScenario } from "./Fun";
import { VoiceScenario } from "./Voice";
import { SuggestionsScenario } from "./Suggestions";
import { ConfessionsScenario } from "./Confessions";
import { CardsScenario } from "./Cards";
import { RolesScenario } from "./Roles";
import { AnnounceScenario } from "./Announce";
import { CustomScenario } from "./Custom";
import { UtilityScenario } from "./Utility";
import { CoreScenario } from "./Core";
import { ModerationScenario } from "./Moderation";
import { ProtectionScenario } from "./Protection";
import { SetupScenario } from "./Setup";

/** One scenario per module. The graph card, the demo page and the quick demos all render these. */
export const SCENARIO: Record<ModuleId, ComponentType> = {
  giveaways: GiveawaysScenario, tickets: TicketsScenario, levels: LevelsScenario, fun: FunScenario, voice: VoiceScenario,
  suggestions: SuggestionsScenario, confessions: ConfessionsScenario, cards: CardsScenario, roles: RolesScenario,
  announce: AnnounceScenario, custom: CustomScenario, utility: UtilityScenario, core: CoreScenario,
  moderation: ModerationScenario, protection: ProtectionScenario, setup: SetupScenario,
};

/** Old ?scenario= values keep working. */
const ALIAS: Record<string, ModuleId> = { giveaway: "giveaways", "fun-actions": "fun", "fun-games": "fun", "fun-gifs": "fun" };
export function toModule(v: string | null): ModuleId {
  if (!v) return "giveaways";
  if (v in ALIAS) return ALIAS[v]!;
  return (v in SCENARIO ? v : "giveaways") as ModuleId;
}
/** The value written back to the URL; giveaways keeps its old short name. */
export const scenarioParam = (m: ModuleId) => (m === "giveaways" ? "giveaway" : m);
