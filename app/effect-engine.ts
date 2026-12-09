import { skills, type AbilityKey, type SkillKey } from "./data";
import { scaledValue } from "./progression-engine";
import { speciesResistancesFor, speciesSkillChoices } from "./species-rules";
import {
  subclassInitiativeBonusFor,
  subclassResistancesFor,
} from "./subclass-rules";
import {
  featAbilityBonuses,
  featResistances,
  featSavingThrowProficiencies,
  featSkillRanks,
} from "./feat-rules";
import {
  equipmentItemEffectsActive,
  type EquipmentItem,
} from "./equipment-engine";

export type EffectSourceKind =
  "species" | "class" | "subclass" | "feat" | "equipment" | "temporary";

type BaseEffect = {
  id: string;
  source: string;
  sourceKind: EffectSourceKind;
  description: string;
};

export type CharacterEffect = BaseEffect &
  (
    | { kind: "ability"; ability: AbilityKey; amount: number }
    | { kind: "ability-minimum"; ability: AbilityKey; value: number }
    | { kind: "max-hp-per-level"; amount: number }
    | { kind: "max-hp-flat"; amount: number }
    | { kind: "initiative"; amount: number }
    | {
        kind: "untrained-ability-check";
        ability: AbilityKey | "all";
        amount: number;
      }
    | { kind: "speed"; amount: number }
    | { kind: "speed-multiplier"; amount: number }
    | { kind: "armor-class"; amount: number }
    | { kind: "attack-bonus"; amount: number; targetId: string }
    | { kind: "damage-bonus"; amount: number; targetId: string }
    | { kind: "passive-skill"; skill: SkillKey; amount: number }
    | { kind: "skill-rank-minimum"; skill: SkillKey; rank: 1 | 2 }
    | { kind: "saving-throw-proficiency"; ability: AbilityKey }
    | { kind: "saving-throw"; ability: AbilityKey | "all"; amount: number }
    | { kind: "spell-attack"; amount: number }
    | { kind: "spell-save-dc"; amount: number }
    | { kind: "attack-roll-die"; die: string }
    | { kind: "saving-throw-die"; die: string }
    | { kind: "strength-melee-damage"; amount: number }
    | { kind: "resistance"; damageType: string }
    | { kind: "reminder" }
  );
type CharacterEffectWithoutId = CharacterEffect extends infer Entry
  ? Entry extends CharacterEffect
    ? Omit<Entry, "id">
    : never
  : never;

export type EffectClassEntry = { key: string; level: number; subclass: string };

export type CharacterEffectInput = {
  speciesKey: string;
  speciesName: string;
  speciesBonuses: Partial<Record<AbilityKey, number>>;
  speciesChoices?: Record<string, string>;
  classChoices?: Record<string, string>;
  totalLevel: number;
  classEntries: EffectClassEntry[];
  feats: string[];
  featChoices?: Record<string, string>;
  baseScores: Record<AbilityKey, number>;
  defenseMode: string;
  shield: boolean;
  armorName: string;
  armorDexCap?: number;
  equipmentItems?: EquipmentItem[];
  temporaryEffects: {
    rage: boolean;
    bless: boolean;
    haste: boolean;
    shieldOfFaith: boolean;
    concentrating: boolean;
  };
};

export type ResolvedEffects = {
  effects: CharacterEffect[];
  scores: Record<AbilityKey, number>;
  maxHpBonus: number;
  initiativeBonus: number;
  untrainedAbilityCheckBonuses: Partial<Record<AbilityKey, number>>;
  speedBonus: number;
  speedMultiplier: number;
  armorClassBonus: number;
  attackBonuses: Record<string, number>;
  damageBonuses: Record<string, number>;
  passiveSkillBonuses: Partial<Record<SkillKey, number>>;
  minimumSkillRanks: Partial<Record<SkillKey, 1 | 2>>;
  savingThrowProficiencies: Set<AbilityKey>;
  savingThrowBonuses: Partial<Record<AbilityKey, number>>;
  spellAttackBonus: number;
  spellSaveDcBonus: number;
  attackRollDice: string[];
  savingThrowDice: string[];
  strengthMeleeDamageBonus: number;
  resistances: string[];
};

const abilities: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"];

const effect = <T extends CharacterEffectWithoutId>(
  value: T,
): CharacterEffect =>
  ({
    ...value,
    id: `${value.sourceKind}:${value.source}:${value.kind}:${"ability" in value ? value.ability : "skill" in value ? value.skill : "damageType" in value ? value.damageType : "all"}`,
  }) as CharacterEffect;

const classLevel = (entries: EffectClassEntry[], key: string) =>
  entries.find((entry) => entry.key === key)?.level || 0;
const subclass = (entries: EffectClassEntry[], key: string) =>
  entries.find((entry) => entry.key === key)?.subclass || "";
const classChoice = (
  input: CharacterEffectInput,
  classKey: string,
  choiceKey: string,
) =>
  input.classChoices?.[
    input.classEntries[0]?.key === classKey
      ? choiceKey
      : `${classKey}:${choiceKey}`
  ] ||
  input.classChoices?.[`${classKey}:${choiceKey}`] ||
  (classKey === "barbarian" && choiceKey === "totemSpirit"
    ? input.classChoices?.[
        input.classEntries[0]?.key === classKey ? "totem" : "barbarian:totem"
      ]
    : "") ||
  "";
const splitClassChoice = (value: string) =>
  value
    .split(/\s*\|\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
const skillKeyByName = new Map(
  skills.map((skill) => [skill.name.toLocaleLowerCase("it"), skill.key]),
);

export function collectCharacterEffects(
  input: CharacterEffectInput,
): CharacterEffect[] {
  const result: CharacterEffect[] = [];
  const add = (value: CharacterEffectWithoutId) => result.push(effect(value));

  for (const ability of abilities) {
    const amount = input.speciesBonuses[ability] || 0;
    if (amount)
      add({
        kind: "ability",
        ability,
        amount,
        source: input.speciesName,
        sourceKind: "species",
        description: `${amount > 0 ? "+" : ""}${amount} alla caratteristica`,
      });
  }

  if (input.speciesKey === "hillDwarf")
    add({
      kind: "max-hp-per-level",
      amount: 1,
      source: "Robustezza Nanica",
      sourceKind: "species",
      description: "+1 PF massimo per livello",
    });
  if (
    [
      "highElf",
      "woodElf",
      "drow",
      "pallidElf",
      "seaElf",
      "shadarKai",
      "eladrin",
      "astralElf",
      "markShadowElf",
    ].includes(input.speciesKey)
  )
    add({
      kind: "skill-rank-minimum",
      skill: "perception",
      rank: 1,
      source: "Sensi Acuti",
      sourceKind: "species",
      description: "Competenza in Percezione",
    });
  if (input.speciesKey === "halfOrc")
    add({
      kind: "skill-rank-minimum",
      skill: "intimidation",
      rank: 1,
      source: "Minaccioso",
      sourceKind: "species",
      description: "Competenza in Intimidire",
    });
  for (const skill of speciesSkillChoices(
    input.speciesKey,
    input.speciesChoices || {},
  ))
    add({
      kind: "skill-rank-minimum",
      skill,
      rank: 1,
      source: "Versatilità nelle Abilità",
      sourceKind: "species",
      description: "Competenza scelta dal Mezzelfo",
    });
  const fixedSpeciesSkills: Partial<Record<string, SkillKey[]>> = {
    bugbear: ["stealth"],
    goliath: ["athletics"],
    harengon: ["perception"],
    tabaxi: ["perception", "stealth"],
    owlin: ["stealth"],
    verdan: ["persuasion"],
    satyr: ["performance", "persuasion"],
  };
  for (const skill of fixedSpeciesSkills[input.speciesKey] || [])
    add({
      kind: "skill-rank-minimum",
      skill,
      rank: 1,
      source: input.speciesName,
      sourceKind: "species",
      description: "Competenza automatica dalla specie",
    });
  for (const damageType of speciesResistancesFor(
    input.speciesKey,
    input.speciesChoices || {},
  ))
    add({
      kind: "resistance",
      damageType,
      source: input.speciesName,
      sourceKind: "species",
      description: `Resistenza: ${damageType}`,
    });
  if (input.speciesKey === "warforged")
    add({
      kind: "armor-class",
      amount: 1,
      source: "Protezione Integrata",
      sourceKind: "species",
      description: "+1 alla CA",
    });
  if (
    input.speciesKey === "simicHybrid" &&
    input.speciesChoices?.["species:option:1"] === "Carapace" &&
    input.armorDexCap !== 0
  )
    add({
      kind: "armor-class",
      amount: 1,
      source: "Carapace",
      sourceKind: "species",
      description: "+1 alla CA quando non indossi un'armatura pesante",
    });

  if (input.feats.includes("Robusto"))
    add({
      kind: "max-hp-per-level",
      amount: 2,
      source: "Robusto",
      sourceKind: "feat",
      description: "+2 PF massimi per livello",
    });
  if (input.feats.includes("Allerta"))
    add({
      kind: "initiative",
      amount: 5,
      source: "Allerta",
      sourceKind: "feat",
      description: "+5 all’iniziativa",
    });
  if (input.feats.includes("Mobilità"))
    add({
      kind: "speed",
      amount: 3,
      source: "Mobilità",
      sourceKind: "feat",
      description: "+3 m alla velocità",
    });
  if (input.feats.includes("Squat Nimbleness"))
    add({
      kind: "speed",
      amount: 1.5,
      source: "Squat Nimbleness",
      sourceKind: "feat",
      description: "+1,5 m alla velocità",
    });
  if (input.feats.includes("Osservatore")) {
    add({
      kind: "passive-skill",
      skill: "perception",
      amount: 5,
      source: "Osservatore",
      sourceKind: "feat",
      description: "+5 alla Percezione passiva",
    });
    add({
      kind: "passive-skill",
      skill: "investigation",
      amount: 5,
      source: "Osservatore",
      sourceKind: "feat",
      description: "+5 a Indagare passivo",
    });
  }
  if (input.feats.includes("Dragon Hide") && /nessuna armatura/i.test(input.armorName))
    add({
      kind: "armor-class",
      amount: 3,
      source: "Dragon Hide",
      sourceKind: "feat",
      description: "CA naturale 13 + Destrezza senza armatura",
    });

  for (const { feat, ability } of featAbilityBonuses(input.feats, input.featChoices || {}))
    add({
      kind: "ability",
      ability,
      amount: 1,
      source: feat,
      sourceKind: "feat",
      description: "+1 alla caratteristica scelta",
    });
  for (const { feat, skill, rank } of featSkillRanks(input.feats, input.featChoices || {}))
    add({
      kind: "skill-rank-minimum",
      skill,
      rank,
      source: feat,
      sourceKind: "feat",
      description: rank === 2 ? "Maestria nell'abilità scelta" : "Competenza nell'abilità scelta",
    });
  for (const ability of featSavingThrowProficiencies(input.feats, input.featChoices || {}))
    add({
      kind: "saving-throw-proficiency",
      ability,
      source: "Resiliente",
      sourceKind: "feat",
      description: "Competenza nel tiro salvezza scelto",
    });
  for (const { feat, damageType } of featResistances(input.feats, input.featChoices || {}))
    add({
      kind: "resistance",
      damageType,
      source: feat,
      sourceKind: "feat",
      description: `Resistenza: ${damageType}`,
    });

  for (const item of input.equipmentItems || []) {
    if (!item.equipped) continue;
    const magicalEffectsActive = equipmentItemEffectsActive(item);
    const wornArmor = (input.equipmentItems || []).find(
      (candidate) => candidate.kind === "armor" && candidate.equipped,
    );
    const appliesToArmorClass =
      item.kind === "item" ||
      item.kind === "armor" ||
      (item.kind === "shield" &&
        (Boolean(wornArmor) || input.defenseMode !== "monk"));
    const activeArmorClassBonus =
      item.kind === "shield"
        ? 2 + (magicalEffectsActive ? item.magicBonus : 0)
        : magicalEffectsActive
          ? item.acBonus
          : 0;
    if (activeArmorClassBonus && appliesToArmorClass)
      add({
        kind: "armor-class",
        amount: activeArmorClassBonus,
        source: item.name,
        sourceKind: "equipment",
        description: `${activeArmorClassBonus > 0 ? "+" : ""}${activeArmorClassBonus} alla CA`,
      });
    if (!magicalEffectsActive) continue;
    if (item.kind === "weapon" && item.attackBonus)
      add({
        kind: "attack-bonus",
        amount: item.attackBonus,
        targetId: item.id,
        source: item.name,
        sourceKind: "equipment",
        description: `${item.attackBonus > 0 ? "+" : ""}${item.attackBonus} al tiro per colpire`,
      });
    if (item.kind === "weapon" && item.damageBonus)
      add({
        kind: "damage-bonus",
        amount: item.damageBonus,
        targetId: item.id,
        source: item.name,
        sourceKind: "equipment",
        description: `${item.damageBonus > 0 ? "+" : ""}${item.damageBonus} ai danni`,
      });
    for (const itemEffect of item.effects) {
      const automaticDescription =
        itemEffect.kind === "resistance"
          ? `Resistenza: ${itemEffect.damageType}`
          : itemEffect.kind === "ability"
            ? `${itemEffect.amount > 0 ? "+" : ""}${itemEffect.amount} a ${itemEffect.ability.toUpperCase()}`
            : itemEffect.kind === "ability-minimum"
              ? `${itemEffect.ability.toUpperCase()} almeno ${itemEffect.amount}`
            : itemEffect.kind === "armor-class"
              ? `${itemEffect.amount > 0 ? "+" : ""}${itemEffect.amount} alla CA`
              : itemEffect.kind === "initiative"
                ? `${itemEffect.amount > 0 ? "+" : ""}${itemEffect.amount} all’iniziativa`
                : itemEffect.kind === "max-hp"
                  ? `${itemEffect.amount > 0 ? "+" : ""}${itemEffect.amount} PF massimi`
                  : itemEffect.kind === "speed"
                    ? `${itemEffect.amount > 0 ? "+" : ""}${itemEffect.amount} m di velocità`
                : itemEffect.kind === "saving-throw"
                      ? `${itemEffect.amount > 0 ? "+" : ""}${itemEffect.amount} ai tiri salvezza`
                      : itemEffect.kind === "spell-attack"
                        ? `${itemEffect.amount > 0 ? "+" : ""}${itemEffect.amount} agli attacchi con incantesimi`
                        : itemEffect.kind === "spell-save-dc"
                          ? `${itemEffect.amount > 0 ? "+" : ""}${itemEffect.amount} alla CD degli incantesimi`
                      : itemEffect.kind === "passive-skill"
                        ? `${itemEffect.amount > 0 ? "+" : ""}${itemEffect.amount} alla prova passiva`
                        : "Capacità concessa dall’oggetto";
      const base = {
        source: item.name,
        sourceKind: "equipment" as const,
        description: itemEffect.description || automaticDescription,
      };
      if (itemEffect.kind === "ability" && itemEffect.ability !== "all")
        add({
          ...base,
          kind: "ability",
          ability: itemEffect.ability,
          amount: itemEffect.amount,
        });
      else if (
        itemEffect.kind === "ability-minimum" &&
        itemEffect.ability !== "all"
      )
        add({
          ...base,
          kind: "ability-minimum",
          ability: itemEffect.ability,
          value: itemEffect.amount,
        });
      else if (itemEffect.kind === "armor-class")
        add({ ...base, kind: "armor-class", amount: itemEffect.amount });
      else if (itemEffect.kind === "initiative")
        add({ ...base, kind: "initiative", amount: itemEffect.amount });
      else if (itemEffect.kind === "max-hp")
        add({ ...base, kind: "max-hp-flat", amount: itemEffect.amount });
      else if (itemEffect.kind === "speed")
        add({ ...base, kind: "speed", amount: itemEffect.amount });
      else if (itemEffect.kind === "saving-throw")
        add({
          ...base,
          kind: "saving-throw",
          ability: itemEffect.ability,
          amount: itemEffect.amount,
        });
      else if (itemEffect.kind === "spell-attack")
        add({ ...base, kind: "spell-attack", amount: itemEffect.amount });
      else if (itemEffect.kind === "spell-save-dc")
        add({ ...base, kind: "spell-save-dc", amount: itemEffect.amount });
      else if (itemEffect.kind === "passive-skill")
        add({
          ...base,
          kind: "passive-skill",
          skill: itemEffect.skill,
          amount: itemEffect.amount,
        });
      else if (itemEffect.kind === "resistance")
        add({ ...base, kind: "resistance", damageType: itemEffect.damageType });
      else if (itemEffect.kind === "reminder")
        add({ ...base, kind: "reminder" });
    }
  }

  const wornArmor = (input.equipmentItems || []).find(
    (item) => item.kind === "armor" && item.equipped,
  );
  if (wornArmor?.stealthDisadvantage)
    add({
      kind: "reminder",
      source: wornArmor.name,
      sourceKind: "equipment",
      description: "Svantaggio alle prove di Furtività",
    });
  if (wornArmor?.strengthRequirement) {
    let effectiveStrength =
      input.baseScores.str + (input.speciesBonuses.str || 0);
    effectiveStrength += featAbilityBonuses(
      input.feats,
      input.featChoices || {},
    ).filter((entry) => entry.ability === "str").length;
    for (const item of input.equipmentItems || []) {
      if (!equipmentItemEffectsActive(item)) continue;
      for (const itemEffect of item.effects) {
        if (itemEffect.ability !== "str") continue;
        if (itemEffect.kind === "ability")
          effectiveStrength += itemEffect.amount;
        if (itemEffect.kind === "ability-minimum")
          effectiveStrength = Math.max(effectiveStrength, itemEffect.amount);
      }
    }
    const dwarfIgnoresPenalty =
      input.speciesKey.toLocaleLowerCase("en").includes("dwarf") ||
      input.speciesKey === "duergar";
    if (
      effectiveStrength < wornArmor.strengthRequirement &&
      !dwarfIgnoresPenalty
    )
      add({
        kind: "speed",
        amount: -3,
        source: wornArmor.name,
        sourceKind: "equipment",
        description: `-3 m: richiede FOR ${wornArmor.strengthRequirement}`,
      });
  }

  const barbarian = classLevel(input.classEntries, "barbarian");
  const bard = classLevel(input.classEntries, "bard");
  const fighter = classLevel(input.classEntries, "fighter");
  const monk = classLevel(input.classEntries, "monk");
  const paladin = classLevel(input.classEntries, "paladin");
  const rogue = classLevel(input.classEntries, "rogue");
  const sorcerer = classLevel(input.classEntries, "sorcerer");
  const proficiency = 2 + Math.floor((input.totalLevel - 1) / 4);

  for (const classKey of ["bard", "rogue"]) {
    for (const selected of splitClassChoice(
      classChoice(input, classKey, "expertise"),
    )) {
      const skill = skillKeyByName.get(selected.toLocaleLowerCase("it"));
      if (!skill) continue;
      add({
        kind: "skill-rank-minimum",
        skill,
        rank: 2,
        source: "Maestria",
        sourceKind: "class",
        description: `Bonus di competenza raddoppiato in ${selected}`,
      });
    }
  }
  for (const selected of splitClassChoice(
    classChoice(input, "bard", "loreBonusSkills"),
  )) {
    const skill = skillKeyByName.get(selected.toLocaleLowerCase("it"));
    if (!skill) continue;
    add({
      kind: "skill-rank-minimum",
      skill,
      rank: 1,
      source: "Competenze Bonus",
      sourceKind: "subclass",
      description: `Competenza del Collegio del Sapere in ${selected}`,
    });
  }
  for (const selected of splitClassChoice(
    classChoice(input, "cleric", "knowledgeExpertise"),
  )) {
    const skill = skillKeyByName.get(selected.toLocaleLowerCase("it"));
    if (!skill) continue;
    add({
      kind: "skill-rank-minimum",
      skill,
      rank: 2,
      source: "Benedizioni della Conoscenza",
      sourceKind: "subclass",
      description: `Maestria del Dominio della Conoscenza in ${selected}`,
    });
  }
  const natureSkill = classChoice(input, "cleric", "natureSkill");
  if (natureSkill) {
    const skill = skillKeyByName.get(natureSkill.toLocaleLowerCase("it"));
    if (skill)
      add({
        kind: "skill-rank-minimum",
        skill,
        rank: 1,
        source: "Accolito della Natura",
        sourceKind: "subclass",
        description: `Competenza del Dominio della Natura in ${natureSkill}`,
      });
  }

  const fightingStyles = new Set(
    [
      classChoice(input, "fighter", "fightingStyle"),
      classChoice(input, "fighter", "additionalFightingStyle"),
      classChoice(input, "paladin", "fightingStyle"),
      classChoice(input, "ranger", "fightingStyle"),
    ].filter(Boolean),
  );
  const equippedWeapons = (input.equipmentItems || []).filter(
    (item) => item.kind === "weapon" && item.equipped,
  );
  if (fightingStyles.has("Difesa") && !/nessuna armatura/i.test(input.armorName))
    add({
      kind: "armor-class",
      amount: 1,
      source: "Stile di Combattimento · Difesa",
      sourceKind: "class",
      description: "+1 alla CA mentre indossi un'armatura",
    });
  if (fightingStyles.has("Tiro"))
    for (const weapon of equippedWeapons.filter((item) =>
      item.category.toLocaleLowerCase("it").includes("a distanza"),
    ))
      add({
        kind: "attack-bonus",
        amount: 2,
        targetId: weapon.id,
        source: "Stile di Combattimento · Tiro",
        sourceKind: "class",
        description: `+2 al tiro per colpire con ${weapon.name}`,
      });
  const duelingWeapon =
    equippedWeapons.length === 1 &&
    !equippedWeapons[0].category.toLocaleLowerCase("it").includes("a distanza") &&
    !equippedWeapons[0].properties.toLocaleLowerCase("it").includes("due mani")
      ? equippedWeapons[0]
      : null;
  if (fightingStyles.has("Duellare") && duelingWeapon)
    add({
      kind: "damage-bonus",
      amount: 2,
      targetId: duelingWeapon.id,
      source: "Stile di Combattimento · Duellare",
      sourceKind: "class",
      description: `+2 ai danni con ${duelingWeapon.name}`,
    });
  const reminderStyles: Record<string, string> = {
    "Combattere con Armi Possenti":
      "Ritira gli 1 e i 2 dei dadi di danno con armi da mischia impugnate a due mani",
    "Combattere con Due Armi":
      "Aggiungi il modificatore di caratteristica ai danni dell'attacco con la seconda arma",
    Protezione:
      "Con uno scudo, usa la reazione per imporre svantaggio a un attacco contro un alleato vicino",
  };
  for (const [style, description] of Object.entries(reminderStyles))
    if (fightingStyles.has(style))
      add({
        kind: "reminder",
        source: `Stile di Combattimento · ${style}`,
        sourceKind: "class",
        description,
      });
  if (input.speciesKey === "harengon")
    add({
      kind: "initiative",
      amount: proficiency,
      source: "Innesco Leporino",
      sourceKind: "species",
      description: "Bonus di competenza all’iniziativa",
    });

  if (
    barbarian >= 5 &&
    !/cotta di maglia|corazza ad anelli|armatura a strisce|armatura completa/i.test(
      input.armorName,
    )
  ) {
    add({
      kind: "speed",
      amount: 3,
      source: "Movimento Veloce",
      sourceKind: "class",
      description: "+3 m senza armatura pesante",
    });
  }
  if (
    monk >= 2 &&
    !input.shield &&
    ["monk", "unarmored"].includes(input.defenseMode)
  ) {
    const amount = scaledValue(
      monk,
      [
        { level: 6, value: 4.5 },
        { level: 10, value: 6 },
        { level: 14, value: 7.5 },
        { level: 18, value: 9 },
      ],
      3,
    );
    add({
      kind: "speed",
      amount,
      source: "Movimento Senza Armatura",
      sourceKind: "class",
      description: `+${String(amount).replace(".", ",")} m senza armatura e scudo`,
    });
  }
  if (monk >= 14)
    for (const ability of abilities)
      add({
        kind: "saving-throw-proficiency",
        ability,
        source: "Anima Adamantina",
        sourceKind: "class",
        description: "Competenza nel tiro salvezza",
      });
  if (rogue >= 15)
    add({
      kind: "saving-throw-proficiency",
      ability: "wis",
      source: "Mente Sfuggente",
      sourceKind: "class",
      description: "Competenza nei tiri salvezza di Saggezza",
    });
  if (bard >= 2)
    add({
      kind: "untrained-ability-check",
      ability: "all",
      amount: Math.floor(proficiency / 2),
      source: "Factotum",
      sourceKind: "class",
      description: "Metà competenza alle prove senza competenza",
    });
  if (fighter >= 7 && subclass(input.classEntries, "fighter") === "Campione")
    for (const ability of ["str", "dex", "con"] as AbilityKey[])
      add({
        kind: "untrained-ability-check",
        ability,
        amount: Math.ceil(proficiency / 2),
        source: "Atleta Straordinario",
        sourceKind: "subclass",
        description: "Metà competenza alle prove fisiche senza competenza",
      });
  if (paladin >= 6) {
    const charisma = Math.floor(
      (input.baseScores.cha + (input.speciesBonuses.cha || 0) - 10) / 2,
    );
    if (charisma)
      add({
        kind: "saving-throw",
        ability: "all",
        amount: charisma,
        source: "Aura di Protezione",
        sourceKind: "class",
        description: `${charisma > 0 ? "+" : ""}${charisma} ai tiri salvezza`,
      });
  }
  if (
    sorcerer > 0 &&
    subclass(input.classEntries, "sorcerer") === "Discendenza Draconica"
  ) {
    add({
      kind: "max-hp-flat",
      amount: sorcerer,
      source: "Resilienza Draconica",
      sourceKind: "subclass",
      description: `+${sorcerer} PF massimi dai livelli da Stregone`,
    });
  }
  const subclassInitiative = subclassInitiativeBonusFor(input.classEntries, {
    int: Math.floor(
      (input.baseScores.int + (input.speciesBonuses.int || 0) - 10) / 2,
    ),
    wis: Math.floor(
      (input.baseScores.wis + (input.speciesBonuses.wis || 0) - 10) / 2,
    ),
    cha: Math.floor(
      (input.baseScores.cha + (input.speciesBonuses.cha || 0) - 10) / 2,
    ),
  });
  if (subclassInitiative)
    add({
      kind: "initiative",
      amount: subclassInitiative,
      source: "Capacità di sottoclasse",
      sourceKind: "subclass",
      description: `${subclassInitiative > 0 ? "+" : ""}${subclassInitiative} all’iniziativa`,
    });
  for (const damageType of subclassResistancesFor(input.classEntries))
    add({
      kind: "resistance",
      damageType,
      source: "Capacità di sottoclasse",
      sourceKind: "subclass",
      description: `Resistenza: ${damageType}`,
    });

  if (input.temporaryEffects.rage && barbarian > 0) {
    const amount = scaledValue(
      barbarian,
      [
        { level: 9, value: 3 },
        { level: 16, value: 4 },
      ],
      2,
    );
    add({
      kind: "strength-melee-damage",
      amount,
      source: "Ira",
      sourceKind: "temporary",
      description: `+${amount} danni in mischia con FOR`,
    });
  }
  if (input.temporaryEffects.bless) {
    add({
      kind: "attack-roll-die",
      die: "1d4",
      source: "Benedizione",
      sourceKind: "temporary",
      description: "+1d4 ai tiri per colpire",
    });
    add({
      kind: "saving-throw-die",
      die: "1d4",
      source: "Benedizione",
      sourceKind: "temporary",
      description: "+1d4 ai tiri salvezza",
    });
  }
  if (input.temporaryEffects.haste) {
    add({
      kind: "armor-class",
      amount: 2,
      source: "Velocità",
      sourceKind: "temporary",
      description: "+2 alla CA",
    });
    add({
      kind: "speed-multiplier",
      amount: 2,
      source: "Velocità",
      sourceKind: "temporary",
      description: "Velocità raddoppiata",
    });
  }
  if (input.temporaryEffects.shieldOfFaith)
    add({
      kind: "armor-class",
      amount: 2,
      source: "Scudo della Fede",
      sourceKind: "temporary",
      description: "+2 alla CA",
    });
  if (input.temporaryEffects.concentrating)
    add({
      kind: "reminder",
      source: "Concentrazione",
      sourceKind: "temporary",
      description: "Concentrazione attiva",
    });

  return result;
}

export function resolveCharacterEffects(
  input: CharacterEffectInput,
): ResolvedEffects {
  const effects = collectCharacterEffects(input);
  const scores = { ...input.baseScores };
  const passiveSkillBonuses: Partial<Record<SkillKey, number>> = {};
  const untrainedAbilityCheckBonuses: Partial<Record<AbilityKey, number>> = {};
  const minimumSkillRanks: Partial<Record<SkillKey, 1 | 2>> = {};
  const savingThrowBonuses: Partial<Record<AbilityKey, number>> = {};
  const attackBonuses: Record<string, number> = {};
  const damageBonuses: Record<string, number> = {};
  const savingThrowProficiencies = new Set<AbilityKey>();
  const attackRollDice: string[] = [];
  const savingThrowDice: string[] = [];
  let maxHpBonus = 0;
  let initiativeBonus = 0;
  let speedBonus = 0;
  let speedMultiplier = 1;
  let armorClassBonus = 0;
  let spellAttackBonus = 0;
  let spellSaveDcBonus = 0;
  let strengthMeleeDamageBonus = 0;
  const resistances: string[] = [];

  for (const item of effects) {
    switch (item.kind) {
      case "ability":
        scores[item.ability] += item.amount;
        break;
      case "ability-minimum":
        scores[item.ability] = Math.max(scores[item.ability], item.value);
        break;
      case "max-hp-per-level":
        maxHpBonus += item.amount * input.totalLevel;
        break;
      case "max-hp-flat":
        maxHpBonus += item.amount;
        break;
      case "initiative":
        initiativeBonus += item.amount;
        break;
      case "untrained-ability-check":
        for (const ability of item.ability === "all"
          ? abilities
          : [item.ability])
          untrainedAbilityCheckBonuses[ability] = Math.max(
            untrainedAbilityCheckBonuses[ability] || 0,
            item.amount,
          );
        break;
      case "speed":
        speedBonus += item.amount;
        break;
      case "speed-multiplier":
        speedMultiplier *= item.amount;
        break;
      case "armor-class":
        armorClassBonus += item.amount;
        break;
      case "attack-bonus":
        attackBonuses[item.targetId] =
          (attackBonuses[item.targetId] || 0) + item.amount;
        break;
      case "damage-bonus":
        damageBonuses[item.targetId] =
          (damageBonuses[item.targetId] || 0) + item.amount;
        break;
      case "passive-skill":
        passiveSkillBonuses[item.skill] =
          (passiveSkillBonuses[item.skill] || 0) + item.amount;
        break;
      case "skill-rank-minimum":
        minimumSkillRanks[item.skill] = Math.max(
          minimumSkillRanks[item.skill] || 0,
          item.rank,
        ) as 1 | 2;
        break;
      case "saving-throw-proficiency":
        savingThrowProficiencies.add(item.ability);
        break;
      case "saving-throw":
        for (const ability of item.ability === "all"
          ? abilities
          : [item.ability])
          savingThrowBonuses[ability] =
            (savingThrowBonuses[ability] || 0) + item.amount;
        break;
      case "spell-attack":
        spellAttackBonus += item.amount;
        break;
      case "spell-save-dc":
        spellSaveDcBonus += item.amount;
        break;
      case "attack-roll-die":
        attackRollDice.push(item.die);
        break;
      case "saving-throw-die":
        savingThrowDice.push(item.die);
        break;
      case "strength-melee-damage":
        strengthMeleeDamageBonus += item.amount;
        break;
      case "resistance":
        if (!resistances.includes(item.damageType))
          resistances.push(item.damageType);
        break;
    }
  }

  return {
    effects,
    scores,
    maxHpBonus,
    initiativeBonus,
    untrainedAbilityCheckBonuses,
    speedBonus,
    speedMultiplier,
    armorClassBonus,
    attackBonuses,
    damageBonuses,
    passiveSkillBonuses,
    minimumSkillRanks,
    savingThrowProficiencies,
    savingThrowBonuses,
    spellAttackBonus,
    spellSaveDcBonus,
    attackRollDice,
    savingThrowDice,
    strengthMeleeDamageBonus,
    resistances,
  };
}
