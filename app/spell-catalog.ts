import { legacySpells, type Spell } from "./data";
import { officialSettingSpells } from "./setting-spells.generated";
import { officialSourcebookSpells } from "./sourcebook-spells.generated";
import { officialSrdSpells } from "./srd-spells.generated";
import { canonicalSpellName } from "./spell-aliases";
import { settingSpellSummaries } from "./setting-spell-summaries";
import { spellCorrections } from "./spell-corrections";
import { formatSpellRangeMetric } from "./spell-range";

const catalog = new Map<string, Spell>();
const placeholder="Incantesimo ufficiale non SRD: consulta il manuale indicato per il testo completo.";

for (const spell of [...officialSrdSpells, ...officialSourcebookSpells, ...officialSettingSpells, ...legacySpells]) {
  const name=canonicalSpellName(spell.name);
  const correction=spellCorrections[name];
  const normalized={...spell,...correction,name,range:formatSpellRangeMetric(correction?.range||spell.range),text:correction?.text||settingSpellSummaries[spell.name]||spell.text};
  const key = `${name.toLocaleLowerCase("it")}::${spell.level}`;
  const existing=catalog.get(key);
  if(!existing){catalog.set(key,normalized);continue;}
  catalog.set(key,{...existing,classes:[...new Set([...existing.classes,...normalized.classes])],text:existing.text&&existing.text!==placeholder?existing.text:normalized.text});
}

export const spells = [...catalog.values()].sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, "it"));
