// Run from the GAGNEXX bot repo after `npm run build`:
//   node ../gagnexx-site/scripts/extract-commands.mjs > ../gagnexx-site/src/data/commands.generated.json
// Reads the bot's real registry (no token needed, no connection to Discord) and prints every command,
// subcommand and module help line with RU/EN descriptions. Compare it with src/data/commands.ts.
import { pathToFileURL } from "node:url";
import { join } from "node:path";

process.env.DISCORD_TOKEN ||= "x".repeat(24);
process.env.DISCORD_CLIENT_ID ||= "1584161096808403137";
process.env.DATABASE_URL ||= "postgresql://site@localhost/none";

const reg = await import(pathToFileURL(join(process.cwd(), "dist", "registry.js")).href);
const data = reg.allCommandData();
const out = {
  commandCount: data.length,
  commands: data.map((c) => ({
    name: c.name,
    type: c.type === 2 ? "user" : c.type === 3 ? "message" : "slash",
    desc: { ru: c.description_localizations?.ru ?? c.description, en: c.description },
    subcommands: (c.options ?? []).filter((o) => o.type === 1 || o.type === 2).map((o) => o.name),
    defaultPermissions: c.default_member_permissions ?? null,
  })),
  modules: (reg.MODULES ?? []).map((m) => ({ key: m.key, name: m.name, help: m.help ?? [] })),
};
console.log(JSON.stringify(out, null, 2));
