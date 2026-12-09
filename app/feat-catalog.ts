import { coreFeats, type Feat } from "./data";
import { additionalSettingFeats } from "./official-options";
import { officialSourcebookFeats } from "./sourcebook-feats.generated";
import { featRuleSummaries } from "./feat-rules";

const catalog = new Map<string, Feat>();

for (const original of [...coreFeats, ...officialSourcebookFeats, ...additionalSettingFeats]) {
  const feat = featRuleSummaries[original.name]
    ? { ...original, text: featRuleSummaries[original.name] }
    : original;
  const key = feat.name.toLocaleLowerCase();
  if (!catalog.has(key)) catalog.set(key, feat);
}

export const feats = [...catalog.values()].sort((a, b) => a.name.localeCompare(b.name, "it"));
