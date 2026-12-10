"use client";

import {
  Fragment,
  type SetStateAction,
  type TouchEvent,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import {
  Backpack,
  BookOpen,
  Check,
  CircleDot,
  Coffee,
  Copy,
  Dices,
  Download,
  FilePlus2,
  Feather,
  Heart,
  Minus,
  MoreHorizontal,
  Moon,
  Plus,
  RotateCcw,
  Save,
  Search,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Upload,
  UserRound,
  WandSparkles,
} from "lucide-react";
import {
  Heart as PhHeart,
  PawPrint as PhPawPrint,
  StarFour as PhStarFour,
  Sword as PhSword,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  abilities,
  AbilityKey,
  backgrounds,
  casterTypeFor,
  castingAbilityFor,
  hasSpellcastingFor,
  classes,
  legacySpells,
  multiclassSlots,
  skills,
  SkillKey,
  slotsFor,
  species,
  spellListClassFor,
  subclassFeatures,
  type Feat,
  type Spell,
} from "./data";
import {
  creatureCatalog,
  crNumber,
  type CreatureAbilities,
  type CreatureKind,
  type CreatureTemplate,
} from "./creature-catalog";
import { subclassSources } from "./official-options";
import { canonicalSpellName } from "./spell-aliases";
import {
  CharacterBackupError,
  MAX_CHARACTER_BACKUP_BYTES,
  createCharacterBackup,
  findCharacterImportConflicts,
  parseCharacterBackup,
  safeCharacterBackupFilename,
  uniqueCharacterCopyName,
} from "./character-backup";
import { resolveCharacterEffects } from "./effect-engine";
import {
  featChoiceDefinitions,
  featChoiceKey,
  featChoicesComplete,
  featPrerequisiteFailure,
  featProficienciesFor,
  featResourcesFor,
  featSpellGrantsFor,
  featLanguagesFor,
  parseFeatChoice,
} from "./feat-rules";
import {
  classResourcesFor,
  resetClassResources,
  subclassProficienciesFor,
} from "./class-rules";
import {
  subclassRuleSummariesFor,
  subclassSpellGrantsFor,
} from "./subclass-rules";
import {
  dragonAncestries,
  dragonBreathFor,
  fizbanDragonBreathFor,
  dwarfTools,
  highElfCantrips,
  koboldCantrips,
  speciesBonusesFor,
  speciesProficienciesFor,
  speciesResourcesFor,
  speciesSpellGrantsFor,
  speciesNaturalAttackFor,
  speciesNaturalArmorFor,
  speciesMovementModesFor,
  speciesRollRemindersFor,
  speciesSaveNotesFor,
  speciesSkillNotesFor,
  selectableSpellAbilitySpecies,
  speciesChoiceDefinitions,
} from "./species-rules";
import { flexibleSpeciesKeys } from "./official-species";
import {
  clearUnsavedEdits,
  loadCharacterCollection,
  readUnsavedEdits,
  safeSetItem,
  saveCharacterCollection,
  saveUnsavedEdits,
} from "./character-storage";
import {
  attacksPerActionFor,
  classProgressionMetrics,
  proficiencyBonusForLevel,
} from "./class-progression";
import {
  applyArmorCatalogEntry,
  applyMagicBonus,
  applyWeaponCatalogEntry,
  armorCatalog,
  createEquipmentEffect,
  createEquipmentItem,
  createExtraWeaponDamage,
  equipmentItemEffectsActive,
  equippedArmorFor,
  equippedShieldFor,
  normalizeEquipmentItem,
  weaponCatalog,
  type EquipmentEffect,
  type EquipmentItem,
  type EquipmentKind,
} from "./equipment-engine";
import {
  activeDependencies,
  firstMissingDependency,
  scaledValue,
  type DependencyRequirement,
} from "./progression-engine";

type SkillRanks = Partial<Record<SkillKey, 0 | 1 | 2>>;
type Scores = Record<AbilityKey, number>;
type Attack = {
  id?: string;
  name: string;
  ability: AbilityKey;
  proficient: boolean;
  damage: string;
  type: string;
  range?: string;
  baseDamage?: string;
};
type Companion = {
  id: string;
  name: string;
  kind: CreatureKind;
  ac: string;
  hp: string;
  currentHp: string;
  speed: string;
  stats: string;
  abilities: CreatureAbilities;
  size: string;
  creatureType: string;
  cr: string;
  skills: string;
  senses: string;
  traits: string;
  actions: string;
  notes: string;
  source: string;
  active: boolean;
};
type TemporaryEffects = {
  rage: boolean;
  bless: boolean;
  haste: boolean;
  shieldOfFaith: boolean;
  concentrating: boolean;
};
type WebModelContext = {
  registerTool: (
    tool: {
      name: string;
      title: string;
      description: string;
      inputSchema: object;
      annotations: object;
      execute: (input: unknown) => unknown;
    },
    options: { signal: AbortSignal },
  ) => void | Promise<void>;
};
type DefenseMode = "armor" | "unarmored" | "barbarian" | "monk" | "draconic";

type Character = {
  name: string;
  player: string;
  alignment: string;
  xp: number;
  speciesKey: string;
  classKey: string;
  subclass: string;
  background: string;
  deity: string;
  level: number;
  secondaryClassKey: string;
  secondarySubclass: string;
  secondaryLevel: number;
  scores: Scores;
  skillRanks: SkillRanks;
  inspiration: boolean;
  hpBase: number;
  hpRolls: number[];
  currentHp: number;
  tempHp: number;
  defenseMode: DefenseMode;
  armorName: string;
  armorBase: number;
  armorDexCap: number;
  shield: boolean;
  hitDiceUsed: number;
  secondaryHitDiceUsed: number;
  deathSuccess: number;
  deathFail: number;
  attacks: Attack[];
  prepared: string[];
  preparedByClass: Record<string, string[]>;
  usedSlots: number[];
  usedPactSlots: number[];
  equipmentItems: EquipmentItem[];
  usedClassResources: Record<string, number>;
  feats: string[];
  classChoices: Record<string, string>;
  cp: number;
  sp: number;
  ep: number;
  gp: number;
  pp: number;
  equipment: string;
  proficiencies: string;
  languages: string;
  personality: string;
  ideals: string;
  bonds: string;
  flaws: string;
  notes: string;
  companions: Companion[];
  temporaryEffects: TemporaryEffects;
};
type CreationAsi = {
  type: "none" | "asi" | "feat";
  ability1: AbilityKey;
  ability2: AbilityKey;
  feat: string;
};
type CreationAbilityMethod = "manual" | "standard" | "pointBuy";
type CreationEquipmentSelection = {
  mainWeapon: string;
  secondaryWeapon: string;
  rangedWeapon: string;
  armor: string;
  shield: boolean;
};
type CreationDraft = {
  step: number;
  targetLevel: number;
  hpRolls: number[];
  asi: Record<number, CreationAsi>;
  equipmentIndex: number;
  backgroundSkills: SkillKey[];
  languageChoices: string[];
  abilityMethod?: CreationAbilityMethod;
  equipmentSelection?: CreationEquipmentSelection;
};
type SavedCharacter = {
  id: string;
  name: string;
  updatedAt: string;
  character: Character;
  draft?: CreationDraft;
};
type SpellSelectionRule = {
  classKey: string;
  spellListKey: string;
  className: string;
  mode: "prepared" | "known";
  maxLeveled: number;
  maxCantrips: number;
  maxSpellLevel: number;
  preferredSchools?: string[];
  unrestrictedLeveled?: number;
};
type SpellSelectionStatus = {
  valid: boolean;
  selectedLeveled: number;
  selectedCantrips: number;
  maxLeveled: number;
  maxCantrips: number;
  byClass: Record<string, { leveled: number; cantrips: number }>;
  assignmentsByClass: Record<string, string[]>;
};
type PendingWarning = {
  title: string;
  description: string;
  consequences: string[];
  confirmLabel: string;
  destructive?: boolean;
  action: () => void;
};
type PendingCharacterImport = {
  record: SavedCharacter;
  duplicates: SavedCharacter[];
  sourceFilename: string;
};

const damageTypes = [
  "contundenti",
  "perforanti",
  "taglienti",
  "acido",
  "freddo",
  "fuoco",
  "forza",
  "fulmine",
  "necrotico",
  "veleno",
  "psichico",
  "radiante",
  "tuono",
];
const equipmentEffectLabels: Record<EquipmentEffect["kind"], string> = {
  ability: "Caratteristica",
  "ability-minimum": "Valore minimo di caratteristica",
  "armor-class": "Classe Armatura",
  initiative: "Iniziativa",
  "max-hp": "Punti ferita massimi",
  speed: "Velocità",
  "saving-throw": "Tiro salvezza",
  "spell-attack": "Attacco con incantesimi",
  "spell-save-dc": "CD degli incantesimi",
  "passive-skill": "Abilità passiva",
  resistance: "Resistenza",
  reminder: "Capacità o incantesimo",
};

const initialCharacter: Character = {
  name: "Nuovo personaggio",
  player: "",
  alignment: "Neutrale",
  xp: 0,
  speciesKey: "human",
  classKey: "fighter",
  subclass: "",
  background: "Soldato",
  deity: "",
  level: 1,
  secondaryClassKey: "",
  secondarySubclass: "",
  secondaryLevel: 0,
  scores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  skillRanks: {},
  inspiration: false,
  hpBase: 10,
  hpRolls: [10],
  currentHp: 10,
  tempHp: 0,
  defenseMode: "armor",
  armorName: "Nessuna armatura",
  armorBase: 10,
  armorDexCap: 99,
  shield: false,
  hitDiceUsed: 0,
  secondaryHitDiceUsed: 0,
  deathSuccess: 0,
  deathFail: 0,
  attacks: [],
  equipmentItems: [],
  prepared: [],
  preparedByClass: {},
  usedSlots: [],
  usedPactSlots: [],
  usedClassResources: {},
  feats: [],
  classChoices: {},
  cp: 0,
  sp: 0,
  ep: 0,
  gp: 0,
  pp: 0,
  equipment: "",
  proficiencies: "",
  languages: "Comune",
  personality: "",
  ideals: "",
  bonds: "",
  flaws: "",
  notes: "",
  companions: [],
  temporaryEffects: {
    rage: false,
    bless: false,
    haste: false,
    shieldOfFaith: false,
    concentrating: false,
  },
};

const blankCharacter = (): Character => ({
  ...initialCharacter,
  scores: { ...initialCharacter.scores },
  skillRanks: {},
  hpRolls: [...initialCharacter.hpRolls],
  attacks: [],
  equipmentItems: [],
  prepared: [],
  preparedByClass: {},
  usedSlots: [],
  usedPactSlots: [],
  usedClassResources: {},
  feats: [],
  classChoices: {},
  companions: [],
  temporaryEffects: { ...initialCharacter.temporaryEffects },
});

const characterClassLevel = (value: Character, classKey: string) =>
  (value.classKey === classKey ? value.level : 0) +
  (value.secondaryClassKey === classKey ? value.secondaryLevel : 0);

const filterPreparedByClass = (
  selectedByClass: Record<string, string[]>,
  prepared: string[],
  allowedClassKeys?: string[],
) => {
  const preparedSet = new Set(prepared);
  const allowed = allowedClassKeys ? new Set(allowedClassKeys) : null;
  return Object.fromEntries(
    Object.entries(selectedByClass)
      .filter(([classKey]) => !allowed || allowed.has(classKey))
      .map(([classKey, names]) => [
        classKey,
        [...new Set(names.filter((name) => preparedSet.has(name)))],
      ]),
  );
};

// The 2014 multiclass rules do not grant Unarmored Defense twice. The first
// class in the character's class order determines the available formula.
const unarmoredDefenseModeFor = (value: Character): "barbarian" | "monk" | null => {
  if (value.classKey === "barbarian") return "barbarian";
  if (value.classKey === "monk") return "monk";
  if (value.secondaryClassKey === "barbarian") return "barbarian";
  if (value.secondaryClassKey === "monk") return "monk";
  return null;
};

const hasDraconicResilience = (value: Character) =>
  (value.classKey === "sorcerer" &&
    value.subclass === "Discendenza Draconica") ||
  (value.secondaryClassKey === "sorcerer" &&
    value.secondarySubclass === "Discendenza Draconica");

const effectiveDefenseModeFor = (value: Character): DefenseMode => {
  const unarmoredMode = unarmoredDefenseModeFor(value);
  if (
    (value.defenseMode === "barbarian" || value.defenseMode === "monk") &&
    unarmoredMode &&
    value.defenseMode !== unarmoredMode
  )
    return unarmoredMode;
  if (
    value.defenseMode === "barbarian" &&
    characterClassLevel(value, "barbarian") === 0
  )
    return "armor";
  if (
    value.defenseMode === "monk" &&
    (characterClassLevel(value, "monk") === 0 ||
      Boolean(equippedShieldFor(value.equipmentItems)))
  )
    return "armor";
  if (value.defenseMode === "draconic" && !hasDraconicResilience(value))
    return "armor";
  return value.defenseMode;
};

const resolveEffectsForCharacter = (value: Character) => {
  const race = species[value.speciesKey];
  const speciesBonuses = speciesBonusesFor(value.speciesKey, race.bonuses, value.classChoices);
  const totalLevel =
    value.level + (value.secondaryClassKey ? value.secondaryLevel : 0);
  return resolveCharacterEffects({
    speciesKey: value.speciesKey,
    speciesName: race.name,
    speciesBonuses,
    speciesChoices: value.classChoices,
    classChoices: value.classChoices,
    totalLevel,
    classEntries: [
      { key: value.classKey, level: value.level, subclass: value.subclass },
      ...(value.secondaryClassKey
        ? [
            {
              key: value.secondaryClassKey,
              level: value.secondaryLevel,
              subclass: value.secondarySubclass,
            },
          ]
        : []),
    ],
    feats: value.feats,
    featChoices: value.classChoices,
    baseScores: value.scores,
    defenseMode: effectiveDefenseModeFor(value),
    shield: Boolean(equippedShieldFor(value.equipmentItems)),
    armorName:
      equippedArmorFor(value.equipmentItems)?.name || "Nessuna armatura",
    armorDexCap: equippedArmorFor(value.equipmentItems)?.armorDexCap ?? 99,
    equipmentItems: value.equipmentItems,
    temporaryEffects: value.temporaryEffects,
  });
};

const maximumHitPointsFor = (value: Character) => {
  const totalLevel =
    value.level + (value.secondaryClassKey ? value.secondaryLevel : 0);
  const effects = resolveEffectsForCharacter(value);
  return Math.max(
    1,
    value.hpRolls.reduce((sum, n) => sum + n, 0) +
      mod(effects.scores.con) * totalLevel +
      effects.maxHpBonus,
  );
};

const resourcesForCharacter = (value: Character) => {
  const effects = resolveEffectsForCharacter(value);
  const modifiers = Object.fromEntries(
    abilities.map((ability) => [ability.key, mod(effects.scores[ability.key])]),
  ) as Record<AbilityKey, number>;
  return [
    ...classResourcesFor(
    [
      { key: value.classKey, level: value.level, subclass: value.subclass },
      ...(value.secondaryClassKey
        ? [
            {
              key: value.secondaryClassKey,
              level: value.secondaryLevel,
              subclass: value.secondarySubclass,
            },
          ]
        : []),
    ],
      modifiers,
    ),
    ...speciesResourcesFor(value.speciesKey, value.level + (value.secondaryClassKey ? value.secondaryLevel : 0), value.classChoices, modifiers.con),
    ...featResourcesFor(value.feats),
  ];
};

const emptyCreatureAbilities: CreatureAbilities = {
  str: 10,
  dex: 10,
  con: 10,
  int: 10,
  wis: 10,
  cha: 10,
};
const creatureAbilityLabels: [keyof CreatureAbilities, string][] = [
  ["str", "FOR"],
  ["dex", "DES"],
  ["con", "COS"],
  ["int", "INT"],
  ["wis", "SAG"],
  ["cha", "CAR"],
];
const creatureStatsText = (scores: CreatureAbilities) =>
  creatureAbilityLabels
    .map(([key, label]) => `${label} ${scores[key]}`)
    .join(" · ");
const parseLegacyCreatureStats = (value?: string): CreatureAbilities => {
  const result = { ...emptyCreatureAbilities };
  creatureAbilityLabels.forEach(([key, label]) => {
    const match = value?.match(new RegExp(`${label}\\s*(-?\\d+)`, "i"));
    if (match) result[key] = Number(match[1]);
  });
  return result;
};
const companionFromTemplate = (
  template: CreatureTemplate,
  kind: CreatureKind,
): Companion => ({
  id: createEntityId("creatura"),
  name: template.name,
  kind,
  ac: template.ac,
  hp: template.hp,
  currentHp: template.hp,
  speed: template.speed,
  stats: creatureStatsText(template.abilities),
  abilities: { ...template.abilities },
  size: template.size,
  creatureType: template.creatureType,
  cr: template.cr,
  skills: template.skills,
  senses: template.senses,
  traits: template.traits,
  actions: template.actions,
  notes: template.notes,
  source: template.source,
  active: false,
});
const normalizeCompanion = (value: Partial<Companion>): Companion => {
  const template = creatureCatalog.find(
    (item) =>
      item.name.toLocaleLowerCase("it") ===
      String(value.name || "").toLocaleLowerCase("it"),
  );
  const kind: CreatureKind =
    value.kind === "Famiglio" || value.kind === "Compagno animale"
      ? value.kind
      : "Forma selvatica";
  const abilities = value.abilities
    ? { ...emptyCreatureAbilities, ...value.abilities }
    : template?.abilities
      ? { ...template.abilities }
      : parseLegacyCreatureStats(value.stats);
  return {
    id: value.id || createEntityId("creatura"),
    name: value.name || template?.name || kind,
    kind,
    ac: value.ac || template?.ac || "",
    hp: value.hp || template?.hp || "",
    currentHp: value.currentHp || value.hp || template?.hp || "",
    speed: value.speed || template?.speed || "",
    stats: creatureStatsText(abilities),
    abilities,
    size: value.size || template?.size || "",
    creatureType: value.creatureType || template?.creatureType || "Bestia",
    cr: value.cr || template?.cr || "",
    skills: value.skills || template?.skills || "",
    senses: value.senses || template?.senses || "",
    traits: value.traits || template?.traits || "",
    actions: value.actions || template?.actions || "",
    notes: value.notes || template?.notes || "",
    source: value.source || template?.source || "Personalizzata",
    active: Boolean(value.active),
  };
};

function recoveredHitDice(character: Character) {
  const totalLevel =
    character.level +
    (character.secondaryClassKey ? character.secondaryLevel : 0);
  let allowance = Math.max(1, Math.floor(totalLevel / 2));
  let primaryUsed = character.hitDiceUsed;
  let secondaryUsed = character.secondaryHitDiceUsed;
  const primaryDie = classes[character.classKey].hitDie;
  const secondaryDie = character.secondaryClassKey
    ? classes[character.secondaryClassKey].hitDie
    : 0;
  const recoverPrimary = () => {
    const amount = Math.min(allowance, primaryUsed);
    primaryUsed -= amount;
    allowance -= amount;
  };
  const recoverSecondary = () => {
    const amount = Math.min(allowance, secondaryUsed);
    secondaryUsed -= amount;
    allowance -= amount;
  };
  if (secondaryDie > primaryDie) {
    recoverSecondary();
    recoverPrimary();
  } else {
    recoverPrimary();
    recoverSecondary();
  }
  return { hitDiceUsed: primaryUsed, secondaryHitDiceUsed: secondaryUsed };
}

const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
const abbreviatedAlignment = (alignment: string) => {
  const value = alignment.trim().toLocaleLowerCase("it-IT").replace(/\s+/g, " ");
  const abbreviations: Record<string, string> = {
    "legale buono": "LB",
    "neutrale buono": "NB",
    "caotico buono": "CB",
    "legale neutrale": "LN",
    neutrale: "N",
    "caotico neutrale": "CN",
    "legale malvagio": "LM",
    "neutrale malvagio": "NM",
    "caotico malvagio": "CM",
  };
  return abbreviations[value] || alignment.trim();
};
const mod = (score: number) => Math.floor((score - 10) / 2);
const profByLevel = proficiencyBonusForLevel;
const monkMartialDieFor = (level: number) =>
  scaledValue(
    level,
    [
      { level: 5, value: "1d6" },
      { level: 11, value: "1d8" },
      { level: 17, value: "1d10" },
    ],
    "1d4",
  );
const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
const createEntityId = (prefix: string) =>
  globalThis.crypto?.randomUUID?.() ||
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const abilityShortByKey = new Map(
  abilities.map((ability) => [ability.key, ability.short]),
);
const skillByKey = new Map(skills.map((skill) => [skill.key, skill]));
const multiclassRequirements: Record<
  string,
  { all?: AbilityKey[]; oneOf?: AbilityKey[]; label: string }
> = {
  artificer: { all: ["int"], label: "INT 13" },
  barbarian: { all: ["str"], label: "FOR 13" },
  bard: { all: ["cha"], label: "CAR 13" },
  cleric: { all: ["wis"], label: "SAG 13" },
  druid: { all: ["wis"], label: "SAG 13" },
  fighter: { oneOf: ["str", "dex"], label: "FOR 13 oppure DES 13" },
  monk: { all: ["dex", "wis"], label: "DES 13 e SAG 13" },
  paladin: { all: ["str", "cha"], label: "FOR 13 e CAR 13" },
  ranger: { all: ["dex", "wis"], label: "DES 13 e SAG 13" },
  rogue: { all: ["dex"], label: "DES 13" },
  sorcerer: { all: ["cha"], label: "CAR 13" },
  warlock: { all: ["cha"], label: "CAR 13" },
  wizard: { all: ["int"], label: "INT 13" },
};

const subclassUnlockLevel: Record<string, number> = {
  artificer: 3,
  barbarian: 3,
  bard: 3,
  cleric: 1,
  druid: 2,
  fighter: 3,
  monk: 3,
  paladin: 3,
  ranger: 3,
  rogue: 3,
  sorcerer: 1,
  warlock: 1,
  wizard: 2,
};

const asiLevels: Record<string, number[]> = {
  artificer: [4, 8, 12, 16, 19],
  barbarian: [4, 8, 12, 16, 19],
  bard: [4, 8, 12, 16, 19],
  cleric: [4, 8, 12, 16, 19],
  druid: [4, 8, 12, 16, 19],
  fighter: [4, 6, 8, 12, 14, 16, 19],
  monk: [4, 8, 12, 16, 19],
  paladin: [4, 8, 12, 16, 19],
  ranger: [4, 8, 12, 16, 19],
  rogue: [4, 8, 10, 12, 16, 19],
  sorcerer: [4, 8, 12, 16, 19],
  warlock: [4, 8, 12, 16, 19],
  wizard: [4, 8, 12, 16, 19],
};

type BackgroundProfile = {
  skills: SkillKey[];
  tools: string;
  languages: string;
  feature: string;
  equipment: string;
  gold: number;
};
const backgroundProfiles: Record<string, BackgroundProfile> = {
  Accolito: {
    skills: ["insight", "religion"],
    tools: "—",
    languages: "Due a scelta",
    feature: "Rifugio dei Fedeli",
    equipment:
      "Simbolo sacro, libro di preghiere, 5 bastoncini d'incenso, vesti, abiti comuni, borsa",
    gold: 15,
  },
  "Artigiano di Gilda": {
    skills: ["insight", "persuasion"],
    tools: "Uno strumento da artigiano",
    languages: "Una a scelta",
    feature: "Appartenenza alla Gilda",
    equipment:
      "Strumenti da artigiano, lettera di presentazione, abiti da viaggiatore, borsa",
    gold: 15,
  },
  Ciarlatano: {
    skills: ["deception", "sleight"],
    tools: "Kit da camuffamento, kit da falsario",
    languages: "—",
    feature: "Falsa Identità",
    equipment:
      "Abiti eleganti, kit da camuffamento, strumenti della truffa, borsa",
    gold: 15,
  },
  Criminale: {
    skills: ["deception", "stealth"],
    tools: "Arnesi da scasso, gioco",
    languages: "—",
    feature: "Contatto Criminale",
    equipment: "Piede di porco, abiti comuni scuri, borsa",
    gold: 15,
  },
  Eremita: {
    skills: ["medicine", "religion"],
    tools: "Kit da erborista",
    languages: "Una a scelta",
    feature: "Scoperta",
    equipment:
      "Custodia per pergamene, coperta invernale, abiti comuni, kit da erborista",
    gold: 5,
  },
  "Eroe Popolare": {
    skills: ["animal", "survival"],
    tools: "Strumenti da artigiano, veicoli terrestri",
    languages: "—",
    feature: "Ospitalità Rurale",
    equipment: "Strumenti da artigiano, pala, pentola, abiti comuni, borsa",
    gold: 10,
  },
  Forestiero: {
    skills: ["athletics", "survival"],
    tools: "Uno strumento musicale",
    languages: "Una a scelta",
    feature: "Vagabondo",
    equipment: "Bastone, tagliola, trofeo, abiti da viaggiatore, borsa",
    gold: 10,
  },
  Intrattenitore: {
    skills: ["acrobatics", "performance"],
    tools: "Kit da camuffamento, strumento musicale",
    languages: "—",
    feature: "A Grande Richiesta",
    equipment: "Strumento musicale, dono di un ammiratore, costume, borsa",
    gold: 15,
  },
  Marinaio: {
    skills: ["athletics", "perception"],
    tools: "Strumenti da navigatore, veicoli acquatici",
    languages: "—",
    feature: "Passaggio via Nave",
    equipment:
      "Galloccia, corda di seta 15 m, portafortuna, abiti comuni, borsa",
    gold: 10,
  },
  Monello: {
    skills: ["sleight", "stealth"],
    tools: "Kit da camuffamento, arnesi da scasso",
    languages: "—",
    feature: "Segreti della Città",
    equipment:
      "Coltellino, mappa cittadina, topo domestico, ricordo dei genitori, abiti comuni, borsa",
    gold: 10,
  },
  Nobile: {
    skills: ["history", "persuasion"],
    tools: "Un gioco",
    languages: "Una a scelta",
    feature: "Posizione Privilegiata",
    equipment:
      "Abiti eleganti, anello con sigillo, pergamena genealogica, borsa",
    gold: 25,
  },
  Sapiente: {
    skills: ["arcana", "history"],
    tools: "—",
    languages: "Due a scelta",
    feature: "Ricercatore",
    equipment:
      "Inchiostro, penna, coltellino, lettera di un collega, abiti comuni, borsa",
    gold: 10,
  },
  Soldato: {
    skills: ["athletics", "intimidation"],
    tools: "Un gioco, veicoli terrestri",
    languages: "—",
    feature: "Grado Militare",
    equipment: "Insegna del grado, trofeo, gioco, abiti comuni, borsa",
    gold: 10,
  },
};
const selectableLanguages = [
  "Abissale",
  "Celestiale",
  "Comune Profondo",
  "Draconico",
  "Elfico",
  "Gigante",
  "Gnomesco",
  "Goblin",
  "Halfling",
  "Infernale",
  "Nanico",
  "Orchesco",
  "Primordiale",
  "Silvano",
  "Sottocomune",
];
const standardAbilityArray = [15, 14, 13, 12, 10, 8];
const pointBuyCosts: Record<number, number> = {
  8: 0,
  9: 1,
  10: 2,
  11: 3,
  12: 4,
  13: 5,
  14: 7,
  15: 9,
};
const classLanguages: Record<string, string[]> = {
  druid: ["Druidico"],
  rogue: ["Gergo Ladresco"],
};
const backgroundLanguageChoiceCount = (profile: BackgroundProfile) =>
  profile.languages.startsWith("Due")
    ? 2
    : profile.languages.startsWith("Una")
      ? 1
      : 0;

type EquipmentPackage = {
  label: string;
  equipment: string;
  armor: string;
  armorBase: number;
  armorCap: number;
  shield: boolean;
  attacks: Attack[];
};
const classEquipment: Record<string, EquipmentPackage[]> = {
  artificer: [
    {
      label: "Equipaggiamento da artefice",
      equipment:
        "Due armi semplici, balestra leggera e 20 quadrelli, armatura di scaglie, arnesi da scasso, zaino da esploratore",
      armor: "Corazza di scaglie",
      armorBase: 14,
      armorCap: 2,
      shield: false,
      attacks: [
        {
          name: "Balestra leggera",
          ability: "dex",
          proficient: true,
          damage: "1d8",
          type: "perforanti",
        },
        {
          name: "Pugnale",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
    {
      label: "Arma e scudo",
      equipment:
        "Arma semplice, scudo, armatura di scaglie, arnesi da scasso, strumenti da artigiano, zaino da esploratore",
      armor: "Corazza di scaglie",
      armorBase: 14,
      armorCap: 2,
      shield: true,
      attacks: [
        {
          name: "Bastone ferrato",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "contundenti",
        },
      ],
    },
  ],
  barbarian: [
    {
      label: "Ascia bipenne",
      equipment: "Ascia bipenne, 2 asce, zaino da esploratore, 4 giavellotti",
      armor: "Nessuna armatura",
      armorBase: 10,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Ascia bipenne",
          ability: "str",
          proficient: true,
          damage: "1d12",
          type: "taglienti",
        },
        {
          name: "Ascia",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "taglienti",
        },
        {
          name: "Giavellotto",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "perforanti",
        },
      ],
    },
    {
      label: "Due armi marziali",
      equipment: "Due armi marziali, zaino da esploratore, 4 giavellotti",
      armor: "Nessuna armatura",
      armorBase: 10,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Spada lunga",
          ability: "str",
          proficient: true,
          damage: "1d8",
          type: "taglienti",
        },
        {
          name: "Giavellotto",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "perforanti",
        },
      ],
    },
  ],
  bard: [
    {
      label: "Stocco e diplomatico",
      equipment:
        "Stocco, zaino da diplomatico, liuto, armatura di pelle, pugnale",
      armor: "Armatura di pelle",
      armorBase: 11,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Stocco",
          ability: "dex",
          proficient: true,
          damage: "1d8",
          type: "perforanti",
        },
        {
          name: "Pugnale",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
    {
      label: "Spada lunga e intrattenitore",
      equipment:
        "Spada lunga, zaino da intrattenitore, strumento musicale, armatura di pelle, pugnale",
      armor: "Armatura di pelle",
      armorBase: 11,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Spada lunga",
          ability: "str",
          proficient: true,
          damage: "1d8",
          type: "taglienti",
        },
        {
          name: "Pugnale",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
  ],
  cleric: [
    {
      label: "Mazza, scudo e sacerdote",
      equipment:
        "Mazza, scudo, simbolo sacro, zaino da sacerdote, cotta di scaglie",
      armor: "Corazza di scaglie",
      armorBase: 14,
      armorCap: 2,
      shield: true,
      attacks: [
        {
          name: "Mazza",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "contundenti",
        },
      ],
    },
    {
      label: "Balestra e avventuriero",
      equipment:
        "Balestra leggera, 20 quadrelli, scudo, simbolo sacro, zaino da avventuriero, armatura di pelle",
      armor: "Armatura di pelle",
      armorBase: 11,
      armorCap: 99,
      shield: true,
      attacks: [
        {
          name: "Balestra leggera",
          ability: "dex",
          proficient: true,
          damage: "1d8",
          type: "perforanti",
        },
      ],
    },
  ],
  druid: [
    {
      label: "Scimitarra e scudo",
      equipment:
        "Scimitarra, scudo di legno, armatura di pelle, zaino da esploratore, focus druidico",
      armor: "Armatura di pelle",
      armorBase: 11,
      armorCap: 99,
      shield: true,
      attacks: [
        {
          name: "Scimitarra",
          ability: "dex",
          proficient: true,
          damage: "1d6",
          type: "taglienti",
        },
      ],
    },
    {
      label: "Bastone e scudo",
      equipment:
        "Bastone ferrato, scudo di legno, armatura di pelle, zaino da esploratore, focus druidico",
      armor: "Armatura di pelle",
      armorBase: 11,
      armorCap: 99,
      shield: true,
      attacks: [
        {
          name: "Bastone ferrato",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "contundenti",
        },
      ],
    },
  ],
  fighter: [
    {
      label: "Spada, scudo e cotta",
      equipment:
        "Spada lunga, scudo, cotta di maglia, balestra leggera e 20 quadrelli, zaino da avventuriero",
      armor: "Cotta di maglia",
      armorBase: 16,
      armorCap: 0,
      shield: true,
      attacks: [
        {
          name: "Spada lunga",
          ability: "str",
          proficient: true,
          damage: "1d8",
          type: "taglienti",
        },
        {
          name: "Balestra leggera",
          ability: "dex",
          proficient: true,
          damage: "1d8",
          type: "perforanti",
        },
      ],
    },
    {
      label: "Arco e armatura di pelle",
      equipment:
        "Arco lungo e 20 frecce, due spade corte, armatura di pelle, zaino da esploratore",
      armor: "Armatura di pelle",
      armorBase: 11,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Arco lungo",
          ability: "dex",
          proficient: true,
          damage: "1d8",
          type: "perforanti",
        },
        {
          name: "Spada corta",
          ability: "dex",
          proficient: true,
          damage: "1d6",
          type: "perforanti",
        },
      ],
    },
  ],
  monk: [
    {
      label: "Spada corta",
      equipment: "Spada corta, zaino da esploratore, 10 dardi",
      armor: "Nessuna armatura",
      armorBase: 10,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Spada corta",
          ability: "dex",
          proficient: true,
          damage: "1d6",
          type: "perforanti",
        },
        {
          name: "Colpo senz'armi",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "contundenti",
        },
        {
          name: "Dardo",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
    {
      label: "Arma semplice",
      equipment: "Bastone ferrato, zaino da avventuriero, 10 dardi",
      armor: "Nessuna armatura",
      armorBase: 10,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Bastone ferrato",
          ability: "dex",
          proficient: true,
          damage: "1d6",
          type: "contundenti",
        },
        {
          name: "Colpo senz'armi",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "contundenti",
        },
        {
          name: "Dardo",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
  ],
  paladin: [
    {
      label: "Spada e scudo",
      equipment:
        "Spada lunga, scudo, 5 giavellotti, zaino da sacerdote, cotta di maglia, simbolo sacro",
      armor: "Cotta di maglia",
      armorBase: 16,
      armorCap: 0,
      shield: true,
      attacks: [
        {
          name: "Spada lunga",
          ability: "str",
          proficient: true,
          damage: "1d8",
          type: "taglienti",
        },
        {
          name: "Giavellotto",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "perforanti",
        },
      ],
    },
    {
      label: "Arma a due mani",
      equipment:
        "Spadone, 5 giavellotti, zaino da esploratore, cotta di maglia, simbolo sacro",
      armor: "Cotta di maglia",
      armorBase: 16,
      armorCap: 0,
      shield: false,
      attacks: [
        {
          name: "Spadone",
          ability: "str",
          proficient: true,
          damage: "2d6",
          type: "taglienti",
        },
        {
          name: "Giavellotto",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "perforanti",
        },
      ],
    },
  ],
  ranger: [
    {
      label: "Arco e due spade",
      equipment:
        "Arco lungo e 20 frecce, due spade corte, armatura di scaglie, zaino da esploratore",
      armor: "Corazza di scaglie",
      armorBase: 14,
      armorCap: 2,
      shield: false,
      attacks: [
        {
          name: "Arco lungo",
          ability: "dex",
          proficient: true,
          damage: "1d8",
          type: "perforanti",
        },
        {
          name: "Spada corta",
          ability: "dex",
          proficient: true,
          damage: "1d6",
          type: "perforanti",
        },
      ],
    },
    {
      label: "Arco e due armi semplici",
      equipment:
        "Arco lungo e 20 frecce, due asce, armatura di pelle, zaino da avventuriero",
      armor: "Armatura di pelle",
      armorBase: 11,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Arco lungo",
          ability: "dex",
          proficient: true,
          damage: "1d8",
          type: "perforanti",
        },
        {
          name: "Ascia",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "taglienti",
        },
      ],
    },
  ],
  rogue: [
    {
      label: "Stocco e scassinatore",
      equipment:
        "Stocco, arco corto e 20 frecce, armatura di pelle, 2 pugnali, arnesi da scasso, zaino da scassinatore",
      armor: "Armatura di pelle",
      armorBase: 11,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Stocco",
          ability: "dex",
          proficient: true,
          damage: "1d8",
          type: "perforanti",
        },
        {
          name: "Arco corto",
          ability: "dex",
          proficient: true,
          damage: "1d6",
          type: "perforanti",
        },
        {
          name: "Pugnale",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
    {
      label: "Spada corta e avventuriero",
      equipment:
        "Spada corta, arco corto e 20 frecce, armatura di pelle, 2 pugnali, arnesi da scasso, zaino da avventuriero",
      armor: "Armatura di pelle",
      armorBase: 11,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Spada corta",
          ability: "dex",
          proficient: true,
          damage: "1d6",
          type: "perforanti",
        },
        {
          name: "Arco corto",
          ability: "dex",
          proficient: true,
          damage: "1d6",
          type: "perforanti",
        },
        {
          name: "Pugnale",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
  ],
  sorcerer: [
    {
      label: "Balestra e focus",
      equipment:
        "Balestra leggera e 20 quadrelli, focus arcano, zaino da esploratore, 2 pugnali",
      armor: "Nessuna armatura",
      armorBase: 10,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Balestra leggera",
          ability: "dex",
          proficient: true,
          damage: "1d8",
          type: "perforanti",
        },
        {
          name: "Pugnale",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
    {
      label: "Arma semplice e componenti",
      equipment:
        "Bastone ferrato, borsa dei componenti, zaino da avventuriero, 2 pugnali",
      armor: "Nessuna armatura",
      armorBase: 10,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Bastone ferrato",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "contundenti",
        },
        {
          name: "Pugnale",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
  ],
  warlock: [
    {
      label: "Balestra e focus",
      equipment:
        "Balestra leggera e 20 quadrelli, arma semplice, armatura di pelle, focus arcano, zaino da studioso, 2 pugnali",
      armor: "Armatura di pelle",
      armorBase: 11,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Balestra leggera",
          ability: "dex",
          proficient: true,
          damage: "1d8",
          type: "perforanti",
        },
        {
          name: "Pugnale",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
    {
      label: "Arma semplice e componenti",
      equipment:
        "Bastone ferrato, arma semplice, armatura di pelle, borsa dei componenti, zaino da avventuriero, 2 pugnali",
      armor: "Armatura di pelle",
      armorBase: 11,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Bastone ferrato",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "contundenti",
        },
        {
          name: "Pugnale",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
  ],
  wizard: [
    {
      label: "Bastone e componenti",
      equipment:
        "Bastone ferrato, borsa dei componenti, zaino da studioso, libro degli incantesimi",
      armor: "Nessuna armatura",
      armorBase: 10,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Bastone ferrato",
          ability: "str",
          proficient: true,
          damage: "1d6",
          type: "contundenti",
        },
      ],
    },
    {
      label: "Pugnale e focus",
      equipment:
        "Pugnale, focus arcano, zaino da esploratore, libro degli incantesimi",
      armor: "Nessuna armatura",
      armorBase: 10,
      armorCap: 99,
      shield: false,
      attacks: [
        {
          name: "Pugnale",
          ability: "dex",
          proficient: true,
          damage: "1d4",
          type: "perforanti",
        },
      ],
    },
  ],
};

type CreationWeaponDefinition = {
  name: string;
  category: "simple" | "martial";
  ranged: boolean;
  ability: AbilityKey;
  damage: string;
  type: string;
};
type CreationArmorDefinition = {
  name: string;
  category: "none" | "light" | "medium" | "heavy";
  base: number;
  dexCap: number;
  catalogId: string;
  metal: boolean;
};
const metalArmorCatalogIds = new Set([
  "chain-shirt",
  "scale-mail",
  "breastplate",
  "half-plate",
  "ring-mail",
  "chain-mail",
  "splint",
  "plate",
]);
const creationWeapons: CreationWeaponDefinition[] = weaponCatalog.map(
  (weapon) => ({
    name: weapon.name,
    category: weapon.category.startsWith("Semplice") ? "simple" : "martial",
    ranged: weapon.category.includes("distanza"),
    ability: weapon.ability,
    damage: weapon.damage,
    type: weapon.damageType,
  }),
);
const creationArmors: CreationArmorDefinition[] = [
  {
    name: "Nessuna armatura",
    category: "none",
    base: 10,
    dexCap: 99,
    catalogId: "",
    metal: false,
  },
  ...armorCatalog.map((armor) => ({
    name: armor.name,
    category: (armor.category === "Leggera"
      ? "light"
      : armor.category === "Media"
        ? "medium"
        : "heavy") as "light" | "medium" | "heavy",
    base: armor.armorBase,
    dexCap: armor.armorDexCap,
    catalogId: armor.id,
    metal: metalArmorCatalogIds.has(armor.id),
  })),
];
const creationWeaponByName = new Map(
  creationWeapons.map((weapon) => [weapon.name, weapon]),
);
const creationArmorByName = new Map(
  creationArmors.map((armor) => [armor.name, armor]),
);
const rangedCreationWeaponNames = new Set(
  creationWeapons.filter((weapon) => weapon.ranged).map((weapon) => weapon.name),
);
const equipmentSelectionForPackage = (
  pack: EquipmentPackage,
): CreationEquipmentSelection => {
  const inventoryAttacks = pack.attacks.filter(
    (attack) => attack.name !== "Colpo senz'armi",
  );
  const melee = inventoryAttacks.filter(
    (attack) => !rangedCreationWeaponNames.has(attack.name),
  );
  const ranged = inventoryAttacks.filter((attack) =>
    rangedCreationWeaponNames.has(attack.name),
  );
  const equipmentText = pack.equipment.toLocaleLowerCase("it");
  const repeatedMelee = melee.find((attack) => {
    const name = attack.name.toLocaleLowerCase("it");
    const plural = name.endsWith("a")
      ? `${name.slice(0, -1)}e`
      : name.endsWith("o")
        ? `${name.slice(0, -1)}i`
        : name;
    return equipmentText.includes(`due ${plural}`) || equipmentText.includes(`2 ${plural}`);
  });
  return {
    mainWeapon: melee[0]?.name || "",
    secondaryWeapon: melee[1]?.name || repeatedMelee?.name || "",
    rangedWeapon: ranged[0]?.name || "",
    armor: pack.armor,
    shield: pack.shield,
  };
};
const classIsProficientWithWeapon = (
  classKey: string,
  weapon: CreationWeaponDefinition,
) => {
  if (["barbarian", "fighter", "paladin", "ranger"].includes(classKey)) return true;
  if (weapon.category === "simple" && !["druid", "sorcerer", "wizard"].includes(classKey)) return true;
  if (classKey === "druid")
    return ["Bastone ferrato", "Dardo", "Falcetto", "Fionda", "Giavellotto", "Lancia", "Mazza", "Pugnale", "Randello", "Scimitarra"].includes(weapon.name);
  if (classKey === "monk")
    return weapon.category === "simple" || weapon.name === "Spada corta";
  if (["bard", "rogue"].includes(classKey))
    return weapon.category === "simple" || ["Balestra a mano", "Spada corta", "Spada lunga", "Stocco"].includes(weapon.name);
  if (["sorcerer", "wizard"].includes(classKey))
    return ["Balestra leggera", "Bastone ferrato", "Dardo", "Fionda", "Pugnale"].includes(weapon.name);
  return false;
};
const createSelectedEquipmentItems = (
  selection: CreationEquipmentSelection,
  classKey: string,
  weaponProficiency: (weapon: CreationWeaponDefinition) => boolean,
  armorProficiency: (armor: CreationArmorDefinition) => boolean,
): EquipmentItem[] => {
  const weaponNames = [
    selection.mainWeapon,
    selection.secondaryWeapon,
    selection.rangedWeapon,
  ].filter(Boolean);
  const weapons = weaponNames.flatMap((name, index) => {
    const weapon = creationWeaponByName.get(name);
    if (!weapon) return [];
    const id = createEntityId(`arma-iniziale-${index}`);
    const item = normalizeEquipmentItem({
      id,
      name: weapon.name,
      kind: "weapon" as const,
      equipped: true,
      quantity: 1,
      ability:
        classKey === "monk" &&
        (weapon.category === "simple" || weapon.name === "Spada corta")
          ? "dex" as AbilityKey
          : weapon.ability,
      proficient: weaponProficiency(weapon),
      damage: weapon.damage,
      damageType: weapon.type,
      armorBase: 0,
      armorDexCap: 0,
      acBonus: 0,
      attackBonus: 0,
      damageBonus: 0,
    }, id);
    const catalogEntry = weaponCatalog.find((entry) => entry.name === weapon.name);
    return [catalogEntry ? applyWeaponCatalogEntry(item, catalogEntry.id) : item];
  });
  const armor = creationArmorByName.get(selection.armor);
  return [
    ...weapons,
    ...(armor && armor.category !== "none"
      ? [(() => {
          const id = createEntityId("armatura-iniziale");
          const item = normalizeEquipmentItem({
          id,
          name: armor.name,
          kind: "armor" as const,
          equipped: true,
          quantity: 1,
          ability: "str" as AbilityKey,
          proficient: armorProficiency(armor),
          damage: "",
          damageType: "",
          armorBase: armor.base,
          armorDexCap: armor.dexCap,
          acBonus: 0,
          attackBonus: 0,
          damageBonus: 0,
        }, id);
          const catalogEntry = armorCatalog.find((entry) => entry.name === armor.name);
          return catalogEntry ? applyArmorCatalogEntry(item, catalogEntry.id) : item;
        })()]
      : []),
    ...(selection.shield
      ? [(() => {
          const id = createEntityId("scudo-iniziale");
          return normalizeEquipmentItem({
          id,
          name: classKey === "druid" ? "Scudo di legno" : "Scudo",
          kind: "shield" as const,
          equipped: true,
          quantity: 1,
          ability: "str" as AbilityKey,
          proficient: true,
          damage: "",
          damageType: "",
          armorBase: 0,
          armorDexCap: 0,
          acBonus: 2,
          attackBonus: 0,
          damageBonus: 0,
        }, id);
        })()]
      : []),
  ];
};
const createSupportEquipmentItems = (
  descriptions: string[],
  selectedNames: string[],
): EquipmentItem[] => {
  const selected = selectedNames
    .filter(Boolean)
    .map((name) => name.toLocaleLowerCase("it"))
    .sort((left, right) => right.length - left.length);
  return descriptions
    .flatMap((description) => description.split(","))
    .map((item) => item.trim())
    .map((item) =>
      selected.reduce((current, name) => {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return current
          .replace(new RegExp(escaped, "i"), "")
          .replace(/^\s*e\s+/i, "")
          .trim();
      }, item),
    )
    .filter(Boolean)
    .filter((item) => {
      const normalized = item.toLocaleLowerCase("it");
      if (/^(due |2 )?armi? (semplici|marziali)$/.test(normalized)) return false;
      const withoutQuantity = normalized.replace(/^(due|2)\s+/, "");
      if (
        selected.some((name) => {
          const plural = name.endsWith("a")
            ? `${name.slice(0, -1)}e`
            : name.endsWith("o")
              ? `${name.slice(0, -1)}i`
              : name;
          return withoutQuantity === plural;
        })
      )
        return false;
      return !selected.some((name) => normalized === name || normalized === `2 ${name}`);
    })
    .map((name, index) => {
      const id = createEntityId(`dotazione-${index}`);
      return normalizeEquipmentItem({
      id,
      name,
      kind: "item" as const,
      mode: "descriptive",
      equipped: false,
      quantity: 1,
      ability: "str" as AbilityKey,
      proficient: true,
      damage: "",
      damageType: "",
      armorBase: 0,
      armorDexCap: 0,
      acBonus: 0,
      attackBonus: 0,
      damageBonus: 0,
    }, id);
    });
};

type ClassChoicePrompt = {
  level: number;
  key: string;
  label: string;
  hint: string;
  control: "text" | "select" | "multi";
  options?: string[];
  dynamic?: "skills" | "allSkills" | "spells";
  spellLevels?: number[];
  spellClassKey?: string;
  limit?: number | ((level: number) => number);
  subclasses?: string[];
  required?: boolean;
};
const artisanTools = [
  "Strumenti da alchimista",
  "Strumenti da birraio",
  "Strumenti da calligrafo",
  "Strumenti da carpentiere",
  "Strumenti da cartografo",
  "Strumenti da calzolaio",
  "Utensili da cuoco",
  "Strumenti da soffiatore di vetro",
  "Strumenti da gioielliere",
  "Strumenti da conciatore",
  "Strumenti da muratore",
  "Strumenti da pittore",
  "Strumenti da vasaio",
  "Strumenti da fabbro",
  "Arnesi da inventore",
  "Strumenti da tessitore",
  "Strumenti da intagliatore",
];
const musicalInstruments = [
  "Cornamusa",
  "Flauto",
  "Flauto di Pan",
  "Liuto",
  "Lira",
  "Corno",
  "Salterio",
  "Tamburo",
  "Dulcimer",
  "Viola",
];
const gamingSets = [
  "Dadi",
  "Carte da gioco",
  "Scacchi dei Draghi",
  "Tre Draghi al Buio",
];
const backgroundToolChoiceOptions = (background: string) => {
  if (["Artigiano di Gilda", "Eroe Popolare"].includes(background))
    return artisanTools;
  if (["Forestiero", "Intrattenitore"].includes(background))
    return musicalInstruments;
  if (["Criminale", "Nobile", "Soldato"].includes(background))
    return gamingSets;
  return [];
};
const backgroundProficienciesFor = (
  background: string,
  choices: Record<string, string>,
) => {
  const fixed: Record<string, string[]> = {
    Accolito: [],
    "Artigiano di Gilda": [],
    Ciarlatano: ["Kit da camuffamento", "Kit da falsario"],
    Criminale: ["Arnesi da scasso"],
    Eremita: ["Kit da erborista"],
    "Eroe Popolare": ["Veicoli terrestri"],
    Forestiero: [],
    Intrattenitore: ["Kit da camuffamento"],
    Marinaio: ["Strumenti da navigatore", "Veicoli acquatici"],
    Monello: ["Kit da camuffamento", "Arnesi da scasso"],
    Nobile: [],
    Sapiente: [],
    Soldato: ["Veicoli terrestri"],
  };
  return [
    ...(fixed[background] || []),
    ...(choices["background:tool"] ? [choices["background:tool"]] : []),
  ];
};
const maneuvers = [
  "Attacco adescante",
  "Attacco con affondo",
  "Attacco disarmante",
  "Attacco distraente",
  "Attacco manovrante",
  "Attacco minaccioso",
  "Attacco preciso",
  "Attacco provocatorio",
  "Attacco spazzante",
  "Colpo del comandante",
  "Contrattacco",
  "Finta",
  "Gioco di gambe evasivo",
  "Parata",
  "Radunare",
  "Spingere",
  "Valutare il nemico",
];
const metamagicOptions = [
  "Incantesimo Accurato",
  "Incantesimo Celato",
  "Incantesimo Distante",
  "Incantesimo Esteso",
  "Incantesimo Intensificato",
  "Incantesimo Potenziato",
  "Incantesimo Raddoppiato",
  "Incantesimo Rapido",
];
const invocationOptions = [
  "Armatura delle Ombre",
  "Catene di Carceri",
  "Libro degli Antichi Segreti",
  "Lama Assetata",
  "Lancia Occulta",
  "Maschera dei Mille Volti",
  "Mente Eldritch",
  "Occhi del Custode delle Rune",
  "Parola Terribile",
  "Passo Ascendente",
  "Repelling Blast",
  "Scultore della Carne",
  "Sguardo delle Due Menti",
  "Vista del Diavolo",
  "Vista della Strega",
  "Vigore Immondo",
  "Visioni delle Lontane Contrade",
  "Voce del Signore delle Catene",
];
const infusionOptions = [
  "Armatura della Forza Magica",
  "Armatura Resistente",
  "Arma Migliorata",
  "Arma Radiante",
  "Arma Ritornante",
  "Colpo Ripetuto",
  "Difesa Migliorata",
  "Focus Arcano Migliorato",
  "Homunculus Servant",
  "Mind Sharpener",
  "Replica Oggetto Magico",
  "Scudo Repulsivo",
  "Stivali del Sentiero Tortuoso",
];
const elementalDisciplines = [
  "Frusta d’Acqua",
  "Fangs of the Fire Snake",
  "Fist of Four Thunders",
  "Gong of the Summit",
  "Mist Stance",
  "Ride the Wind",
  "River of Hungry Flame",
  "Rush of the Gale Spirits",
  "Shape the Flowing River",
  "Sweeping Cinder Strike",
  "Water Whip",
  "Wave of Rolling Earth",
];
const favoredEnemies = [
  "Aberrazioni",
  "Bestie",
  "Celestiali",
  "Costrutti",
  "Draghi",
  "Elementali",
  "Folletti",
  "Giganti",
  "Immondi",
  "Melme",
  "Mostruosità",
  "Non morti",
  "Piante",
  "Due razze di umanoidi",
];
const terrains = [
  "Artico",
  "Costa",
  "Deserto",
  "Foresta",
  "Montagna",
  "Palude",
  "Prateria",
  "Underdark",
];
const fightingStyles = [
  "Combattere con Armi Possenti",
  "Combattere con Due Armi",
  "Difesa",
  "Duellare",
  "Protezione",
  "Tiro",
];
const draconicAncestors = [
  "Blu · fulmine",
  "Bianco · freddo",
  "Nero · acido",
  "Ottone · fuoco",
  "Bronzo · fulmine",
  "Rame · acido",
  "Oro · fuoco",
  "Verde · veleno",
  "Rosso · fuoco",
  "Argento · freddo",
];
const classChoicePrompts: Record<string, ClassChoicePrompt[]> = {
  artificer: [
    {
      level: 1,
      key: "artisanTools",
      label: "Strumenti da artigiano",
      hint: "Scegli gli strumenti con cui inizi competente.",
      control: "select",
      options: artisanTools,
    },
    {
      level: 2,
      key: "infusions",
      label: "Infusioni conosciute",
      hint: "Scegli le infusioni conosciute; Replica Oggetto Magico raccoglie le varianti di oggetto.",
      control: "multi",
      options: infusionOptions,
      limit: (level) =>
        scaledValue(
          level,
          [
            { level: 6, value: 6 },
            { level: 10, value: 8 },
            { level: 14, value: 10 },
            { level: 18, value: 12 },
          ],
          4,
        ),
    },
  ],
  barbarian: [
    {
      level: 3,
      key: "totemSpirit",
      label: "Spirito Totemico",
      hint: "Scegli il totem che concede il beneficio durante l’ira.",
      control: "select",
      options: ["Orso", "Aquila", "Lupo"],
      subclasses: ["Cammino del Guerriero Totemico"],
    },
    {
      level: 6,
      key: "totemAspect",
      label: "Aspetto della Bestia",
      hint: "Questa scelta può essere diversa dallo Spirito Totemico.",
      control: "select",
      options: ["Orso", "Aquila", "Lupo"],
      subclasses: ["Cammino del Guerriero Totemico"],
    },
    {
      level: 14,
      key: "totemAttunement",
      label: "Sintonia Totemica",
      hint: "Questa scelta può essere diversa dagli altri totem.",
      control: "select",
      options: ["Orso", "Aquila", "Lupo"],
      subclasses: ["Cammino del Guerriero Totemico"],
    },
  ],
  bard: [
    {
      level: 1,
      key: "instruments",
      label: "Strumenti musicali",
      hint: "Scegli tre strumenti musicali.",
      control: "multi",
      options: musicalInstruments,
      limit: 3,
    },
    {
      level: 3,
      key: "expertise",
      label: "Maestria",
      hint: "Scegli le competenze che possiedi già.",
      control: "multi",
      dynamic: "skills",
      limit: (level) => scaledValue(level, [{ level: 10, value: 4 }], 2),
    },
    {
      level: 10,
      key: "magicalSecrets",
      label: "Segreti Magici",
      hint: "Scegli incantesimi di un livello che puoi lanciare da qualsiasi lista.",
      control: "multi",
      dynamic: "spells",
      limit: (level) =>
        scaledValue(
          level,
          [
            { level: 14, value: 4 },
            { level: 18, value: 6 },
          ],
          2,
        ),
    },
    {
      level: 3,
      key: "loreBonusSkills",
      label: "Competenze Bonus",
      hint: "Scegli tre abilità concesse dal Collegio del Sapere.",
      control: "multi",
      dynamic: "allSkills",
      limit: 3,
      subclasses: ["Collegio del Sapere"],
    },
    {
      level: 6,
      key: "additionalMagicalSecrets",
      label: "Segreti Magici Aggiuntivi",
      hint: "Scegli due incantesimi da qualsiasi lista: non contano nel limite degli incantesimi da bardo conosciuti.",
      control: "multi",
      dynamic: "spells",
      limit: 2,
      subclasses: ["Collegio del Sapere"],
    },
  ],
  cleric: [
    {
      level: 1,
      key: "deity",
      label: "Divinità o ideale sacro",
      hint: "Scrivi divinità, pantheon, filosofia o forza venerata.",
      control: "text",
      required: false,
    },
    {
      level: 1,
      key: "knowledgeLanguages",
      label: "Lingue della Conoscenza",
      hint: "Indica le due lingue apprese con Benedizioni della Conoscenza.",
      control: "text",
      subclasses: ["Dominio della Conoscenza"],
    },
    {
      level: 1,
      key: "knowledgeExpertise",
      label: "Benedizioni della Conoscenza",
      hint: "Scegli due abilità: ottieni competenza e raddoppi il bonus di competenza.",
      control: "multi",
      options: ["Arcano", "Storia", "Natura", "Religione"],
      limit: 2,
      subclasses: ["Dominio della Conoscenza"],
    },
    {
      level: 1,
      key: "natureCantrip",
      label: "Trucchetto da Druido",
      hint: "Trucchetto concesso da Accolito della Natura.",
      control: "select",
      dynamic: "spells",
      spellLevels: [0],
      spellClassKey: "druid",
      subclasses: ["Dominio della Natura"],
    },
    {
      level: 1,
      key: "natureSkill",
      label: "Competenza Naturale",
      hint: "Scegli una competenza concessa da Accolito della Natura.",
      control: "select",
      options: ["Addestrare Animali", "Natura", "Sopravvivenza"],
      subclasses: ["Dominio della Natura"],
    },
  ],
  druid: [
    {
      level: 2,
      key: "wildShapes",
      label: "Forme selvatiche viste",
      hint: "Annota le forme viste o concordate con il DM; potrai creare le relative schede dopo la creazione.",
      control: "text",
      required: false,
    },
    {
      level: 2,
      key: "landCircle",
      label: "Terreno del Circolo",
      hint: "Determina gli incantesimi del Circolo della Terra sempre preparati.",
      control: "select",
      options: terrains,
      subclasses: ["Circolo della Terra"],
    },
  ],
  fighter: [
    {
      level: 1,
      key: "fightingStyle",
      label: "Stile di Combattimento",
      hint: "Scegli uno stile disponibile per il Guerriero.",
      control: "select",
      options: [
        "Combattere con Armi Possenti",
        "Combattere con Due Armi",
        "Difesa",
        "Duellare",
        "Protezione",
        "Tiro",
      ],
    },
    {
      level: 10,
      key: "additionalFightingStyle",
      label: "Stile di Combattimento Aggiuntivo",
      hint: "Scegli un secondo stile, diverso da quello già posseduto.",
      control: "select",
      options: fightingStyles,
      subclasses: ["Campione"],
    },
    {
      level: 3,
      key: "battleMasterTools",
      label: "Strumenti da artigiano",
      hint: "Competenza concessa dallo Studioso della Guerra.",
      control: "select",
      options: artisanTools,
      subclasses: ["Maestro di Battaglia"],
    },
    {
      level: 3,
      key: "maneuvers",
      label: "Manovre",
      hint: "Scegli le manovre conosciute dal Maestro di Battaglia.",
      control: "multi",
      options: maneuvers,
      limit: (level) =>
        scaledValue(
          level,
          [
            { level: 7, value: 5 },
            { level: 10, value: 7 },
            { level: 15, value: 9 },
          ],
          3,
        ),
      subclasses: ["Maestro di Battaglia"],
    },
    {
      level: 3,
      key: "eldritchKnightNotes",
      label: "Legame con le armi",
      hint: "Annota le armi vincolate o altri dettagli del Cavaliere Mistico.",
      control: "text",
      subclasses: ["Cavaliere Mistico"],
      required: false,
    },
  ],
  monk: [
    {
      level: 3,
      key: "elementalDisciplines",
      label: "Discipline Elementali",
      hint: "Scegli le discipline della Via dei Quattro Elementi.",
      control: "multi",
      options: elementalDisciplines,
      limit: (level) =>
        scaledValue(
          level,
          [
            { level: 6, value: 2 },
            { level: 11, value: 3 },
            { level: 17, value: 4 },
          ],
          1,
        ),
      subclasses: ["Via dei Quattro Elementi"],
    },
  ],
  paladin: [
    {
      level: 2,
      key: "fightingStyle",
      label: "Stile di Combattimento",
      hint: "Scegli uno stile disponibile per il Paladino.",
      control: "select",
      options: [
        "Combattere con Armi Possenti",
        "Difesa",
        "Duellare",
        "Protezione",
      ],
    },
  ],
  ranger: [
    {
      level: 1,
      key: "favoredEnemy",
      label: "Nemico Prescelto",
      hint: "Scegli i tipi di creatura o due razze di umanoidi concessi dal livello.",
      control: "multi",
      options: favoredEnemies,
      limit: (level) =>
        scaledValue(
          level,
          [
            { level: 6, value: 2 },
            { level: 14, value: 3 },
          ],
          1,
        ),
    },
    {
      level: 1,
      key: "favoredEnemyLanguage",
      label: "Lingue dei Nemici Prescelti",
      hint: "Indica le lingue ottenute, se disponibili.",
      control: "text",
      required: false,
    },
    {
      level: 1,
      key: "naturalExplorer",
      label: "Terreno Prescelto",
      hint: "Scegli i terreni in cui sei particolarmente esperto.",
      control: "multi",
      options: terrains,
      limit: (level) =>
        scaledValue(
          level,
          [
            { level: 6, value: 2 },
            { level: 10, value: 3 },
          ],
          1,
        ),
    },
    {
      level: 2,
      key: "fightingStyle",
      label: "Stile di Combattimento",
      hint: "Scegli uno stile disponibile per il Ranger.",
      control: "select",
      options: ["Combattere con Due Armi", "Difesa", "Duellare", "Tiro"],
    },
    {
      level: 3,
      key: "huntersPrey",
      label: "Preda del Cacciatore",
      hint: "Scegli la tecnica offensiva del Cacciatore.",
      control: "select",
      options: ["Assassino di Colossi", "Sterminatore di Giganti", "Devastatore dell'Orda"],
      subclasses: ["Cacciatore"],
    },
    {
      level: 7,
      key: "defensiveTactics",
      label: "Tattiche Difensive",
      hint: "Scegli una tattica difensiva del Cacciatore.",
      control: "select",
      options: ["Fuga dall'Orda", "Difesa dal Multiattacco", "Volontà d'Acciaio"],
      subclasses: ["Cacciatore"],
    },
    {
      level: 11,
      key: "hunterMultiattack",
      label: "Multiattacco",
      hint: "Scegli la tecnica di attacco multiplo del Cacciatore.",
      control: "select",
      options: ["Raffica", "Attacco Turbinante"],
      subclasses: ["Cacciatore"],
    },
    {
      level: 15,
      key: "superiorHunterDefense",
      label: "Difesa del Cacciatore Superiore",
      hint: "Scegli la difesa superiore del Cacciatore.",
      control: "select",
      options: ["Elusione", "Opporsi alla Marea", "Schivata Prodigiosa"],
      subclasses: ["Cacciatore"],
    },
  ],
  rogue: [
    {
      level: 1,
      key: "expertise",
      label: "Maestria",
      hint: "Scegli competenze possedute oppure gli arnesi da scasso.",
      control: "multi",
      dynamic: "skills",
      limit: (level) => scaledValue(level, [{ level: 6, value: 4 }], 2),
    },
  ],
  sorcerer: [
    {
      level: 1,
      key: "draconicAncestry",
      label: "Antenato Draconico",
      hint: "Il drago scelto determina il tipo di danno dell’Affinità Elementale.",
      control: "select",
      options: draconicAncestors,
      subclasses: ["Discendenza Draconica"],
    },
    {
      level: 3,
      key: "metamagic",
      label: "Metamagia",
      hint: "Scegli le opzioni di Metamagia conosciute.",
      control: "multi",
      options: metamagicOptions,
      limit: (level) =>
        scaledValue(
          level,
          [
            { level: 10, value: 3 },
            { level: 17, value: 4 },
          ],
          2,
        ),
    },
  ],
  warlock: [
    {
      level: 2,
      key: "invocations",
      label: "Suppliche Occulte",
      hint: "Scegli le suppliche conosciute; verifica gli eventuali prerequisiti indicati dalla capacità.",
      control: "multi",
      options: invocationOptions,
      limit: (level) =>
        scaledValue(
          level,
          [
            { level: 5, value: 3 },
            { level: 7, value: 4 },
            { level: 9, value: 5 },
            { level: 12, value: 6 },
            { level: 15, value: 7 },
            { level: 18, value: 8 },
          ],
          2,
        ),
    },
    {
      level: 3,
      key: "pactBoon",
      label: "Dono del Patto",
      hint: "Scegli il dono concesso dal patrono.",
      control: "select",
      options: ["Patto della Catena", "Patto della Lama", "Patto del Tomo"],
    },
    ...[6, 7, 8, 9].map((spellLevel, index) => ({
      level: 11 + index * 2,
      key: `mysticArcanum${spellLevel}`,
      label: `Arcanum Mistico di ${spellLevel}° livello`,
      hint: `Scegli un incantesimo da warlock di ${spellLevel}° livello da lanciare senza slot una volta per riposo lungo.`,
      control: "select" as const,
      dynamic: "spells" as const,
      spellLevels: [spellLevel],
      spellClassKey: "warlock",
    })),
  ],
  wizard: [
    {
      level: 1,
      key: "spellbook",
      label: "Libro degli incantesimi",
      hint: "Annota aspetto, nome o dettagli personali del libro.",
      control: "text",
      required: false,
    },
    {
      level: 18,
      key: "spellMastery1",
      label: "Maestria negli Incantesimi · 1° livello",
      hint: "Scegli un incantesimo da mago di 1° livello nel libro.",
      control: "select",
      dynamic: "spells",
      spellLevels: [1],
      spellClassKey: "wizard",
    },
    {
      level: 18,
      key: "spellMastery2",
      label: "Maestria negli Incantesimi · 2° livello",
      hint: "Scegli un incantesimo da mago di 2° livello nel libro.",
      control: "select",
      dynamic: "spells",
      spellLevels: [2],
      spellClassKey: "wizard",
    },
    {
      level: 20,
      key: "signatureSpells",
      label: "Incantesimi Personali",
      hint: "Scegli due incantesimi da mago di 3° livello nel libro.",
      control: "multi",
      dynamic: "spells",
      spellLevels: [3],
      spellClassKey: "wizard",
      limit: 2,
    },
  ],
};

const classChoiceNeedsSpellCatalog = (
  classKey: string,
  level: number,
  subclass: string,
) =>
  (classChoicePrompts[classKey] || []).some(
    (item) =>
      item.dynamic === "spells" &&
      item.level <= level &&
      (!item.subclasses || item.subclasses.includes(subclass)),
  );

function spellSelectionGuidance(
  classKey: string,
  level: number,
  castingMod: number,
  subclass = "",
) {
  if (classKey === "rogue" && subclass === "Mistificatore Arcano")
    return `Conosci ${thirdCasterSpellsKnown[level] || 0} incantesimi dalla lista del Mago e ${cantripsKnown(classKey, level, subclass)} trucchetti inclusa Mano Magica; privilegi Ammaliamento e Illusione, con le eccezioni previste dalla progressione. La caratteristica da incantatore è INT.`;
  if (classKey === "fighter" && subclass === "Cavaliere Mistico")
    return `Conosci ${thirdCasterSpellsKnown[level] || 0} incantesimi dalla lista del Mago e ${cantripsKnown(classKey, level, subclass)} trucchetti; privilegi Abiurazione e Invocazione, con le eccezioni previste dalla progressione. La caratteristica da incantatore è INT.`;
  if (classKey === "artificer")
    return `Puoi preparare ${Math.max(1, Math.floor(level / 2) + castingMod)} incantesimi da artefice; al 1° livello possiedi già slot.`;
  if (classKey === "wizard")
    return `Libro: ${6 + Math.max(0, level - 1) * 2} incantesimi di 1° livello o superiore; preparati: ${Math.max(1, level + castingMod)}. I trucchetti restano separati.`;
  if (classKey === "cleric" || classKey === "druid")
    return `Puoi preparare ${Math.max(1, level + castingMod)} incantesimi di 1° livello o superiore, oltre ai trucchetti.`;
  if (classKey === "paladin")
    return level < 2
      ? "La magia da paladino si sblocca al livello 2."
      : `Puoi preparare ${Math.max(1, Math.floor(level / 2) + castingMod)} incantesimi, oltre a quelli del Giuramento.`;
  if (classKey === "ranger")
    return level < 2
      ? "La magia da ranger si sblocca al livello 2."
      : "Scegli gli incantesimi conosciuti indicati dalla progressione del Ranger.";
  if (classKey === "bard" || classKey === "sorcerer" || classKey === "warlock")
    return "Scegli trucchetti e incantesimi conosciuti rispettando la progressione della classe.";
  return "La classe non utilizza incantesimi.";
}

const bardSpellsKnown = [
  0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22,
];
const rangerSpellsKnown = [
  0, 0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11,
];
const sorcererSpellsKnown = [
  0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15,
];
const warlockSpellsKnown = [
  0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15,
];
const thirdCasterSpellsKnown = [
  0, 0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13,
];

function cantripsKnown(classKey: string, level: number, subclass = "") {
  if (classKey === "fighter" && subclass === "Cavaliere Mistico")
    return scaledValue(
      level,
      [
        { level: 3, value: 2 },
        { level: 10, value: 3 },
      ],
      0,
    );
  if (classKey === "rogue" && subclass === "Mistificatore Arcano")
    return scaledValue(
      level,
      [
        { level: 3, value: 3 },
        { level: 10, value: 4 },
      ],
      0,
    );
  if (classKey === "artificer")
    return scaledValue(
      level,
      [
        { level: 10, value: 3 },
        { level: 14, value: 4 },
      ],
      2,
    );
  if (classKey === "bard")
    return scaledValue(
      level,
      [
        { level: 4, value: 3 },
        { level: 10, value: 4 },
      ],
      2,
    );
  if (classKey === "druid")
    return scaledValue(
      level,
      [
        { level: 4, value: 3 },
        { level: 10, value: 4 },
      ],
      2,
    );
  if (classKey === "cleric" || classKey === "wizard")
    return scaledValue(
      level,
      [
        { level: 4, value: 4 },
        { level: 10, value: 5 },
      ],
      3,
    );
  if (classKey === "sorcerer")
    return scaledValue(
      level,
      [
        { level: 4, value: 5 },
        { level: 10, value: 6 },
      ],
      4,
    );
  if (classKey === "warlock")
    return scaledValue(
      level,
      [
        { level: 4, value: 3 },
        { level: 10, value: 4 },
      ],
      2,
    );
  return 0;
}

function getSpellSelectionRule(
  classKey: string,
  level: number,
  castingMod: number,
  subclass = "",
): SpellSelectionRule | null {
  const data = classes[classKey];
  const casterType = casterTypeFor(classKey, subclass);
  if (!data || !hasSpellcastingFor(classKey, level, subclass)) return null;
  let mode: "prepared" | "known" = "prepared";
  let maxLeveled = 0;
  if (classKey === "artificer")
    maxLeveled = Math.max(1, Math.floor(level / 2) + castingMod);
  else if (
    classKey === "cleric" ||
    classKey === "druid" ||
    classKey === "wizard"
  )
    maxLeveled = Math.max(1, level + castingMod);
  else if (classKey === "paladin")
    maxLeveled =
      level < 2 ? 0 : Math.max(1, Math.floor(level / 2) + castingMod);
  else {
    mode = "known";
    if (classKey === "bard") maxLeveled = bardSpellsKnown[level] || 0;
    else if (classKey === "ranger") maxLeveled = rangerSpellsKnown[level] || 0;
    else if (classKey === "sorcerer")
      maxLeveled = sorcererSpellsKnown[level] || 0;
    else if (classKey === "warlock")
      maxLeveled = warlockSpellsKnown[level] || 0;
    else if (casterType === "third")
      maxLeveled = thirdCasterSpellsKnown[level] || 0;
  }
  const maxSpellLevel = slotsFor(classKey, level, subclass).reduce(
    (highest, count, index) => (count > 0 ? index + 1 : highest),
    0,
  );
  const thirdCaster = casterType === "third";
  const preferredSchools = thirdCaster
    ? classKey === "rogue"
      ? ["Ammaliamento", "Illusione"]
      : ["Abiurazione", "Invocazione"]
    : undefined;
  const unrestrictedLeveled = thirdCaster
    ? scaledValue(
        level,
        [
          { level: 8, value: 2 },
          { level: 14, value: 3 },
          { level: 20, value: 4 },
        ],
        1,
      )
    : undefined;
  return {
    classKey,
    spellListKey: spellListClassFor(classKey, subclass),
    className:
      casterType === "third" ? `${data.name} · ${subclass}` : data.name,
    mode,
    maxLeveled,
    maxCantrips: Math.max(
      0,
      cantripsKnown(classKey, level, subclass) -
        (classKey === "rogue" && subclass === "Mistificatore Arcano" ? 1 : 0),
    ),
    maxSpellLevel,
    preferredSchools,
    unrestrictedLeveled,
  };
}

function evaluateSpellSelection(
  names: string[],
  spellByName: Map<string, Spell>,
  rules: SpellSelectionRule[],
  selectedByClass: Record<string, string[]> = {},
): SpellSelectionStatus {
  const byClass = Object.fromEntries(
    rules.map((rule) => [rule.classKey, { leveled: 0, cantrips: 0 }]),
  );
  const assignmentsByClass = Object.fromEntries(
    rules.map((rule) => [rule.classKey, [] as string[]]),
  );
  const activeKeys = new Set(rules.map((rule) => rule.spellListKey));
  const selected = [...new Set(names)]
    .map((name) => spellByName.get(name))
    .filter((spell): spell is Spell =>
      Boolean(spell && spell.classes.some((key) => activeKeys.has(key))),
    );
  const selectedNames = new Set(selected.map((spell) => spell.name));
  const explicitlyAssigned = new Set<string>();
  const unrestrictedCounts = rules.map(() => 0);
  let explicitAssignmentsValid = true;

  rules.forEach((rule, ruleIndex) => {
    for (const name of [...new Set(selectedByClass[rule.classKey] || [])]) {
      if (!selectedNames.has(name)) continue;
      const spell = spellByName.get(name);
      if (
        !spell ||
        !spell.classes.includes(rule.spellListKey) ||
        spell.level > rule.maxSpellLevel
      ) {
        explicitAssignmentsValid = false;
        continue;
      }
      const kind = spell.level === 0 ? "cantrips" : "leveled";
      byClass[rule.classKey][kind]++;
      assignmentsByClass[rule.classKey].push(name);
      explicitlyAssigned.add(name);
      if (
        kind === "leveled" &&
        rule.preferredSchools?.length &&
        !rule.preferredSchools.includes(spell.school)
      )
        unrestrictedCounts[ruleIndex]++;
    }
  });

  rules.forEach((rule, index) => {
    if (
      byClass[rule.classKey].leveled > rule.maxLeveled ||
      byClass[rule.classKey].cantrips > rule.maxCantrips ||
      unrestrictedCounts[index] > (rule.unrestrictedLeveled ?? Infinity)
    )
      explicitAssignmentsValid = false;
  });

  const allocate = (items: Spell[], kind: "leveled" | "cantrips") => {
    const options = items.map((spell) =>
      rules
        .map((rule, index) => ({ rule, index }))
        .filter(
          ({ rule }) =>
            spell.classes.includes(rule.spellListKey) &&
            spell.level <= rule.maxSpellLevel &&
            (kind === "cantrips" ? rule.maxCantrips : rule.maxLeveled) > 0,
        )
        .map(({ index }) => index),
    );
    const order = items
      .map((_, index) => index)
      .sort((a, b) => options[a].length - options[b].length);
    const assign = (position: number): boolean => {
      if (position === order.length) return true;
      const itemIndex = order[position];
      for (const ruleIndex of options[itemIndex]) {
        const limit =
          kind === "cantrips"
            ? rules[ruleIndex].maxCantrips
            : rules[ruleIndex].maxLeveled;
        const rule = rules[ruleIndex];
        if (byClass[rule.classKey][kind] >= limit) continue;
        const outsidePreferredSchools =
          kind === "leveled" &&
          Boolean(rule.preferredSchools?.length) &&
          !rule.preferredSchools!.includes(items[itemIndex].school);
        if (
          outsidePreferredSchools &&
          unrestrictedCounts[ruleIndex] >= (rule.unrestrictedLeveled || 0)
        )
          continue;
        byClass[rule.classKey][kind]++;
        if (outsidePreferredSchools) unrestrictedCounts[ruleIndex]++;
        assignmentsByClass[rule.classKey].push(items[itemIndex].name);
        if (assign(position + 1)) return true;
        assignmentsByClass[rule.classKey].pop();
        byClass[rule.classKey][kind]--;
        if (outsidePreferredSchools) unrestrictedCounts[ruleIndex]--;
      }
      return false;
    };
    return assign(0);
  };
  const leveled = selected.filter((spell) => spell.level > 0);
  const cantrips = selected.filter((spell) => spell.level === 0);
  const validLeveled = allocate(
    leveled.filter((spell) => !explicitlyAssigned.has(spell.name)),
    "leveled",
  );
  const validCantrips = allocate(
    cantrips.filter((spell) => !explicitlyAssigned.has(spell.name)),
    "cantrips",
  );
  return {
    valid: explicitAssignmentsValid && validLeveled && validCantrips,
    selectedLeveled: leveled.length,
    selectedCantrips: cantrips.length,
    maxLeveled: rules.reduce((sum, rule) => sum + rule.maxLeveled, 0),
    maxCantrips: rules.reduce((sum, rule) => sum + rule.maxCantrips, 0),
    byClass,
    assignmentsByClass,
  };
}

function SpellLimitSummary({
  rules,
  status,
}: {
  rules: SpellSelectionRule[];
  status: SpellSelectionStatus;
}) {
  return (
    <div className={`spell-limit-summary${status.valid ? "" : " over-limit"}`}>
      {rules.map((rule) => {
        const count = status.byClass[rule.classKey] || {
          leveled: 0,
          cantrips: 0,
        };
        return (
          <div key={rule.classKey}>
            <span>{rule.className}</span>
            <b>
              {count.leveled} / {rule.maxLeveled}{" "}
              {rule.mode === "known" ? "conosciuti" : "preparati"}
            </b>
            <small>
              Trucchetti {count.cantrips} / {rule.maxCantrips}
              {rule.preferredSchools?.length
                ? ` · ${rule.preferredSchools.join(" / ")} (max ${rule.unrestrictedLeveled} fuori scuola)`
                : ""}
            </small>
          </div>
        );
      })}
    </div>
  );
}

const classSkillOptions: Record<string, SkillKey[]> = {
  artificer: [
    "arcana",
    "history",
    "investigation",
    "medicine",
    "nature",
    "perception",
    "sleight",
  ],
  barbarian: [
    "animal",
    "athletics",
    "intimidation",
    "nature",
    "perception",
    "survival",
  ],
  bard: skills.map((s) => s.key),
  cleric: ["history", "insight", "medicine", "persuasion", "religion"],
  druid: [
    "arcana",
    "animal",
    "insight",
    "medicine",
    "nature",
    "perception",
    "religion",
    "survival",
  ],
  fighter: [
    "acrobatics",
    "animal",
    "athletics",
    "history",
    "insight",
    "intimidation",
    "perception",
    "survival",
  ],
  monk: [
    "acrobatics",
    "athletics",
    "history",
    "insight",
    "religion",
    "stealth",
  ],
  paladin: [
    "athletics",
    "insight",
    "intimidation",
    "medicine",
    "persuasion",
    "religion",
  ],
  ranger: [
    "animal",
    "athletics",
    "insight",
    "investigation",
    "nature",
    "perception",
    "stealth",
    "survival",
  ],
  rogue: [
    "acrobatics",
    "athletics",
    "deception",
    "insight",
    "intimidation",
    "investigation",
    "perception",
    "performance",
    "persuasion",
    "sleight",
    "stealth",
  ],
  sorcerer: [
    "arcana",
    "deception",
    "insight",
    "intimidation",
    "persuasion",
    "religion",
  ],
  warlock: [
    "arcana",
    "deception",
    "history",
    "intimidation",
    "investigation",
    "nature",
    "religion",
  ],
  wizard: [
    "arcana",
    "history",
    "insight",
    "investigation",
    "medicine",
    "religion",
  ],
};

const classProficiencies: Record<string, string> = {
  artificer:
    "Armature leggere e medie, scudi; armi semplici, armi da fuoco se presenti; arnesi da scasso, strumenti da inventore e un set da artigiano.",
  barbarian: "Armature leggere e medie, scudi; armi semplici e marziali.",
  bard: "Armature leggere; armi semplici, balestre a mano, spade corte, spade lunghe, stocchi; tre strumenti musicali.",
  cleric: "Armature leggere e medie, scudi; armi semplici.",
  druid:
    "Armature leggere e medie non metalliche, scudi; bastoni, dardi, falcetti, fionde, lance, mazze, pugnali, scimitarre.",
  fighter: "Tutte le armature, scudi; armi semplici e marziali.",
  monk: "Nessuna armatura o scudo; armi semplici e spade corte.",
  paladin: "Tutte le armature, scudi; armi semplici e marziali.",
  ranger: "Armature leggere e medie, scudi; armi semplici e marziali.",
  rogue:
    "Armature leggere; armi semplici, balestre a mano, spade corte, spade lunghe, stocchi.",
  sorcerer:
    "Nessuna armatura; pugnali, dardi, fionde, bastoni, balestre leggere.",
  warlock: "Armature leggere; armi semplici.",
  wizard:
    "Nessuna armatura; pugnali, dardi, fionde, bastoni, balestre leggere.",
};

const multiclassProficiencies: Record<string, string> = {
  artificer:
    "Armature leggere e medie, scudi; arnesi da scasso e strumenti da inventore.",
  barbarian: "Scudi; armi semplici e marziali.",
  bard: "Armature leggere; uno strumento musicale; una competenza di abilità a scelta.",
  cleric: "Armature leggere e medie, scudi.",
  druid: "Armature leggere e medie non metalliche, scudi.",
  fighter: "Armature leggere e medie, scudi; armi semplici e marziali.",
  monk: "Armi semplici e spade corte.",
  paladin: "Armature leggere e medie, scudi; armi semplici e marziali.",
  ranger:
    "Armature leggere e medie, scudi; armi semplici e marziali; una competenza di abilità della classe.",
  rogue:
    "Armature leggere; una competenza di abilità della classe; arnesi da scasso.",
  sorcerer: "Nessuna competenza aggiuntiva.",
  warlock: "Armature leggere; armi semplici.",
  wizard: "Nessuna competenza aggiuntiva.",
};
const multiclassSkillClasses = new Set(["bard", "ranger", "rogue"]);

function Section({
  title,
  icon,
  action,
  children,
  className = "",
}: {
  title: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading">
        <div className="flex items-center gap-2">
          {icon}
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function TinyStepper({
  value,
  min = 0,
  max = 99,
  onChange,
  label,
  showMaximum = false,
}: {
  value: number;
  min?: number;
  max?: number;
  onChange: (v: number) => void;
  label: string;
  showMaximum?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [feedbackActive, setFeedbackActive] = useState(false);
  const enteredValue = () => {
    const raw = input.current?.value.trim() ?? "";
    return raw === "" ? value : Number(raw);
  };
  useEffect(() => {
    if (input.current && document.activeElement !== input.current)
      input.current.value = String(value);
  }, [value]);
  useEffect(
    () => () => {
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    },
    [],
  );
  const commitWithFeedback = (next: number) => {
    onChange(next);
    setFeedbackActive(true);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedbackActive(false), 320);
  };
  const inputField = (
    <input
      ref={input}
      aria-label={label}
      inputMode="numeric"
      defaultValue={value}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={(e) => {
        const raw = e.currentTarget.value.trim();
        commitWithFeedback(
          clamp(raw === "" ? value : Number(raw), min, max),
        );
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
    />
  );
  return (
    <div
      className={`stepper ${showMaximum ? "stepper-with-maximum" : ""} ${feedbackActive ? "value-changed" : ""}`}
      aria-label={label}
      aria-live="polite"
    >
      <button
        type="button"
        onClick={() =>
          commitWithFeedback(clamp(enteredValue() - 1, min, max))
        }
        aria-label={`Riduci ${label}`}
      >
        <Minus />
      </button>
      {showMaximum ? (
        <div className="stepper-current-total">
          {inputField}
          <span aria-hidden="true">/</span>
          <b aria-label={`Massimo ${max}`}>{max}</b>
        </div>
      ) : (
        inputField
      )}
      <button
        type="button"
        onClick={() =>
          commitWithFeedback(clamp(enteredValue() + 1, min, max))
        }
        aria-label={`Aumenta ${label}`}
      >
        <Plus />
      </button>
    </div>
  );
}

function CommitNumberInput({
  value,
  min = Number.MIN_SAFE_INTEGER,
  max = Number.MAX_SAFE_INTEGER,
  onCommit,
  label,
  disabled = false,
}: {
  value: number;
  min?: number;
  max?: number;
  onCommit: (value: number) => void;
  label?: string;
  disabled?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (input.current && document.activeElement !== input.current)
      input.current.value = String(value);
  }, [value]);

  const commit = () => {
    const raw = input.current?.value.trim() ?? "";
    const parsed = raw === "" ? value : Number(raw);
    const next = clamp(Math.round(parsed), min, max);
    if (input.current) input.current.value = String(next);
    if (next !== value) onCommit(next);
  };

  return (
    <Input
      ref={input}
      type="number"
      min={min === Number.MIN_SAFE_INTEGER ? undefined : min}
      max={max === Number.MAX_SAFE_INTEGER ? undefined : max}
      aria-label={label}
      disabled={disabled}
      defaultValue={value}
      onFocus={(event) => event.currentTarget.select()}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") {
          event.currentTarget.value = String(value);
          event.currentTarget.blur();
        }
      }}
    />
  );
}

export default function Home() {
  const characterRef = useRef<Character>(initialCharacter);
  const [character, setCharacterState] = useState<Character>(initialCharacter);
  const setCharacter = (update: SetStateAction<Character>) =>
    setCharacterState((current) => {
      const next =
        typeof update === "function"
          ? (update as (value: Character) => Character)(current)
          : update;
      characterRef.current = next;
      return next;
    });
  const [characterId, setCharacterId] = useState("");
  const [savedCharacters, setSavedCharacters] = useState<SavedCharacter[]>([]);
  const [activeTab, setActiveTabState] = useState("library");
  const [tabSlideDirection, setTabSlideDirection] = useState<
    "forward" | "backward"
  >("forward");
  const [tabSlideActive, setTabSlideActive] = useState(false);
  const setActiveTab = (nextTab: string) => {
    if (nextTab === activeTab) return;

    const tabOrder = [
      "sheet",
      "combat",
      "spells",
      "features",
      "inventory",
      "companions",
    ];
    const currentIndex = tabOrder.indexOf(activeTab);
    const nextIndex = tabOrder.indexOf(nextTab);
    const shouldSlide =
      currentIndex >= 0 &&
      nextIndex >= 0 &&
      typeof window !== "undefined" &&
      window.innerWidth <= 1366 &&
      window.matchMedia("(pointer: coarse)").matches &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    const direction: "forward" | "backward" =
      nextIndex > currentIndex ? "forward" : "backward";
    const commitTabChange = () => {
      setTabSlideDirection(direction);
      setTabSlideActive(shouldSlide);
      setActiveTabState(nextTab);
    };

    if (!shouldSlide || typeof document === "undefined") {
      commitTabChange();
      return;
    }

    const transitionDocument = document as Document & {
      startViewTransition?: (update: () => void) => {
        finished: Promise<void>;
      };
    };
    document.documentElement.dataset.emberTabTransition = direction;
    if (!transitionDocument.startViewTransition) {
      commitTabChange();
      delete document.documentElement.dataset.emberTabTransition;
      return;
    }

    const transition = transitionDocument.startViewTransition(() => {
      flushSync(commitTabChange);
    });
    void transition.finished.finally(() => {
      delete document.documentElement.dataset.emberTabTransition;
    });
  };
  const [spellSearch, setSpellSearch] = useState("");
  const deferredSpellSearch = useDeferredValue(spellSearch);
  const [spellLevel, setSpellLevel] = useState("all");
  const [spellSource, setSpellSource] = useState("all");
  const [spellClassFilter, setSpellClassFilter] = useState("all");
  const [spells, setSpells] = useState<Spell[]>([]);
  const [feats, setFeats] = useState<Feat[]>([]);
  const [visibleSpellCount, setVisibleSpellCount] = useState(40);
  const [advanceMode, setAdvanceMode] = useState<"primary" | "multiclass">(
    "primary",
  );
  const [advanceClassKey, setAdvanceClassKey] = useState("");
  const [advanceHpGain, setAdvanceHpGain] = useState("");
  const [levelUpChoice, setLevelUpChoice] = useState<"asi" | "feat">("asi");
  const [levelUpAbility1, setLevelUpAbility1] = useState<AbilityKey>("str");
  const [levelUpAbility2, setLevelUpAbility2] = useState<AbilityKey>("dex");
  const [levelUpFeat, setLevelUpFeat] = useState("none");
  const [levelUpSubclass, setLevelUpSubclass] = useState("");
  const [levelUpSpell, setLevelUpSpell] = useState("none");
  const [multiclassSkill, setMulticlassSkill] = useState<SkillKey | "">("");
  const [creationMode, setCreationMode] = useState(false);
  const [creationStep, setCreationStep] = useState(0);
  const [creationTargetLevel, setCreationTargetLevel] = useState(1);
  const [creationHpRolls, setCreationHpRolls] = useState<number[]>([10]);
  const [creationAsi, setCreationAsi] = useState<Record<number, CreationAsi>>(
    {},
  );
  const [creationEquipmentIndex, setCreationEquipmentIndex] = useState(0);
  const [creationEquipmentSelection, setCreationEquipmentSelection] =
    useState<CreationEquipmentSelection>(() =>
      equipmentSelectionForPackage(classEquipment.fighter[0]),
    );
  const [creationBackgroundSkills, setCreationBackgroundSkills] = useState<
    SkillKey[]
  >(backgroundProfiles.Soldato.skills);
  const [creationLanguageChoices, setCreationLanguageChoices] = useState<
    string[]
  >([]);
  const [creationAbilityMethod, setCreationAbilityMethod] =
    useState<CreationAbilityMethod>("manual");
  const [classChoiceSearch, setClassChoiceSearch] = useState<
    Record<string, string>
  >({});
  const [selectedCompanionId, setSelectedCompanionId] = useState("");
  const [companionEditing, setCompanionEditing] = useState(false);
  const [companionDialogOpen, setCompanionDialogOpen] = useState(false);
  const [notesDialogOpen, setNotesDialogOpen] = useState(false);
  const [armorClassDialogOpen, setArmorClassDialogOpen] = useState(false);
  const [hitPointDialogOpen, setHitPointDialogOpen] = useState(false);
  const [hitPointAdjustment, setHitPointAdjustment] = useState("1");
  const [inventoryEditingItemId, setInventoryEditingItemId] = useState("");
  const [saveFeedback, setSaveFeedback] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [descriptiveDraft, setDescriptiveDraft] = useState<{
    name: string;
    description: string;
  } | null>(null);
  const [newCompanionKind, setNewCompanionKind] =
    useState<CreatureKind>("Forma selvatica");
  const [catalogCreatureId, setCatalogCreatureId] = useState("");
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [restNotice, setRestNotice] = useState("");
  const [pendingWarning, setPendingWarning] = useState<PendingWarning | null>(
    null,
  );
  const [backupPromptEnabled, setBackupPromptEnabled] = useState<
    boolean | null
  >(null);
  const [backupPromptRecord, setBackupPromptRecord] =
    useState<SavedCharacter | null>(null);
  const [levelUpSavePromptOpen, setLevelUpSavePromptOpen] = useState(false);
  const [pendingImport, setPendingImport] =
    useState<PendingCharacterImport | null>(null);
  const [importError, setImportError] = useState("");
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [storageLocked, setStorageLocked] = useState(false);
  const storageWarningShownRef = useRef(false);
  const notifyStorageRecovery = (recovery: {
    key: string;
    raw: string;
    unreadable: number;
  }) => {
    const what =
      recovery.unreadable === 1
        ? "Un personaggio salvato non è leggibile"
        : `${recovery.unreadable} personaggi salvati non sono leggibili`;
    window.setTimeout(() => {
      const wantsCopy = window.confirm(
        `${what} e non è stato caricato. Gli altri personaggi sono al sicuro e i dati originali sono stati conservati in questo browser.\n\nVuoi scaricare subito una copia dei dati originali?`,
      );
      if (!wantsCopy) return;
      try {
        const blob = new Blob([recovery.raw], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${recovery.key}.json`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch {
        // Il download non è disponibile: i dati restano comunque nel browser.
      }
    }, 0);
  };
  const notifyStorageWriteFailure = () => {
    if (storageWarningShownRef.current) return;
    storageWarningShownRef.current = true;
    window.setTimeout(() => {
      window.alert(
        "Non riesco a salvare i personaggi in questo browser: la memoria potrebbe essere piena o bloccata. Esporta subito un backup dei personaggi per non perdere le modifiche.",
      );
    }, 0);
  };
  const [isOffline, setIsOffline] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const importFileRef = useRef<HTMLInputElement>(null);
  const normalizeCharacterRef = useRef<
    ((value: Partial<Character>) => Character) | null
  >(null);
  const spellCatalogRequested = useRef(false);
  const featCatalogRequested = useRef(false);
  const creationLocks = useRef(new Set<string>());
  const updateReloadRequested = useRef(false);

  const revealInteractionTarget = (
    id: string,
    focusSelector = "input:not([disabled]), select:not([disabled]), textarea:not([disabled])",
  ) => {
    window.setTimeout(() => {
      const target = document.getElementById(id);
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      target.classList.remove("interaction-highlight");
      void target.offsetWidth;
      target.classList.add("interaction-highlight");
      const focusTarget = target.querySelector<HTMLElement>(focusSelector);
      focusTarget?.focus({ preventScroll: true });
      window.setTimeout(
        () => target.classList.remove("interaction-highlight"),
        1800,
      );
    }, 40);
  };
  const runSingleCreation = (key: string, action: () => void) => {
    if (creationLocks.current.has(key)) return;
    creationLocks.current.add(key);
    action();
    window.setTimeout(() => creationLocks.current.delete(key), 450);
  };

  const editNeedsClassChoiceSpells =
    classChoiceNeedsSpellCatalog(
      character.classKey,
      character.level,
      character.subclass,
    ) ||
    Boolean(
      character.secondaryClassKey &&
        classChoiceNeedsSpellCatalog(
          character.secondaryClassKey,
          character.secondaryLevel,
          character.secondarySubclass,
        ),
    );
  const creationNeedsClassChoiceSpells = classChoiceNeedsSpellCatalog(
    character.classKey,
    creationTargetLevel,
    character.subclass,
  );
  const needsSpellCatalog =
    activeTab === "spells" ||
    activeTab === "levelup" ||
    (activeTab === "builder" &&
      ((!creationMode &&
        (hasSpellcastingFor(character.classKey, character.level, character.subclass) ||
          Boolean(
            character.secondaryClassKey &&
            hasSpellcastingFor(
              character.secondaryClassKey,
              character.secondaryLevel,
              character.secondarySubclass,
            ),
          ) ||
          editNeedsClassChoiceSpells)) ||
        (creationMode &&
          (creationStep === 5 ||
            (creationStep === 2 && creationNeedsClassChoiceSpells)))));
  const needsFeatCatalog =
    activeTab === "features" ||
    activeTab === "levelup" ||
    (activeTab === "builder" &&
      (!creationMode ||
        creationStep === 2 ||
        ["variantHuman", "customLineage"].includes(character.speciesKey)));
  const spellCatalogLoading = needsSpellCatalog && !spells.length;
  const featCatalogLoading = needsFeatCatalog && !feats.length;

  useEffect(() => {
    characterRef.current = character;
  }, [character]);

  useEffect(() => {
    if (!needsSpellCatalog || spells.length || spellCatalogRequested.current)
      return;
    spellCatalogRequested.current = true;
    void import("./spell-catalog")
      .then((module) => setSpells(module.spells))
      .catch(() => {
        spellCatalogRequested.current = false;
      });
  }, [needsSpellCatalog, spells.length]);

  useEffect(() => {
    if (!needsFeatCatalog || feats.length || featCatalogRequested.current)
      return;
    featCatalogRequested.current = true;
    void import("./feat-catalog")
      .then((module) => setFeats(module.feats))
      .catch(() => {
        featCatalogRequested.current = false;
      });
  }, [needsFeatCatalog, feats.length]);

  useEffect(() => {
    const updateConnectionState = () => setIsOffline(!navigator.onLine);
    updateConnectionState();
    window.addEventListener("online", updateConnectionState);
    window.addEventListener("offline", updateConnectionState);
    return () => {
      window.removeEventListener("online", updateConnectionState);
      window.removeEventListener("offline", updateConnectionState);
    };
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    let registration: ServiceWorkerRegistration | null = null;
    let cancelled = false;
    const onControllerChange = () => {
      if (updateReloadRequested.current) window.location.reload();
    };
    const trackInstallingWorker = () => {
      const worker = registration?.installing;
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        if (
          worker.state === "installed" &&
          navigator.serviceWorker.controller &&
          !cancelled
        ) {
          setWaitingWorker(registration?.waiting || worker);
        }
      });
    };

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange,
    );
    void navigator.serviceWorker
      .register("/sw.js")
      .then((nextRegistration) => {
        if (cancelled) return;
        registration = nextRegistration;
        if (registration.waiting && navigator.serviceWorker.controller) {
          setWaitingWorker(registration.waiting);
        }
        registration.addEventListener("updatefound", trackInstallingWorker);
        trackInstallingWorker();
        void registration.update().catch(() => undefined);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      registration?.removeEventListener("updatefound", trackInstallingWorker);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
    };
  }, []);

  useEffect(() => {
    // Inizializzazione intenzionale di una preferenza persistente del browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    let storedPreference: string | null = null;
    try {
      storedPreference = localStorage.getItem("embershaper-backup-prompt-enabled");
    } catch {
      storedPreference = null;
    }
    setBackupPromptEnabled(storedPreference !== "false");
  }, []);

  useEffect(() => {
    if (backupPromptEnabled === null) return;
    safeSetItem(
      localStorage,
      "embershaper-backup-prompt-enabled",
      String(backupPromptEnabled),
    );
  }, [backupPromptEnabled]);

  const restoreCreationDraft = (record: SavedCharacter) => {
    if (!record.draft) return false;
    setCreationMode(true);
    setCreationStep(clamp(record.draft.step, 0, 5));
    setCreationTargetLevel(clamp(record.draft.targetLevel, 1, 20));
    setCreationHpRolls(record.draft.hpRolls);
    setCreationAsi(record.draft.asi || {});
    const equipmentIndex = record.draft.equipmentIndex || 0;
    setCreationEquipmentIndex(equipmentIndex);
    setCreationEquipmentSelection(
      record.draft.equipmentSelection ||
        equipmentSelectionForPackage(
          classEquipment[record.character.classKey]?.[equipmentIndex] ||
            classEquipment[record.character.classKey][0],
        ),
    );
    setCreationBackgroundSkills(record.draft.backgroundSkills || []);
    setCreationLanguageChoices(record.draft.languageChoices || []);
    setCreationAbilityMethod(record.draft.abilityMethod || "manual");
    setActiveTab("builder");
    return true;
  };

  useEffect(() => {
    try {
      const normalize = (value: Partial<Character>): Character => {
        const hasStructuredEquipment = Array.isArray(value.equipmentItems);
        const legacyAttacks = Array.isArray(value.attacks)
          ? value.attacks
          : initialCharacter.attacks;
        const equipmentItems = hasStructuredEquipment
          ? value.equipmentItems!.map((item, index) =>
              normalizeEquipmentItem(item, createEntityId(`oggetto-${index}`)),
            )
          : [
              ...legacyAttacks.map((attack, index) =>
                normalizeEquipmentItem(
                  {
                    id: attack.id,
                    name: attack.name,
                    kind: "weapon",
                    equipped: true,
                    ability: attack.ability,
                    proficient: attack.proficient,
                    damage: attack.baseDamage || attack.damage,
                    damageType: attack.type,
                  },
                  createEntityId(`arma-${index}`),
                ),
              ),
              ...(value.armorBase && value.armorBase > 10
                ? [
                    normalizeEquipmentItem(
                      {
                        name: value.armorName || "Armatura",
                        kind: "armor",
                        equipped: value.defenseMode === "armor",
                        armorBase: value.armorBase,
                        armorDexCap: value.armorDexCap,
                      },
                      createEntityId("armatura"),
                    ),
                  ]
                : []),
              ...(value.shield
                ? [
                    normalizeEquipmentItem(
                      {
                        name: "Scudo",
                        kind: "shield",
                        equipped: true,
                        acBonus: 2,
                      },
                      createEntityId("scudo"),
                    ),
                  ]
                : []),
            ];
        const legacyInventoryEntries = (value.equipment || "")
          .split(",")
          .map((entry) => entry.trim().replace(/[.]$/, ""))
          .filter(Boolean);
        for (const [index, name] of legacyInventoryEntries.entries()) {
          const normalizedName = name.toLocaleLowerCase("it");
          const alreadyRepresented = equipmentItems.some((item) => {
            const existingName = item.name.trim().toLocaleLowerCase("it");
            return (
              existingName === normalizedName ||
              normalizedName.includes(existingName) ||
              existingName.includes(normalizedName)
            );
          });
          if (!alreadyRepresented)
            equipmentItems.push(
              normalizeEquipmentItem(
                {
                  name,
                  kind: "item",
                  mode: "descriptive",
                  equipped: false,
                },
                createEntityId(`inventario-${index}`),
              ),
            );
        }
        const sourceAttacks = hasStructuredEquipment ? legacyAttacks : [];
        const merged = {
          ...initialCharacter,
          ...value,
          hpBase:
            typeof value.hpBase === "number"
              ? value.hpBase
              : initialCharacter.hpBase,
          scores: { ...initialCharacter.scores, ...value.scores },
          skillRanks: { ...value.skillRanks },
          classChoices: { ...value.classChoices },
          usedClassResources: { ...value.usedClassResources },
          equipmentItems,
          equipment: "",
          attacks: sourceAttacks.map((attack, index) => ({
            ...attack,
            id: attack.id || createEntityId(`attacco-${index}`),
          })),
          prepared: [
            ...new Set(
              (Array.isArray(value.prepared)
                ? value.prepared
                : initialCharacter.prepared
              ).map(canonicalSpellName),
            ),
          ],
          preparedByClass: Object.fromEntries(
            Object.entries(value.preparedByClass || {}).map(
              ([classKey, names]) => [
                classKey,
                [
                  ...new Set(
                    (Array.isArray(names) ? names : []).map(canonicalSpellName),
                  ),
                ],
              ],
            ),
          ),
          companions: Array.isArray(value.companions)
            ? value.companions.map(normalizeCompanion)
            : [],
          temporaryEffects: {
            ...initialCharacter.temporaryEffects,
            ...value.temporaryEffects,
          },
        };
        const mergedRace = species[merged.speciesKey];
        const mergedCon = mod(
          merged.scores.con + (mergedRace.bonuses.con || 0),
        );
        const mergedTotal =
          merged.level + (merged.secondaryClassKey ? merged.secondaryLevel : 0);
        const primaryDie = classes[merged.classKey].hitDie;
        const secondaryDie = merged.secondaryClassKey
          ? classes[merged.secondaryClassKey].hitDie
          : primaryDie;
        const hitDieCaps = [
          ...Array.from({ length: merged.level }, () => primaryDie),
          ...Array.from(
            { length: merged.secondaryClassKey ? merged.secondaryLevel : 0 },
            () => secondaryDie,
          ),
        ];
        let hpRolls: number[];
        if (Array.isArray(value.hpRolls) && value.hpRolls.length) {
          // hpRolls is authoritative in current saves: Constitution and other bonuses are added separately.
          hpRolls = Array.from({ length: mergedTotal }, (_, index) =>
            clamp(
              Number(value.hpRolls?.[index]) ||
                (index === 0
                  ? primaryDie
                  : Math.floor(hitDieCaps[index] / 2) + 1),
              1,
              hitDieCaps[index],
            ),
          );
        } else {
          // Older saves stored total hit points in hpBase, so only those need the legacy conversion.
          const inferredRaw = clamp(
            merged.hpBase - mergedCon * mergedTotal,
            Math.max(1, mergedTotal),
            hitDieCaps.reduce((sum, die) => sum + die, 0),
          );
          hpRolls = Array.from({ length: mergedTotal }, (_, index) =>
            index === 0 ? primaryDie : Math.floor(hitDieCaps[index] / 2) + 1,
          );
          let difference = inferredRaw - hpRolls.reduce((sum, n) => sum + n, 0);
          for (
            let index = hpRolls.length - 1;
            index >= 0 && difference !== 0;
            index--
          ) {
            const room =
              difference > 0
                ? hitDieCaps[index] - hpRolls[index]
                : hpRolls[index] - 1;
            const change =
              Math.min(Math.abs(difference), room) * (difference > 0 ? 1 : -1);
            hpRolls[index] += change;
            difference -= change;
          }
        }
        return {
          ...merged,
          hpRolls,
          hpBase: hpRolls.reduce((sum, n) => sum + n, 0),
          subclass:
            merged.level >= subclassUnlockLevel[merged.classKey]
              ? merged.subclass
              : "",
          secondarySubclass:
            merged.secondaryClassKey &&
            merged.secondaryLevel >=
              subclassUnlockLevel[merged.secondaryClassKey]
              ? merged.secondarySubclass
              : "",
        };
      };
      normalizeCharacterRef.current = normalize;
      const loaded = loadCharacterCollection<Character>(
        localStorage,
        (raw) => normalize(raw as Partial<Character>),
      );
      if (loaded.recovery) notifyStorageRecovery(loaded.recovery);
      const collection = loaded.records as SavedCharacter[];
      if (!collection.length) {
        // Initial client hydration from persistent storage.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSavedCharacters([]);
        setCharacterId("");
        setCharacter(blankCharacter());
        setActiveTab("library");
        setHydrated(true);
        return;
      }
      const active =
        collection.find((item) => item.id === loaded.activeId) ||
        collection[0];
      setSavedCharacters(collection);
      setCharacterId(active.id);
      setCharacter(active.character);
      if (!loaded.migratedFromLegacy) restoreCreationDraft(active);
    } catch {
      // Errore imprevisto prima ancora di leggere i dati: non tocchiamo
      // nulla in memoria e non abilitiamo il salvataggio automatico,
      // così i personaggi già salvati restano intatti.
      setSavedCharacters([]);
      setCharacterId("");
      setCharacter(blankCharacter());
      setActiveTab("library");
      setStorageLocked(true);
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated || storageLocked) return;
    if (!saveCharacterCollection(localStorage, savedCharacters, characterId))
      notifyStorageWriteFailure();
  }, [savedCharacters, characterId, hydrated, storageLocked]);

  useEffect(() => {
    if (!hydrated || !creationMode || !characterId) return;
    const draft: CreationDraft = {
      step: creationStep,
      targetLevel: creationTargetLevel,
      hpRolls: creationHpRolls,
      asi: creationAsi,
      equipmentIndex: creationEquipmentIndex,
      backgroundSkills: creationBackgroundSkills,
      languageChoices: creationLanguageChoices,
      abilityMethod: creationAbilityMethod,
      equipmentSelection: creationEquipmentSelection,
    };
    // Persistenza intenzionale della bozza di creazione.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSavedCharacters((items) => {
      const record: SavedCharacter = {
        id: characterId,
        name: character.name.trim() || "Bozza senza nome",
        updatedAt: new Date().toISOString(),
        character,
        draft,
      };
      return items.some((item) => item.id === characterId)
        ? items.map((item) => (item.id === characterId ? record : item))
        : [...items, record];
    });
  }, [
    hydrated,
    creationMode,
    characterId,
    character,
    creationStep,
    creationTargetLevel,
    creationHpRolls,
    creationAsi,
    creationEquipmentIndex,
    creationEquipmentSelection,
    creationBackgroundSkills,
    creationLanguageChoices,
    creationAbilityMethod,
  ]);

  const patch = <K extends keyof Character>(key: K, value: Character[K]) =>
    setCharacter((c) => {
      const next = { ...c, [key]: value };
      characterRef.current = next;
      return next;
    });
  const requestWarning = (warning: PendingWarning) =>
    setPendingWarning(warning);
  const requestDefenseMode = (mode: DefenseMode) => {
    const armor = equippedArmorFor(character.equipmentItems);
    const shield = equippedShieldFor(character.equipmentItems);
    const unavailableReason =
      (["barbarian", "monk"].includes(mode) &&
        unarmoredDefenseModeFor(character) !== mode)
        ? "Il personaggio può usare una sola Difesa senza armatura: resta attiva quella della prima classe che la concede."
        : mode === "barbarian" && characterClassLevel(character, "barbarian") === 0
        ? "Il personaggio non possiede la Difesa senza armatura del Barbaro."
        : mode === "monk" && characterClassLevel(character, "monk") === 0
          ? "Il personaggio non possiede la Difesa senza armatura del Monaco."
          : mode === "draconic" && !hasDraconicResilience(character)
            ? "Il personaggio non possiede Resilienza Draconica."
            : armor && ["barbarian", "monk", "draconic"].includes(mode)
              ? `Rimuovi prima ${armor.name}: mentre è indossata determina la Classe Armatura.`
              : mode === "monk" && shield
                ? "La Difesa senza armatura del Monaco non è compatibile con uno scudo."
                : "";
    if (unavailableReason) {
      requestWarning({
        title: "Metodo di difesa non disponibile",
        description: unavailableReason,
        consequences: ["Scegli una formula valida o modifica l’equipaggiamento."],
        confirmLabel: "Chiudi",
        action: () => undefined,
      });
      return;
    }
    patch("defenseMode", mode);
  };
  const confirmWarning = () => {
    const action = pendingWarning?.action;
    setPendingWarning(null);
    action?.();
  };
  const characterWithEquipment = (
    current: Character,
    equipmentItems: EquipmentItem[],
  ): Character => {
    const previousMaximum = maximumHitPointsFor(current);
    const draft = { ...current, equipmentItems };
    const nextMaximum = maximumHitPointsFor(draft);
    return {
      ...draft,
      currentHp: clamp(
        current.currentHp + nextMaximum - previousMaximum,
        0,
        nextMaximum,
      ),
    };
  };
  const updateEquipmentItem = (id: string, changes: Partial<EquipmentItem>) =>
    setCharacter((current) => {
      const next = characterWithEquipment(
        current,
        current.equipmentItems.map((item) =>
        item.id === id ? { ...item, ...changes } : item,
        ),
      );
      characterRef.current = next;
      return next;
    });
  const transformEquipmentItem = (
    id: string,
    transform: (item: EquipmentItem) => EquipmentItem,
  ) =>
    setCharacter((current) => {
      const next = characterWithEquipment(
        current,
        current.equipmentItems.map((item) =>
          item.id === id ? transform(item) : item,
        ),
      );
      characterRef.current = next;
      return next;
    });
  const currentEquipmentProficiencies = () =>
    [
      classProficiencies[character.classKey] || "",
      character.secondaryClassKey
        ? multiclassProficiencies[character.secondaryClassKey] || ""
        : "",
      ...subclassProficienciesFor([
        {
          key: character.classKey,
          level: character.level,
          subclass: character.subclass,
        },
        ...(character.secondaryClassKey
          ? [
              {
                key: character.secondaryClassKey,
                level: character.secondaryLevel,
                subclass: character.secondarySubclass,
              },
            ]
          : []),
      ]),
      ...speciesProficienciesFor(
        character.speciesKey,
        character.classChoices,
      ),
      ...featProficienciesFor(character.feats, character.classChoices),
    ]
      .join(" ")
      .toLocaleLowerCase("it");
  const standardEquipmentProficiency = (item: EquipmentItem) => {
    const proficiencyText = currentEquipmentProficiencies();
    if (item.kind === "shield") return proficiencyText.includes("scudi");
    if (!item.catalogId) return item.proficient;
    if (item.kind === "weapon") {
      const category = item.category.toLocaleLowerCase("it");
      return (
        proficiencyText.includes("tutte le armi") ||
        (category.includes("marziale") &&
          proficiencyText.includes("armi marziali")) ||
        (category.includes("semplice") &&
          proficiencyText.includes("armi semplici")) ||
        proficiencyText.includes(item.name.toLocaleLowerCase("it"))
      );
    }
    if (item.kind === "armor") {
      const category = item.category.toLocaleLowerCase("it");
      return (
        proficiencyText.includes("tutte le armature") ||
        (category === "leggera" &&
          proficiencyText.includes("armature leggere")) ||
        (category === "media" &&
          proficiencyText.includes("armature medie")) ||
        (category === "pesante" &&
          proficiencyText.includes("armature pesanti"))
      );
    }
    return item.proficient;
  };
  const isMetalArmorItem = (item: EquipmentItem) => {
    if (item.kind !== "armor") return false;
    if (item.catalogId) return metalArmorCatalogIds.has(item.catalogId);
    const catalogEntry = armorCatalog.find(
      (entry) =>
        entry.name.toLocaleLowerCase("it") ===
        item.name.toLocaleLowerCase("it"),
    );
    return Boolean(catalogEntry && metalArmorCatalogIds.has(catalogEntry.id));
  };
  const druidArmorRestricted = (item: EquipmentItem) =>
    item.kind === "armor" &&
    (character.classKey === "druid" ||
      character.secondaryClassKey === "druid") &&
    isMetalArmorItem(item);
  const equipmentWithCatalogEntry = (
    item: EquipmentItem,
    catalogId: string,
  ) => {
    if (item.kind === "weapon") {
      const selected = applyWeaponCatalogEntry(item, catalogId);
      return { ...selected, proficient: standardEquipmentProficiency(selected) };
    }
    const selected = applyArmorCatalogEntry(item, catalogId);
    return {
      ...selected,
      proficient: standardEquipmentProficiency(selected),
    };
  };
  const selectEquipmentCatalogEntry = (id: string, catalogId: string) => {
    const item = character.equipmentItems.find((candidate) => candidate.id === id);
    if (!item) return;
    const selected = equipmentWithCatalogEntry(item, catalogId);
    const conflict = selected.equipped
      ? equipmentConflictFor(character.equipmentItems, selected)
      : "";
    if (conflict) {
      requestWarning({
        title: "Combinazione non valida",
        description: conflict,
        consequences: ["Rimuovi prima l’equipaggiamento incompatibile."],
        confirmLabel: "Chiudi",
        action: () => undefined,
      });
      return;
    }
    const ruleWarning = equipmentRuleWarningFor(selected);
    if (selected.equipped && ruleWarning) {
      requestWarning({
        title: "Verifica regolamentare",
        description: ruleWarning,
        consequences: ["Puoi confermare per applicare la scelta manualmente."],
        confirmLabel: "Conferma scelta",
        action: () => transformEquipmentItem(id, () => selected),
      });
      return;
    }
    transformEquipmentItem(id, () => selected);
  };
  const setEquipmentMagicBonus = (id: string, amount: number) =>
    transformEquipmentItem(id, (item) => applyMagicBonus(item, amount));
  const updateEquipmentEffect = (
    itemId: string,
    effectId: string,
    changes: Partial<EquipmentEffect>,
  ) =>
    transformEquipmentItem(itemId, (item) => ({
      ...item,
      effects: item.effects.map((entry) =>
        entry.id === effectId ? { ...entry, ...changes } : entry,
      ),
    }));
  const attunementLimitFor = (value: Character) => {
    const artificerLevel =
      (value.classKey === "artificer" ? value.level : 0) +
      (value.secondaryClassKey === "artificer" ? value.secondaryLevel : 0);
    return artificerLevel >= 18
      ? 6
      : artificerLevel >= 14
        ? 5
        : artificerLevel >= 10
          ? 4
          : 3;
  };
  const requestEquipmentAttunement = (id: string, attuned: boolean) => {
    const item = character.equipmentItems.find((candidate) => candidate.id === id);
    if (!item || item.attuned === attuned) return;
    if (attuned) {
      const attunedItems = character.equipmentItems.filter((candidate) => candidate.attuned);
      const sameItem = attunedItems.find(
        (candidate) =>
          candidate.id !== item.id &&
          candidate.name.trim().toLocaleLowerCase("it") ===
            item.name.trim().toLocaleLowerCase("it"),
      );
      if (sameItem || attunedItems.length >= attunementLimitFor(character)) {
        requestWarning({
          title: "Sintonizzazione non disponibile",
          description: sameItem
            ? `Sei già sintonizzato con un altro oggetto chiamato ${item.name}.`
            : `Hai già raggiunto il limite di ${attunementLimitFor(character)} oggetti sintonizzati.`,
          consequences: [
            "Interrompi prima la sintonizzazione con un altro oggetto.",
          ],
          confirmLabel: "Chiudi",
          action: () => undefined,
        });
        return;
      }
    }
    updateEquipmentItem(id, { attuned });
  };
  const toggleEquipmentItem = (id: string, equipped: boolean) =>
    setCharacter((current) => {
      const selected = current.equipmentItems.find((item) => item.id === id);
      const next = characterWithEquipment(
        current,
        current.equipmentItems.map((item) =>
          item.id === id
            ? { ...item, equipped }
            : equipped &&
                selected &&
                (selected.kind === "armor" || selected.kind === "shield") &&
                item.kind === selected.kind
              ? { ...item, equipped: false }
              : item,
        ),
      );
      characterRef.current = next;
      return next;
    });
  function equipmentProperties(item: EquipmentItem) {
    return item.properties.toLocaleLowerCase("it");
  }
  function isMeleeWeapon(item: EquipmentItem) {
    return (
      item.kind === "weapon" &&
      item.category.toLocaleLowerCase("it").includes("mischia")
    );
  }
  function isLightWeapon(item: EquipmentItem) {
    return equipmentProperties(item).includes("leggera");
  }
  function isTwoHandedWeapon(item: EquipmentItem) {
    return item.kind === "weapon" && equipmentProperties(item).includes("due mani");
  }
  function equipmentConflictFor(
    items: EquipmentItem[],
    selected: EquipmentItem,
  ) {
    const equippedWeapons = items.filter(
      (item) =>
        item.id !== selected.id && item.kind === "weapon" && item.equipped,
    );
    const equippedMeleeWeapons = equippedWeapons.filter(isMeleeWeapon);
    const equippedShield = items.find(
      (item) =>
        item.id !== selected.id && item.kind === "shield" && item.equipped,
    );
    const hasDualWielder = character.feats.includes("Combattente a Due Armi");

    if (selected.kind === "shield") {
      if (effectiveDefenseModeFor(character) === "monk")
        return "La Difesa senza armatura del Monaco non consente l’uso dello scudo.";
      if (equippedWeapons.some(isTwoHandedWeapon))
        return "Non puoi equipaggiare uno scudo insieme a un’arma a due mani.";
      if (equippedMeleeWeapons.length > 1)
        return "Non puoi equipaggiare uno scudo mentre impugni due armi.";
    }
    if (selected.kind !== "weapon") return "";
    if (isTwoHandedWeapon(selected) && equippedShield)
      return "Quest’arma richiede due mani: rimuovi prima lo scudo.";
    if (!isMeleeWeapon(selected)) return "";
    if (!equippedMeleeWeapons.length) return "";
    if (equippedShield)
      return "Rimuovi lo scudo prima di equipaggiare una seconda arma da mischia.";
    if (equippedMeleeWeapons.length >= 2)
      return "Puoi equipaggiare al massimo due armi da mischia.";
    const firstWeapon = equippedMeleeWeapons[0];
    if (isTwoHandedWeapon(selected) || isTwoHandedWeapon(firstWeapon))
      return "Un’arma a due mani non può essere abbinata a una seconda arma.";
    if (!hasDualWielder && !(isLightWeapon(selected) && isLightWeapon(firstWeapon)))
      return "Per combattere con due armi, entrambe devono essere leggere oppure serve il talento Combattente a Due Armi.";
    return "";
  }
  const equipmentRuleWarningFor = (selected: EquipmentItem) => {
    const warnings: string[] = [];
    if (
      (selected.kind === "armor" || selected.kind === "shield") &&
      !standardEquipmentProficiency(selected)
    )
      warnings.push(
        `Il personaggio non è competente con ${selected.name}. Il regolamento applica svantaggi alle prove, ai tiri salvezza e agli attacchi basati su FOR/DES e impedisce di lanciare incantesimi finché l’oggetto è indossato.`,
      );
    if (druidArmorRestricted(selected))
      warnings.push(
        "Il Druido normalmente evita le armature metalliche per un vincolo della classe; la scelta finale dipende dal DM.",
      );
    return warnings.join(" ");
  };
  const requestEquipmentToggle = (id: string, equipped: boolean) => {
    const item = character.equipmentItems.find(
      (candidate) => candidate.id === id,
    );
    if (!item || item.equipped === equipped) return;
    const conflict = equipped
      ? equipmentConflictFor(character.equipmentItems, item)
      : "";
    if (conflict) {
      requestWarning({
        title: "Combinazione non valida",
        description: conflict,
        consequences: ["Modifica prima l’equipaggiamento già indossato."],
        confirmLabel: "Chiudi",
        action: () => undefined,
      });
      return;
    }
    const ruleWarning = equipped ? equipmentRuleWarningFor(item) : "";
    const replaced =
      equipped && (item.kind === "armor" || item.kind === "shield")
        ? character.equipmentItems.find(
            (candidate) =>
              candidate.id !== id &&
              candidate.kind === item.kind &&
              candidate.equipped,
          )
        : undefined;
    const consequences = [
      ...(replaced ? [`${replaced.name} verrà spostato nello zaino.`] : []),
      item.kind === "weapon"
        ? `${item.name} ${equipped ? "comparirà" : "sarà rimosso"} dagli attacchi automatici.`
        : "La Classe Armatura verrà ricalcolata.",
      ...(item.attackBonus || item.damageBonus || item.acBonus || item.effects.length
        ? ["I bonus forniti dall’oggetto verranno ricalcolati."]
        : []),
    ];
    requestWarning({
      title: ruleWarning
        ? "Verifica regolamentare"
        : `${equipped ? "Equipaggiare" : "Rimuovere"} ${item.name}?`,
      description:
        ruleWarning || "Questa modifica aggiorna altre parti della scheda.",
      consequences,
      confirmLabel: ruleWarning
        ? "Equipaggia comunque"
        : equipped
          ? "Equipaggia"
          : "Rimuovi",
      action: () => toggleEquipmentItem(id, equipped),
    });
  };
  const requestEquipmentDelete = (id: string) => {
    const item = character.equipmentItems.find(
      (candidate) => candidate.id === id,
    );
    if (!item) return;
    requestWarning({
      title: `Eliminare ${item.name}?`,
      description: "L’oggetto verrà eliminato definitivamente dall’inventario.",
      consequences: [
        ...(item.equipped
          ? [
              item.kind === "weapon"
                ? "L’attacco collegato verrà rimosso dalla scheda."
                : "La Classe Armatura verrà ricalcolata.",
            ]
          : []),
        ...(item.attackBonus || item.damageBonus || item.acBonus || item.effects.length
          ? ["I bonus forniti dall’oggetto verranno rimossi."]
          : []),
      ],
      confirmLabel: "Elimina",
      destructive: true,
      action: () =>
        setCharacter((current) => {
          const next = characterWithEquipment(
            current,
            current.equipmentItems.filter((candidate) => candidate.id !== id),
          );
          characterRef.current = next;
          return next;
        }),
    });
  };
  const requestManualAttackDelete = (index: number) => {
    const attack = character.attacks[index];
    if (!attack) return;
    requestWarning({
      title: `Eliminare ${attack.name || "questo attacco"}?`,
      description: "L’attacco manuale verrà rimosso dalla scheda.",
      consequences: [
        "Bonus per colpire, danni e competenza salvati con questo attacco verranno eliminati.",
      ],
      confirmLabel: "Elimina attacco",
      destructive: true,
      action: () =>
        patch(
          "attacks",
          characterRef.current.attacks.filter(
            (_, candidateIndex) => candidateIndex !== index,
          ),
        ),
    });
  };
  const addEquipmentItem = (
    kind: EquipmentKind,
    mode: "descriptive" | "sheet" = kind === "item" ? "descriptive" : "sheet",
  ) => {
    runSingleCreation(`equipment-${kind}`, () => {
      const item = createEquipmentItem(kind, createEntityId("oggetto"), mode);
      if (kind !== "item") item.equipped = false;
      if (kind === "shield")
        item.proficient = currentEquipmentProficiencies().includes("scudi");
      patch("equipmentItems", [...character.equipmentItems, item]);
      setInventoryEditingItemId(item.id);
      revealInteractionTarget(`equipment-item-${item.id}`);
    });
  };
  const setBaseHitPoints = (value: number) =>
    setCharacter((c) => {
      const total = c.level + (c.secondaryClassKey ? c.secondaryLevel : 0);
      const primaryDie = classes[c.classKey]?.hitDie || 6;
      const secondaryDie = c.secondaryClassKey
        ? classes[c.secondaryClassKey]?.hitDie || primaryDie
        : primaryDie;
      const caps = [
        ...Array.from({ length: c.level }, () => primaryDie),
        ...Array.from(
          { length: c.secondaryClassKey ? c.secondaryLevel : 0 },
          () => secondaryDie,
        ),
      ];
      const target = clamp(
        Math.round(value),
        Math.max(1, total),
        caps.reduce((sum, die) => sum + die, 0),
      );
      const rolls = Array.from({ length: total }, (_, index) =>
        clamp(
          c.hpRolls[index] ??
            (index === 0 ? primaryDie : Math.floor(caps[index] / 2) + 1),
          1,
          caps[index],
        ),
      );
      let difference = target - rolls.reduce((sum, n) => sum + n, 0);
      for (
        let index = rolls.length - 1;
        index >= 0 && difference !== 0;
        index--
      ) {
        const room =
          difference > 0 ? caps[index] - rolls[index] : rolls[index] - 1;
        const change =
          Math.min(Math.abs(difference), room) * (difference > 0 ? 1 : -1);
        rolls[index] += change;
        difference -= change;
      }
      const next = {
        ...c,
        hpRolls: rolls,
        hpBase: rolls.reduce((sum, n) => sum + n, 0),
      };
      characterRef.current = next;
      return next;
    });
  const cls = classes[character.classKey];
  const secondaryCls = character.secondaryClassKey
    ? classes[character.secondaryClassKey]
    : null;
  const totalLevel =
    character.level + (secondaryCls ? character.secondaryLevel : 0);
  const race = species[character.speciesKey];
  const proficiency = profByLevel(totalLevel);
  const resolvedEffects = resolveEffectsForCharacter(character);
  const classResources = resourcesForCharacter(character);
  const finalScore = (key: AbilityKey) => resolvedEffects.scores[key];
  const abilityMod = (key: AbilityKey) => mod(finalScore(key));
  const conMod = abilityMod("con");
  const dragonBreath = ["dragonborn","draconbloodDragonborn","raveniteDragonborn"].includes(character.speciesKey) ? dragonBreathFor(totalLevel,conMod,proficiency,character.classChoices["species:dragonAncestry"]||"") : null;
  const fizbanDragonBreath=["chromaticDragonborn","metallicDragonborn","gemDragonborn"].includes(character.speciesKey)?fizbanDragonBreathFor(totalLevel,conMod,proficiency,character.classChoices["species:option:0"]||""):null;
  const rawHitPoints = character.hpRolls.reduce((sum, value) => sum + value, 0);
  const maximumRawHitPoints =
    character.level * cls.hitDie +
    (secondaryCls ? character.secondaryLevel * secondaryCls.hitDie : 0);
  const constitutionHp = conMod * totalLevel;
  const maxHp = Math.max(
    1,
    rawHitPoints + constitutionHp + resolvedEffects.maxHpBonus,
  );
  const normalizedHitPointAdjustment = () =>
    clamp(Math.round(Number(hitPointAdjustment) || 0), 0, 999);
  const applyDamage = (requestedAmount = normalizedHitPointAdjustment()) => {
    const amount = clamp(Math.round(requestedAmount), 0, 999);
    if (!amount) return;
    setCharacter((current) => {
      const absorbedByTemporary = Math.min(current.tempHp, amount);
      return {
        ...current,
        tempHp: current.tempHp - absorbedByTemporary,
        currentHp: Math.max(
          0,
          current.currentHp - (amount - absorbedByTemporary),
        ),
      };
    });
  };
  const applyHealing = (requestedAmount = normalizedHitPointAdjustment()) => {
    const amount = clamp(Math.round(requestedAmount), 0, 999);
    if (!amount) return;
    setCharacter((current) => {
      const nextCurrentHp = Math.min(
        maximumHitPointsFor(current),
        current.currentHp + amount,
      );
      return {
        ...current,
        currentHp: nextCurrentHp,
        deathSuccess: nextCurrentHp > 0 ? 0 : current.deathSuccess,
        deathFail: nextCurrentHp > 0 ? 0 : current.deathFail,
      };
    });
  };
  const classLevelFor = (key: string) =>
    (character.classKey === key ? character.level : 0) +
    (character.secondaryClassKey === key ? character.secondaryLevel : 0);
  const subclassFor = (key: string) =>
    character.classKey === key
      ? character.subclass
      : character.secondaryClassKey === key
        ? character.secondarySubclass
        : "";
  const classChoiceFor = (classKey: string, choiceKey: string) =>
    character.classChoices[
      character.classKey === classKey
        ? choiceKey
        : `${classKey}:${choiceKey}`
    ] ||
    character.classChoices[`${classKey}:${choiceKey}`] ||
    (classKey === "barbarian" && choiceKey === "totemSpirit"
      ? character.classChoices[
          character.classKey === classKey ? "totem" : "barbarian:totem"
        ]
      : "") ||
    "";
  const artificerLevel = classLevelFor("artificer");
  const barbarianLevel = classLevelFor("barbarian");
  const clericLevel = classLevelFor("cleric");
  const fighterLevel = classLevelFor("fighter");
  const monkLevel = classLevelFor("monk");
  const paladinLevel = classLevelFor("paladin");
  const rangerLevel = classLevelFor("ranger");
  const rogueLevel = classLevelFor("rogue");
  const structuredEquipmentItems = character.equipmentItems
    .filter((item) => item.mode === "sheet")
    .sort((left, right) => Number(right.equipped) - Number(left.equipped));
  const draconicSorcerer = hasDraconicResilience(character);
  const availableUnarmoredDefenseMode = unarmoredDefenseModeFor(character);
  const rageActive = barbarianLevel > 0 && character.temporaryEffects.rage;
  const rageDamage = resolvedEffects.strengthMeleeDamageBonus || 2;
  const initiative =
    abilityMod("dex") +
    resolvedEffects.initiativeBonus +
    (resolvedEffects.untrainedAbilityCheckBonuses.dex || 0);
  const baseSpeed = race.speed + resolvedEffects.speedBonus;
  const speed = baseSpeed * resolvedEffects.speedMultiplier;
  const dexDefense = abilityMod("dex");
  const equippedArmor = equippedArmorFor(character.equipmentItems);
  const equippedShield = equippedShieldFor(character.equipmentItems);
  const defenseArmor = character.speciesKey === "tortle" ? null : equippedArmor;
  const effectiveDefenseMode = effectiveDefenseModeFor(character);
  const activeArmorName = defenseArmor?.name || "Nessuna armatura";
  const activeArmorBase = defenseArmor?.armorBase || 10;
  const activeArmorDexCap = defenseArmor?.armorDexCap ?? 99;
  const armorDexBonus =
    activeArmorDexCap === 0 ? 0 : Math.min(dexDefense, activeArmorDexCap);
  const selectedDefenseBase =
    defenseArmor
      ? activeArmorBase + armorDexBonus
      : effectiveDefenseMode === "barbarian"
      ? 10 + dexDefense + abilityMod("con")
      : effectiveDefenseMode === "monk"
        ? 10 + dexDefense + abilityMod("wis")
        : effectiveDefenseMode === "draconic"
          ? 13 + dexDefense
          : effectiveDefenseMode === "unarmored"
            ? 10 + dexDefense
            : activeArmorBase + armorDexBonus;
  const selectedDefenseFormula =
    defenseArmor
      ? activeArmorBase +
        " (" +
        activeArmorName +
        ") + DES " +
        fmt(armorDexBonus)
      : effectiveDefenseMode === "barbarian"
      ? "10 + DES " + fmt(dexDefense) + " + COS " + fmt(abilityMod("con"))
      : effectiveDefenseMode === "monk"
        ? "10 + DES " + fmt(dexDefense) + " + SAG " + fmt(abilityMod("wis"))
        : effectiveDefenseMode === "draconic"
          ? "13 + DES " + fmt(dexDefense)
          : effectiveDefenseMode === "unarmored"
            ? "10 + DES " + fmt(dexDefense)
            : activeArmorBase +
              " (" +
              activeArmorName +
              ") + DES " +
              fmt(armorDexBonus);
  const speciesNaturalArmor=speciesNaturalArmorFor(character.speciesKey,dexDefense,abilityMod("con"));
  const useSpeciesNaturalArmor=Boolean(
    speciesNaturalArmor &&
      (character.speciesKey === "tortle" || !defenseArmor) &&
      speciesNaturalArmor.ac > selectedDefenseBase,
  );
  const defenseBase=useSpeciesNaturalArmor?speciesNaturalArmor!.ac:selectedDefenseBase;
  const defenseFormula=useSpeciesNaturalArmor?speciesNaturalArmor!.label:selectedDefenseFormula;
  const ac = defenseBase + resolvedEffects.armorClassBonus;
  const defenseModeLabel = useSpeciesNaturalArmor
    ? speciesNaturalArmor!.label
    : defenseArmor
    ? `${activeArmorName} equipaggiata`
    : effectiveDefenseMode === "barbarian"
      ? "Difesa senza armatura · Barbaro"
      : effectiveDefenseMode === "monk"
        ? "Difesa senza armatura · Monaco"
        : effectiveDefenseMode === "draconic"
          ? "Resilienza Draconica"
          : "Difesa base · 10 + DES";
  const unarmoredDefenseUnavailableReason = defenseArmor
    ? `Rimuovi ${activeArmorName}`
    : availableUnarmoredDefenseMode === "monk" && equippedShield
      ? `Rimuovi ${equippedShield.name}`
      : "";
  const speciesMovementModes = speciesMovementModesFor(
    character.speciesKey,
    speed,
    character.classChoices,
    equippedArmor?.category || "",
  );
  const speciesSkillNotes = speciesSkillNotesFor(
    character.speciesKey,
    character.classChoices,
  );
  const speciesSaveNotes = speciesSaveNotesFor(character.speciesKey);
  const speciesRollReminders = speciesRollRemindersFor(character.speciesKey);
  const activeEffectLabels = [
    rageActive
      ? `Ira: +${rageDamage} danni in mischia con FOR e resistenze`
      : "",
    character.temporaryEffects.bless
      ? "Benedizione: +1d4 ad attacchi e tiri salvezza"
      : "",
    character.temporaryEffects.haste
      ? "Velocità: +2 CA e velocità raddoppiata"
      : "",
    character.temporaryEffects.shieldOfFaith ? "Scudo della Fede: +2 CA" : "",
    character.temporaryEffects.concentrating ? "Concentrazione attiva" : "",
  ].filter(Boolean);
  const armorClassEffects = resolvedEffects.effects.filter(
    (effect) => effect.kind === "armor-class",
  );
  const armorClassEffectFormula = armorClassEffects
    .map((effect) => ` + ${effect.source} ${effect.amount}`)
    .join("");
  const fullDefenseFormula = defenseFormula + armorClassEffectFormula;
  const auditedClassEntries = [
    {
      key: character.classKey,
      level: character.level,
      subclass: character.subclass,
    },
    ...(secondaryCls
      ? [
          {
            key: character.secondaryClassKey,
            level: character.secondaryLevel,
            subclass: character.secondarySubclass,
          },
        ]
      : []),
  ];
  const bestExtraAttack = {
    count: attacksPerActionFor(auditedClassEntries),
    source: "progressione di classe",
  };
  const monkMartialDie = monkMartialDieFor(monkLevel);
  const equipmentAttacks: Attack[] = character.equipmentItems
    .filter((item) => item.kind === "weapon" && item.equipped)
    .map((item) => ({
      id: item.id,
      name: item.name,
      ability: item.ability,
      proficient: standardEquipmentProficiency(item),
      damage: item.damage,
      type: item.damageType,
      range: item.range,
      baseDamage: item.damage,
    }));
  const equipmentKindLabel = (item: EquipmentItem) =>
    item.kind === "weapon"
      ? "Arma"
      : item.kind === "armor"
        ? "Armatura"
        : item.kind === "shield"
          ? "Scudo"
          : "Oggetto";
  const equipmentConsultationSummary = (item: EquipmentItem) => {
    if (item.kind === "weapon") {
      const attackBonus =
        abilityMod(item.ability) +
        (standardEquipmentProficiency(item) ? proficiency : 0) +
        (item.equipped
          ? resolvedEffects.attackBonuses[item.id] || 0
          : item.attackBonus);
      const damageBonus =
        abilityMod(item.ability) +
        (item.equipped
          ? resolvedEffects.damageBonuses[item.id] || 0
          : item.damageBonus);
      return `${fmt(attackBonus)} · ${item.damage}${fmt(damageBonus)} ${item.damageType}${item.range ? ` · ${item.range}` : ""}`;
    }
    if (item.kind === "armor")
      return `CA base ${item.armorBase}${item.magicBonus ? ` + ${item.magicBonus}` : ""} · DES ${item.armorDexCap === 99 ? "senza limite" : `max +${item.armorDexCap}`}`;
    if (item.kind === "shield")
      return `+${item.acBonus} CA${item.magicBonus ? ` · bonus magico +${item.magicBonus}` : ""}`;
    return item.description || "Oggetto con effetti sulla scheda";
  };
  const allAttacks = [...equipmentAttacks, ...character.attacks];
  const activeExtraDamageFor = (attackId?: string) => {
    const item = character.equipmentItems.find(
      (candidate) => candidate.id === attackId,
    );
    if (!item || !equipmentItemEffectsActive(item)) return [];
    return item.extraDamage.filter(
      (entry) => entry.activation !== "active" || entry.active,
    );
  };
  const structuredEquipmentText = character.equipmentItems
    .map(
      (item) =>
        `${item.quantity > 1 ? `${item.quantity}× ` : ""}${item.name}${
          item.description ? ` — ${item.description}` : ""
        }${item.equipped && item.mode === "sheet" ? " (equipaggiato)" : ""}`,
    )
    .join(", ");
  const attackBaseDamage = (attack: Attack) =>
    attack.baseDamage &&
    attack.name.toLocaleLowerCase("it") === "colpo senz'armi" &&
    monkLevel > 0
      ? monkMartialDie
      : attack.baseDamage;
  const automaticAttackNotes: {
    name: string;
    value: string;
    detail: string;
  }[] = [];
  const speciesNaturalAttack=speciesNaturalAttackFor(character.speciesKey);
  if(speciesNaturalAttack){const modifier=abilityMod(speciesNaturalAttack.ability);automaticAttackNotes.push({name:speciesNaturalAttack.name,value:`${fmt(modifier+proficiency)} · ${speciesNaturalAttack.damage}${fmt(modifier)} ${speciesNaturalAttack.type}`,detail:`Attacco naturale della specie · ${abilities.find(item=>item.key===speciesNaturalAttack.ability)?.short}.`});}
  if(dragonBreath) automaticAttackNotes.push({name:dragonBreath.name,value:`${dragonBreath.damage} ${dragonBreath.damageType} · CD ${dragonBreath.dc}`,detail:`${dragonBreath.area} · TS ${dragonBreath.save}; metà danni se superato. Recupero con riposo breve o lungo.`});
  if(fizbanDragonBreath) automaticAttackNotes.push({name:fizbanDragonBreath.name,value:`${fizbanDragonBreath.damage} ${fizbanDragonBreath.damageType} · CD ${fizbanDragonBreath.dc}`,detail:`${fizbanDragonBreath.area} · TS ${fizbanDragonBreath.save}; sostituisce un attacco, metà danni se superato. Usi pari alla competenza per riposo lungo.`});
  if(character.speciesKey==="simicHybrid"&&character.classChoices["species:option:1"]==="Grappling Appendages"){const modifier=abilityMod("str");automaticAttackNotes.push({name:"Appendici da Lotta",value:`${fmt(modifier+proficiency)} · 1d6${fmt(modifier)} contundenti`,detail:"Attacco naturale; dopo un colpo puoi tentare una lotta come azione bonus."});}
  if(character.speciesKey==="simicHybrid"&&character.classChoices["species:option:1"]==="Acid Spit")automaticAttackNotes.push({name:"Sputo Acido",value:`${scaledValue(totalLevel,[{level:11,value:"3d10"},{level:17,value:"4d10"}],"2d10")} acido · CD ${8+conMod+proficiency}`,detail:"Bersaglio entro 9 m · TS DES; usi pari al modificatore di COS (minimo 1), recupero lungo."});
  if (bestExtraAttack.count > 1)
    automaticAttackNotes.push({
      name: "Attacco Extra",
      value: `${bestExtraAttack.count} attacchi`,
      detail: `Con l’azione Attaccare · ${bestExtraAttack.source}. In multiclasse le fonti non si sommano.`,
    });
  if (rogueLevel > 0)
    automaticAttackNotes.push({
      name: "Attacco Furtivo",
      value: `+${Math.ceil(rogueLevel / 2)}d6`,
      detail:
        "Una volta per turno con arma accurata o a distanza, quando sono soddisfatti i requisiti.",
    });
  if (monkLevel > 0) {
    automaticAttackNotes.push({
      name: "Arti Marziali",
      value: monkMartialDie,
      detail:
        "Dado del colpo senz’armi; dopo l’azione Attaccare puoi effettuare un colpo senz’armi come azione bonus.",
    });
    if (monkLevel >= 2)
      automaticAttackNotes.push({
        name: "Raffica di Colpi",
        value: "2 colpi",
        detail: "Azione bonus dopo Attaccare, spendendo 1 punto ki.",
      });
  }
  if (paladinLevel >= 2)
    automaticAttackNotes.push({
      name: "Punizione Divina",
      value: "+2d8",
      detail:
        "Dopo un colpo in mischia, spendendo uno slot di 1°; +1d8 per livello superiore dello slot.",
    });
  if (paladinLevel >= 11)
    automaticAttackNotes.push({
      name: "Punizione Divina Migliorata",
      value: "+1d8",
      detail: "Danni radiosi automatici su ogni colpo con arma da mischia.",
    });
  if (barbarianLevel >= 9)
    automaticAttackNotes.push({
      name: "Critico Brutale",
      value: `+${scaledValue(
        barbarianLevel,
        [
          { level: 13, value: 2 },
          { level: 17, value: 3 },
        ],
        1,
      )} dado arma`,
      detail: "Aggiunto ai danni quando realizzi un colpo critico in mischia.",
    });
  if (fighterLevel >= 2)
    automaticAttackNotes.push({
      name: "Azione Impetuosa",
      value: "1 azione",
      detail:
        "Può essere usata per effettuare un’altra azione Attaccare; si recupera con un riposo breve o lungo.",
    });
  if (fighterLevel >= 3 && subclassFor("fighter") === "Campione")
    automaticAttackNotes.push({
      name: "Critico migliorato",
      value: fighterLevel >= 15 ? "18–20" : "19–20",
      detail: "Intervallo di critico degli attacchi con arma.",
    });
  if (
    barbarianLevel >= 3 &&
    subclassFor("barbarian") === "Cammino del Berserker"
  )
    automaticAttackNotes.push({
      name: "Frenesia",
      value: "1 attacco",
      detail: "Attacco in mischia come azione bonus durante l’ira frenetica.",
    });
  if (clericLevel >= 1 && subclassFor("cleric") === "Dominio della Guerra")
    automaticAttackNotes.push({
      name: "Sacerdote di Guerra",
      value: "1 attacco",
      detail: `Azione bonus dopo Attaccare · ${Math.max(1, abilityMod("wis"))} usi per riposo lungo.`,
    });
  if (rangerLevel >= 3 && subclassFor("ranger") === "Cacciatore delle Tenebre")
    automaticAttackNotes.push({
      name: "Ambuscata Terrificante",
      value: "1 attacco",
      detail:
        "Attacco aggiuntivo nella prima azione Attaccare del primo turno, con danni extra 1d8 se colpisce.",
    });
  if (rangerLevel >= 3 && subclassFor("ranger") === "Cacciatore") {
    const prey = classChoiceFor("ranger", "huntersPrey");
    if (prey === "Assassino di Colossi")
      automaticAttackNotes.push({
        name: prey,
        value: "+1d8",
        detail:
          "Una volta per turno quando colpisci una creatura già sotto il massimo dei PF.",
      });
    if (prey === "Sterminatore di Giganti")
      automaticAttackNotes.push({
        name: prey,
        value: "1 attacco",
        detail:
          "Reazione contro una creatura Grande o più grande entro 1,5 m che ti attacca.",
      });
    if (prey === "Devastatore dell'Orda")
      automaticAttackNotes.push({
        name: prey,
        value: "1 attacco",
        detail:
          "Una volta per turno contro una seconda creatura entro 1,5 m dal bersaglio originale.",
      });
    const multiattack = classChoiceFor("ranger", "hunterMultiattack");
    if (multiattack)
      automaticAttackNotes.push({
        name: `Multiattacco · ${multiattack}`,
        value: multiattack === "Raffica" ? "attacchi a distanza" : "attacchi in mischia",
        detail:
          multiattack === "Raffica"
            ? "Un attacco a distanza contro ogni creatura entro 3 m da un punto nella gittata."
            : "Un attacco in mischia contro ogni creatura entro 1,5 m.",
      });
  }
  if (rangerLevel >= 11 && subclassFor("ranger") === "Signore delle Bestie")
    automaticAttackNotes.push({
      name: "Furia Bestiale",
      value: "2 attacchi",
      detail:
        "La bestia compagna attacca due volte quando le ordini di usare l’azione Attaccare.",
    });
  if (rangerLevel >= 20 && classChoiceFor("ranger", "favoredEnemy"))
    automaticAttackNotes.push({
      name: "Sterminatore di Nemici",
      value: fmt(abilityMod("wis")),
      detail:
        "Una volta per turno aggiungi SAG a un tiro per colpire o ai danni contro un Nemico Prescelto.",
    });
  if (rogueLevel >= 3 && subclassFor("rogue") === "Assassino")
    automaticAttackNotes.push({
      name: "Assassinare",
      value: "Vantaggio / critico",
      detail:
        "Vantaggio contro chi non ha ancora agito; contro una creatura sorpresa, ogni colpo è critico.",
    });
  const classEntries = useMemo(
    () => [
      {
        key: character.classKey,
        level: character.level,
        subclass: character.subclass,
        data: cls,
      },
      ...(secondaryCls
        ? [
            {
              key: character.secondaryClassKey,
              level: character.secondaryLevel,
              subclass: character.secondarySubclass,
              data: secondaryCls,
            },
          ]
        : []),
    ],
    [
      character.classKey,
      character.level,
      character.subclass,
      character.secondaryClassKey,
      character.secondaryLevel,
      character.secondarySubclass,
      cls,
      secondaryCls,
    ],
  );
  const automaticSubclassSpells = useMemo(
    () => subclassSpellGrantsFor(classEntries),
    [classEntries],
  );
  const automaticSpeciesSpells = useMemo(
    () => speciesSpellGrantsFor(character.speciesKey,totalLevel,character.classChoices).map(spell=>({...spell,source:race.name})),
    [character.speciesKey,character.classChoices,totalLevel,race.name],
  );
  const automaticFeatSpells = useMemo(
    () => featSpellGrantsFor(character.feats, character.classChoices),
    [character.feats, character.classChoices],
  );
  const automaticClassChoiceSpells = useMemo(() => {
    const selected: { name: string; level: number; source: string }[] = [];
    const choice = (classKey: string, choiceKey: string) =>
      character.classChoices[
        character.classKey === classKey
          ? choiceKey
          : `${classKey}:${choiceKey}`
      ] ||
      character.classChoices[`${classKey}:${choiceKey}`] ||
      "";
    const add = (value: string, source: string) => {
      for (const name of value.split(/\s*\|\s*/).filter(Boolean))
        selected.push({
          name,
          level: spells.find((spell) => spell.name === name)?.level || 0,
          source,
        });
    };
    add(choice("bard", "magicalSecrets"), "Segreti Magici");
    add(
      choice("bard", "additionalMagicalSecrets"),
      "Segreti Magici Aggiuntivi",
    );
    add(choice("cleric", "natureCantrip"), "Accolito della Natura");
    for (const level of [6, 7, 8, 9])
      add(
        choice("warlock", `mysticArcanum${level}`),
        `Arcanum Mistico di ${level}°`,
      );
    return selected;
  }, [character.classChoices, character.classKey, spells]);
  const automaticGrantedSpells = useMemo(
    () => [...new Map([...automaticSubclassSpells,...automaticSpeciesSpells,...automaticFeatSpells,...automaticClassChoiceSpells].map(spell=>[spell.name,spell])).values()],
    [automaticSubclassSpells,automaticSpeciesSpells,automaticFeatSpells,automaticClassChoiceSpells],
  );
  const automaticSpellNames = useMemo(
    () => new Set(automaticGrantedSpells.map((spell) => spell.name)),
    [automaticGrantedSpells],
  );
  const speciesSpellAbility=automaticSpeciesSpells[0]?.ability;
  const speciesSpellSave=speciesSpellAbility?8+proficiency+abilityMod(speciesSpellAbility)+resolvedEffects.spellSaveDcBonus:0;
  const speciesSpellAttack=speciesSpellAbility?proficiency+abilityMod(speciesSpellAbility)+resolvedEffects.spellAttackBonus:0;
  const subclassRuleSummaries = subclassRuleSummariesFor(
    classEntries,
    proficiency,
  );
  const druidEntry = classEntries.find((entry) => entry.key === "druid");
  const druidLevel = druidEntry?.level || 0;
  const druidSubclass =
    character.classKey === "druid"
      ? character.subclass
      : character.secondaryClassKey === "druid"
        ? character.secondarySubclass
        : "";
  const moonDruid = druidSubclass === "Circolo della Luna";
  const ritualFamiliar =
    character.feats.includes("Incantatore Rituale") &&
    parseFeatChoice(
      character.classChoices[featChoiceKey("Incantatore Rituale", "rituals")],
    ).some((name) => canonicalSpellName(name) === "Trovare Famiglio");
  const knowsFindFamiliar =
    ritualFamiliar ||
    [...character.prepared, ...automaticSpellNames].some(
      (name) => canonicalSpellName(name) === "Trovare Famiglio",
    );
  const chainPact =
    classLevelFor("warlock") >= 3 &&
    classChoiceFor("warlock", "pactBoon") === "Patto della Catena";
  const mascotFamiliar = character.feats.includes("Strixhaven Mascot");
  const homunculusCompanion =
    classLevelFor("artificer") >= 2 &&
    classChoiceFor("artificer", "infusions")
      .split(/\s*\|\s*/)
      .includes("Homunculus Servant");
  const beastMasterCompanion =
    rangerLevel >= 3 && subclassFor("ranger") === "Signore delle Bestie";
  const drakeCompanion =
    rangerLevel >= 3 && subclassFor("ranger") === "Custode dei Draghi";
  const steelDefenderCompanion =
    artificerLevel >= 3 && subclassFor("artificer") === "Fabbro da Battaglia";
  const wildfireCompanion =
    druidLevel >= 2 && druidSubclass === "Circolo dell'Incendio";
  const creatureAccess: Record<
    CreatureKind,
    { allowed: boolean; source: string }
  > = {
    "Forma selvatica": {
      allowed: druidLevel >= 2,
      source: druidLevel >= 2 ? `Druido ${druidLevel}` : "",
    },
    Famiglio: {
      allowed: knowsFindFamiliar || chainPact || mascotFamiliar,
      source: chainPact
        ? "Patto della Catena"
        : mascotFamiliar
          ? "Strixhaven Mascot"
          : knowsFindFamiliar
            ? "Trovare Famiglio"
            : "",
    },
    "Compagno animale": {
      allowed:
        beastMasterCompanion ||
        drakeCompanion ||
        steelDefenderCompanion ||
        wildfireCompanion ||
        homunculusCompanion,
      source: beastMasterCompanion
        ? "Signore delle Bestie"
        : drakeCompanion
          ? "Custode dei Draghi"
          : steelDefenderCompanion
            ? "Fabbro da Battaglia"
            : wildfireCompanion
              ? "Circolo dell'Incendio"
              : homunculusCompanion
                ? "Homunculus Servant"
                : "",
    },
  };
  const availableCreatureKinds = (
    ["Forma selvatica", "Famiglio", "Compagno animale"] as CreatureKind[]
  ).filter((kind) => creatureAccess[kind].allowed);
  const creatureKindLabel = (kind: CreatureKind) =>
    kind === "Compagno animale" ? "Compagno" : kind;
  const hasCreatureAccess = availableCreatureKinds.length > 0;
  const sheetSwipeStart = useRef<{
    x: number;
    y: number;
    startedAt: number;
    blocked: boolean;
  } | null>(null);
  const swipeTabs = hasCreatureAccess
    ? ["sheet", "combat", "spells", "features", "inventory", "companions"]
    : ["sheet", "combat", "spells", "features", "inventory"];
  const touchStartsInHorizontalScroller = (target: EventTarget | null) => {
    let element = target instanceof HTMLElement ? target : null;
    while (element && !element.classList.contains("app-shell")) {
      const style = window.getComputedStyle(element);
      const canScrollHorizontally =
        element.scrollWidth > element.clientWidth + 2 &&
        ["auto", "scroll"].includes(style.overflowX);
      if (canScrollHorizontally) return true;
      element = element.parentElement;
    }
    return false;
  };
  const handleSheetSwipeStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    const supportsSheetSwipe =
      window.innerWidth <= 1366 &&
      window.matchMedia("(pointer: coarse)").matches &&
      swipeTabs.includes(activeTab);
    sheetSwipeStart.current = {
      x: touch.clientX,
      y: touch.clientY,
      startedAt: Date.now(),
      blocked:
        !supportsSheetSwipe ||
        touchStartsInHorizontalScroller(event.target),
    };
  };
  const handleSheetSwipeEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = sheetSwipeStart.current;
    sheetSwipeStart.current = null;
    if (!start || start.blocked) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (
      Date.now() - start.startedAt > 900 ||
      Math.abs(deltaX) < 64 ||
      Math.abs(deltaX) < Math.abs(deltaY) * 1.35
    ) {
      return;
    }
    const currentIndex = swipeTabs.indexOf(activeTab);
    const nextIndex = currentIndex + (deltaX < 0 ? 1 : -1);
    const nextTab = swipeTabs[nextIndex];
    if (!nextTab) return;
    setActiveTab(nextTab);
    window.requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>(`.main-tabs [data-state="active"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };
  const visibleCompanions = character.companions.filter(
    (item) => creatureAccess[item.kind].allowed,
  );
  const wildShapeMaxCr =
    druidLevel < 2
      ? 0
      : moonDruid
        ? Math.max(1, Math.floor(druidLevel / 3))
        : scaledValue(
            druidLevel,
            [
              { level: 4, value: 0.5 },
              { level: 8, value: 1 },
            ],
            0.25,
          );
  const catalogCompanions = creatureCatalog
    .filter((template) => template.kinds.includes(newCompanionKind))
    .filter((template) => {
      if (!creatureAccess[newCompanionKind].allowed) return false;
      if (newCompanionKind !== "Forma selvatica" || !druidLevel) return true;
      return (
        crNumber(template.cr) <= wildShapeMaxCr &&
        (!template.swim || druidLevel >= 4) &&
        (!template.fly || druidLevel >= 8)
      );
    });
  const selectedCompanion =
    visibleCompanions.find((item) => item.id === selectedCompanionId) ||
    visibleCompanions[0] ||
    null;
  const activeWildShape =
    visibleCompanions.find(
      (item) => item.kind === "Forma selvatica" && item.active,
    ) || null;
  const selectedWildShape =
    visibleCompanions.find(
      (item) =>
        item.id === selectedCompanionId && item.kind === "Forma selvatica",
    ) ||
    activeWildShape ||
    visibleCompanions.find((item) => item.kind === "Forma selvatica") ||
    null;
  const temporaryAcBonus =
    (character.temporaryEffects.haste ? 2 : 0) +
    (character.temporaryEffects.shieldOfFaith ? 2 : 0);
  const wildShapeDefenseFor = (item: Companion) => {
    const dex = mod(item.abilities.dex);
    const formAc = Number.parseInt(item.ac, 10) || 10 + dex;
    const options = [
      {
        value: formAc,
        label: `CA della forma ${formAc}`,
      },
    ];
    if (barbarianLevel > 0)
      options.push({
        value: 10 + dex + mod(item.abilities.con),
        label: `Difesa senza armatura (Barbaro): 10 + DES ${fmt(dex)} + COS ${fmt(mod(item.abilities.con))}`,
      });
    if (monkLevel > 0)
      options.push({
        value: 10 + dex + abilityMod("wis"),
        label: `Difesa senza armatura (Monaco): 10 + DES ${fmt(dex)} + SAG ${fmt(abilityMod("wis"))}`,
      });
    if (draconicSorcerer)
      options.push({
        value: 13 + dex,
        label: `Resilienza Draconica: 13 + DES ${fmt(dex)}`,
      });
    const best = options.reduce(
      (winner, option) => (option.value > winner.value ? option : winner),
      options[0],
    );
    const effects = [
      character.temporaryEffects.haste ? "Velocità +2" : "",
      character.temporaryEffects.shieldOfFaith ? "Scudo della Fede +2" : "",
    ].filter(Boolean);
    return {
      ac: best.value + temporaryAcBonus,
      formula: best.label + (effects.length ? ` + ${effects.join(" + ")}` : ""),
    };
  };
  const wildShapeClassFeatures = [
    ...(barbarianLevel > 0
      ? [
          `Difesa senza armatura: usa la CA migliore tra quella della forma e 10 + DES della forma + COS della forma.`,
          ...(rageActive
            ? [
                `Ira attiva: +${rageDamage} danni agli attacchi in mischia basati su FOR e resistenze previste dall’Ira.`,
              ]
            : []),
          ...(barbarianLevel >= 2
            ? [
                "Attacco Irruento e Percezione del Pericolo restano disponibili quando i requisiti sono soddisfatti.",
              ]
            : []),
          ...(barbarianLevel >= 5
            ? [
                "Attacco Extra e Movimento Veloce restano disponibili quando applicabili.",
              ]
            : []),
        ]
      : []),
    ...(monkLevel > 0
      ? [
          "Difesa senza armatura: usa la CA migliore tra quella della forma e 10 + DES della forma + SAG del personaggio.",
          ...(monkLevel >= 2
            ? [
                "Movimento senza armatura resta disponibile finché la forma non indossa armatura né usa uno scudo.",
              ]
            : []),
          ...(monkLevel >= 7
            ? ["Elusione resta disponibile in forma selvatica."]
            : []),
        ]
      : []),
    ...(draconicSorcerer
      ? [
          "Resilienza Draconica: confronta anche 13 + DES della forma con le altre formule di CA.",
        ]
      : []),
    ...(fighterLevel > 0
      ? [
          "Recuperare Energie resta disponibile in forma selvatica.",
          ...(fighterLevel >= 2
            ? ["Azione Impetuosa resta disponibile in forma selvatica."]
            : []),
          ...(fighterLevel >= 5
            ? [
                "Attacco Extra resta disponibile quando effettui l’azione Attaccare.",
              ]
            : []),
        ]
      : []),
  ];
  const companionCombatStatsFor = (item: Companion) => {
    const baseAc = Number.parseInt(item.ac, 10) || 0;
    const baseHp = Number.parseInt(item.hp, 10) || 0;
    if (item.kind === "Forma selvatica") {
      const defense = wildShapeDefenseFor(item);
      return { ac: defense.ac, hp: baseHp, formula: defense.formula };
    }
    if (item.kind === "Compagno animale" && beastMasterCompanion)
      return {
        ac: baseAc ? baseAc + proficiency : 0,
        hp: Math.max(baseHp, rangerLevel * 4),
        formula: baseAc
          ? `CA base ${baseAc} + competenza ${fmt(proficiency)}`
          : "",
      };
    return { ac: baseAc, hp: baseHp, formula: "" };
  };
  const companionClassFeaturesFor = (item: Companion) => {
    if (item.kind === "Forma selvatica") return wildShapeClassFeatures;
    if (item.kind === "Famiglio")
      return [
        chainPact
          ? "Patto della Catena: quando effettui l’azione Attaccare puoi rinunciare a uno dei tuoi attacchi per permettere al famiglio di attaccare con la sua reazione."
          : "Il famiglio non può attaccare normalmente, ma può compiere le altre azioni consentite da Trovare Famiglio.",
      ];
    if (item.kind === "Compagno animale" && beastMasterCompanion)
      return [
        `Compagno del Ranger: +${proficiency} a CA, tiri per colpire, danni, tiri salvezza e abilità in cui la bestia è competente.`,
        `PF massimi: il maggiore tra la scheda della bestia e quattro volte il livello da Ranger (${rangerLevel * 4}).`,
        ...(rangerLevel >= 7
          ? ["Addestramento Eccezionale: la bestia può Scattare, Disimpegnarsi o Aiutare come azione bonus quando non attacca."]
          : []),
        ...(rangerLevel >= 11
          ? ["Furia Bestiale: la bestia effettua due attacchi quando le ordini di usare l’azione Attaccare."]
          : []),
        ...(rangerLevel >= 15
          ? ["Condividere Incantesimi: gli incantesimi lanciati su di te possono influenzare anche la bestia vicina."]
          : []),
      ];
    return creatureAccess[item.kind].source
      ? [`Accesso concesso da: ${creatureAccess[item.kind].source}. Usa la scheda prevista dalla capacità.`]
      : [];
  };
  const selectedCompanionCombatStats = selectedCompanion
    ? companionCombatStatsFor(selectedCompanion)
    : null;
  const selectedCompanionClassFeatures = selectedCompanion
    ? companionClassFeaturesFor(selectedCompanion)
    : [];
  const activeWildShapeDefense = activeWildShape
    ? wildShapeDefenseFor(activeWildShape)
    : null;
  const displayedAc = activeWildShapeDefense?.ac ?? ac;
  const displayedDefenseFormula =
    activeWildShapeDefense?.formula || fullDefenseFormula;
  const armorClassFactors = activeWildShapeDefense
    ? [
        {
          label: activeWildShape?.name || "Forma selvatica",
          value: activeWildShapeDefense.formula,
        },
      ]
    : [
        ...(useSpeciesNaturalArmor
          ? [{ label: "Armatura naturale", value: defenseFormula }]
          : equippedArmor
            ? [
                { label: activeArmorName, value: String(activeArmorBase) },
                { label: "Destrezza", value: fmt(armorDexBonus) },
              ]
            : effectiveDefenseMode === "barbarian"
              ? [
                  { label: "Base", value: "10" },
                  { label: "Destrezza", value: fmt(dexDefense) },
                  { label: "Costituzione", value: fmt(abilityMod("con")) },
                ]
              : effectiveDefenseMode === "monk"
                ? [
                    { label: "Base", value: "10" },
                    { label: "Destrezza", value: fmt(dexDefense) },
                    { label: "Saggezza", value: fmt(abilityMod("wis")) },
                  ]
                : effectiveDefenseMode === "draconic"
                  ? [
                      { label: "Resilienza Draconica", value: "13" },
                      { label: "Destrezza", value: fmt(dexDefense) },
                    ]
                  : [
                      { label: "Base", value: "10" },
                      { label: "Destrezza", value: fmt(dexDefense) },
                    ]),
        ...armorClassEffects.map((effect) => ({
          label: effect.source,
          value: fmt(effect.amount),
        })),
      ];
  const wildShapeAttackBonus = (item: Companion) =>
    item.actions.match(/([+-]\d+)\s*(?:al tiro per colpire|,)/i)?.[1] || "—";
  const casterEntries = useMemo(
    () =>
      classEntries.filter(
        (entry) => hasSpellcastingFor(entry.key, entry.level, entry.subclass),
      ),
    [classEntries],
  );
  const spellLevelFor = (key: string, level: number, subclass = "") =>
    slotsFor(key, level, subclass).reduce((m, n, i) => (n > 0 ? i + 1 : m), 0);
  const spellStats = casterEntries.map((entry) => {
    const castingAbility = castingAbilityFor(entry.key, entry.subclass);
    const bonus = abilityMod(castingAbility);
    return {
      ...entry,
      save: 8 + proficiency + bonus + resolvedEffects.spellSaveDcBonus,
      attack: proficiency + bonus + resolvedEffects.spellAttackBonus,
      ability: abilityShortByKey.get(castingAbility) || "",
    };
  });
  const slotBundle = multiclassSlots(
    character.classKey,
    character.level,
    character.secondaryClassKey,
    character.secondaryLevel,
    character.subclass,
    character.secondarySubclass,
  );
  const slots = slotBundle.standard;
  const pactSlots = slotBundle.pact;
  const maxSpellLevel = Math.max(
    0,
    ...casterEntries.map((entry) =>
      spellLevelFor(entry.key, entry.level, entry.subclass),
    ),
  );
  const spellByName = useMemo(
    () => new Map(spells.map((spell) => [spell.name, spell])),
    [spells],
  );
  const spellSelectionRules = casterEntries
    .map((entry) =>
      getSpellSelectionRule(
        entry.key,
        entry.level,
        abilityMod(castingAbilityFor(entry.key, entry.subclass)),
        entry.subclass,
      ),
    )
    .filter((rule): rule is SpellSelectionRule => Boolean(rule));
  const spellSources = useMemo(
    () =>
      [...new Set(spells.map((spell) => spell.source || "Manuale base"))].sort(
        (a, b) => a.localeCompare(b, "it"),
      ),
    [spells],
  );
  const spellClassSources = useMemo(
    () =>
      casterEntries.map((entry) => ({
        key: entry.key,
        listKey: spellListClassFor(entry.key, entry.subclass),
        label: `${entry.data.name}${casterTypeFor(entry.key, entry.subclass) === "pact" ? " · Pact Magic" : ""}`,
        pact: casterTypeFor(entry.key, entry.subclass) === "pact",
        maxSpellLevel: spellLevelFor(entry.key, entry.level, entry.subclass),
      })),
    [casterEntries],
  );
  const spellClassFilterIsValid =
    spellClassFilter === "all" ||
    (spellClassFilter === "pact"
      ? spellClassSources.some((source) => source.pact)
      : spellClassSources.some((source) => source.key === spellClassFilter));
  const activeSpellClassFilter = spellClassFilterIsValid
    ? spellClassFilter
    : "all";
  const classSpells = useMemo(
    () =>
      spells
        .filter(
          (spell) =>
            automaticSpellNames.has(spell.name) ||
            classEntries.some(
              (entry) =>
                hasSpellcastingFor(entry.key, entry.level, entry.subclass) &&
                spell.classes.includes(
                  spellListClassFor(entry.key, entry.subclass),
                ) &&
                spell.level <=
                  spellLevelFor(entry.key, entry.level, entry.subclass),
            ),
        )
        .filter(
          (spell) => spellLevel === "all" || spell.level === Number(spellLevel),
        )
        .filter(
          (spell) =>
            spellSource === "all" ||
            (spell.source || "Manuale base") === spellSource,
        )
        .filter((spell) => {
          if (activeSpellClassFilter === "all") return true;
          const sources = spellClassSources.filter((source) =>
            spell.classes.includes(source.listKey),
          );
          return activeSpellClassFilter === "pact"
            ? sources.some((source) => source.pact)
            : sources.some((source) => source.key === activeSpellClassFilter);
        })
        .filter((spell) =>
          spell.name.toLowerCase().includes(deferredSpellSearch.toLowerCase()),
        ),
    [
      spells,
      classEntries,
      automaticSpellNames,
      spellLevel,
      spellSource,
      activeSpellClassFilter,
      spellClassSources,
      deferredSpellSearch,
    ],
  );
  const visibleClassSpells = useMemo(
    () => classSpells.slice(0, visibleSpellCount),
    [classSpells, visibleSpellCount],
  );
  const availableFeatures = useMemo(
    () => cls.features.filter((feature) => feature.level <= character.level),
    [cls, character.level],
  );
  const availableSubclassFeatures = useMemo(
    () =>
      (subclassFeatures[character.subclass] || []).filter(
        (feature) => feature.level <= character.level,
      ),
    [character.subclass, character.level],
  );
  const secondaryFeatures = useMemo(
    () =>
      secondaryCls
        ? secondaryCls.features.filter(
            (feature) => feature.level <= character.secondaryLevel,
          )
        : [],
    [secondaryCls, character.secondaryLevel],
  );
  const secondarySubclassFeatures = useMemo(
    () =>
      secondaryCls
        ? (subclassFeatures[character.secondarySubclass] || []).filter(
            (feature) => feature.level <= character.secondaryLevel,
          )
        : [],
    [secondaryCls, character.secondarySubclass, character.secondaryLevel],
  );
  const classLabel = secondaryCls
    ? `${cls.name} ${character.level} / ${secondaryCls.name} ${character.secondaryLevel}`
    : `${cls.name} ${character.level}`;
  const activeSpellListKeySet = useMemo(
    () =>
      new Set(
        casterEntries.map((entry) =>
          spellListClassFor(entry.key, entry.subclass),
        ),
      ),
    [casterEntries],
  );
  const automaticProficiencies = [
    ...new Set(
      [
        classProficiencies[character.classKey],
        ...(secondaryCls
          ? [multiclassProficiencies[character.secondaryClassKey]]
          : []),
        ...subclassProficienciesFor(classEntries),
        ...speciesProficienciesFor(character.speciesKey,character.classChoices),
        ...featProficienciesFor(character.feats, character.classChoices),
        ...backgroundProficienciesFor(character.background, character.classChoices),
        classChoiceFor("artificer", "artisanTools"),
        classChoiceFor("fighter", "battleMasterTools"),
        ...classChoiceFor("bard", "instruments").split(/\s*\|\s*/).filter(Boolean),
      ].filter(Boolean),
    ),
  ].join(" ");
  const featLanguages = useMemo(
    () => featLanguagesFor(character.feats, character.classChoices),
    [character.feats, character.classChoices],
  );
  const classChoiceLanguages = [
    classChoiceFor("ranger", "favoredEnemyLanguage"),
    classChoiceFor("cleric", "knowledgeLanguages"),
    classChoiceFor("sorcerer", "draconicAncestry") ? "Draconico" : "",
  ].filter(Boolean);
  const suggestedSkills = useMemo(
    () =>
      new Set([
        ...(classSkillOptions[character.classKey] || []),
        ...(secondaryCls &&
        multiclassSkillClasses.has(character.secondaryClassKey)
          ? classSkillOptions[character.secondaryClassKey] || []
          : []),
      ]),
    [character.classKey, character.secondaryClassKey, secondaryCls],
  );
  const maximumSelectedClassSkills =
    cls.skillChoices +
    (secondaryCls && multiclassSkillClasses.has(character.secondaryClassKey)
      ? 1
      : 0);
  const classProgressions = classEntries.map((entry) => ({
    entry,
    metrics: classProgressionMetrics(entry),
  }));
  const meetsClassRequirement = (key: string) => {
    const req = multiclassRequirements[key];
    return (
      (!req.all || req.all.every((a) => finalScore(a) >= 13)) &&
      (!req.oneOf || req.oneOf.some((a) => finalScore(a) >= 13))
    );
  };
  const effectiveSkillRank = (key: SkillKey) =>
    Math.max(
      character.skillRanks[key] || 0,
      resolvedEffects.minimumSkillRanks[key] || 0,
    ) as 0 | 1 | 2;
  const skillBonus = (key: SkillKey) => {
    const sk = skillByKey.get(key)!;
    const rank = effectiveSkillRank(key);
    return (
      abilityMod(sk.ability) +
      proficiency * rank +
      (rank === 0
        ? resolvedEffects.untrainedAbilityCheckBonuses[sk.ability] || 0
        : 0)
    );
  };
  const passivePerception =
    10 +
    skillBonus("perception") +
    (resolvedEffects.passiveSkillBonuses.perception || 0);
  const savingThrowProficient = (key: AbilityKey) =>
    cls.saves.includes(key) ||
    resolvedEffects.savingThrowProficiencies.has(key);
  const savingThrowBonus = (key: AbilityKey) =>
    abilityMod(key) +
    (savingThrowProficient(key) ? proficiency : 0) +
    (resolvedEffects.savingThrowBonuses[key] || 0);
  const attackRollEffect = resolvedEffects.attackRollDice
    .map((die) => ` +${die}`)
    .join("");
  const savingThrowEffect = resolvedEffects.savingThrowDice
    .map((die) => ` +${die}`)
    .join("");
  const savedVersion = useMemo(
    () => savedCharacters.find((item) => item.id === characterId),
    [savedCharacters, characterId],
  );
  const characterFingerprint = useMemo(
    () => JSON.stringify(character),
    [character],
  );
  const savedFingerprint = useMemo(
    () => (savedVersion ? JSON.stringify(savedVersion.character) : ""),
    [savedVersion],
  );
  const hasUnsavedChanges =
    hydrated && (!savedVersion || savedFingerprint !== characterFingerprint);
  // Modifiche a un personaggio già salvato che andrebbero perse chiudendo la
  // pagina. La creazione guidata è esclusa: salva già da sola una bozza.
  const hasUnsavedEdits =
    hydrated &&
    !creationMode &&
    !!characterId &&
    !!savedVersion &&
    savedFingerprint !== characterFingerprint;
  const unsavedEditsRef = useRef({ active: false, characterId, character });
  const unsavedRecoveryCheckedRef = useRef(false);
  unsavedEditsRef.current = {
    active: hasUnsavedEdits,
    characterId,
    character,
  };

  // Avviso del browser quando si chiude o si ricarica la pagina con modifiche
  // non salvate (computer e Android; iPhone e iPad lo ignorano).
  useEffect(() => {
    if (!hasUnsavedEdits) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedEdits]);

  // Copia di emergenza: se l'app viene chiusa o messa in background con
  // modifiche non salvate (tipico sul telefono), le conserviamo per proporle
  // alla riapertura. Non sostituisce il salvataggio: va sempre confermata.
  useEffect(() => {
    if (!hydrated) return;
    const stash = () => {
      const current = unsavedEditsRef.current;
      if (current.active) saveUnsavedEdits(current.characterId, current.character);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") stash();
    };
    window.addEventListener("pagehide", stash);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", stash);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [hydrated]);
  useEffect(() => {
    if (!hydrated || hasUnsavedEdits || !unsavedRecoveryCheckedRef.current) return;
    clearUnsavedEdits(characterId);
  }, [hydrated, hasUnsavedEdits, characterId]);

  // Alla riapertura: proponi di recuperare le modifiche non salvate.
  useEffect(() => {
    if (!hydrated || unsavedRecoveryCheckedRef.current) return;
    unsavedRecoveryCheckedRef.current = true;
    const pending = readUnsavedEdits();
    if (!pending) return;
    const record = savedCharacters.find((item) => item.id === pending.characterId);
    const normalize = normalizeCharacterRef.current;
    if (!record || !normalize) {
      clearUnsavedEdits();
      return;
    }
    let restored: Character;
    try {
      restored = normalize(pending.character as Partial<Character>);
    } catch {
      clearUnsavedEdits();
      return;
    }
    if (JSON.stringify(restored) === JSON.stringify(record.character)) {
      clearUnsavedEdits();
      return;
    }
    const when = new Date(pending.savedAt);
    const whenText = Number.isNaN(when.getTime())
      ? ""
      : ` del ${when.toLocaleDateString("it-IT")} alle ${when.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}`;
    window.setTimeout(() => {
      const recover = window.confirm(
        `Hai delle modifiche non salvate a «${record.name}»${whenText}.\n\nVuoi recuperarle? Dopo dovrai premere «Salva» per tenerle.`,
      );
      if (!recover) {
        clearUnsavedEdits();
        return;
      }
      setCharacterId(record.id);
      setCharacter(restored);
      setCreationMode(false);
      setActiveTab("sheet");
    }, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);
  const preparedForActiveClasses = useMemo(
    () => [
      ...new Set([
        ...character.prepared.filter((name) => {
          const spell = spellByName.get(name);
          return Boolean(
            spell?.classes.some((key) => activeSpellListKeySet.has(key)),
          );
        }),
        ...automaticGrantedSpells.map((spell) => spell.name),
      ]),
    ],
    [
      character.prepared,
      activeSpellListKeySet,
      spellByName,
      automaticGrantedSpells,
    ],
  );
  const spellSelectionStatus = evaluateSpellSelection(
    character.prepared,
    spellByName,
    spellSelectionRules,
    character.preparedByClass,
  );
  const spellSourceStatesFor = (spell: Spell | undefined) =>
    spell
      ? spellClassSources
          .filter(
            (source) =>
              spell.classes.includes(source.listKey) &&
              spell.level <= source.maxSpellLevel,
          )
          .map((source) => ({
            ...source,
            selected: Boolean(
              spellSelectionStatus.assignmentsByClass[source.key]?.includes(
                spell.name,
              ),
            ),
          }))
      : [];
  const spellSelectionNoun = spellSelectionRules.length===0 ? "Disponibili" : spellSelectionRules.every(
    (rule) => rule.mode === "known",
  )
    ? "Conosciuti"
    : spellSelectionRules.every((rule) => rule.mode === "prepared")
      ? "Preparati"
      : "Selezionati";
  const advanceTargetKey =
    advanceMode === "primary" ? character.classKey : advanceClassKey;
  const availableMulticlassSkills =
    advanceTargetKey && multiclassSkillClasses.has(advanceTargetKey)
      ? (classSkillOptions[advanceTargetKey] || []).filter(
          (key) => (character.skillRanks[key] || 0) === 0,
        )
      : [];
  const advanceTargetLevel =
    advanceTargetKey === character.classKey
      ? character.level
      : advanceTargetKey && advanceTargetKey === character.secondaryClassKey
        ? character.secondaryLevel
        : 0;
  const nextClassLevel = advanceTargetLevel + 1;
  const advanceHitDie = classes[advanceTargetKey || character.classKey].hitDie;
  const averageAdvanceHp = Math.floor(advanceHitDie / 2) + 1;
  const manualAdvanceHp = clamp(
    Number(advanceHpGain) || averageAdvanceHp,
    1,
    advanceHitDie,
  );
  const unlocksSubclass =
    Boolean(advanceTargetKey) &&
    nextClassLevel === subclassUnlockLevel[advanceTargetKey] &&
    (advanceTargetKey === character.classKey
      ? !character.subclass
      : !character.secondarySubclass);
  const unlocksAsi =
    Boolean(advanceTargetKey) &&
    (asiLevels[advanceTargetKey] || []).includes(nextClassLevel);
  const advanceTargetSubclass =
    advanceTargetKey === character.classKey
      ? levelUpSubclass || character.subclass
      : advanceTargetKey === character.secondaryClassKey
        ? levelUpSubclass || character.secondarySubclass
        : levelUpSubclass;
  const advanceSpellLevel = advanceTargetKey
    ? spellLevelFor(advanceTargetKey, nextClassLevel, advanceTargetSubclass)
    : 0;
  const advanceSpellListKey = advanceTargetKey
    ? spellListClassFor(advanceTargetKey, advanceTargetSubclass)
    : "";
  const levelUpSpellOptions = useMemo(
    () =>
      advanceTargetKey
        ? spells.filter(
            (spell) =>
              spell.classes.includes(advanceSpellListKey) &&
              spell.level <= advanceSpellLevel &&
              !character.prepared.includes(spell.name),
          )
        : [],
    [
      spells,
      advanceTargetKey,
      advanceSpellListKey,
      advanceSpellLevel,
      character.prepared,
    ],
  );
  const creationAsiLevels = (asiLevels[character.classKey] || []).filter(
    (level) => level <= creationTargetLevel,
  );
  const creationScores = creationAsiLevels.reduce(
    (scores, level) => {
      const choice = creationAsi[level];
      if (!choice || choice.type !== "asi") return scores;
      return {
        ...scores,
        [choice.ability1]: Math.min(20, scores[choice.ability1] + 1),
        [choice.ability2]: Math.min(
          20,
          scores[choice.ability2] +
            1 +
            (choice.ability1 === choice.ability2 ? 1 : 0),
        ),
      };
    },
    { ...character.scores },
  );
  const creationPointBuySpent = abilities.reduce(
    (total, ability) => total + (pointBuyCosts[character.scores[ability.key]] ?? 99),
    0,
  );
  const creationAbilityScoresComplete =
    creationAbilityMethod === "standard"
      ? [...abilities.map((ability) => character.scores[ability.key])]
          .sort((a, b) => b - a)
          .every((value, index) => value === standardAbilityArray[index])
      : creationAbilityMethod === "pointBuy"
        ? creationPointBuySpent === 27 &&
          abilities.every((ability) =>
            Object.hasOwn(pointBuyCosts, character.scores[ability.key]),
          )
        : abilities.every(
            (ability) =>
              character.scores[ability.key] >= 3 &&
              character.scores[ability.key] <= 18,
          );
  const creationFeats = creationAsiLevels
    .map((level) => creationAsi[level])
    .filter((choice) => choice?.type === "feat" && choice.feat !== "none")
    .map((choice) => choice.feat)
    .concat(character.speciesKey === "variantHuman" && character.classChoices["species:variantHumanFeat"] ? [character.classChoices["species:variantHumanFeat"]] : [])
    .concat(character.speciesKey === "customLineage" && character.classChoices["species:customLineageFeat"] ? [character.classChoices["species:customLineageFeat"]] : []);
  const speciesGrantedFeatNames = [
    character.speciesKey === "variantHuman"
      ? character.classChoices["species:variantHumanFeat"]
      : "",
    character.speciesKey === "customLineage"
      ? character.classChoices["species:customLineageFeat"]
      : "",
  ].filter(Boolean);
  const progressionFeatSlots =
    (asiLevels[character.classKey] || []).filter(
      (level) => level <= character.level,
    ).length +
    (character.secondaryClassKey
      ? (asiLevels[character.secondaryClassKey] || []).filter(
          (level) => level <= character.secondaryLevel,
        ).length
      : 0);
  const progressionFeatNames = character.feats.filter(
    (feat) => !speciesGrantedFeatNames.includes(feat),
  );
  const progressionFeatOverflow = Math.max(
    0,
    progressionFeatNames.length - progressionFeatSlots,
  );
  const availableAbilityIncreaseSlots = Math.max(
    0,
    progressionFeatSlots - progressionFeatNames.length,
  );
  const maximumEditableBaseScore = Math.min(
    20,
    18 + availableAbilityIncreaseSlots * 2,
  );
  const editableSkillLimit =
    cls.skillChoices +
    2 +
    (secondaryCls && multiclassSkillClasses.has(character.secondaryClassKey)
      ? 1
      : 0);
  const editableSkillCount = Object.values(character.skillRanks).filter(
    (rank) => (rank || 0) > 0,
  ).length;
  const hasUncontrolledExpertise = Object.values(character.skillRanks).some(
    (rank) => (rank || 0) > 1,
  );
  const creationRawHp = creationHpRolls
    .slice(0, creationTargetLevel)
    .reduce((sum, value) => sum + value, 0);
  const creationBackground = backgroundProfiles[character.background];
  const creationSpeciesBonuses = speciesBonusesFor(character.speciesKey, race.bonuses, character.classChoices);
  const speciesChoiceValue = (key:string) => character.classChoices[`species:${key}`] || "";
  const setSpeciesChoice = (key:string,value:string) => patch("classChoices",{...character.classChoices,[`species:${key}`]:value});
  const setSpeciesFeatChoice = (key: string, value: string) =>
    setCharacter((current) => {
      const storageKey = `species:${key}`;
      const previous = current.classChoices[storageKey];
      const feats = [
        ...new Set([
          ...current.feats.filter((feat) => feat !== previous),
          ...(value ? [value] : []),
        ]),
      ];
      const next = {
        ...current,
        feats,
        classChoices: { ...current.classChoices, [storageKey]: value },
      };
      characterRef.current = next;
      return next;
    });
  const halfElfAbilityChoices = speciesChoiceValue("halfElfAbilities").split("|").filter(Boolean) as AbilityKey[];
  const halfElfSkillChoices = speciesChoiceValue("halfElfSkills").split("|").filter(Boolean) as SkillKey[];
  const variantHumanAbilityChoices = speciesChoiceValue("variantHumanAbilities").split("|").filter(Boolean) as AbilityKey[];
  const flexibleAsiMode=speciesChoiceValue("flexibleAsiMode")||"2+1";
  const flexibleAsiChoices=speciesChoiceValue("flexibleAsiAbilities").split("|").filter(Boolean) as AbilityKey[];
  const baseSpeciesBonusTotal=Object.values(race.bonuses).reduce((sum,value)=>sum+(value||0),0);
  const needsFlexibleAsi=flexibleSpeciesKeys.has(character.speciesKey);
  const needsOneSpeciesAbility=!needsFlexibleAsi&&baseSpeciesBonusTotal===2;
  const activeSpeciesChoiceDefinitions=speciesChoiceDefinitions[character.speciesKey]||[];
  const koboldLegacy=character.speciesKey==="kobold"?speciesChoiceValue("option:0"):"";
  const fixedCreationLanguages = [
    ...new Set([
      ...race.languages,
      ...(classLanguages[character.classKey] || []),
    ]),
  ];
  const requiredCreationLanguageChoices =
    race.languageChoices + backgroundLanguageChoiceCount(creationBackground);
  const creationBackgroundToolOptions = backgroundToolChoiceOptions(
    character.background,
  );
  const creationLanguageOptions = selectableLanguages.filter(
    (language) => !fixedCreationLanguages.includes(language),
  );
  const creationEquipment =
    classEquipment[character.classKey]?.[creationEquipmentIndex] ||
    classEquipment[character.classKey]?.[0];
  const creationSelectedArmor =
    creationArmorByName.get(creationEquipmentSelection.armor) ||
    creationArmors[0];
  const creationEquipmentProficiencies = [
    classProficiencies[character.classKey] || "",
    ...subclassProficienciesFor([
      {
        key: character.classKey,
        level: creationTargetLevel,
        subclass: character.subclass,
      },
    ]),
    ...speciesProficienciesFor(character.speciesKey, character.classChoices),
    ...featProficienciesFor(creationFeats, character.classChoices),
  ]
    .join(" ")
    .toLocaleLowerCase("it");
  const creationWeaponProficient = (weapon: CreationWeaponDefinition) =>
    classIsProficientWithWeapon(character.classKey, weapon) ||
    (weapon.category === "martial" &&
      creationEquipmentProficiencies.includes("armi marziali")) ||
    (weapon.category === "simple" &&
      creationEquipmentProficiencies.includes("armi semplici")) ||
    creationEquipmentProficiencies.includes(
      weapon.name.toLocaleLowerCase("it"),
    );
  const creationArmorProficient = (armor: CreationArmorDefinition) =>
    armor.category === "none" ||
    creationEquipmentProficiencies.includes("tutte le armature") ||
    (armor.category === "light" &&
      creationEquipmentProficiencies.includes("armature leggere")) ||
    (armor.category === "medium" &&
      creationEquipmentProficiencies.includes("armature medie")) ||
    (armor.category === "heavy" &&
      creationEquipmentProficiencies.includes("armature pesanti"));
  const creationArmorAllowedFor = (armor: CreationArmorDefinition) =>
    character.classKey !== "druid" || !armor.metal;
  const creationArmorAllowed = creationArmorAllowedFor(creationSelectedArmor);
  const creationShieldProficient =
    !creationEquipmentSelection.shield ||
    creationEquipmentProficiencies.includes("scudi");
  const creationSelectedWeapons = [
    creationEquipmentSelection.mainWeapon,
    creationEquipmentSelection.secondaryWeapon,
    creationEquipmentSelection.rangedWeapon,
  ]
    .filter(Boolean)
    .flatMap((name) => {
      const weapon = creationWeaponByName.get(name);
      return weapon ? [weapon] : [];
    });
  const creationEquipmentWarnings = [
    ...creationSelectedWeapons
      .filter((weapon) => !creationWeaponProficient(weapon))
      .map((weapon) => `${weapon.name}: il personaggio non è competente.`),
    ...(!creationArmorAllowed
      ? [
          `${creationSelectedArmor.name}: il Druido non indossa armature metalliche.`,
        ]
      : !creationArmorProficient(creationSelectedArmor)
        ? [`${creationSelectedArmor.name}: il personaggio non è competente.`]
        : []),
    ...(!creationShieldProficient
      ? ["Scudo: il personaggio non è competente."]
      : []),
  ];
  const creationSuggestedWeaponNames = new Set(
    creationEquipment.attacks.map((attack) => attack.name),
  );
  const orderCreationWeapons = (
    left: CreationWeaponDefinition,
    right: CreationWeaponDefinition,
  ) =>
    Number(creationSuggestedWeaponNames.has(right.name)) -
      Number(creationSuggestedWeaponNames.has(left.name)) ||
    Number(creationWeaponProficient(right)) -
      Number(creationWeaponProficient(left)) ||
    left.name.localeCompare(right.name, "it");
  const creationMeleeWeaponOptions = creationWeapons
    .filter((weapon) => !weapon.ranged)
    .sort(orderCreationWeapons);
  const creationRangedWeaponOptions = creationWeapons
    .filter((weapon) => weapon.ranged)
    .sort(orderCreationWeapons);
  const creationArmorOptions = [...creationArmors].sort(
    (left, right) =>
      Number(right.name === creationEquipment.armor) -
        Number(left.name === creationEquipment.armor) ||
      Number(creationArmorAllowedFor(right)) -
        Number(creationArmorAllowedFor(left)) ||
      Number(creationArmorProficient(right)) -
        Number(creationArmorProficient(left)) ||
      left.base - right.base,
  );
  const creationResolvedEffects = resolveCharacterEffects({
    speciesKey: character.speciesKey,
    speciesName: race.name,
    speciesBonuses: creationSpeciesBonuses,
    speciesChoices: character.classChoices,
    classChoices: character.classChoices,
    totalLevel: creationTargetLevel,
    classEntries: [
      {
        key: character.classKey,
        level: creationTargetLevel,
        subclass: character.subclass,
      },
    ],
    feats: creationFeats,
    featChoices: character.classChoices,
    baseScores: creationScores,
    defenseMode:
      character.classKey === "barbarian" &&
      creationSelectedArmor.category === "none"
        ? "barbarian"
        : character.classKey === "monk" &&
            creationSelectedArmor.category === "none"
          ? "monk"
          : character.subclass === "Discendenza Draconica" &&
              creationSelectedArmor.category === "none"
            ? "draconic"
            : "armor",
    shield: creationEquipmentSelection.shield,
    armorName: creationSelectedArmor.name,
    armorDexCap: creationSelectedArmor.dexCap,
    temporaryEffects: {
      rage: false,
      bless: false,
      haste: false,
      shieldOfFaith: false,
      concentrating: false,
    },
  });
  const creationAbilityMod = (key: AbilityKey) =>
    mod(creationResolvedEffects.scores[key]);
  const creationFeatContext = {
    totalLevel: creationTargetLevel,
    speciesKey: character.speciesKey,
    speciesName: race.name,
    scores: creationResolvedEffects.scores,
    feats: [...new Set([...character.feats, ...creationFeats])],
    canCast: hasSpellcastingFor(character.classKey, creationTargetLevel, character.subclass),
    proficiencies: `${classProficiencies[character.classKey] || ""} ${speciesProficienciesFor(character.speciesKey, character.classChoices).join(" ")}`,
  };
  const levelUpFeatContext = {
    totalLevel: totalLevel + 1,
    speciesKey: character.speciesKey,
    speciesName: race.name,
    scores: resolvedEffects.scores,
    feats: character.feats,
    canCast: casterEntries.length > 0 || (advanceTargetKey ? hasSpellcastingFor(advanceTargetKey, advanceTargetKey === character.classKey ? character.level + 1 : character.secondaryClassKey === advanceTargetKey ? character.secondaryLevel + 1 : 1, advanceTargetSubclass) : false),
    proficiencies: automaticProficiencies || character.proficiencies,
  };
  const editFeatContext = {
    totalLevel,
    speciesKey: character.speciesKey,
    speciesName: race.name,
    scores: resolvedEffects.scores,
    feats: character.feats,
    canCast: casterEntries.length > 0,
    proficiencies: automaticProficiencies || character.proficiencies,
  };
  const creationAutomaticSkillRank = (key: SkillKey) =>
    creationResolvedEffects.minimumSkillRanks[key] || 0;
  const creationConMod = creationAbilityMod("con");
  const creationMaxHp = Math.max(
    1,
    creationRawHp +
      creationConMod * creationTargetLevel +
      creationResolvedEffects.maxHpBonus,
  );
  const creationCastingAbility = castingAbilityFor(
    character.classKey,
    character.subclass,
  );
  const creationSpellRules = [
    getSpellSelectionRule(
      character.classKey,
      creationTargetLevel,
      creationAbilityMod(creationCastingAbility),
      character.subclass,
    ),
  ].filter((rule): rule is SpellSelectionRule => Boolean(rule));
  const creationSpellStatus = evaluateSpellSelection(
    character.prepared,
    spellByName,
    creationSpellRules,
    character.preparedByClass,
  );
  const creationSpellSelectionComplete =
    creationSpellStatus.valid &&
    creationSpellRules.every((rule) => {
      const selected = creationSpellStatus.byClass[rule.classKey] || {
        leveled: 0,
        cantrips: 0,
      };
      return (
        selected.leveled === rule.maxLeveled &&
        selected.cantrips === rule.maxCantrips
      );
    });
  const creationDexBonus =
    creationSelectedArmor.dexCap === 0
      ? 0
      : Math.min(creationAbilityMod("dex"), creationSelectedArmor.dexCap);
  const creationSelectedAc =
    character.classKey === "barbarian" &&
    creationSelectedArmor.category === "none"
      ? 10 +
        creationAbilityMod("dex") +
        creationAbilityMod("con") +
        (creationEquipmentSelection.shield ? 2 : 0)
      : character.classKey === "monk" &&
          creationSelectedArmor.category === "none"
        ? 10 + creationAbilityMod("dex") + creationAbilityMod("wis")
        : character.subclass === "Discendenza Draconica" &&
            creationSelectedArmor.category === "none"
          ? 13 + creationAbilityMod("dex") + (creationEquipmentSelection.shield ? 2 : 0)
          : creationSelectedArmor.base +
            creationDexBonus +
            (creationEquipmentSelection.shield ? 2 : 0);
  const creationNaturalArmor=speciesNaturalArmorFor(character.speciesKey,creationAbilityMod("dex"),creationAbilityMod("con"));
  const creationNaturalAc=(creationNaturalArmor?.ac||0)+(creationEquipmentSelection.shield?2:0);
  const creationAc=
    character.speciesKey === "tortle"
      ? creationNaturalAc
      : creationSelectedArmor.category === "none"
      ? Math.max(creationSelectedAc,creationNaturalAc)
      : creationSelectedAc;
  const creationPreviewAttacks = [
    ...creationSelectedWeapons.map((weapon) => ({
      name: weapon.name,
      ability:
        character.classKey === "monk" &&
        (weapon.category === "simple" || weapon.name === "Spada corta")
          ? "dex" as AbilityKey
          : weapon.ability,
      damage: weapon.damage,
      proficient: creationWeaponProficient(weapon),
    })),
    ...(character.classKey === "monk"
      ? [{
          name: "Colpo senz'armi",
          ability: "dex" as AbilityKey,
          damage: monkMartialDieFor(creationTargetLevel),
          proficient: true,
        }]
      : []),
  ];
  const creationSpellLevel = spellLevelFor(
    character.classKey,
    creationTargetLevel,
    character.subclass,
  );
  const creationSpellListKey = spellListClassFor(
    character.classKey,
    character.subclass,
  );
  const creationSpellOptions = useMemo(
    () =>
      spells.filter(
        (spell) =>
          spell.classes.includes(creationSpellListKey) &&
          spell.level <= creationSpellLevel,
      ),
    [spells, creationSpellListKey, creationSpellLevel],
  );
  const classChoiceLimit = (item: ClassChoicePrompt, level: number) =>
    typeof item.limit === "function" ? item.limit(level) : item.limit || 1;
  const parseClassChoice = (value: string) =>
    value
      .split(/\s*(?:\||;|,)\s*/)
      .map((item) => item.trim())
      .filter(Boolean);
  const classChoiceVisible = (
    item: ClassChoicePrompt,
    level: number,
    subclass: string,
  ) =>
    item.level <= level &&
    (!item.subclasses || item.subclasses.includes(subclass));
  const classChoiceStorageKey = (
    classKey: string,
    itemKey: string,
    forCreation = false,
  ) =>
    forCreation || classKey === character.classKey
      ? itemKey
      : `${classKey}:${itemKey}`;
  const classChoiceValue = (
    classKey: string,
    itemKey: string,
    forCreation = false,
  ) => {
    const key = classChoiceStorageKey(classKey, itemKey, forCreation);
    return (
      character.classChoices[key] ||
      (classKey === character.classKey
        ? character.classChoices[`${classKey}:${itemKey}`]
        : "") ||
      (classKey === "barbarian" && itemKey === "totemSpirit"
        ? character.classChoices[
            classKey === character.classKey ? "totem" : "barbarian:totem"
          ]
        : "") ||
      ""
    );
  };
  const classChoiceOptions = (
    item: ClassChoicePrompt,
    classKey: string,
    level: number,
  ) => {
    if (item.dynamic === "allSkills")
      return skills
        .map((skill) => skill.name)
        .sort((a, b) => a.localeCompare(b, "it"));
    if (item.dynamic === "skills") {
      const proficient = skills
        .filter(
          (skill) =>
            (character.skillRanks[skill.key] || 0) > 0 ||
            (creationMode && creationBackgroundSkills.includes(skill.key)) ||
            (creationMode
              ? creationAutomaticSkillRank(skill.key) > 0
              : (resolvedEffects.minimumSkillRanks[skill.key] || 0) > 0),
        )
        .map((skill) => skill.name);
      if (classKey === "rogue") proficient.push("Arnesi da scasso");
      return [...new Set(proficient)].sort((a, b) => a.localeCompare(b, "it"));
    }
    if (item.dynamic === "spells") {
      const entry = classEntries.find(
        (candidate) => candidate.key === classKey,
      );
      const maximum = spellLevelFor(classKey, level, entry?.subclass || "");
      const spellClassKey = item.spellClassKey || "";
      const availableSpellCatalog = spells.length ? spells : legacySpells;
      return [
        ...new Set(
          availableSpellCatalog
            .filter(
              (spell) =>
                (item.spellLevels
                  ? item.spellLevels.includes(spell.level)
                  : spell.level <= maximum) &&
                (!spellClassKey || spell.classes.includes(spellClassKey)),
            )
            .map((spell) => spell.name),
        ),
      ].sort((a, b) => a.localeCompare(b, "it"));
    }
    return item.options || [];
  };
  const classChoiceComplete = (
    item: ClassChoicePrompt,
    value: string,
    level: number,
  ) =>
    item.required === false ||
    (item.control === "multi"
      ? parseClassChoice(value).length === classChoiceLimit(item, level)
      : Boolean(value.trim()));
  const validClassChoice = (
    item: ClassChoicePrompt,
    value: string,
    classKey: string,
    level: number,
  ) => {
    if (!classChoiceComplete(item, value, level)) return false;
    if (!item.dynamic) return true;
    const available = new Set(classChoiceOptions(item, classKey, level));
    return parseClassChoice(value).every((choice) => available.has(choice));
  };
  const creationClassChoices = (
    classChoicePrompts[character.classKey] || []
  ).filter((item) =>
    classChoiceVisible(item, creationTargetLevel, character.subclass),
  );
  const editClassChoices = classEntries.flatMap((entry) =>
    (classChoicePrompts[entry.key] || [])
      .filter((item) =>
        classChoiceVisible(item, entry.level, entry.subclass),
      )
      .map((item) => ({ entry, item })),
  );
  const classChoiceSummaries = editClassChoices
    .map(({ entry, item }) => ({
      classKey: entry.key,
      className: entry.data.name,
      subclass: item.subclasses?.includes(entry.subclass)
        ? entry.subclass
        : "",
      level: item.level,
      label: item.label,
      value: classChoiceValue(entry.key, item.key),
      required: item.required !== false,
    }))
    .filter((summary) => summary.value || summary.required);
  const levelUpSubclassValue =
    advanceTargetKey === character.classKey
      ? levelUpSubclass || character.subclass
      : levelUpSubclass || character.secondarySubclass;
  const levelUpClassChoices = advanceTargetKey
    ? (classChoicePrompts[advanceTargetKey] || []).filter((item) => {
        if (!classChoiceVisible(item, nextClassLevel, levelUpSubclassValue))
          return false;
        return (
          item.level === nextClassLevel ||
          (item.control === "multi" &&
            item.level < nextClassLevel &&
            classChoiceLimit(item, nextClassLevel) >
              classChoiceLimit(item, advanceTargetLevel))
        );
      })
    : [];
  const selectedCreationClassSkills = Object.entries(
    character.skillRanks,
  ).filter(
    ([key, rank]) =>
      (classSkillOptions[character.classKey] || []).includes(key as SkillKey) &&
      (rank || 0) > 0,
  ).length;
  const validCreationBackgroundSkills =
    new Set(creationBackgroundSkills).size ===
      creationBackgroundSkills.length &&
    !creationBackgroundSkills.some(
      (key) =>
        (character.skillRanks[key] || 0) > 0 ||
        creationAutomaticSkillRank(key) > 0,
    );
  const creationDependencies: DependencyRequirement[] = [
    {
      id: "identity-name",
      label: "Nome del personaggio",
      detail: "Inserisci il nome del personaggio.",
      step: 0,
      active: true,
      complete: Boolean(character.name.trim()) && character.name.trim() !== "Nuovo personaggio",
    },
    {id:"species-dragon-ancestry",label:"Ascendenza draconica",detail:"Scegli il tipo di drago del Dragonide.",step:0,active:["dragonborn","draconbloodDragonborn","raveniteDragonborn"].includes(character.speciesKey),complete:Boolean(speciesChoiceValue("dragonAncestry"))},
    {id:"species-high-elf-cantrip",label:"Trucchetto dell'Elfo Alto",detail:"Scegli il trucchetto da Mago concesso dalla specie.",step:0,active:character.speciesKey==="highElf",complete:Boolean(speciesChoiceValue("highElfCantrip"))},
    {id:"species-dwarf-tool",label:"Strumenti nanici",detail:"Scegli la competenza negli strumenti concessa dalla specie.",step:0,active:["hillDwarf","mountainDwarf"].includes(character.speciesKey),complete:Boolean(speciesChoiceValue("dwarfTool"))},
    {id:"species-half-elf-abilities",label:"Caratteristiche del Mezzelfo",detail:"Scegli due caratteristiche diverse da Carisma.",step:0,active:character.speciesKey==="halfElf",complete:halfElfAbilityChoices.length===2&&new Set(halfElfAbilityChoices).size===2&&!halfElfAbilityChoices.includes("cha")},
    {id:"species-half-elf-skills",label:"Abilità del Mezzelfo",detail:"Scegli due competenze diverse.",step:0,active:character.speciesKey==="halfElf",complete:halfElfSkillChoices.length===2&&new Set(halfElfSkillChoices).size===2},
    {id:"species-variant-human-abilities",label:"Caratteristiche dell'Umano Variante",detail:"Scegli due caratteristiche diverse che ricevono +1.",step:0,active:character.speciesKey==="variantHuman",complete:variantHumanAbilityChoices.length===2&&new Set(variantHumanAbilityChoices).size===2},
    {id:"species-variant-human-skill",label:"Competenza dell'Umano Variante",detail:"Scegli una competenza in una abilità.",step:0,active:character.speciesKey==="variantHuman",complete:Boolean(speciesChoiceValue("variantHumanSkill"))},
    {id:"species-variant-human-feat",label:"Talento dell'Umano Variante",detail:"Scegli il talento concesso al 1° livello.",step:0,active:character.speciesKey==="variantHuman",complete:Boolean(speciesChoiceValue("variantHumanFeat"))&&!featCatalogLoading},
    {id:"species-custom-lineage-ability",label:"Caratteristica della Discendenza Personalizzata",detail:"Scegli la caratteristica che riceve +2.",step:0,active:character.speciesKey==="customLineage",complete:Boolean(speciesChoiceValue("customLineageAbility"))},
    {id:"species-custom-lineage-feat",label:"Talento della Discendenza Personalizzata",detail:"Scegli il talento concesso al 1° livello.",step:0,active:character.speciesKey==="customLineage",complete:Boolean(speciesChoiceValue("customLineageFeat"))&&!featCatalogLoading},
    {id:"species-custom-lineage-skill",label:"Competenza della Discendenza Personalizzata",detail:"Scegli la competenza concessa dal Tratto Variabile.",step:0,active:character.speciesKey==="customLineage"&&speciesChoiceValue("option:1")==="Competenza",complete:Boolean(speciesChoiceValue("customLineageSkill"))},
    {id:"species-flexible-asi",label:"Aumenti di caratteristica della specie",detail:"Completa gli aumenti di caratteristica flessibili.",step:0,active:needsFlexibleAsi,complete:flexibleAsiChoices.length===(flexibleAsiMode==="1+1+1"?3:2)&&new Set(flexibleAsiChoices).size===flexibleAsiChoices.length},
    {id:"species-bonus-ability",label:"Aumento di caratteristica della specie",detail:"Scegli la caratteristica che riceve +1.",step:0,active:needsOneSpeciesAbility,complete:Boolean(speciesChoiceValue("bonusAbility"))},
    {id:"species-spell-ability",label:"Caratteristica da incantatore della specie",detail:"Scegli la caratteristica usata per gli incantesimi concessi dalla specie.",step:0,active:selectableSpellAbilitySpecies.has(character.speciesKey),complete:Boolean(speciesChoiceValue("spellAbility"))},
    {id:"species-kobold-skill",label:"Abilità dell'Astuzia cobolda",detail:"Scegli la competenza concessa dal Retaggio Coboldo.",step:0,active:koboldLegacy==="Astuzia",complete:Boolean(speciesChoiceValue("koboldSkill"))},
    {id:"species-kobold-cantrip",label:"Trucchetto della Stregoneria Draconica",detail:"Scegli il trucchetto da Stregone concesso dal Retaggio Coboldo.",step:0,active:koboldLegacy==="Stregoneria Draconica",complete:Boolean(speciesChoiceValue("koboldCantrip"))},
    {id:"species-kobold-spell-ability",label:"Caratteristica della Stregoneria Draconica",detail:"Scegli la caratteristica da incantatore del trucchetto coboldo.",step:0,active:koboldLegacy==="Stregoneria Draconica",complete:Boolean(speciesChoiceValue("koboldSpellAbility"))},
    ...activeSpeciesChoiceDefinitions.map((definition,index)=>({
      id:`species-option-${index}`,
      label:definition.label,
      detail:`Completa la scelta razziale: ${definition.label}.`,
      step:0,
      active:
        character.speciesKey !== "simicHybrid" ||
        index === 0 ||
        (creationMode ? creationTargetLevel : totalLevel) >= 5,
      complete:(speciesChoiceValue(`option:${index}`).split("|").filter(Boolean).length===(definition.limit||1)),
    })),
    {
      id: "subclass",
      label: "Sottoclasse",
      detail: `Scegli la sottoclasse di ${cls.name}.`,
      step: 2,
      active: creationTargetLevel >= subclassUnlockLevel[character.classKey],
      complete: Boolean(character.subclass),
    },
    ...creationAsiLevels.map((level) => ({
      id: `asi-${level}`,
      label: `Scelta del livello ${level}`,
      detail: `Completa l’aumento di caratteristica o il talento del livello ${level}.`,
      step: 2,
      active: true,
      complete: Boolean(
        creationAsi[level] &&
        creationAsi[level].type !== "none" &&
        (creationAsi[level].type !== "feat" ||
          creationAsi[level].feat !== "none"),
      ),
    })),
    ...creationFeats.flatMap((feat) => [
      {
        id: `feat-prerequisite-${feat}`,
        label: `Prerequisiti · ${feat}`,
        detail: featPrerequisiteFailure(feat, creationFeatContext) || "Prerequisiti soddisfatti.",
        step: 2,
        active: true,
        complete: !featPrerequisiteFailure(feat, creationFeatContext),
      },
      {
        id: `feat-choices-${feat}`,
        label: `Scelte · ${feat}`,
        detail: `Completa tutte le scelte obbligatorie del talento ${feat}.`,
        step: 2,
        active: (featChoiceDefinitions[feat] || []).length > 0,
        complete: featChoicesComplete(feat, character.classChoices),
      },
    ]),
    ...creationClassChoices.map((item) => ({
      id: `class-${item.key}`,
      label: item.label,
      detail: `Completa la scelta: ${item.label}.`,
      step: 2,
      active: item.required !== false,
      complete: validClassChoice(
        item,
        classChoiceValue(character.classKey, item.key, true),
        character.classKey,
        creationTargetLevel,
      ),
    })),
    {
      id: "ability-scores",
      label: "Punteggi di caratteristica",
      detail:
        creationAbilityMethod === "pointBuy"
          ? `Spendi esattamente 27 punti. Attualmente: ${creationPointBuySpent}/27.`
          : creationAbilityMethod === "standard"
            ? "Assegna una volta ciascuno i valori 15, 14, 13, 12, 10 e 8."
            : "I valori ottenuti con i dadi devono essere compresi tra 3 e 18.",
      step: 1,
      active: true,
      complete: creationAbilityScoresComplete,
    },
    {
      id: "class-skills",
      label: "Competenze di classe",
      detail: `Scegli esattamente ${cls.skillChoices} competenze della classe.`,
      step: 1,
      active: true,
      complete: selectedCreationClassSkills === cls.skillChoices,
    },
    {
      id: "background-skills",
      label: "Competenze del background",
      detail:
        "Scegli due competenze del background diverse e non già ottenute.",
      step: 3,
      active: true,
      complete:
        creationBackgroundSkills.length === 2 && validCreationBackgroundSkills,
    },
    {
      id: "languages",
      label: "Lingue aggiuntive",
      detail: `Scegli ${requiredCreationLanguageChoices} ${requiredCreationLanguageChoices === 1 ? "lingua aggiuntiva" : "lingue aggiuntive"}.`,
      step: 3,
      active: requiredCreationLanguageChoices > 0,
      complete:
        creationLanguageChoices.length === requiredCreationLanguageChoices &&
        new Set(creationLanguageChoices).size ===
          creationLanguageChoices.length,
    },
    {
      id: "background-tool",
      label: "Competenza negli strumenti del background",
      detail: "Scegli lo strumento o il gioco concesso dal background.",
      step: 3,
      active: creationBackgroundToolOptions.length > 0,
      complete: creationBackgroundToolOptions.includes(
        character.classChoices["background:tool"] || "",
      ),
    },
    {
      id: "initial-equipment",
      label: "Equipaggiamento iniziale",
      detail: "Scegli almeno l’arma principale e l’armatura iniziale.",
      step: 4,
      active: true,
      complete:
        Boolean(creationEquipmentSelection.mainWeapon) &&
        Boolean(creationEquipmentSelection.armor),
    },
    {
      id: "equipment-proficiencies",
      label: "Competenze nell’equipaggiamento",
      detail:
        creationEquipmentWarnings[0] ||
        "Sostituisci gli elementi con cui il personaggio non è competente.",
      step: 4,
      active: creationEquipmentWarnings.length > 0,
      complete: creationEquipmentWarnings.length === 0,
    },
    {
      id: "spells",
      label: "Selezione degli incantesimi",
      detail: spellCatalogLoading
        ? "Attendi il caricamento degli incantesimi."
        : "Seleziona esattamente tutti gli incantesimi e i trucchetti previsti dal livello.",
      step: 5,
      active: hasSpellcastingFor(character.classKey, creationTargetLevel, character.subclass),
      complete: !spellCatalogLoading && creationSpellSelectionComplete,
    },
  ];
  const activeCreationDependencies = activeDependencies(creationDependencies);
  const creationStepComplete = (step: number) =>
    activeCreationDependencies
      .filter((requirement) => requirement.step === step)
      .every((requirement) => requirement.complete);
  const levelUpDependencies: DependencyRequirement[] = [
    {
      id: "target",
      label: "Classe di avanzamento",
      detail: "Scegli una classe diversa per il multiclasse.",
      step: 0,
      active: advanceMode === "multiclass",
      complete: Boolean(
        advanceTargetKey && advanceTargetKey !== character.classKey,
      ),
    },
    {
      id: "third-class",
      label: "Limite multiclasse",
      detail:
        "Il personaggio possiede già una seconda classe: puoi avanzare solo in quella.",
      step: 0,
      active:
        advanceMode === "multiclass" &&
        Boolean(character.secondaryClassKey && advanceTargetKey),
      complete:
        !character.secondaryClassKey ||
        advanceTargetKey === character.secondaryClassKey,
    },
    {
      id: "multiclass-requirement",
      label: "Requisiti di caratteristica",
      detail:
        advanceTargetKey && multiclassRequirements[advanceTargetKey]
          ? `Per uscire da ${cls.name} e accedere a ${classes[advanceTargetKey].name} devi soddisfare ${multiclassRequirements[character.classKey].label} e ${multiclassRequirements[advanceTargetKey].label}.`
          : "Scegli prima la classe.",
      step: 0,
      active:
        advanceMode === "multiclass" &&
        !character.secondaryClassKey &&
        Boolean(advanceTargetKey),
      complete: Boolean(
        advanceTargetKey &&
        meetsClassRequirement(character.classKey) &&
        meetsClassRequirement(advanceTargetKey),
      ),
    },
    {
      id: "multiclass-skill",
      label: "Competenza del multiclasse",
      detail: "Scegli la competenza di abilità concessa dalla nuova classe.",
      step: 0,
      active:
        advanceMode === "multiclass" &&
        !character.secondaryClassKey &&
        availableMulticlassSkills.length > 0,
      complete: Boolean(multiclassSkill),
    },
    {
      id: "level-cap",
      label: "Limite di livello",
      detail:
        "Il personaggio o la classe selezionata ha già raggiunto il livello massimo.",
      step: 0,
      active: true,
      complete:
        totalLevel < 20 &&
        (advanceMode === "primary"
          ? character.level < 20
          : !character.secondaryClassKey || character.secondaryLevel < 20),
    },
    {
      id: "subclass",
      label: "Sottoclasse",
      detail: `Al livello ${nextClassLevel} devi scegliere la sottoclasse.`,
      step: 0,
      active: unlocksSubclass,
      complete: Boolean(levelUpSubclass),
    },
    {
      id: "feat",
      label: "Talento",
      detail: "Scegli il talento che sostituisce l’aumento di caratteristica.",
      step: 0,
      active: unlocksAsi && levelUpChoice === "feat",
      complete: levelUpFeat !== "none",
    },
    {
      id: "feat-prerequisite",
      label: "Prerequisiti del talento",
      detail: levelUpFeat === "none" ? "Scegli prima un talento." : featPrerequisiteFailure(levelUpFeat, levelUpFeatContext) || "Prerequisiti soddisfatti.",
      step: 0,
      active: unlocksAsi && levelUpChoice === "feat" && levelUpFeat !== "none",
      complete: levelUpFeat !== "none" && !featPrerequisiteFailure(levelUpFeat, levelUpFeatContext),
    },
    {
      id: "feat-choices",
      label: "Scelte del talento",
      detail: `Completa tutte le scelte obbligatorie del talento ${levelUpFeat}.`,
      step: 0,
      active: unlocksAsi && levelUpChoice === "feat" && levelUpFeat !== "none" && (featChoiceDefinitions[levelUpFeat] || []).length > 0,
      complete: levelUpFeat !== "none" && featChoicesComplete(levelUpFeat, character.classChoices),
    },
    ...levelUpClassChoices.map((item) => ({
      id: `class-${item.key}`,
      label: item.label,
      detail: `Completa la scelta: ${item.label}.`,
      step: 0,
      active: item.required !== false,
      complete: validClassChoice(
        item,
        classChoiceValue(advanceTargetKey, item.key),
        advanceTargetKey,
        nextClassLevel,
      ),
    })),
  ];
  const activeLevelUpDependencies = activeDependencies(levelUpDependencies);
  const requestEditFeatToggle = (feat: string) => {
    const selected = character.feats.includes(feat);
    if (selected && speciesGrantedFeatNames.includes(feat)) {
      alert(
        `${feat} è concesso dalla specie. Modifica la scelta razziale per sostituirlo.`,
      );
      return;
    }
    if (!selected) {
      alert(
        "I nuovi talenti si ottengono durante la creazione o con Avanzamento, quando la classe concede un aumento di caratteristica.",
      );
      return;
    }
    requestWarning({
      title: selected ? `Rimuovere ${feat}?` : `Aggiungere ${feat}?`,
      description: "I talenti possono modificare più parti della scheda.",
      consequences: [
        selected
          ? "Bonus, competenze, magie, risorse e attacchi concessi dal talento verranno rimossi."
          : "Bonus, competenze, magie, risorse e attacchi concessi dal talento verranno applicati.",
        "PF, CA, caratteristiche e altri valori derivati verranno ricalcolati.",
      ],
      confirmLabel: selected ? "Rimuovi talento" : "Aggiungi talento",
      destructive: selected,
      action: () =>
        setCharacter((current) => {
          const feats = selected
            ? current.feats.filter((name) => name !== feat)
            : [...new Set([...current.feats, feat])];
          const classChoices = selected
            ? Object.fromEntries(
                Object.entries(current.classChoices).filter(
                  ([key]) => !key.startsWith(`feat:${feat}:`),
                ),
              )
            : current.classChoices;
          const next = { ...current, feats, classChoices };
          characterRef.current = next;
          return next;
        }),
    });
  };
  const requestEditFeatReplacement = (currentFeat: string, nextFeat: string) => {
    if (!nextFeat || nextFeat === "none" || nextFeat === currentFeat) return;
    if (speciesGrantedFeatNames.includes(currentFeat)) {
      alert(
        `${currentFeat} è concesso dalla specie. Modifica la scelta razziale per sostituirlo.`,
      );
      return;
    }
    const replacementContext = {
      ...editFeatContext,
      feats: character.feats.filter((feat) => feat !== currentFeat),
    };
    const failure = featPrerequisiteFailure(nextFeat, replacementContext);
    if (failure) {
      alert(`Non puoi scegliere ${nextFeat}: ${failure}`);
      return;
    }
    requestWarning({
      title: `Sostituire ${currentFeat} con ${nextFeat}?`,
      description:
        "La sostituzione conserva il numero di talenti ottenuti dalla progressione.",
      consequences: [
        `Gli effetti e le scelte di ${currentFeat} verranno rimossi.`,
        `Gli effetti di ${nextFeat} verranno applicati e le sue eventuali scelte dovranno essere completate.`,
        "PF, CA, caratteristiche e altri valori derivati verranno ricalcolati.",
      ],
      confirmLabel: "Sostituisci talento",
      action: () =>
        setCharacter((current) => {
          const feats = current.feats.map((feat) =>
            feat === currentFeat ? nextFeat : feat,
          );
          const classChoices = Object.fromEntries(
            Object.entries(current.classChoices).filter(
              ([key]) => !key.startsWith(`feat:${currentFeat}:`),
            ),
          );
          const next = { ...current, feats: [...new Set(feats)], classChoices };
          characterRef.current = next;
          return next;
        }),
    });
  };
  const renderFeatChoices = (feat: string) => {
    const definitions = featChoiceDefinitions[feat] || [];
    if (!definitions.length) return null;
    return (
      <div className="class-choice-list feat-choice-list">
        {definitions.map((definition) => {
          const storageKey = featChoiceKey(feat, definition.key);
          const selected = parseFeatChoice(character.classChoices[storageKey]);
          const limit = definition.limit || 1;
          // La lettura del ref avviene solo nel gestore di modifica, mai durante il render.
          // eslint-disable-next-line react-hooks/refs
          const update = (values: string[]) => patch("classChoices", { ...character.classChoices, [storageKey]: values.join("|") });
          return (
            <div className="guided-choice" key={storageKey}>
              <div className="guided-choice-copy">
                <b>{definition.label}</b>
                <small>Scelte obbligatorie: {limit}</small>
              </div>
              {!definition.options.length ? (
                <div className="form-grid compact">
                  {Array.from({ length: limit }, (_, index) => (
                    <Input
                      key={`${storageKey}-${index}`}
                      value={selected[index] || ""}
                      onChange={(event) => {
                        const next = Array.from({ length: limit }, (_, itemIndex) => itemIndex === index ? event.target.value : selected[itemIndex] || "");
                        update(next);
                      }}
                      placeholder={limit > 1 ? `Scelta ${index + 1}` : "Inserisci il nome"}
                    />
                  ))}
                </div>
              ) : limit === 1 ? (
                <Select value={selected[0] || "none"} onValueChange={(value) => update(value === "none" ? [] : [value])}>
                  <SelectTrigger><SelectValue placeholder="Scegli un’opzione" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Scegli un’opzione</SelectItem>
                    {definition.options.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              ) : (
                <div className="guided-multi">
                  <div className="guided-choice-count"><span>Scelte</span><b className={selected.length === limit ? "complete" : ""}>{selected.length}/{limit}</b></div>
                  <div className="guided-option-grid">
                    {definition.options.map((item) => {
                      const active = selected.includes(item.value);
                      return <button type="button" key={item.value} className={active ? "selected" : ""} disabled={!active && selected.length >= limit} onClick={() => update(active ? selected.filter((value) => value !== item.value) : [...selected, item.value])}><Check /><span>{item.label}</span></button>;
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };
  const renderClassChoice = (
    item: ClassChoicePrompt,
    classKey: string,
    level: number,
    forCreation = false,
  ) => {
    const storageKey = classChoiceStorageKey(classKey, item.key, forCreation);
    const value = classChoiceValue(classKey, item.key, forCreation);
    const update = (next: string) =>
      patch("classChoices", { ...character.classChoices, [storageKey]: next });
    const limit = classChoiceLimit(item, level);
    const selected = parseClassChoice(value);
    const available = classChoiceOptions(item, classKey, level);
    const options = [...new Set([...selected, ...available])];
    const query = (classChoiceSearch[storageKey] || "")
      .trim()
      .toLocaleLowerCase("it");
    const filtered = options.filter((option) =>
      option.toLocaleLowerCase("it").includes(query),
    );
    const displayed = filtered.slice(0, 120);
    return (
      <div className="guided-choice" key={`${classKey}-${item.key}`}>
        <div className="guided-choice-copy">
          <b>
            Livello {item.level} · {item.label}
            {item.required === false ? " · facoltativo" : ""}
          </b>
          <small>{item.hint}</small>
        </div>
        {item.control === "text" ? (
          <Input
            value={value}
            onChange={(event) => update(event.target.value)}
            placeholder="Scrivi qui…"
          />
        ) : item.control === "select" ? (
          <Select
            value={value || "none"}
            onValueChange={(next) => update(next === "none" ? "" : next)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Scegli un’opzione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Scegli un’opzione</SelectItem>
              {options.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <div className="guided-multi">
            <div className="guided-choice-count">
              <span>Scelte</span>
              <b className={selected.length === limit ? "complete" : ""}>
                {selected.length}/{limit}
              </b>
            </div>
            {options.length > 10 && (
              <div className="guided-choice-search">
                <Search />
                <Input
                  value={classChoiceSearch[storageKey] || ""}
                  onChange={(event) =>
                    setClassChoiceSearch((current) => ({
                      ...current,
                      [storageKey]: event.target.value,
                    }))
                  }
                  placeholder="Cerca nelle opzioni…"
                />
              </div>
            )}
            <div className="guided-option-grid">
              {displayed.map((option) => {
                const active = selected.includes(option);
                return (
                  <button
                    type="button"
                    key={option}
                    className={active ? "selected" : ""}
                    disabled={!active && selected.length >= limit}
                    onClick={() =>
                      update(
                        (active
                          ? selected.filter((choice) => choice !== option)
                          : [...selected, option]
                        ).join(" | "),
                      )
                    }
                  >
                    <Check />
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
            {filtered.length > displayed.length && (
              <small>
                Mostrati i primi {displayed.length} risultati: usa la ricerca
                per restringere l’elenco.
              </small>
            )}
            {!options.length && (
              <small>
                {item.dynamic === "spells"
                  ? "Caricamento degli incantesimi…"
                  : "Seleziona prima le competenze disponibili."}
              </small>
            )}
            {query && filtered.length === 0 && options.length > 0 && (
              <small>Nessuna opzione corrisponde alla ricerca.</small>
            )}
          </div>
        )}
      </div>
    );
  };

  useEffect(() => {
    // Reconcile derived counters only when class levels change.
    if (character.currentHp > maxHp) patch("currentHp", maxHp);
    if (character.usedSlots.length !== slots.length)
      patch(
        "usedSlots",
        slots.map((_, i) => character.usedSlots[i] || 0),
      );
    if (character.usedPactSlots.length !== pactSlots.length)
      patch(
        "usedPactSlots",
        pactSlots.map((_, i) => character.usedPactSlots[i] || 0),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    maxHp,
    character.classKey,
    character.level,
    character.secondaryClassKey,
    character.secondaryLevel,
  ]);

  const cycleRank = (key: SkillKey) => {
    if (creationMode && !suggestedSkills.has(key)) return;
    setCharacter((c) => {
      const current = c.skillRanks[key] || 0;
      const selected = Object.entries(c.skillRanks).filter(
        ([skill, rank]) =>
          suggestedSkills.has(skill as SkillKey) &&
          (rank || 0) > 0 &&
          skill !== key,
      ).length;
      if (
        creationMode &&
        current === 0 &&
        selected >= maximumSelectedClassSkills
      )
        return c;
      if (!creationMode) {
        const selectedManual = Object.values(c.skillRanks).filter(
          (rank) => (rank || 0) > 0,
        ).length;
        if (current === 0 && selectedManual >= editableSkillLimit) return c;
        return {
          ...c,
          skillRanks: {
            ...c.skillRanks,
            [key]: (current > 0 ? 0 : 1) as 0 | 1,
          },
        };
      }
      return {
        ...c,
        skillRanks: {
          ...c.skillRanks,
          [key]: (creationMode ? (current ? 0 : 1) : (current + 1) % 3) as
            0 | 1 | 2,
        },
      };
    });
  };
  const applyCreationLevel = (level: number) => {
    const target = clamp(level, 1, 20);
    const die = classes[character.classKey].hitDie;
    const average = Math.floor(die / 2) + 1;
    setCreationTargetLevel(target);
    setCreationHpRolls((current) =>
      Array.from({ length: target }, (_, i) =>
        i === 0 ? die : current[i] || average,
      ),
    );
    setCreationAsi((current) =>
      Object.fromEntries(
        Object.entries(current).filter(([key]) => Number(key) <= target),
      ),
    );
    setCharacter((current) => {
      const allowedLevel = spellLevelFor(
        current.classKey,
        target,
        current.subclass,
      );
      const listKey = spellListClassFor(current.classKey, current.subclass);
      const prepared = spells.length
        ? current.prepared.filter((name) => {
            const spell = spellByName.get(name);
            return (
              !spell ||
              !spell.classes.includes(listKey) ||
              spell.level <= allowedLevel
            );
          })
        : current.prepared;
      return {
        ...current,
        prepared,
        preparedByClass: filterPreparedByClass(
          current.preparedByClass,
          prepared,
          [current.classKey],
        ),
        subclass:
          target < subclassUnlockLevel[current.classKey]
            ? ""
            : current.subclass,
      };
    });
  };
  const changeCreationLevel = (level: number) => {
    const target = clamp(level, 1, 20);
    if (target >= creationTargetLevel) {
      applyCreationLevel(target);
      return;
    }
    const consequences = [
      `Verranno rimossi ${creationTargetLevel - target} ${creationTargetLevel - target === 1 ? "livello" : "livelli"} dalla creazione.`,
    ];
    const removedAsi = Object.keys(creationAsi).filter(
      (key) => Number(key) > target,
    ).length;
    if (removedAsi)
      consequences.push(
        `${removedAsi} scelte di aumento caratteristiche o talento verranno eliminate.`,
      );
    if (character.subclass && target < subclassUnlockLevel[character.classKey])
      consequences.push(
        `La sottoclasse ${character.subclass} e i suoi effetti verranno rimossi.`,
      );
    if (character.prepared.length)
      consequences.push(
        "Gli incantesimi non più consentiti dal nuovo livello verranno rimossi.",
      );
    consequences.push(
      "Punti ferita, risorse, capacità e scaling verranno ricalcolati.",
    );
    requestWarning({
      title: `Ridurre al livello ${target}?`,
      description: "La riduzione del livello modifica elementi già scelti.",
      consequences,
      confirmLabel: "Riduci livello",
      destructive: true,
      action: () => applyCreationLevel(target),
    });
  };
  const applyCreationClass = (classKey: string) => {
    setCharacter((current) => ({
      ...current,
      classKey,
      subclass: "",
      prepared: [],
      preparedByClass: {},
      skillRanks: {},
      classChoices: Object.fromEntries(
        Object.entries(current.classChoices).filter(
          ([key]) =>
            key.startsWith("species:") ||
            key.startsWith("background:") ||
            key.startsWith("feat:"),
        ),
      ),
      proficiencies: classProficiencies[classKey],
    }));
    setCreationTargetLevel(1);
    setCreationHpRolls([classes[classKey].hitDie]);
    setCreationAsi({});
    setCreationEquipmentIndex(0);
    setCreationEquipmentSelection(
      equipmentSelectionForPackage(classEquipment[classKey][0]),
    );
    setCreationLanguageChoices([]);
  };
  const requestCreationClassChange = (classKey: string) => {
    if (classKey === character.classKey) return;
    const consequences = [
      `Le competenze e le scelte di ${classes[character.classKey].name} verranno azzerate.`,
      "Il livello iniziale tornerà a 1 e i punti ferita verranno ricostruiti.",
      "Sottoclasse, incantesimi e scelte di avanzamento verranno rimossi.",
      "Equipaggiamento proposto e valori derivati verranno ricalcolati.",
    ];
    requestWarning({
      title: `Cambiare classe in ${classes[classKey].name}?`,
      description: "La classe è una dipendenza centrale del personaggio.",
      consequences,
      confirmLabel: "Cambia classe",
      destructive: true,
      action: () => applyCreationClass(classKey),
    });
  };
  const requestCreationSpeciesChange = (speciesKey: string) => {
    if (speciesKey === character.speciesKey) return;
    requestWarning({
      title: `Cambiare specie in ${species[speciesKey].name}?`,
      description: "I tratti razziali partecipano al calcolo di più valori.",
      consequences: [
        "Bonus alle caratteristiche, punti ferita, velocità e tratti verranno ricalcolati.",
        "Competenze e resistenze razziali verranno aggiornate.",
        "Le lingue aggiuntive già scelte verranno azzerate se non più valide.",
      ],
      confirmLabel: "Cambia specie",
      action: () => {
        setCharacter(current=>{
          const classChoices=Object.fromEntries(Object.entries(current.classChoices).filter(([key])=>!key.startsWith("species:")));
          const next={
            ...current,
            speciesKey,
            classChoices,
            feats: current.feats.filter(
              (feat) => !speciesGrantedFeatNames.includes(feat),
            ),
          };
          characterRef.current=next;
          return next;
        });
        setCreationLanguageChoices([]);
      },
    });
  };
  const requestEditBackgroundChange = (background: string) => {
    if (background === character.background) return;
    requestWarning({
      title: `Cambiare background in ${background}?`,
      description: "Il background modifica competenze e dotazione narrativa.",
      consequences: [
        `Il privilegio e le competenze negli strumenti di ${character.background} verranno rimossi.`,
        "Le scelte specifiche del vecchio background verranno azzerate.",
        "Competenze nelle abilità e lingue restano modificabili manualmente nella schermata.",
      ],
      confirmLabel: "Cambia background",
      action: () =>
        setCharacter((current) => {
          const next = {
            ...current,
            background,
            classChoices: Object.fromEntries(
              Object.entries(current.classChoices).filter(
                ([key]) => !key.startsWith("background:"),
              ),
            ),
          };
          characterRef.current = next;
          return next;
        }),
    });
  };
  const requestCreationSubclassChange = (subclass: string) => {
    if (subclass === character.subclass) return;
    const old = character.subclass;
    const losesSpellcasting =
      old &&
      hasSpellcastingFor(character.classKey, character.level, old) &&
      !hasSpellcastingFor(character.classKey, character.level, subclass);
    requestWarning({
      title: subclass ? `Scegliere ${subclass}?` : "Rimuovere la sottoclasse?",
      description:
        "La sottoclasse modifica capacità, risorse e talvolta lo spellcasting.",
      consequences: [
        ...(old
          ? [`Le capacità e le risorse di ${old} verranno rimosse.`]
          : []),
        ...(losesSpellcasting
          ? [
              "Lo spellcasting ottenuto dalla sottoclasse e gli incantesimi selezionati verranno rimossi.",
            ]
          : []),
        "Capacità, competenze, risorse e scaling verranno ricalcolati.",
      ],
      confirmLabel: subclass ? "Cambia sottoclasse" : "Rimuovi",
      destructive: Boolean(old),
      action: () =>
        setCharacter((current) => {
          const invalidSubclassChoices = new Set(
            (classChoicePrompts[current.classKey] || [])
              .filter(
                (prompt) =>
                  prompt.subclasses && !prompt.subclasses.includes(subclass),
              )
              .map((prompt) => prompt.key),
          );
          return {
            ...current,
            subclass,
            prepared: losesSpellcasting ? [] : current.prepared,
            preparedByClass: losesSpellcasting
              ? {}
              : current.preparedByClass,
            classChoices: Object.fromEntries(
              Object.entries(current.classChoices).filter(
                ([key]) => !invalidSubclassChoices.has(key),
              ),
            ),
          };
        }),
    });
  };
  const rebuildEditedHpRolls = (
    current: Character,
    primaryKey: string,
    primaryLevel: number,
    secondaryKey: string,
    secondaryLevel: number,
  ) => {
    const previousPrimary = current.hpRolls.slice(0, current.level);
    const previousSecondary = current.hpRolls.slice(
      current.level,
      current.level + current.secondaryLevel,
    );
    const primaryDie = classes[primaryKey].hitDie;
    const secondaryDie = secondaryKey ? classes[secondaryKey].hitDie : primaryDie;
    return [
      ...Array.from({ length: primaryLevel }, (_, index) =>
        primaryKey === current.classKey && previousPrimary[index]
          ? clamp(previousPrimary[index], 1, primaryDie)
          : index === 0
            ? primaryDie
            : Math.floor(primaryDie / 2) + 1,
      ),
      ...Array.from({ length: secondaryKey ? secondaryLevel : 0 }, (_, index) =>
        secondaryKey === current.secondaryClassKey && previousSecondary[index]
          ? clamp(previousSecondary[index], 1, secondaryDie)
          : Math.floor(secondaryDie / 2) + 1,
      ),
    ];
  };
  const filterPreparedForEditedProgression = (
    current: Character,
    primaryLevel: number,
    secondaryLevel: number,
  ) => {
    if (!spells.length) return current.prepared;
    const entries = [
      {
        key: current.classKey,
        level: primaryLevel,
        subclass: current.subclass,
      },
      ...(current.secondaryClassKey
        ? [
            {
              key: current.secondaryClassKey,
              level: secondaryLevel,
              subclass: current.secondarySubclass,
            },
          ]
        : []),
    ];
    return current.prepared.filter((name) => {
      const spell = spellByName.get(name);
      if (!spell) return true;
      return entries.some((entry) => {
        const listKey = spellListClassFor(entry.key, entry.subclass);
        const maximum = spellLevelFor(entry.key, entry.level, entry.subclass);
        return spell.classes.includes(listKey) && spell.level <= maximum;
      });
    });
  };
  const applyEditPrimaryClass = (classKey: string) =>
    setCharacter((current) => {
      const removesSecondary = current.secondaryClassKey === classKey;
      const secondaryKey = removesSecondary ? "" : current.secondaryClassKey;
      const secondaryLevel = removesSecondary ? 0 : current.secondaryLevel;
      const hpRolls = rebuildEditedHpRolls(
        current,
        classKey,
        current.level,
        secondaryKey,
        secondaryLevel,
      );
      const next: Character = {
        ...current,
        classKey,
        subclass: "",
        secondaryClassKey: secondaryKey,
        secondarySubclass: removesSecondary ? "" : current.secondarySubclass,
        secondaryLevel,
        hpRolls,
        hpBase: hpRolls.reduce((sum, value) => sum + value, 0),
        prepared: [],
        preparedByClass: {},
        usedSlots: [],
        usedPactSlots: [],
        usedClassResources: {},
        classChoices: Object.fromEntries(
          Object.entries(current.classChoices).filter(
            ([key]) =>
              key.startsWith("species:") ||
              key.startsWith("background:") ||
              key.startsWith("feat:"),
          ),
        ),
        proficiencies: classProficiencies[classKey],
      };
      characterRef.current = next;
      return next;
    });
  const requestEditPrimaryClass = (classKey: string) => {
    if (classKey === character.classKey) return;
    requestWarning({
      title: `Cambiare classe principale in ${classes[classKey].name}?`,
      description: "La classe principale influenza quasi tutta la scheda.",
      consequences: [
        `Sottoclasse, capacità, risorse e scelte di ${cls.name} verranno rimosse.`,
        "Gli incantesimi selezionati verranno azzerati e dovranno essere ricontrollati.",
        "Dadi vita, PF, competenze, attacchi e valori derivati verranno ricalcolati.",
        ...(character.secondaryClassKey === classKey
          ? ["La multiclasse identica alla nuova classe principale verrà rimossa."]
          : []),
      ],
      confirmLabel: "Cambia classe",
      destructive: true,
      action: () => applyEditPrimaryClass(classKey),
    });
  };
  const applyEditPrimaryLevel = (level: number) =>
    setCharacter((current) => {
      const target = clamp(level, 1, 20 - current.secondaryLevel);
      const hpRolls = rebuildEditedHpRolls(
        current,
        current.classKey,
        target,
        current.secondaryClassKey,
        current.secondaryLevel,
      );
      const prepared = filterPreparedForEditedProgression(
        current,
        target,
        current.secondaryLevel,
      );
      const next = {
        ...current,
        level: target,
        subclass:
          target < subclassUnlockLevel[current.classKey]
            ? ""
            : current.subclass,
        hpRolls,
        hpBase: hpRolls.reduce((sum, value) => sum + value, 0),
        prepared,
        preparedByClass: filterPreparedByClass(
          current.preparedByClass,
          prepared,
          [current.classKey, current.secondaryClassKey].filter(Boolean),
        ),
        usedClassResources: {},
      };
      characterRef.current = next;
      return next;
    });
  const requestEditPrimaryLevel = (level: number) => {
    const target = clamp(level, 1, 20 - character.secondaryLevel);
    if (target > character.level) {
      alert("I nuovi livelli si aggiungono dalla schermata Avanzamento.");
      return;
    }
    if (target === character.level) {
      return;
    }
    requestWarning({
      title: `Ridurre ${cls.name} al livello ${target}?`,
      description: "La riduzione può rimuovere capacità già ottenute.",
      consequences: [
        `${character.level - target} livelli della classe principale verranno rimossi.`,
        ...(target < subclassUnlockLevel[character.classKey] && character.subclass
          ? [`La sottoclasse ${character.subclass} verrà rimossa.`]
          : []),
        "PF, bonus competenza, capacità, risorse e slot verranno ricalcolati.",
        "Gli incantesimi non più consentiti verranno rimossi.",
      ],
      confirmLabel: "Riduci livello",
      destructive: true,
      action: () => applyEditPrimaryLevel(target),
    });
  };
  const applyEditSecondaryClass = (classKey: string) =>
    setCharacter((current) => {
      const secondaryLevel = classKey ? Math.max(1, current.secondaryLevel) : 0;
      const hpRolls = rebuildEditedHpRolls(
        current,
        current.classKey,
        current.level,
        classKey,
        secondaryLevel,
      );
      const next: Character = {
        ...current,
        secondaryClassKey: classKey,
        secondarySubclass: "",
        secondaryLevel,
        hpRolls,
        hpBase: hpRolls.reduce((sum, value) => sum + value, 0),
        prepared: classKey ? current.prepared : [],
        preparedByClass: classKey
          ? filterPreparedByClass(current.preparedByClass, current.prepared, [
              current.classKey,
              classKey,
            ])
          : {},
        usedSlots: [],
        usedPactSlots: [],
        usedClassResources: {},
      };
      characterRef.current = next;
      return next;
    });
  const requestEditSecondaryClass = (classKey: string) => {
    const nextKey = classKey === "none" ? "" : classKey;
    if (nextKey === character.secondaryClassKey) return;
    if (nextKey) {
      alert(
        "Una nuova multiclasse o la sostituzione di quella esistente richiede un avanzamento di livello.",
      );
      return;
    }
    requestWarning({
      title: nextKey
        ? `Impostare la multiclasse ${classes[nextKey].name}?`
        : "Rimuovere la multiclasse?",
      description: "La multiclasse modifica progressione, PF e capacità.",
      consequences: [
        ...(character.secondaryClassKey
          ? [`Livelli, sottoclasse e capacità di ${secondaryCls?.name} verranno sostituiti.`]
          : []),
        "Slot, risorse, competenze e valori derivati verranno ricalcolati.",
        ...(nextKey ? ["La nuova multiclasse partirà dal livello 1."] : ["Gli incantesimi selezionati dovranno essere ricontrollati."]),
      ],
      confirmLabel: nextKey ? "Imposta multiclasse" : "Rimuovi multiclasse",
      destructive: Boolean(character.secondaryClassKey),
      action: () => applyEditSecondaryClass(nextKey),
    });
  };
  const applyEditSecondaryLevel = (level: number) =>
    setCharacter((current) => {
      if (!current.secondaryClassKey) return current;
      const target = clamp(level, 1, 20 - current.level);
      const hpRolls = rebuildEditedHpRolls(
        current,
        current.classKey,
        current.level,
        current.secondaryClassKey,
        target,
      );
      const prepared = filterPreparedForEditedProgression(
        current,
        current.level,
        target,
      );
      const next = {
        ...current,
        secondaryLevel: target,
        secondarySubclass:
          target < subclassUnlockLevel[current.secondaryClassKey]
            ? ""
            : current.secondarySubclass,
        hpRolls,
        hpBase: hpRolls.reduce((sum, value) => sum + value, 0),
        prepared,
        preparedByClass: filterPreparedByClass(
          current.preparedByClass,
          prepared,
          [current.classKey, current.secondaryClassKey].filter(Boolean),
        ),
        usedClassResources: {},
      };
      characterRef.current = next;
      return next;
    });
  const requestEditSecondaryLevel = (level: number) => {
    if (!character.secondaryClassKey) return;
    const target = clamp(level, 1, 20 - character.level);
    if (target > character.secondaryLevel) {
      alert("I nuovi livelli si aggiungono dalla schermata Avanzamento.");
      return;
    }
    if (target === character.secondaryLevel) {
      return;
    }
    requestWarning({
      title: `Ridurre ${secondaryCls?.name} al livello ${target}?`,
      description: "La riduzione può rimuovere capacità della multiclasse.",
      consequences: [
        `${character.secondaryLevel - target} livelli della multiclasse verranno rimossi.`,
        ...(target < subclassUnlockLevel[character.secondaryClassKey] && character.secondarySubclass
          ? [`La sottoclasse ${character.secondarySubclass} verrà rimossa.`]
          : []),
        "PF, slot, risorse e incantesimi verranno ricalcolati.",
      ],
      confirmLabel: "Riduci livello",
      destructive: true,
      action: () => applyEditSecondaryLevel(target),
    });
  };
  const requestEditSecondarySubclass = (subclass: string) => {
    if (!character.secondaryClassKey || subclass === character.secondarySubclass)
      return;
    const old = character.secondarySubclass;
    const losesSpellcasting =
      Boolean(old) &&
      hasSpellcastingFor(character.secondaryClassKey, character.secondaryLevel, old) &&
      !hasSpellcastingFor(character.secondaryClassKey, character.secondaryLevel, subclass);
    requestWarning({
      title: subclass
        ? `Impostare ${subclass}?`
        : "Rimuovere la sottoclasse secondaria?",
      description: "La sottoclasse modifica capacità, risorse e spellcasting.",
      consequences: [
        ...(old ? [`Le capacità di ${old} verranno rimosse.`] : []),
        ...(losesSpellcasting
          ? ["Gli incantesimi ottenuti dalla sottoclasse verranno rimossi."]
          : []),
        "Risorse, competenze e valori derivati verranno ricalcolati.",
      ],
      confirmLabel: subclass ? "Cambia sottoclasse" : "Rimuovi",
      destructive: Boolean(old),
      action: () =>
        setCharacter((current) => ({
          ...current,
          secondarySubclass: subclass,
          prepared: losesSpellcasting ? [] : current.prepared,
          preparedByClass: losesSpellcasting
            ? {}
            : current.preparedByClass,
          usedClassResources: {},
        })),
    });
  };
  const changeCreationAbilityMethod = (method: CreationAbilityMethod) => {
    setCreationAbilityMethod(method);
    const values =
      method === "standard"
        ? standardAbilityArray
        : method === "pointBuy"
          ? [8, 8, 8, 8, 8, 8]
          : abilities.map((ability) =>
              clamp(character.scores[ability.key], 3, 18),
            );
    patch(
      "scores",
      Object.fromEntries(
        abilities.map((ability, index) => [ability.key, values[index]]),
      ) as Scores,
    );
  };
  const changeStandardAbilityScore = (key: AbilityKey, value: number) => {
    const previous = character.scores[key];
    const swapped = abilities.find(
      (ability) => ability.key !== key && character.scores[ability.key] === value,
    );
    patch("scores", {
      ...character.scores,
      [key]: value,
      ...(swapped ? { [swapped.key]: previous } : {}),
    });
  };
  const changeCreationScore = (key: AbilityKey, value: number) => {
    const oldValue = character.scores[key];
    if (value >= oldValue) {
      patch("scores", { ...character.scores, [key]: value });
      return;
    }
    const bonus = creationSpeciesBonuses[key] || 0;
    const oldModifier = mod(oldValue + bonus);
    const newModifier = mod(value + bonus);
    if (newModifier === oldModifier) {
      patch("scores", { ...character.scores, [key]: value });
      return;
    }
    const ability = abilities.find((item) => item.key === key)?.name || key;
    const castingAbility = castingAbilityFor(
      character.classKey,
      character.subclass,
    );
    const consequences = [
      `${ability}: modificatore ${fmt(oldModifier)} → ${fmt(newModifier)}.`,
    ];
    if (key === castingAbility)
      consequences.push(
        `CD degli incantesimi e bonus di attacco magico diminuiscono di ${oldModifier - newModifier}.`,
      );
    if (key === "con")
      consequences.push(
        "I punti ferita massimi verranno ricalcolati per tutti i livelli.",
      );
    if (key === "dex")
      consequences.push(
        "Iniziativa e, quando applicabile, Classe Armatura verranno ricalcolate.",
      );
    requestWarning({
      title: `Ridurre ${ability}?`,
      description: "La modifica riduce uno o più valori derivati.",
      consequences,
      confirmLabel: "Riduci",
      action: () =>
        patch("scores", { ...characterRef.current.scores, [key]: value }),
    });
  };
  const completeCreation = () => {
    const missingDependency = firstMissingDependency(creationDependencies);
    if (missingDependency) {
      alert(missingDependency.detail);
      setCreationStep(missingDependency.step);
      return;
    }
    const backgroundRanks = { ...character.skillRanks };
    creationBackgroundSkills.forEach((key) => {
      backgroundRanks[key] = 1;
    });
    const selectedEquipmentItems = createSelectedEquipmentItems(
      creationEquipmentSelection,
      character.classKey,
      creationWeaponProficient,
      creationArmorProficient,
    );
    const selectedEquipmentNames = selectedEquipmentItems.map(
      (item) => item.name,
    );
    const supportEquipmentItems = createSupportEquipmentItems(
      [
        creationEquipment.equipment,
        creationBackground.equipment,
      ],
      [
        ...selectedEquipmentNames,
        ...creationWeapons.map((weapon) => weapon.name),
        ...creationArmors.map((armor) => armor.name),
        "Scudo",
        "Scudo di legno",
      ],
    );
    const finished: Character = {
      ...character,
      level: creationTargetLevel,
      scores: creationScores,
      feats: [...new Set([...character.feats, ...creationFeats])],
      hpRolls: creationHpRolls.slice(0, creationTargetLevel),
      hpBase: creationRawHp,
      currentHp: creationMaxHp,
      skillRanks: backgroundRanks,
      equipment: "",
      equipmentItems: [...selectedEquipmentItems, ...supportEquipmentItems],
      armorName: creationSelectedArmor.name,
      armorBase: creationSelectedArmor.base,
      armorDexCap: creationSelectedArmor.dexCap,
      shield: creationEquipmentSelection.shield,
      defenseMode:
        character.classKey === "barbarian" &&
        creationSelectedArmor.category === "none"
          ? "barbarian"
          : character.classKey === "monk" &&
              creationSelectedArmor.category === "none"
            ? "monk"
            : character.subclass === "Discendenza Draconica" &&
                creationSelectedArmor.category === "none"
              ? "draconic"
              : "armor",
      attacks: [],
      proficiencies: classProficiencies[character.classKey],
      languages: [...fixedCreationLanguages, ...creationLanguageChoices].join(
        ", ",
      ),
      gp: creationBackground.gold,
    };
    const now = new Date().toISOString();
    const record: SavedCharacter = {
      id: characterId,
      name: finished.name.trim() || "Senza nome",
      updatedAt: now,
      character: finished,
    };
    setCharacter(finished);
    setSavedCharacters((items) =>
      items.some((item) => item.id === characterId)
        ? items.map((item) => (item.id === characterId ? record : item))
        : [...items, record],
    );
    setCreationMode(false);
    setActiveTab("sheet");
  };
  const advanceLevel = () => {
    const target = advanceTargetKey;
    const missingDependency = firstMissingDependency(levelUpDependencies);
    if (missingDependency) {
      alert(missingDependency.detail);
      return;
    }
    const die = classes[target].hitDie;
    const rolledGain = clamp(
      Number(advanceHpGain) || Math.floor(die / 2) + 1,
      1,
      die,
    );
    setCharacter((c) => {
      const hasSecondary = Boolean(c.secondaryClassKey);
      let scores = c.scores;
      let nextFeats = c.feats;
      if (unlocksAsi && levelUpChoice === "feat")
        nextFeats = [...new Set([...c.feats, levelUpFeat])];
      if (unlocksAsi && levelUpChoice === "asi")
        scores = {
          ...c.scores,
          [levelUpAbility1]: Math.min(20, c.scores[levelUpAbility1] + 1),
          [levelUpAbility2]: Math.min(
            20,
            c.scores[levelUpAbility2] +
              1 +
              (levelUpAbility2 === levelUpAbility1 ? 1 : 0),
          ),
        };
      const prepared =
        levelUpSpell !== "none"
          ? [...new Set([...c.prepared, levelUpSpell])]
          : c.prepared;
      const nextRolls = [...c.hpRolls, rolledGain];
      const nextHpBase = nextRolls.reduce((sum, n) => sum + n, 0);
      const withRecalculatedHp = (draft: Character): Character => {
        const previousMaximum = maximumHitPointsFor(c);
        const nextMaximum = maximumHitPointsFor(draft);
        return {
          ...draft,
          currentHp: Math.max(0, c.currentHp + nextMaximum - previousMaximum),
        };
      };
      if (advanceMode === "primary") {
        if (c.level >= 20) return c;
        return withRecalculatedHp({
          ...c,
          level: c.level + 1,
          subclass: levelUpSubclass || c.subclass,
          scores,
          feats: nextFeats,
          prepared,
          hpRolls: nextRolls,
          hpBase: nextHpBase,
          proficiencies: classProficiencies[c.classKey] || c.proficiencies,
        });
      }
      if (hasSecondary && c.secondaryClassKey === target)
        return withRecalculatedHp({
          ...c,
          secondaryLevel: c.secondaryLevel + 1,
          secondarySubclass: levelUpSubclass || c.secondarySubclass,
          scores,
          feats: nextFeats,
          prepared,
          hpRolls: nextRolls,
          hpBase: nextHpBase,
          proficiencies: automaticProficiencies,
        });
      return withRecalculatedHp({
        ...c,
        secondaryClassKey: target,
        secondarySubclass: levelUpSubclass,
        secondaryLevel: 1,
        secondaryHitDiceUsed: 0,
        scores,
        feats: nextFeats,
        prepared,
        hpRolls: nextRolls,
        hpBase: nextHpBase,
        skillRanks: multiclassSkill
          ? { ...c.skillRanks, [multiclassSkill]: 1 }
          : c.skillRanks,
        proficiencies: [
          classProficiencies[c.classKey],
          multiclassProficiencies[target],
        ]
          .filter(Boolean)
          .join(" "),
      });
    });
    setAdvanceHpGain("");
    setLevelUpSubclass("");
    setLevelUpFeat("none");
    setLevelUpSpell("none");
    setMulticlassSkill("");
    setActiveTab("sheet");
    setLevelUpSavePromptOpen(true);
  };
  const spellAssignmentBase = (rules = spellSelectionRules) =>
    evaluateSpellSelection(
      character.prepared,
      spellByName,
      rules,
      character.preparedByClass,
    ).assignmentsByClass;
  const eligibleSpellRules = (name: string, rules = spellSelectionRules) => {
    const spell = spellByName.get(name);
    if (!spell) return [];
    return rules.filter(
      (rule) =>
        spell.classes.includes(rule.spellListKey) &&
        spell.level <= rule.maxSpellLevel,
    );
  };
  const canSelectSpellForClass = (
    name: string,
    classKey: string,
    rules = spellSelectionRules,
  ) => {
    const base = spellAssignmentBase(rules);
    if ((base[classKey] || []).includes(name)) return true;
    const eligible = eligibleSpellRules(name, rules).some(
      (rule) => rule.classKey === classKey,
    );
    if (!eligible) return false;
    const nextByClass = {
      ...base,
      [classKey]: [...new Set([...(base[classKey] || []), name])],
    };
    return evaluateSpellSelection(
      [...new Set([...character.prepared, name])],
      spellByName,
      rules,
      nextByClass,
    ).valid;
  };
  const canSelectSpell = (name: string, rules = spellSelectionRules) => {
    const canonicalName = canonicalSpellName(name);
    return (
      character.prepared.includes(canonicalName) ||
      eligibleSpellRules(canonicalName, rules).some((rule) =>
        canSelectSpellForClass(canonicalName, rule.classKey, rules),
      )
    );
  };
  const togglePreparedForClass = (
    name: string,
    classKey: string,
    rules = spellSelectionRules,
  ) => {
    const canonicalName = canonicalSpellName(name);
    const base = spellAssignmentBase(rules);
    const alreadyAssigned = (base[classKey] || []).includes(canonicalName);
    const nextByClass = {
      ...base,
      [classKey]: alreadyAssigned
        ? (base[classKey] || []).filter((item) => item !== canonicalName)
        : [...new Set([...(base[classKey] || []), canonicalName])],
    };
    const remainsAssigned = Object.values(nextByClass).some((names) =>
      names.includes(canonicalName),
    );
    const nextPrepared = remainsAssigned
      ? [...new Set([...character.prepared, canonicalName])]
      : character.prepared.filter((item) => item !== canonicalName);
    const nextStatus = evaluateSpellSelection(
      nextPrepared,
      spellByName,
      rules,
      nextByClass,
    );
    if (!alreadyAssigned && !nextStatus.valid) {
      const spell = spellByName.get(name);
      alert(
        spell?.level === 0
          ? "Hai già selezionato il numero massimo di trucchetti per questa classe."
          : "Hai già raggiunto il numero massimo di incantesimi per questa classe.",
      );
      return;
    }
    setCharacter((current) => ({
      ...current,
      prepared: nextPrepared,
      preparedByClass: nextByClass,
    }));
  };
  const togglePrepared = (name: string, rules = spellSelectionRules) => {
    const canonicalName = canonicalSpellName(name);
    if (character.prepared.includes(canonicalName)) {
      const nextByClass = Object.fromEntries(
        Object.entries(character.preparedByClass).map(([key, names]) => [
          key,
          names.filter((item) => item !== canonicalName),
        ]),
      );
      setCharacter((current) => ({
        ...current,
        prepared: current.prepared.filter((item) => item !== canonicalName),
        preparedByClass: nextByClass,
      }));
      return;
    }
    const eligible = eligibleSpellRules(canonicalName, rules);
    const preferredClassKey =
      activeSpellClassFilter !== "all" && activeSpellClassFilter !== "pact"
        ? activeSpellClassFilter
        : activeSpellClassFilter === "pact"
          ? eligible.find(
              (rule) => casterTypeFor(rule.classKey) === "pact",
            )?.classKey
          : undefined;
    const target = [
      ...eligible.filter((rule) => rule.classKey === preferredClassKey),
      ...eligible.filter((rule) => rule.classKey !== preferredClassKey),
    ].find((rule) => canSelectSpellForClass(canonicalName, rule.classKey, rules));
    if (!target) {
      const spell = spellByName.get(canonicalName);
      alert(
        spell?.level === 0
          ? "Hai già selezionato il numero massimo di trucchetti consentito."
          : "Hai già raggiunto il numero massimo di incantesimi consentito.",
      );
      return;
    }
    togglePreparedForClass(canonicalName, target.classKey, rules);
  };
  const shortRest = () => {
    setCharacter((c) => ({
      ...c,
      usedPactSlots: pactSlots.map(() => 0),
      usedClassResources: resetClassResources(
        c.usedClassResources,
        resourcesForCharacter(c),
        "short",
      ),
      temporaryEffects: {
        rage: false,
        bless: false,
        haste: false,
        shieldOfFaith: false,
        concentrating: false,
      },
    }));
    setRestNotice(
      pactSlots.some((count) => count > 0)
        ? "Riposo breve completato: slot del Patto recuperati. Usa i dadi vita qui sotto per curarti."
        : "Riposo breve completato: usa i dadi vita qui sotto per curarti. Gli slot normali non si recuperano.",
    );
  };
  const longRest = () => {
    setCharacter((c) => ({
      ...c,
      currentHp: maxHp,
      tempHp: 0,
      ...recoveredHitDice(c),
      deathSuccess: 0,
      deathFail: 0,
      usedSlots: slots.map(() => 0),
      usedPactSlots: pactSlots.map(() => 0),
      usedClassResources: resetClassResources(
        c.usedClassResources,
        resourcesForCharacter(c),
        "long",
      ),
      temporaryEffects: {
        rage: false,
        bless: false,
        haste: false,
        shieldOfFaith: false,
        concentrating: false,
      },
    }));
    setRestNotice(
      "Riposo lungo completato: PF e slot ripristinati; recuperata metà dei dadi vita disponibili.",
    );
  };
  const toggleTemporaryEffect = (key: keyof TemporaryEffects) =>
    setCharacter((c) => ({
      ...c,
      temporaryEffects: {
        ...c.temporaryEffects,
        [key]: !c.temporaryEffects[key],
      },
    }));
  const clearTemporaryEffects = () =>
    patch("temporaryEffects", {
      rage: false,
      bless: false,
      haste: false,
      shieldOfFaith: false,
      concentrating: false,
    });
  const exportCharacterRecord = async (record: SavedCharacter) => {
    const exportName =
      record.character.name.trim() || record.name.trim() || "Senza nome";
    const backup = createCharacterBackup({
      id: record.id,
      name: exportName,
      updatedAt: record.updatedAt,
      character: { ...record.character, name: exportName },
      draft: record.draft,
    });
    const filename = safeCharacterBackupFilename(exportName);
    const file = new File([JSON.stringify(backup, null, 2)], filename, {
      type: "application/json",
    });
    const shareData = {
      files: [file],
      title: `Backup di ${exportName}`,
    };
    if (navigator.share && navigator.canShare?.(shareData)) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const exportCurrentCharacter = () => {
    const saved = savedCharacters.find((item) => item.id === characterId);
    const current: SavedCharacter = {
      id: characterId,
      name: characterRef.current.name.trim() || "Senza nome",
      updatedAt: saved?.updatedAt || new Date().toISOString(),
      character: characterRef.current,
      ...(saved?.draft ? { draft: saved.draft } : {}),
    };
    void exportCharacterRecord(current);
  };
  const showImportError = (message: string) => {
    setPendingImport(null);
    setImportError(message);
    setImportDialogOpen(true);
  };
  const readCharacterBackup = async (file: File) => {
    if (file.size > MAX_CHARACTER_BACKUP_BYTES) {
      showImportError("Il file supera il limite di 5 MB previsto per un personaggio.");
      return;
    }
    try {
      const backup = parseCharacterBackup(await file.text());
      const rawCharacter = backup.character.data as Partial<Character>;
      if (!species[rawCharacter.speciesKey || ""])
        throw new CharacterBackupError("La razza del personaggio non è supportata.");
      if (!classes[rawCharacter.classKey || ""])
        throw new CharacterBackupError("La classe principale non è supportata.");
      if (
        rawCharacter.secondaryClassKey &&
        !classes[rawCharacter.secondaryClassKey]
      )
        throw new CharacterBackupError("La classe secondaria non è supportata.");
      if (!backgrounds.includes(rawCharacter.background || ""))
        throw new CharacterBackupError("Il background non è supportato.");
      const normalize = normalizeCharacterRef.current;
      if (!normalize)
        throw new CharacterBackupError(
          "L’archivio locale non è ancora pronto. Riprova tra un momento.",
        );
      const normalized = normalize(rawCharacter);
      const record: SavedCharacter = {
        id: backup.character.id,
        name: normalized.name.trim() || backup.character.name || "Senza nome",
        updatedAt: new Date().toISOString(),
        character: normalized,
        ...(backup.character.draft
          ? { draft: backup.character.draft as CreationDraft }
          : {}),
      };
      const duplicates = findCharacterImportConflicts(savedCharacters, record);
      setImportError("");
      setPendingImport({ record, duplicates, sourceFilename: file.name });
      setImportDialogOpen(true);
    } catch (error) {
      showImportError(
        error instanceof CharacterBackupError
          ? error.message
          : "Il file contiene dati incompleti o incompatibili.",
      );
    }
  };
  const completeCharacterImport = (mode: "new" | "copy" | "replace") => {
    if (!pendingImport) return;
    const target = pendingImport.duplicates[0];
    const imported = pendingImport.record;
    const id =
      mode === "copy"
        ? globalThis.crypto?.randomUUID?.() || `personaggio-${Date.now()}`
        : mode === "replace" && target
          ? target.id
          : imported.id;
    const name =
      mode === "copy"
        ? uniqueCharacterCopyName(savedCharacters, imported.name)
        : imported.name;
    const record: SavedCharacter = {
      ...imported,
      id,
      name,
      updatedAt: new Date().toISOString(),
      character: { ...imported.character, name },
    };
    setSavedCharacters((items) => {
      const next =
        mode === "replace" && target
          ? items.map((item) => (item.id === target.id ? record : item))
          : [...items, record];
      return next;
    });
    setCharacterId(id);
    setCharacter(record.character);
    if (!restoreCreationDraft(record)) {
      setCreationMode(false);
      setActiveTab("sheet");
    }
    setPendingImport(null);
    setImportError("");
    setImportDialogOpen(false);
  };
  const saveCurrentCharacter = (options: { askForBackup?: boolean } = {}) => {
    const latestCharacter = characterRef.current;
    const latestTotal =
      latestCharacter.level +
      (latestCharacter.secondaryClassKey ? latestCharacter.secondaryLevel : 0);
    if (latestTotal > 20) {
      alert("Il livello totale del personaggio non può superare 20.");
      return false;
    }
    const incompleteIdentityOrSpecies = activeDependencies(
      creationDependencies,
    ).find((requirement) => requirement.step === 0 && !requirement.complete);
    if (incompleteIdentityOrSpecies) {
      alert(incompleteIdentityOrSpecies.detail);
      return false;
    }
    if (
      latestCharacter.level >= subclassUnlockLevel[latestCharacter.classKey] &&
      !latestCharacter.subclass
    ) {
      alert(
        `Scegli la sottoclasse di ${classes[latestCharacter.classKey].name} prima di salvare.`,
      );
      return false;
    }
    if (
      latestCharacter.secondaryClassKey &&
      latestCharacter.secondaryLevel >=
        subclassUnlockLevel[latestCharacter.secondaryClassKey] &&
      !latestCharacter.secondarySubclass
    ) {
      alert(
        `Scegli la sottoclasse di ${classes[latestCharacter.secondaryClassKey].name} prima di salvare.`,
      );
      return false;
    }
    if (
      creationBackgroundToolOptions.length > 0 &&
      !creationBackgroundToolOptions.includes(
        latestCharacter.classChoices["background:tool"] || "",
      )
    ) {
      alert("Completa la scelta dello strumento o del gioco del background.");
      return false;
    }
    if (
      latestCharacter.secondaryClassKey &&
      (!meetsClassRequirement(latestCharacter.classKey) ||
        !meetsClassRequirement(latestCharacter.secondaryClassKey))
    ) {
      alert(
        "Il personaggio non soddisfa i requisiti di caratteristica della multiclasse.",
      );
      return false;
    }
    const latestSpeciesFeats = [
      latestCharacter.speciesKey === "variantHuman"
        ? latestCharacter.classChoices["species:variantHumanFeat"]
        : "",
      latestCharacter.speciesKey === "customLineage"
        ? latestCharacter.classChoices["species:customLineageFeat"]
        : "",
    ].filter(Boolean);
    const latestProgressionFeatCount = latestCharacter.feats.filter(
      (feat) => !latestSpeciesFeats.includes(feat),
    ).length;
    const latestProgressionFeatSlots =
      (asiLevels[latestCharacter.classKey] || []).filter(
        (level) => level <= latestCharacter.level,
      ).length +
      (latestCharacter.secondaryClassKey
        ? (asiLevels[latestCharacter.secondaryClassKey] || []).filter(
            (level) => level <= latestCharacter.secondaryLevel,
          ).length
        : 0);
    if (latestProgressionFeatCount > latestProgressionFeatSlots) {
      alert(
        `La progressione concede al massimo ${latestProgressionFeatSlots} ${latestProgressionFeatSlots === 1 ? "talento" : "talenti"}. Rimuovi quelli in eccesso prima di salvare.`,
      );
      return false;
    }
    const latestMaximumBaseScore = Math.min(
      20,
      18 +
        Math.max(
          0,
          latestProgressionFeatSlots - latestProgressionFeatCount,
        ) *
          2,
    );
    if (
      Object.values(latestCharacter.scores).some(
        (score) => score < 3 || score > latestMaximumBaseScore,
      ) ||
      Object.values(latestCharacter.scores).reduce(
        (total, score) => total + Math.max(0, score - 18),
        0,
      ) >
        Math.max(
          0,
          latestProgressionFeatSlots - latestProgressionFeatCount,
        ) *
          2
    ) {
      alert(
        `I valori base devono essere compresi tra 3 e ${latestMaximumBaseScore} per la progressione attuale. I bonus di specie e talento vengono aggiunti dal motore.`,
      );
      return false;
    }
    const latestEditableSkillLimit =
      classes[latestCharacter.classKey].skillChoices +
      2 +
      (latestCharacter.secondaryClassKey &&
      multiclassSkillClasses.has(latestCharacter.secondaryClassKey)
        ? 1
        : 0);
    const latestManualSkillRanks = Object.values(latestCharacter.skillRanks);
    if (
      latestManualSkillRanks.filter((rank) => (rank || 0) > 0).length >
        latestEditableSkillLimit ||
      latestManualSkillRanks.some((rank) => (rank || 0) > 1)
    ) {
      alert(
        "Le competenze manuali superano quelle concesse oppure contengono expertise non ottenuta da una capacità. Correggile prima di salvare.",
      );
      return false;
    }
    const invalidFeat = latestCharacter.feats.find(
      (feat) =>
        featPrerequisiteFailure(feat, editFeatContext) ||
        !featChoicesComplete(feat, latestCharacter.classChoices),
    );
    if (invalidFeat) {
      alert(
        `Controlla i prerequisiti e le scelte obbligatorie del talento ${invalidFeat}.`,
      );
      return false;
    }
    const incompleteClassChoice = editClassChoices.find(
      ({ entry, item }) =>
        item.required !== false &&
        !validClassChoice(
          item,
          classChoiceValue(entry.key, item.key),
          entry.key,
          entry.level,
        ),
    );
    if (incompleteClassChoice) {
      alert(
        `Completa la scelta di classe: ${incompleteClassChoice.item.label}.`,
      );
      return false;
    }
    if (spells.length && !spellSelectionStatus.valid) {
      alert(
        "Rimuovi gli incantesimi o i trucchetti oltre il limite prima di salvare.",
      );
      setActiveTab("spells");
      return false;
    }
    const now = new Date().toISOString();
    const savedRecord: SavedCharacter = {
      id: characterId,
      name: latestCharacter.name.trim() || "Senza nome",
      updatedAt: now,
      character: latestCharacter,
    };
    setSavedCharacters((items) => {
      const next = items.some((item) => item.id === characterId)
        ? items.map((item) => (item.id === characterId ? savedRecord : item))
        : [...items, savedRecord];
      return next;
    });
    if (options.askForBackup !== false && backupPromptEnabled !== false)
      setBackupPromptRecord(savedRecord);
    return true;
  };
  const handleSaveCurrentCharacter = (
    options: { askForBackup?: boolean } = {},
  ) => {
    if (saveFeedback === "saving") return;
    setSaveFeedback("saving");
    window.requestAnimationFrame(() => {
      try {
        const saved = saveCurrentCharacter(options);
        setSaveFeedback(saved ? "saved" : "error");
      } catch {
        setSaveFeedback("error");
      }
      window.setTimeout(() => setSaveFeedback("idle"), 1800);
    });
  };
  const openSavedCharacter = (id: string) => {
    const next = savedCharacters.find((item) => item.id === id);
    if (next) {
      setCharacterId(next.id);
      setCharacter(next.character);
      if (!restoreCreationDraft(next)) {
        setCreationMode(false);
        setActiveTab("sheet");
      }
    }
  };
  const selectSavedCharacter = (id: string) => {
    if (id === characterId) {
      openSavedCharacter(id);
      return;
    }
    if (hasUnsavedChanges) {
      requestWarning({
        title: "Cambiare personaggio?",
        description: "La scheda attiva contiene modifiche non salvate.",
        consequences: [
          `Le modifiche non salvate di ${character.name || "questo personaggio"} verranno perse.`,
        ],
        confirmLabel: "Cambia personaggio",
        destructive: true,
        action: () => openSavedCharacter(id),
      });
      return;
    }
    openSavedCharacter(id);
  };
  const startNewCharacter = () => {
    const next = blankCharacter();
    const id = globalThis.crypto?.randomUUID?.() || "personaggio-" + Date.now();
    const record: SavedCharacter = {
      id,
      name: next.name,
      updatedAt: new Date().toISOString(),
      character: next,
      draft: {
        step: 0,
        targetLevel: 1,
        hpRolls: [classes[next.classKey].hitDie],
        asi: {},
        equipmentIndex: 0,
        equipmentSelection: equipmentSelectionForPackage(
          classEquipment[next.classKey][0],
        ),
        backgroundSkills: backgroundProfiles[next.background].skills,
        languageChoices: [],
        abilityMethod: "manual",
      },
    };
    setSavedCharacters((items) => [...items, record]);
    setCharacterId(id);
    setCharacter(next);
    setCreationMode(true);
    setCreationStep(0);
    setCreationTargetLevel(1);
    setCreationHpRolls([classes[next.classKey].hitDie]);
    setCreationAsi({});
    setCreationEquipmentIndex(0);
    setCreationEquipmentSelection(
      equipmentSelectionForPackage(classEquipment[next.classKey][0]),
    );
    setCreationBackgroundSkills(backgroundProfiles[next.background].skills);
    setCreationLanguageChoices([]);
    setCreationAbilityMethod("manual");
    setActiveTab("builder");
  };
  const createCharacter = () => {
    if (hasUnsavedChanges) {
      requestWarning({
        title: "Creare un nuovo personaggio?",
        description: "La scheda attiva contiene modifiche non salvate.",
        consequences: [
          `Le modifiche non salvate di ${character.name || "questo personaggio"} verranno perse.`,
        ],
        confirmLabel: "Crea nuovo",
        destructive: true,
        action: startNewCharacter,
      });
      return;
    }
    startNewCharacter();
  };
  const deleteSavedCharacter = (id: string) => {
    const record = savedCharacters.find((item) => item.id === id);
    if (!record) return;
    requestWarning({
      title: `Eliminare ${record.character.name || "questa scheda"}?`,
      description:
        "Il personaggio verrà eliminato definitivamente dall’archivio locale.",
      consequences: [
        "Scheda, equipaggiamento, incantesimi, creature e note non saranno più disponibili.",
      ],
      confirmLabel: "Elimina personaggio",
      destructive: true,
      action: () => {
        const remaining = savedCharacters.filter((item) => item.id !== id);
        setSavedCharacters(remaining);
        if (id === characterId) {
          if (remaining.length) {
            setCharacterId(remaining[0].id);
            setCharacter(remaining[0].character);
          } else {
            setCharacterId("");
            setCharacter(blankCharacter());
          }
        }
        setActiveTab("library");
      },
    });
  };
  const exportPdf = async () => {
    if (pdfGenerating) return;
    if (!navigator.onLine) {
      alert("Il PDF richiede una connessione Internet.");
      return;
    }
    setPdfGenerating(true);
    try {
      const [spellModule, featModule] = await Promise.all([
        import("./spell-catalog"),
        import("./feat-catalog"),
      ]);
      if (!spells.length) setSpells(spellModule.spells);
      if (!feats.length) setFeats(featModule.feats);
      const pdfSpellByName = new Map(
        spellModule.spells.map((spell) => [spell.name, spell]),
      );
      const pdfPreparedSpells = [...new Set([...character.prepared.filter((name) =>
        pdfSpellByName.get(name)?.classes.some((key) => activeSpellListKeySet.has(key))),...automaticGrantedSpells.map(spell=>spell.name)])];
      const clean = (value: string) => value?.trim() || "-";
      const featureRows = [
        ...availableFeatures.map(
          (item) => "Liv. " + item.level + " - " + item.name + ": " + item.text,
        ),
        ...availableSubclassFeatures.map(
          (item) => "Liv. " + item.level + " - " + item.name + ": " + item.text,
        ),
        ...secondaryFeatures.map(
          (item) => "Liv. " + item.level + " - " + item.name + ": " + item.text,
        ),
        ...secondarySubclassFeatures.map(
          (item) => "Liv. " + item.level + " - " + item.name + ": " + item.text,
        ),
        ...classChoiceSummaries.map(
          (item) =>
            `Scelta · ${item.className} · ${item.label}: ${item.value || "da scegliere"}`,
        ),
      ];
      const pdfAttacks = allAttacks
        .slice(0, activeWildShape ? 6 : 7)
        .map((a) => {
          const base = attackBaseDamage(a);
          const itemAttackBonus =
            resolvedEffects.attackBonuses[a.id || ""] || 0;
          const itemDamageBonus =
            resolvedEffects.damageBonuses[a.id || ""] || 0;
          const extraDamage = activeExtraDamageFor(a.id)
            .map(
              (entry) =>
                ` + ${entry.dice} ${entry.damageType}${
                  entry.activation === "conditional"
                    ? ` (${entry.condition || "condizionale"})`
                    : ""
                }`,
            )
            .join("");
          return {
            name: a.name,
            bonus:
              fmt(
                abilityMod(a.ability) +
                  (a.proficient ? proficiency : 0) +
                  itemAttackBonus,
              ) + attackRollEffect,
            damage: clean(
              (base
                ? base + fmt(abilityMod(a.ability) + itemDamageBonus)
                : a.damage) +
                (rageActive && a.ability === "str"
                  ? ` +${rageDamage} Ira`
                  : "") + extraDamage +
                " " +
                a.type +
                (a.range ? ` · gittata ${a.range}` : ""),
            ),
          };
        });
      automaticAttackNotes
        .filter(
          (item) =>
            item.name === "Attacco Furtivo" ||
            item.name === "Punizione Divina Migliorata" ||
            item.name === "Arma a Soffio" ||
            item.name === speciesNaturalAttack?.name,
        )
        .forEach((item) => {
          if (pdfAttacks.length < 7)
            pdfAttacks.push({
              name: item.name,
              bonus: "—",
              damage: `${item.value} · ${item.detail}`,
            });
        });
      if (activeWildShape)
        pdfAttacks.push({
          name: `${activeWildShape.name} · forma`,
          bonus: wildShapeAttackBonus(activeWildShape) + attackRollEffect,
          damage: clean(
            activeWildShape.actions +
              (rageActive
                ? ` · Ira: +${rageDamage} ai danni in mischia con FOR`
                : ""),
          ),
        });
      if (!pdfAttacks.length)
        pdfAttacks.push({ name: "Nessun attacco", bonus: "+0", damage: "-" });
      const payload = {
        name: clean(character.name),
        classLabel,
        subclassLabel: [character.subclass, character.secondarySubclass]
          .filter(Boolean)
          .join(" / "),
        totalLevel,
        identity: [
          ["Specie", race.name],
          ["Background", character.background],
          ["Allineamento", character.alignment],
          ["Giocatore", character.player],
          ["Esperienza", String(character.xp)],
        ],
        abilities: abilities.map((a) => ({
          name: a.name,
          short: a.short,
          score: finalScore(a.key),
          modifier: fmt(abilityMod(a.key)),
        })),
        combat: [
          ["Classe Armatura", String(displayedAc)],
          ["Punti Ferita", character.currentHp + " / " + maxHp],
          ["Iniziativa", fmt(initiative)],
          [
            "Velocità",
            [
              `${speed} m`,
              ...speciesMovementModes.map((mode) =>
                `${mode.label} ${mode.speed} m${mode.unavailableReason ? " (non disponibile con l'armatura equipaggiata)" : ""}`,
              ),
            ].join(" · "),
          ],
          ["Competenza", fmt(proficiency)],
        ],
        attacks: pdfAttacks,
        saves: abilities.map((a) => ({
          name: a.name,
          bonus: fmt(savingThrowBonus(a.key)) + savingThrowEffect,
          proficient: savingThrowProficient(a.key),
        })),
        defenseFormula: displayedDefenseFormula,
        skills: skills.map((s) => ({
          name: s.name,
          ability: abilities.find((a) => a.key === s.ability)?.short || "",
          bonus: fmt(skillBonus(s.key)),
          rank: effectiveSkillRank(s.key),
        })),
        proficiency: fmt(proficiency),
        passivePerception: String(passivePerception),
        inspiration: character.inspiration,
        hp: {
          current: String(character.currentHp),
          maximum: String(maxHp),
          temporary: String(character.tempHp),
        },
        hitDice: [
          `${Math.max(0, character.level - character.hitDiceUsed)}d${cls.hitDie}`,
          ...(secondaryCls
            ? [
                `${Math.max(0, character.secondaryLevel - character.secondaryHitDiceUsed)}d${secondaryCls.hitDie}`,
              ]
            : []),
        ].join(" + "),
        deathSaves: {
          successes: character.deathSuccess,
          failures: character.deathFail,
        },
        equipment: structuredEquipmentText,
        equipmentItems: character.equipmentItems.map(
          (item) =>
            `${item.quantity > 1 ? `${item.quantity}× ` : ""}${item.name}${
              item.description ? ` — ${item.description}` : ""
            }${item.equipped && item.mode === "sheet" ? " (equipaggiato)" : ""}`,
        ),
        coins: [
          ["MR", String(character.cp)],
          ["MA", String(character.sp)],
          ["ME", String(character.ep)],
          ["MO", String(character.gp)],
          ["MP", String(character.pp)],
        ],
        background: {
          name: character.background,
          deity: character.deity,
          feature: backgroundProfiles[character.background].feature,
          tools:
            backgroundProficienciesFor(
              character.background,
              character.classChoices,
            ).join(", ") || "Nessuna",
        },
        spellcasting: spellStats.map((entry) => {
          const rule = spellSelectionRules.find(
            (item) => item.classKey === entry.key,
          );
          const count = character.prepared.filter((name) => {
            const spell = pdfSpellByName.get(name);
            return Boolean(
              spell &&
                spell.level > 0 &&
                spell.classes.some(
                  (key) => key === spellListClassFor(entry.key, entry.subclass),
                ),
            );
          }).length;
          return {
            className: entry.data.name,
            ability: entry.ability,
            save: String(entry.save),
            attack: fmt(entry.attack),
            selection: rule ? `${count} / ${rule.maxLeveled}` : "-",
            selectionLabel: rule?.mode === "known" ? "Conosciuti" : "Preparati",
          };
        }),
        spellSlots: slots,
        usedSpellSlots: character.usedSlots,
        pactSpellSlots: pactSlots,
        usedPactSpellSlots: character.usedPactSlots,
        spells: pdfPreparedSpells.map((name) => {
          const spell = pdfSpellByName.get(name);
          return {
            name,
            level: spell?.level || 0,
            school: spell?.school || "",
            prepared: true,
          };
        }),
        companions: visibleCompanions.map((item) => {
          const combatStats = companionCombatStatsFor(item);
          return {
            name: item.name,
            kind: creatureKindLabel(item.kind),
            ac: combatStats.ac ? String(combatStats.ac) : item.ac,
            defenseFormula: combatStats.formula,
            classFeatures: companionClassFeaturesFor(item),
            hp: combatStats.hp ? String(combatStats.hp) : item.hp,
            currentHp: item.currentHp,
            speed: item.speed,
            size: item.size,
            creatureType: item.creatureType,
            cr: item.cr,
            source: item.source,
            skills: item.skills,
            senses: item.senses,
            traits: item.traits,
            stats: creatureAbilityLabels
              .map(([key, label]) => {
                const inherited =
                  item.kind === "Forma selvatica" &&
                  (key === "int" || key === "wis" || key === "cha");
                return `${label} ${inherited ? finalScore(key as AbilityKey) : item.abilities[key]}`;
              })
              .join(" · "),
            actions: item.actions,
            notes: item.notes,
          };
        }),
        sections: [
          {
            title: "Attacchi e bonus automatici",
            rows: automaticAttackNotes.map(
              (item) => `${item.name}: ${item.value} · ${item.detail}`,
            ),
          },
          {
            title: "Risorse",
            rows: classResources.map((item) => {
              const available = Math.max(
                0,
                item.maximum - (character.usedClassResources[item.id] || 0),
              );
              return `${item.name}: ${item.maximum >= 99 ? "illimitata" : `${available}/${item.maximum} ${item.unit}`} · recupero con riposo ${item.recovery === "short" ? "breve o lungo" : "lungo"}`;
            }),
          },
          { title: "Capacità di classe e sottoclasse", rows: featureRows },
          {
            title: "Talenti opzionali",
            rows: character.feats.map((name) => {
              const feat = featModule.feats.find((item) => item.name === name);
              return feat
                ? feat.name +
                    (feat.prerequisite
                      ? " (requisito: " + feat.prerequisite + ")"
                      : "") +
                    ": " +
                    feat.text
                : name;
            }),
          },
          {
            title: "Effetti temporanei",
            rows: [
              ...(activeWildShape
                ? [`Forma selvatica attiva: ${activeWildShape.name}`]
                : []),
              ...activeEffectLabels,
            ],
          },
          {
            title: "Tratti di specie",
            rows: race.traits.map((item) => item.name + ": " + item.text),
          },
          {
            title: "Incantesimi preparati",
            rows: character.prepared.length
              ? [character.prepared.join(", ")]
              : [],
          },
          {
            title: "Competenze e lingue",
            rows: [
              "Competenze: " +
                clean(automaticProficiencies || character.proficiencies),
              "Lingue: " + clean([character.languages, ...featLanguages, ...classChoiceLanguages].filter(Boolean).join(", ")),
            ],
          },
          {
            title: "Forme e compagni",
            rows: visibleCompanions.map((item) => {
              const combatStats = companionCombatStatsFor(item);
              return `${creatureKindLabel(item.kind)}: ${item.name} · CA ${combatStats.ac || item.ac || "-"} · PF ${item.currentHp || combatStats.hp || item.hp || "-"}/${combatStats.hp || item.hp || "-"} · Velocità ${item.speed || "-"} · ${clean(item.actions)}`;
            }),
          },
          {
            title: "Personalità",
            rows: [
              "Tratti: " + clean(character.personality),
              "Ideali: " + clean(character.ideals),
              "Legami: " + clean(character.bonds),
              "Difetti: " + clean(character.flaws),
            ],
          },
          {
            title: "Equipaggiamento e note",
            rows: [
              "Inventario: " + clean(structuredEquipmentText),
              "Note: " + clean(character.notes),
            ],
          },
        ],
      };
      const formData = new FormData();
      formData.append("payload", JSON.stringify(payload));
      const response = await fetch("/api/pdf", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("PDF non disponibile");
      const blob = await response.blob();
      const filename = `${clean(character.name || "personaggio").replace(/[^a-zA-Z0-9_-]+/g, "-")}-scheda.pdf`;
      const file = new File([blob], filename, { type: "application/pdf" });
      const nav = navigator as Navigator & {
        share?: (data: { files?: File[]; title?: string }) => Promise<void>;
        canShare?: (data: { files?: File[] }) => boolean;
      };
      if (nav.share && nav.canShare?.({ files: [file] })) {
        await nav.share({
          files: [file],
          title: `Scheda di ${character.name || "personaggio"}`,
        });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        alert(
          !navigator.onLine || error instanceof TypeError
            ? "Il PDF richiede una connessione Internet."
            : "Non è stato possibile generare il PDF.",
        );
      }
    } finally {
      setPdfGenerating(false);
    }
  };
  useEffect(() => {
    const context = (document as Document & { modelContext?: WebModelContext })
      .modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();
    const register = (tool: Parameters<WebModelContext["registerTool"]>[0]) => {
      try {
        void Promise.resolve(
          context.registerTool(tool, { signal: lifecycle.signal }),
        ).catch(() => undefined);
      } catch {}
    };
    register({
      name: "read_character_summary",
      title: "Leggi personaggio",
      description:
        "Restituisce un riepilogo aggiornato del personaggio visibile in EmberShaper.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true, untrustedContentHint: false },
      execute: () => {
        const c = characterRef.current;
        return {
          name: c.name,
          species: species[c.speciesKey].name,
          primaryClass: classes[c.classKey].name,
          primaryLevel: c.level,
          secondaryClass: c.secondaryClassKey
            ? classes[c.secondaryClassKey].name
            : null,
          secondaryLevel: c.secondaryLevel,
          totalLevel: c.level + c.secondaryLevel,
          currentHp: c.currentHp,
        };
      },
    });
    register({
      name: "update_character_basics",
      title: "Aggiorna personaggio",
      description:
        "Aggiorna nome, specie, classe o livello nella scheda visibile.",
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string" },
          speciesKey: { type: "string", enum: Object.keys(species) },
          classKey: { type: "string", enum: Object.keys(classes) },
          level: { type: "integer", minimum: 1, maximum: 20 },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      execute: (input) => {
        if (!input || typeof input !== "object" || Array.isArray(input))
          throw new Error("Input non valido");
        const next = input as Record<string, unknown>;
        if (
          next.level !== undefined &&
          (!Number.isInteger(next.level) ||
            Number(next.level) < 1 ||
            Number(next.level) > 20)
        )
          throw new Error("Livello non valido");
        if (
          next.classKey !== undefined &&
          typeof next.classKey === "string" &&
          !classes[next.classKey]
        )
          throw new Error("Classe non valida");
        if (
          next.speciesKey !== undefined &&
          typeof next.speciesKey === "string" &&
          !species[next.speciesKey]
        )
          throw new Error("Specie non valida");
        setCharacter((c) => {
          const classKey =
            typeof next.classKey === "string" ? next.classKey : c.classKey;
          const level = typeof next.level === "number" ? next.level : c.level;
          const sameSecondary = classKey === c.secondaryClassKey;
          return {
            ...c,
            name: typeof next.name === "string" ? next.name : c.name,
            speciesKey:
              typeof next.speciesKey === "string"
                ? next.speciesKey
                : c.speciesKey,
            classKey,
            subclass:
              classKey !== c.classKey || level < subclassUnlockLevel[classKey]
                ? ""
                : c.subclass,
            level,
            secondaryClassKey: sameSecondary ? "" : c.secondaryClassKey,
            secondarySubclass: sameSecondary ? "" : c.secondarySubclass,
            secondaryLevel: sameSecondary ? 0 : c.secondaryLevel,
          };
        });
        return { updated: true };
      },
    });
    register({
      name: "complete_long_rest",
      title: "Completa riposo lungo",
      description:
        "Ripristina PF, slot e tiri salvezza contro morte del personaggio visibile.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      execute: () => {
        setCharacter((c) => {
          const combined = multiclassSlots(
            c.classKey,
            c.level,
            c.secondaryClassKey,
            c.secondaryLevel,
            c.subclass,
            c.secondarySubclass,
          );
          return {
            ...c,
            currentHp: maximumHitPointsFor(c),
            tempHp: 0,
            ...recoveredHitDice(c),
            deathSuccess: 0,
            deathFail: 0,
            usedSlots: combined.standard.map(() => 0),
            usedPactSlots: combined.pact.map(() => 0),
            usedClassResources: resetClassResources(
              c.usedClassResources,
              resourcesForCharacter(c),
              "long",
            ),
            temporaryEffects: {
              rage: false,
              bless: false,
              haste: false,
              shieldOfFaith: false,
              concentrating: false,
            },
          };
        });
        return { rested: true };
      },
    });
    return () => lifecycle.abort();
  }, []);
  const openCompanionDialog = () => {
    const preferred = availableCreatureKinds.includes(newCompanionKind)
      ? newCompanionKind
      : availableCreatureKinds[0];
    if (!preferred) return;
    setNewCompanionKind(preferred);
    setCatalogCreatureId("");
    setCompanionDialogOpen(true);
  };
  const addManualCompanion = (kind: CreatureKind) => {
    if (!creatureAccess[kind].allowed) return;
    const next: Companion = {
      id: createEntityId("creatura"),
      name:
        kind === "Forma selvatica"
          ? "Nuova forma"
          : kind === "Famiglio"
            ? "Nuovo famiglio"
            : "Nuovo compagno",
      kind,
      ac: "",
      hp: "",
      currentHp: "",
      speed: "",
      stats: creatureStatsText(emptyCreatureAbilities),
      abilities: { ...emptyCreatureAbilities },
      size: "",
      creatureType: "Bestia",
      cr: "",
      skills: "",
      senses: "",
      traits: "",
      actions: "",
      notes: "",
      source: "Personalizzata",
      active: false,
    };
    patch("companions", [
      ...character.companions,
      next,
    ]);
    setSelectedCompanionId(next.id);
    setCompanionEditing(true);
    setCompanionDialogOpen(false);
  };
  const addCatalogCompanion = () => {
    if (!creatureAccess[newCompanionKind].allowed) return;
    const template = creatureCatalog.find(
      (item) => item.id === catalogCreatureId,
    );
    if (!template) return;
    const next = companionFromTemplate(template, newCompanionKind);
    patch("companions", [...character.companions, next]);
    setSelectedCompanionId(next.id);
    setCompanionEditing(false);
    setCompanionDialogOpen(false);
    setCatalogCreatureId("");
  };
  const duplicateCompanion = (id: string) => {
    const source = character.companions.find((item) => item.id === id);
    if (!source || !creatureAccess[source.kind].allowed) return;
    const copy: Companion = {
      ...source,
      id: createEntityId("creatura"),
      name: `${source.name} · copia`,
      active: false,
      abilities: { ...source.abilities },
    };
    patch("companions", [...character.companions, copy]);
    setSelectedCompanionId(copy.id);
    setCompanionEditing(true);
  };
  const updateCompanion = <K extends keyof Companion>(
    id: string,
    key: K,
    value: Companion[K],
  ) =>
    setCharacter((current) => ({
      ...current,
      companions: current.companions.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    }));
  const updateCompanionAbility = (
    id: string,
    key: keyof CreatureAbilities,
    value: number,
  ) =>
    setCharacter((current) => ({
      ...current,
      companions: current.companions.map((item) => {
        if (item.id !== id) return item;
        const nextAbilities = { ...item.abilities, [key]: clamp(value, 1, 30) };
        return {
          ...item,
          abilities: nextAbilities,
          stats: creatureStatsText(nextAbilities),
        };
      }),
    }));
  const activateCompanion = (id: string) =>
    setCharacter((current) => {
      const target = current.companions.find((item) => item.id === id);
      if (!target || !creatureAccess[target.kind].allowed) return current;
      return {
        ...current,
        companions: current.companions.map((item) => ({
          ...item,
          active:
            item.id === id
              ? !item.active
              : item.kind === target.kind
                ? false
                : item.active,
        })),
      };
    });
  const removeCompanion = (id: string) => {
    const companion = character.companions.find((item) => item.id === id);
    if (!companion) return;
    requestWarning({
      title: `Eliminare ${companion.name}?`,
      description: "La scheda della creatura verrà eliminata definitivamente.",
      consequences: [
        "Punti ferita, statistiche, tratti, azioni e note della creatura verranno rimossi.",
      ],
      confirmLabel: "Elimina creatura",
      destructive: true,
      action: () => {
        patch(
          "companions",
          characterRef.current.companions.filter((item) => item.id !== id),
        );
        setSelectedCompanionId("");
        setCompanionEditing(false);
      },
    });
  };

  const applyAvailableUpdate = () => {
    if (!waitingWorker || hasUnsavedChanges) return;
    updateReloadRequested.current = true;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
  };

  return (
    <main className="min-h-screen">
      <div className="app-status-stack" aria-live="polite">
        {isOffline ? <span className="offline-indicator">Offline</span> : null}
        {waitingWorker ? (
          <div className="update-indicator" role="status">
            <span>È disponibile una nuova versione di EmberShaper</span>
            <button
              type="button"
              onClick={applyAvailableUpdate}
              disabled={hasUnsavedChanges}
              title={
                hasUnsavedChanges
                  ? "Salva le modifiche prima di aggiornare"
                  : "Aggiorna EmberShaper"
              }
            >
              Aggiorna
            </button>
          </div>
        ) : null}
      </div>
      {activeTab === "library" && (
        <header className="app-header">
          <div className="brand">
            <span className="brand-die">
              <Dices />
            </span>
            <div>
              <strong>EmberShaper</strong>
              <span>D&D 5e · 2014</span>
            </div>
          </div>
        </header>
      )}

      {activeTab !== "library" && (
        <section
          className="character-library character-commandbar"
          aria-label="Comandi e dati del personaggio"
        >
          <div className="command-character">
            <span className="avatar-rune">
              {character.name.slice(0, 1) || "?"}
            </span>
            <div>
              <div className="command-name-line">
                <Select value={characterId} onValueChange={selectSavedCharacter}>
                  <SelectTrigger aria-label="Personaggio attivo">
                    <SelectValue placeholder="Scegli una scheda" />
                  </SelectTrigger>
                  <SelectContent>
                    {savedCharacters.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <abbr
                  className="alignment-chip"
                  title={`Allineamento: ${character.alignment}`}
                >
                  {abbreviatedAlignment(character.alignment)}
                </abbr>
              </div>
              <span>
                {race.name} · {classLabel}
                {character.subclass ? ` · ${character.subclass}` : ""}
                {character.secondarySubclass
                  ? ` / ${character.secondarySubclass}`
                  : ""}
              </span>
            </div>
          </div>
          <div className="command-stats" aria-label="Dati rapidi">
            <div className="command-ac">
              <button
                type="button"
                title={`${displayedDefenseFormula} · Apri dettaglio CA`}
                aria-label={`Classe Armatura ${displayedAc}. Apri dettaglio e metodo di difesa`}
                onClick={() => setArmorClassDialogOpen(true)}
              >
                <span>CA</span>
                <img
                  src="/icons/embershaper/header_ca.png"
                  alt=""
                  width={256}
                  height={256}
                  className="command-stat-icon"
                  aria-hidden="true"
                />
                <b>{displayedAc}</b>
              </button>
            </div>
            <div className="command-hp">
              <span>PF</span>
              <img
                src="/icons/embershaper/header_pf.png"
                alt=""
                width={256}
                height={256}
                className="command-stat-icon command-stat-icon-ember"
                aria-hidden="true"
              />
              <button
                type="button"
                className="hp-summary-trigger"
                onClick={() => setHitPointDialogOpen(true)}
                aria-label={`Punti ferita ${clamp(character.currentHp, 0, maxHp)} su ${maxHp}${character.tempHp > 0 ? `, più ${character.tempHp} temporanei` : ""}. Apri gestione punti ferita`}
              >
                <b>{clamp(character.currentHp, 0, maxHp)}</b>
                <span>/</span>
                <strong>{maxHp}</strong>
                {character.tempHp > 0 && (
                  <small>+{character.tempHp} temp</small>
                )}
              </button>
            </div>
            <div>
              <span>Velocità</span>
              <img
                src="/icons/embershaper/header_velocita.png"
                alt=""
                width={256}
                height={256}
                className="command-stat-icon"
                aria-hidden="true"
              />
              <b>{speed} m</b>
              {speciesMovementModes.map((mode) => (
                <small
                  key={mode.label}
                  className={mode.unavailableReason ? "movement-unavailable" : ""}
                  title={mode.note || mode.unavailableReason}
                >
                  {mode.label} {mode.speed} m
                  {mode.unavailableReason ? " · non disponibile" : ""}
                </small>
              ))}
            </div>
            <div>
              <span className="command-stat-label">
                <span className="command-stat-label-full">Competenza</span>
                <span className="command-stat-label-short">Comp.</span>
              </span>
              <img
                src="/icons/embershaper/header_competenza.png"
                alt=""
                width={256}
                height={256}
                className="command-stat-icon"
                aria-hidden="true"
              />
              <b>{fmt(proficiency)}</b>
            </div>
            <div>
              <span className="command-stat-label">
                <span className="command-stat-label-full">
                  Percezione passiva
                </span>
                <span className="command-stat-label-short">Percez.</span>
              </span>
              <img
                src="/icons/embershaper/header_percezione.png"
                alt=""
                width={256}
                height={256}
                className="command-stat-icon"
                aria-hidden="true"
              />
              <b>{passivePerception}</b>
            </div>
          </div>
          <div className="command-actions">
            <div
              className={
                `save-state ${saveFeedback === "error" ? "error" : hasUnsavedChanges ? "unsaved" : "saved"}`
              }
              title={
                hasUnsavedChanges
                  ? "Modifiche non salvate"
                  : savedVersion
                    ? "Salvato " +
                      new Date(savedVersion.updatedAt).toLocaleString("it-IT", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })
                    : "Pronto"
              }
            >
              <i />
              <span>
                {saveFeedback === "saving"
                  ? "Salvataggio…"
                  : saveFeedback === "saved"
                    ? "✓ Salvato"
                    : saveFeedback === "error"
                      ? "Salvataggio non riuscito"
                      : hasUnsavedChanges
                        ? "Da salvare"
                        : "Salvato"}
              </span>
            </div>
            <Button
              size="sm"
              onClick={handleSaveCurrentCharacter}
              disabled={saveFeedback === "saving"}
              aria-busy={saveFeedback === "saving"}
              className={saveFeedback === "saved" ? "action-success" : ""}
            >
              {saveFeedback === "saved" ? <Check /> : <Save />}
              {saveFeedback === "saving"
                ? "Salvataggio…"
                : saveFeedback === "saved"
                  ? "Salvato"
                  : "Salva"}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon-sm"
                  variant="outline"
                  aria-label="Menu del personaggio"
                  title="Menu del personaggio"
                >
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onSelect={() => {
                    setCreationMode(false);
                    setActiveTab("builder");
                  }}
                >
                  Modifica
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setActiveTab("levelup")}>
                  Avanzamento
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={pdfGenerating}
                  onSelect={exportPdf}
                >
                  {pdfGenerating ? "Generazione PDF…" : "PDF"}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={exportCurrentCharacter}>
                  <Download /> Esporta personaggio
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setNotesDialogOpen(true)}>
                  Note
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </section>
      )}

      <Tabs
        value={
          activeTab === "companions" && !hasCreatureAccess
            ? "sheet"
            : activeTab
        }
        onValueChange={setActiveTab}
        onTouchStart={handleSheetSwipeStart}
        onTouchEnd={handleSheetSwipeEnd}
        onTouchCancel={() => {
          sheetSwipeStart.current = null;
        }}
        data-slide-active={tabSlideActive ? "true" : "false"}
        data-slide-direction={tabSlideDirection}
        className="app-shell"
      >
        <TabsList className="main-tabs" aria-label="Sezioni della scheda">
          <TabsTrigger value="library">
            <img
              className="main-tab-icon"
              src="/icons/embershaper/tab_personaggi.png"
              alt=""
              width={256}
              height={256}
              aria-hidden="true"
            />
            <span>Personaggi</span>
          </TabsTrigger>
          <TabsTrigger value="sheet">
            <img
              className="main-tab-icon"
              src="/icons/embershaper/tab_generale.png"
              alt=""
              width={256}
              height={256}
              aria-hidden="true"
            />
            <span>Generale</span>
          </TabsTrigger>
          <TabsTrigger value="combat">
            <img
              className="main-tab-icon"
              src="/icons/embershaper/tab_combattimento.png"
              alt=""
              width={256}
              height={256}
              aria-hidden="true"
            />
            <span>Combattimento</span>
          </TabsTrigger>
          <TabsTrigger value="spells">
            <img
              className="main-tab-icon"
              src="/icons/embershaper/tab_incantesimi.png"
              alt=""
              width={256}
              height={256}
              aria-hidden="true"
            />
            <span>Incantesimi</span>
          </TabsTrigger>
          <TabsTrigger value="features">
            <img
              className="main-tab-icon"
              src="/icons/embershaper/tab_tratti_capacita.png"
              alt=""
              width={256}
              height={256}
              aria-hidden="true"
            />
            <span>Tratti e Capacità</span>
          </TabsTrigger>
          <TabsTrigger value="inventory">
            <img
              className="main-tab-icon"
              src="/icons/embershaper/tab_inventario.png"
              alt=""
              width={256}
              height={256}
              aria-hidden="true"
            />
            <span>Inventario</span>
          </TabsTrigger>
          {hasCreatureAccess && (
            <TabsTrigger value="companions">
              <img
                className="main-tab-icon"
                src="/icons/embershaper/tab_forme_compagni.png"
                alt=""
                width={256}
                height={256}
                aria-hidden="true"
              />
              <span>Forme e Compagni</span>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="library" className="content-wrap roster-page">
          <div className="page-intro roster-intro">
            <div>
              <span>ARCHIVIO PERSONAGGI</span>
              <h1>I tuoi personaggi</h1>
              <p>
                Scegli un personaggio per aprire la scheda oppure creane uno
                nuovo.
              </p>
            </div>
            <div className="roster-actions">
              <div>
                <Button
                  variant="outline"
                  onClick={() => importFileRef.current?.click()}
                >
                  <Upload /> Importa personaggio
                </Button>
                <Button onClick={createCharacter}>
                  <FilePlus2 /> Nuovo personaggio
                </Button>
              </div>
              <label className="backup-preference">
                <Checkbox
                  checked={backupPromptEnabled !== false}
                  onCheckedChange={(checked) =>
                    setBackupPromptEnabled(checked === true)
                  }
                />
                <span>Chiedi di esportare una copia dopo il salvataggio</span>
              </label>
              <input
                ref={importFileRef}
                className="visually-hidden-file"
                type="file"
                accept="application/json,.json"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (file) void readCharacterBackup(file);
                }}
              />
            </div>
          </div>
          <div className="roster-grid">
            {savedCharacters.length === 0 ? (
              <div className="empty-state">
                <UserRound />
                <h2>Nessuna scheda salvata</h2>
                <p>Puoi iniziare creando un nuovo personaggio.</p>
                <Button onClick={createCharacter}>
                  <FilePlus2 /> Crea personaggio
                </Button>
              </div>
            ) : (
              savedCharacters.map((item) => {
                const saved = item.character;
                const savedPrimary = classes[saved.classKey];
                const savedSecondary = saved.secondaryClassKey
                  ? classes[saved.secondaryClassKey]
                  : null;
                const savedTotal =
                  item.draft?.targetLevel ||
                  saved.level + (savedSecondary ? saved.secondaryLevel : 0);
                return (
                  <article className="roster-card" key={item.id}>
                    <button
                      type="button"
                      className="roster-primary"
                      onClick={() => selectSavedCharacter(item.id)}
                    >
                      <span className="avatar-rune large">
                        {saved.name.slice(0, 1) || "?"}
                      </span>
                      <div className="roster-copy">
                        <h2>{saved.name || "Senza nome"}</h2>
                        <p>
                          {savedPrimary.name}
                          {savedSecondary ? ` / ${savedSecondary.name}` : ""}
                        </p>
                        <dl>
                          <div>
                            <dt>Livello</dt>
                            <dd>{savedTotal}</dd>
                          </div>
                          <div>
                            <dt>Giocatore</dt>
                            <dd>{saved.player || "—"}</dd>
                          </div>
                        </dl>
                      </div>
                      <span className="roster-open">
                        {item.draft ? "Riprendi" : "Apri scheda"}
                      </span>
                      {item.draft && (
                        <span className="roster-draft">Bozza</span>
                      )}
                    </button>
                    <button
                      type="button"
                      className="roster-delete"
                      onClick={() => deleteSavedCharacter(item.id)}
                      aria-label={`Elimina ${saved.name || "personaggio"}`}
                      title="Elimina personaggio"
                    >
                      <Trash2 />
                    </button>
                  </article>
                );
              })
            )}
          </div>
        </TabsContent>

        <TabsContent
          key={activeTab === "combat" ? "combat" : "sheet"}
          value={activeTab === "combat" ? "combat" : "sheet"}
          className={`content-wrap character-screen ${activeTab === "combat" ? "combat-view" : "general-view editorial-view"}`}
        >
          <div className="sheet-grid">
            <div className="sheet-column general-column">
              <div className="sheet-area-title">
                <span>Consultazione</span>
                <h1>Generale</h1>
              </div>
              <Section title="Caratteristiche" icon={<CircleDot />}>
                <div className="ability-grid">
                  {abilities.map((a) => (
                    <div key={a.key} className="ability-card">
                      <span>{a.short}</span>
                      <b>{fmt(abilityMod(a.key))}</b>
                      <em>{finalScore(a.key)}</em>
                    </div>
                  ))}
                </div>
              </Section>
              <Section title="Tiri salvezza" icon={<Shield />}>
                <div className="save-list">
                  {abilities.map((a) => {
                    const proficient = savingThrowProficient(a.key);
                    const bonus = savingThrowBonus(a.key);
                    const contextualNotes = speciesSaveNotes.filter(
                      (note) =>
                        note.abilities === "all" ||
                        note.abilities.includes(a.key),
                    );
                    return (
                      <div key={a.key}>
                        <i className={proficient ? "marked" : ""}>
                          {proficient ? <Check /> : null}
                        </i>
                        <b>
                          {fmt(bonus)}
                          {savingThrowEffect && (
                            <small>{savingThrowEffect}</small>
                          )}
                        </b>
                        <span>{a.name}</span>
                        {contextualNotes.map((note) => (
                          <small className="roll-context-note" key={note.text}>
                            {note.text}
                          </small>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </Section>
              {classChoiceSummaries.length > 0 && (
                <Section title="Scelte di classe" icon={<Check />}>
                  <div className="class-choice-summary-compact">
                    {classChoiceSummaries.map((choice) => (
                      <article
                        key={`${choice.classKey}-${choice.label}`}
                        className={!choice.value ? "missing" : ""}
                      >
                        <div>
                          <b>{choice.label}</b>
                          <small>
                            {choice.className} · livello {choice.level}
                            {choice.subclass ? ` · ${choice.subclass}` : ""}
                          </small>
                        </div>
                        <strong>{choice.value || "Da scegliere"}</strong>
                      </article>
                    ))}
                  </div>
                </Section>
              )}
              <Section
                title="Abilità"
                icon={<Dices />}
                action={
                  <span className="legend">● competenza · ◆ maestria</span>
                }
              >
                <div className="skill-list">
                  {skills.map((skill) => {
                    const rank = effectiveSkillRank(skill.key);
                    const bonus = skillBonus(skill.key);
                    const contextualNotes = speciesSkillNotes[skill.key] || [];
                    return (
                      <div key={skill.key} className="skill-row">
                        <span
                          className={`rank rank-${rank}`}
                          aria-label={`${rank === 2 ? "Maestria" : rank === 1 ? "Competenza" : "Nessuna competenza"} in ${skill.name}`}
                        >
                          {rank === 2 ? "◆" : rank === 1 ? "●" : "○"}
                        </span>
                        <div className="skill-roll">
                          <b>{fmt(bonus)}</b>
                          <span>{skill.name}</span>
                          <small>
                            {
                              abilities.find((a) => a.key === skill.ability)
                                ?.short
                            }
                          </small>
                          {contextualNotes.map((note) => (
                            <small className="roll-context-note" key={note}>
                              {note}
                            </small>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {speciesRollReminders.length > 0 && (
                  <div className="species-roll-reminders">
                    {speciesRollReminders.map((note) => (
                      <small key={note}>{note}</small>
                    ))}
                  </div>
                )}
              </Section>
            </div>

            <div className="sheet-column main-column combat-column">
              <div className="sheet-area-title">
                <span>Registro di battaglia</span>
                <h1>Combattimento</h1>
              </div>
              {classResources.length > 0 && (
                <Section
                  title="Risorse"
                  icon={<CircleDot />}
                  className="combat-resources combat-class-resources"
                >
                  <div className="class-resource-grid">
                    {classResources.map((item) => {
                      const used = clamp(
                        character.usedClassResources[item.id] || 0,
                        0,
                        item.maximum,
                      );
                      const available = item.maximum - used;
                      return (
                        <article key={item.id}>
                          <span className="resource-visual-icon" aria-hidden="true">
                            <PhStarFour weight="duotone" />
                          </span>
                          <div>
                            <b>{item.name}</b>
                            <small>
                              {item.source} · recupero con riposo{" "}
                              {item.recovery === "short"
                                ? "breve o lungo"
                                : "lungo"}
                            </small>
                          </div>
                          {item.maximum >= 99 ? (
                            <strong>Illimitata</strong>
                          ) : (
                            <div className="class-resource-value">
                              <TinyStepper
                                value={available}
                                min={0}
                                max={item.maximum}
                                onChange={(value) =>
                                  patch("usedClassResources", {
                                    ...character.usedClassResources,
                                    [item.id]: item.maximum - value,
                                  })
                                }
                                label={`${item.name} disponibili`}
                              />
                              <small>
                                {item.unit} disponibili su {item.maximum}
                              </small>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </Section>
              )}
              <Section
                title="Effetti attivi"
                icon={<Sparkles />}
                className="combat-effects"
                action={
                  activeEffectLabels.length > 0 ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={clearTemporaryEffects}
                    >
                      <RotateCcw /> Azzera
                    </Button>
                  ) : undefined
                }
              >
                <div className="active-effects-list">
                  {activeEffectLabels.map((effect) => (
                    <article key={effect}>
                      <span className="effect-visual-icon" aria-hidden="true">
                        <Sparkles />
                      </span>
                      <span>
                        <b>{effect.split(":")[0]}</b>
                        <small>{effect.includes(":") ? effect.slice(effect.indexOf(":") + 1).trim() : effect}</small>
                      </span>
                    </article>
                  ))}
                  {activeWildShape && (
                    <article>
                      <span className="effect-visual-icon" aria-hidden="true">
                        <PhPawPrint weight="duotone" />
                      </span>
                      <span>
                        <b>Forma selvatica</b>
                        <small>{activeWildShape.name} · CA {displayedAc}</small>
                      </span>
                    </article>
                  )}
                  {activeEffectLabels.length === 0 && !activeWildShape && (
                    <p>Nessun effetto temporaneo attivo.</p>
                  )}
                </div>
                <details className="effect-manager">
                  <summary>+ Gestisci effetti</summary>
                  <div className="temporary-effects-grid">
                  {selectedWildShape && (
                    <label className={selectedWildShape.active ? "active" : ""}>
                      <Checkbox
                        checked={selectedWildShape.active}
                        onCheckedChange={() =>
                          activateCompanion(selectedWildShape.id)
                        }
                      />
                      <span>
                        <b>Forma selvatica</b>
                        <small>{selectedWildShape.name}</small>
                      </span>
                    </label>
                  )}
                  {barbarianLevel > 0 && (
                    <label
                      className={
                        character.temporaryEffects.rage ? "active" : ""
                      }
                    >
                      <Checkbox
                        checked={character.temporaryEffects.rage}
                        onCheckedChange={() => toggleTemporaryEffect("rage")}
                      />
                      <span>
                        <b>Ira</b>
                        <small>
                          +{rageDamage} danni in mischia con FOR · resistenze
                          dell’Ira
                        </small>
                      </span>
                    </label>
                  )}
                  <label
                    className={character.temporaryEffects.bless ? "active" : ""}
                  >
                    <Checkbox
                      checked={character.temporaryEffects.bless}
                      onCheckedChange={() => toggleTemporaryEffect("bless")}
                    />
                    <span>
                      <b>Benedizione</b>
                      <small>+1d4 ad attacchi e tiri salvezza</small>
                    </span>
                  </label>
                  <label
                    className={character.temporaryEffects.haste ? "active" : ""}
                  >
                    <Checkbox
                      checked={character.temporaryEffects.haste}
                      onCheckedChange={() => toggleTemporaryEffect("haste")}
                    />
                    <span>
                      <b>Velocità</b>
                      <small>+2 CA · velocità raddoppiata</small>
                    </span>
                  </label>
                  <label
                    className={
                      character.temporaryEffects.shieldOfFaith ? "active" : ""
                    }
                  >
                    <Checkbox
                      checked={character.temporaryEffects.shieldOfFaith}
                      onCheckedChange={() =>
                        toggleTemporaryEffect("shieldOfFaith")
                      }
                    />
                    <span>
                      <b>Scudo della Fede</b>
                      <small>+2 CA</small>
                    </span>
                  </label>
                  <label
                    className={
                      character.temporaryEffects.concentrating ? "active" : ""
                    }
                  >
                    <Checkbox
                      checked={character.temporaryEffects.concentrating}
                      onCheckedChange={() =>
                        toggleTemporaryEffect("concentrating")
                      }
                    />
                    <span>
                      <b>Concentrazione</b>
                      <small>Promemoria dell’incantesimo attivo</small>
                    </span>
                  </label>
                  </div>
                </details>
              </Section>
              <section className="panel combat-temp-hp">
                <label>
                  <span><PhHeart className="temp-hp-visual-icon" weight="duotone" /> PF temporanei</span>
                  <CommitNumberInput
                    value={character.tempHp}
                    min={0}
                    max={999}
                    label="Punti ferita temporanei"
                    onCommit={(value) => patch("tempHp", value)}
                  />
                </label>
              </section>
              <details className="panel combat-recovery">
                <summary className="combat-recovery-summary">
                  <span>
                    <Heart />
                    <b>Riposi e recupero</b>
                  </span>
                  <small>Riposi, dadi vita e tiri contro morte</small>
                </summary>
                <div className="combat-recovery-body">
                <div className="rest-shortcuts">
                  <Button type="button" variant="outline" onClick={shortRest}>
                    <Coffee />
                    <span>
                      <b>Riposo breve</b>
                      <small>Dadi vita e slot del Patto</small>
                    </span>
                  </Button>
                  <Button type="button" variant="outline" onClick={longRest}>
                    <Moon />
                    <span>
                      <b>Riposo lungo</b>
                      <small>PF, slot e metà dadi vita</small>
                    </span>
                  </Button>
                </div>
                {restNotice && (
                  <p className="rest-notice" role="status" aria-live="polite">
                    {restNotice}
                  </p>
                )}
                <div className="health-meta">
                  <div className="hit-dice-cell">
                    <span>Dadi vita · clicca un dado per spenderlo</span>
                    <div>
                      <button
                        onClick={() =>
                          patch(
                            "hitDiceUsed",
                            clamp(
                              character.hitDiceUsed + 1,
                              0,
                              character.level,
                            ),
                          )
                        }
                      >
                        {character.level - character.hitDiceUsed}d{cls.hitDie} ·{" "}
                        {cls.name}
                      </button>
                      {secondaryCls && (
                        <button
                          onClick={() =>
                            patch(
                              "secondaryHitDiceUsed",
                              clamp(
                                character.secondaryHitDiceUsed + 1,
                                0,
                                character.secondaryLevel,
                              ),
                            )
                          }
                        >
                          {character.secondaryLevel -
                            character.secondaryHitDiceUsed}
                          d{secondaryCls.hitDie} · {secondaryCls.name}
                        </button>
                      )}
                    </div>
                    <small>
                      Riposo breve: spendi dadi per curarti · lungo: ne recuperi
                      metà (minimo 1).
                    </small>
                  </div>
                  <div>
                    <span>Successi contro morte</span>
                    <TinyStepper
                      value={character.deathSuccess}
                      min={0}
                      max={3}
                      onChange={(v) => patch("deathSuccess", v)}
                      label="Successi contro morte"
                    />
                  </div>
                  <div>
                    <span>Fallimenti contro morte</span>
                    <TinyStepper
                      value={character.deathFail}
                      min={0}
                      max={3}
                      onChange={(v) => patch("deathFail", v)}
                      label="Fallimenti contro morte"
                    />
                  </div>
                </div>
                </div>
              </details>
              <Section
                title="Attacchi"
                icon={<Swords />}
                className="combat-attacks"
                action={
                  <div className="combat-attack-actions">
                    <span className="initiative-chip">
                      Iniziativa <b>{fmt(initiative)}</b>
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        runSingleCreation("manual-attack", () => {
                          const attackId = createEntityId("attacco");
                          patch("attacks", [
                            ...character.attacks,
                            {
                              id: attackId,
                              name: "Nuovo attacco",
                              ability: "str",
                              proficient: true,
                              damage: "1d6",
                              type: "",
                            },
                          ]);
                          revealInteractionTarget(
                            `manual-attack-${attackId}`,
                          );
                        });
                      }}
                    >
                      <Plus /> Aggiungi
                    </Button>
                  </div>
                }
              >
                {automaticAttackNotes.length > 0 && (
                  <div className="automatic-attack-notes">
                    <div className="automatic-attack-heading">
                      <Sparkles />
                      <span>
                        <b>Bonus calcolati automaticamente</b>
                        <small>In base a classi, sottoclassi e livelli</small>
                      </span>
                    </div>
                    <div className="automatic-attack-grid">
                      {automaticAttackNotes.map((item) => (
                        <article key={`${item.name}-${item.value}`}>
                          <span>{item.name}</span>
                          <b>{item.value}</b>
                          <small>{item.detail}</small>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
                <div className="attack-table">
                  <div className="attack-head">
                    <span>Nome / caratteristica</span>
                    <span>Bonus</span>
                    <span>Danno / tipo / gittata</span>
                  </div>
                  {equipmentAttacks.map((attack) => {
                    const itemAttackBonus =
                      resolvedEffects.attackBonuses[attack.id || ""] || 0;
                    const itemDamageBonus =
                      resolvedEffects.damageBonuses[attack.id || ""] || 0;
                    const bonus =
                      abilityMod(attack.ability) +
                      (attack.proficient ? proficiency : 0) +
                      itemAttackBonus;
                    const base = attackBaseDamage(attack);
                    const damage = base
                      ? base + fmt(abilityMod(attack.ability) + itemDamageBonus)
                      : attack.damage;
                    const extraDamage = activeExtraDamageFor(attack.id);
                    return (
                      <div
                        className="attack-row equipment-attack-row"
                        key={attack.id}
                      >
                        <span className="attack-visual-icon" aria-hidden="true">
                          <PhSword weight="duotone" />
                        </span>
                        <div className="attack-name-cell">
                          <b>{attack.name}</b>
                          <small>
                            Equipaggiata ·{" "}
                            {abilityShortByKey.get(attack.ability)}
                            {attack.proficient ? " · competenza" : ""}
                            {attack.range ? ` · gittata ${attack.range}` : ""}
                          </small>
                        </div>
                        <span className="attack-bonus">
                          {fmt(bonus)}
                          {attackRollEffect && (
                            <small>{attackRollEffect}</small>
                          )}
                        </span>
                        <div className="attack-damage">
                          <span>
                            {damage} {attack.type}
                          </span>
                          {itemAttackBonus || itemDamageBonus ? (
                            <small className="attack-effect">
                              Bonus applicati: {fmt(itemAttackBonus)} colpire ·{" "}
                              {fmt(itemDamageBonus)} danni
                            </small>
                          ) : null}
                          {rageActive && attack.ability === "str" && (
                            <small className="attack-effect">
                              Ira: +{rageDamage} danni
                            </small>
                          )}
                          {extraDamage.map((entry) => (
                            <small className="attack-effect" key={entry.id}>
                              +{entry.dice} {entry.damageType}
                              {entry.activation === "conditional"
                                ? ` · ${entry.condition || "condizionale"}`
                                : entry.activation === "active"
                                  ? " · effetto attivo"
                                  : ""}
                            </small>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  {character.attacks.map((attack, i) => {
                    const bonus =
                      abilityMod(attack.ability) +
                      (attack.proficient ? proficiency : 0);
                    const base = attackBaseDamage(attack);
                    const damage = base
                      ? base + fmt(abilityMod(attack.ability))
                      : attack.damage;
                    return (
                      <div
                        id={`manual-attack-${attack.id || `attacco-${i}`}`}
                        className="attack-row"
                        key={attack.id || `attacco-${i}`}
                      >
                        <span className="attack-visual-icon" aria-hidden="true">
                          <Swords />
                        </span>
                        <div className="attack-name-cell">
                          <input
                            value={attack.name}
                            onChange={(e) =>
                              patch(
                                "attacks",
                                character.attacks.map((a, j) =>
                                  j === i ? { ...a, name: e.target.value } : a,
                                ),
                              )
                            }
                          />
                          <select
                            value={attack.ability}
                            onChange={(e) =>
                              patch(
                                "attacks",
                                character.attacks.map((a, j) =>
                                  j === i
                                    ? {
                                        ...a,
                                        ability: e.target.value as AbilityKey,
                                      }
                                    : a,
                                ),
                              )
                            }
                          >
                            {abilities.map((a) => (
                              <option key={a.key} value={a.key}>
                                {a.short}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="attack-delete"
                            onClick={() => requestManualAttackDelete(i)}
                            aria-label={`Elimina ${attack.name || "attacco"}`}
                            title="Elimina attacco"
                          >
                            <Trash2 />
                          </button>
                          <label>
                            <Checkbox
                              checked={attack.proficient}
                              onCheckedChange={(v) =>
                                patch(
                                  "attacks",
                                  character.attacks.map((a, j) =>
                                    j === i
                                      ? { ...a, proficient: v === true }
                                      : a,
                                  ),
                                )
                              }
                            />{" "}
                            competenza
                          </label>
                        </div>
                        <span className="attack-bonus">
                          {fmt(bonus)}
                          {attackRollEffect && (
                            <small>{attackRollEffect}</small>
                          )}
                        </span>
                        <div className="attack-damage">
                          <input
                            value={damage}
                            onChange={(e) =>
                              patch(
                                "attacks",
                                character.attacks.map((a, j) =>
                                  j === i
                                    ? {
                                        ...a,
                                        damage: e.target.value,
                                        baseDamage: undefined,
                                      }
                                    : a,
                                ),
                              )
                            }
                          />
                          <input
                            value={attack.type}
                            onChange={(e) =>
                              patch(
                                "attacks",
                                character.attacks.map((a, j) =>
                                  j === i ? { ...a, type: e.target.value } : a,
                                ),
                              )
                            }
                          />
                          {rageActive && attack.ability === "str" && (
                            <small className="attack-effect">
                              Ira: +{rageDamage} danni
                            </small>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {activeWildShape && (
                    <div className="attack-row wild-shape-attack-row">
                      <span className="attack-visual-icon" aria-hidden="true">
                        <PhPawPrint weight="duotone" />
                      </span>
                      <div className="attack-name-cell">
                        <b>{activeWildShape.name}</b>
                        <small>Forma selvatica attiva</small>
                      </div>
                      <span className="attack-bonus">
                        {wildShapeAttackBonus(activeWildShape)}
                        {attackRollEffect && <small>{attackRollEffect}</small>}
                      </span>
                      <div className="attack-damage">
                        <span>
                          {activeWildShape.actions || "Nessun attacco inserito"}
                        </span>
                        {rageActive && (
                          <small className="attack-effect">
                            Ira: +{rageDamage} ai danni in mischia con FOR
                          </small>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </Section>
              {(casterEntries.length > 0 || automaticSpeciesSpells.length > 0) && (
                <Section
                  title="Magia"
                  icon={<WandSparkles />}
                  className="combat-resources combat-magic"
                  action={
                    <button
                      className="text-link"
                      onClick={() => setActiveTab("spells")}
                    >
                      Apri grimorio
                    </button>
                  }
                >
                  <div className="magic-summary multiclass-magic">
                    {spellStats.map((stat) => (
                      <div className="magic-class" key={stat.key}>
                        <span>
                          {stat.data.name} · {stat.ability}
                        </span>
                        <b>
                          CD {stat.save} · Attacco {fmt(stat.attack)}
                        </b>
                      </div>
                    ))}
                  </div>
                  {automaticSpeciesSpells.length > 0 && <div className="selected-spell-chips">{automaticSpeciesSpells.map(spell=><span key={spell.name}>{spell.name} · {abilities.find(item=>item.key===spell.ability)?.short}</span>)}</div>}
                  <div className="slot-row">
                    {slots.map(
                      (count, i) =>
                        count > 0 && (
                          <div className="slot-level" key={`standard-${i}`}>
                            <span>{i + 1}°</span>
                            {Array.from({ length: count }, (_, n) => (
                              <button
                                key={n}
                                className={
                                  n < (character.usedSlots[i] || 0)
                                    ? "used"
                                    : ""
                                }
                                onClick={() =>
                                  patch(
                                    "usedSlots",
                                    character.usedSlots.map((v, j) =>
                                      j === i
                                        ? n < v
                                          ? n
                                          : Math.min(count, v + 1)
                                        : v,
                                    ),
                                  )
                                }
                                aria-label={`Slot di ${i + 1}° livello ${n + 1}`}
                              />
                            ))}
                          </div>
                        ),
                    )}
                    {pactSlots.map(
                      (count, i) =>
                        count > 0 && (
                          <div
                            className="slot-level pact-slots"
                            key={`pact-${i}`}
                          >
                            <span>Patto {i + 1}°</span>
                            {Array.from({ length: count }, (_, n) => (
                              <button
                                key={n}
                                className={
                                  n < (character.usedPactSlots[i] || 0)
                                    ? "used"
                                    : ""
                                }
                                onClick={() =>
                                  patch(
                                    "usedPactSlots",
                                    character.usedPactSlots.map((v, j) =>
                                      j === i
                                        ? n < v
                                          ? n
                                          : Math.min(count, v + 1)
                                        : v,
                                    ),
                                  )
                                }
                                aria-label={`Slot del patto di ${i + 1}° livello ${n + 1}`}
                              />
                            ))}
                          </div>
                        ),
                    )}
                  </div>
                </Section>
              )}
            </div>

          </div>
        </TabsContent>

        <TabsContent
          value="builder"
          className={`content-wrap builder-layout editorial-view ${creationMode ? "creation-editor" : "edit-character-view"}`}
        >
          <div>
            <div className="page-intro">
              <span>
                {creationMode ? "CREAZIONE GUIDATA" : "MODIFICA SCHEDA"}
              </span>
              <h1>
                {creationMode
                  ? "Crea il personaggio"
                  : "Modifica il personaggio"}
              </h1>
              <p>
                {creationMode
                  ? "Completa tutti i passaggi. Puoi iniziare direttamente dal livello desiderato."
                  : "Editor completo del personaggio. Le modifiche strutturali mostrano le conseguenze prima di ricalcolare la scheda."}
              </p>
            </div>
            {creationMode && (
              <nav
                className="creation-steps"
                aria-label="Passaggi della creazione"
              >
                {[
                  "Identità",
                  "Caratteristiche",
                  "Progressione",
                  "Background",
                  "Equipaggiamento",
                  "Magia e conferma",
                ].map((label, index) => (
                  <button
                    key={label}
                    className={
                      creationStep === index
                        ? "active"
                        : creationStepComplete(index)
                          ? "done"
                          : ""
                    }
                    onClick={() => setCreationStep(index)}
                  >
                    <b>{creationStepComplete(index) ? "✓" : index + 1}</b>
                    <span>{label}</span>
                  </button>
                ))}
              </nav>
            )}

            {(!creationMode || creationStep === 0) && (
              <Section title="Identità, specie e classe" icon={<UserRound />}>
                <div className="form-grid">
                  <div>
                    <Label>Nome</Label>
                    <Input
                      value={character.name}
                      onChange={(e) => patch("name", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Giocatore</Label>
                    <Input
                      value={character.player}
                      onChange={(e) => patch("player", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Divinità</Label>
                    <Input
                      value={character.deity || ""}
                      placeholder="Nome, culto o fede (facoltativo)"
                      onChange={(e) => patch("deity", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Specie</Label>
                    <Select
                      value={character.speciesKey}
                      onValueChange={requestCreationSpeciesChange}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(species).sort(([,a],[,b])=>a.name.localeCompare(b.name,"it")).map(([k, v]) => (
                          <SelectItem key={k} value={k}>
                            {v.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Classe</Label>
                    <Select
                      value={character.classKey}
                      onValueChange={(value) =>
                        creationMode
                          ? requestCreationClassChange(value)
                          : requestEditPrimaryClass(value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(classes).map(([k, v]) => (
                          <SelectItem key={k} value={k}>
                            {v.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {creationMode ? (
                    <div>
                      <Label>Livello iniziale</Label>
                      <Select
                        value={String(creationTargetLevel)}
                        onValueChange={(v) => changeCreationLevel(Number(v))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 20 }, (_, i) => (
                            <SelectItem key={i + 1} value={String(i + 1)}>
                              Livello {i + 1}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <small>
                        L’app ricostruirà tutte le scelte fino a questo livello.
                      </small>
                    </div>
                  ) : (
                    <div className="edit-locked-field">
                      <Label>Progressione</Label>
                      <strong>
                        {cls.name} {character.level}
                        {secondaryCls
                          ? ` · ${secondaryCls.name} ${character.secondaryLevel}`
                          : ""}
                      </strong>
                      <small>
                        Livello totale {totalLevel}/20 · i nuovi livelli si
                        ottengono da Avanzamento.
                      </small>
                    </div>
                  )}
                  <div>
                    <Label>Allineamento</Label>
                    <Input
                      value={character.alignment}
                      onChange={(e) => patch("alignment", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Esperienza</Label>
                    <CommitNumberInput
                      value={character.xp}
                      min={0}
                      label="Esperienza"
                      onCommit={(value) => patch("xp", value)}
                    />
                  </div>
                  {!creationMode && (
                    <label className="inline-check edit-inspiration">
                      <Checkbox
                        checked={character.inspiration}
                        onCheckedChange={(value) =>
                          patch("inspiration", value === true)
                        }
                      />
                      <span>Ispirazione disponibile</span>
                    </label>
                  )}
                </div>
                <div className="choice-summary">
                  <b>{race.name}</b>
                  <span>
                    {race.traits.map((trait) => trait.name).join(" · ")}
                  </span>
                  <b>{cls.name}</b>
                  <span>
                    Dado vita d{cls.hitDie} · TS{" "}
                    {cls.saves
                      .map((key) => abilities.find((a) => a.key === key)?.short)
                      .join(", ")}{" "}
                    · {classProficiencies[character.classKey]}
                  </span>
                </div>
                {["dragonborn","draconbloodDragonborn","raveniteDragonborn"].includes(character.speciesKey) && <div className="single-choice"><Label>Ascendenza draconica</Label><Select value={speciesChoiceValue("dragonAncestry")||"none"} onValueChange={value=>setSpeciesChoice("dragonAncestry",value==="none"?"":value)}><SelectTrigger><SelectValue placeholder="Scegli il tipo di drago" /></SelectTrigger><SelectContent><SelectItem value="none">Scegli il tipo di drago</SelectItem>{Object.keys(dragonAncestries).map(name=><SelectItem key={name} value={name}>{name} · {dragonAncestries[name].damage} · {dragonAncestries[name].shape}</SelectItem>)}</SelectContent></Select></div>}
                {character.speciesKey === "highElf" && <div className="single-choice"><Label>Trucchetto dell’Elfo Alto</Label><Select value={speciesChoiceValue("highElfCantrip")||"none"} onValueChange={value=>setSpeciesChoice("highElfCantrip",value==="none"?"":value)}><SelectTrigger><SelectValue placeholder="Scegli un trucchetto da Mago" /></SelectTrigger><SelectContent><SelectItem value="none">Scegli un trucchetto</SelectItem>{highElfCantrips.map(name=><SelectItem key={name} value={name}>{name} · INT</SelectItem>)}</SelectContent></Select></div>}
                {["hillDwarf","mountainDwarf"].includes(character.speciesKey) && <div className="single-choice"><Label>Competenza negli strumenti nanici</Label><Select value={speciesChoiceValue("dwarfTool")||"none"} onValueChange={value=>setSpeciesChoice("dwarfTool",value==="none"?"":value)}><SelectTrigger><SelectValue placeholder="Scegli gli strumenti" /></SelectTrigger><SelectContent><SelectItem value="none">Scegli gli strumenti</SelectItem>{dwarfTools.map(name=><SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select></div>}
                {character.speciesKey === "halfElf" && <div className="form-grid compact"><div><Label>Bonus caratteristica 1</Label><Select value={halfElfAbilityChoices[0]||"none"} onValueChange={value=>setSpeciesChoice("halfElfAbilities",[value,halfElfAbilityChoices[1]].filter(item=>item&&item!=="none").join("|"))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli caratteristica</SelectItem>{abilities.filter(item=>item.key!=="cha"&&item.key!==halfElfAbilityChoices[1]).map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div><div><Label>Bonus caratteristica 2</Label><Select value={halfElfAbilityChoices[1]||"none"} onValueChange={value=>setSpeciesChoice("halfElfAbilities",[halfElfAbilityChoices[0],value].filter(item=>item&&item!=="none").join("|"))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli caratteristica</SelectItem>{abilities.filter(item=>item.key!=="cha"&&item.key!==halfElfAbilityChoices[0]).map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div><div><Label>Competenza 1</Label><Select value={halfElfSkillChoices[0]||"none"} onValueChange={value=>setSpeciesChoice("halfElfSkills",[value,halfElfSkillChoices[1]].filter(item=>item&&item!=="none").join("|"))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli abilità</SelectItem>{skills.filter(item=>item.key!==halfElfSkillChoices[1]).map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div><div><Label>Competenza 2</Label><Select value={halfElfSkillChoices[1]||"none"} onValueChange={value=>setSpeciesChoice("halfElfSkills",[halfElfSkillChoices[0],value].filter(item=>item&&item!=="none").join("|"))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli abilità</SelectItem>{skills.filter(item=>item.key!==halfElfSkillChoices[0]).map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div></div>}
                {character.speciesKey === "variantHuman" && <div className="form-grid compact"><div><Label>Bonus caratteristica 1</Label><Select value={variantHumanAbilityChoices[0]||"none"} onValueChange={value=>setSpeciesChoice("variantHumanAbilities",[value,variantHumanAbilityChoices[1]].filter(item=>item&&item!=="none").join("|"))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli caratteristica</SelectItem>{abilities.filter(item=>item.key!==variantHumanAbilityChoices[1]).map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div><div><Label>Bonus caratteristica 2</Label><Select value={variantHumanAbilityChoices[1]||"none"} onValueChange={value=>setSpeciesChoice("variantHumanAbilities",[variantHumanAbilityChoices[0],value].filter(item=>item&&item!=="none").join("|"))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli caratteristica</SelectItem>{abilities.filter(item=>item.key!==variantHumanAbilityChoices[0]).map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div><div><Label>Competenza</Label><Select value={speciesChoiceValue("variantHumanSkill")||"none"} onValueChange={value=>setSpeciesChoice("variantHumanSkill",value==="none"?"":value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli abilità</SelectItem>{skills.map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div><div><Label>Talento</Label><Select value={speciesChoiceValue("variantHumanFeat")||"none"} onValueChange={value=>setSpeciesFeatChoice("variantHumanFeat",value==="none"?"":value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">{featCatalogLoading?"Caricamento talenti…":"Scegli talento"}</SelectItem>{feats.map(feat=><SelectItem key={feat.name} value={feat.name}>{feat.name}</SelectItem>)}</SelectContent></Select></div></div>}
                {character.speciesKey === "customLineage" && <div className="form-grid compact"><div><Label>Aumento di caratteristica +2</Label><Select value={speciesChoiceValue("customLineageAbility")||"none"} onValueChange={value=>setSpeciesChoice("customLineageAbility",value==="none"?"":value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli caratteristica</SelectItem>{abilities.map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div><div><Label>Talento</Label><Select value={speciesChoiceValue("customLineageFeat")||"none"} onValueChange={value=>setSpeciesFeatChoice("customLineageFeat",value==="none"?"":value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">{featCatalogLoading?"Caricamento talenti…":"Scegli talento"}</SelectItem>{feats.map(feat=><SelectItem key={feat.name} value={feat.name}>{feat.name}</SelectItem>)}</SelectContent></Select></div>{speciesChoiceValue("option:1")==="Competenza"&&<div><Label>Competenza del Tratto Variabile</Label><Select value={speciesChoiceValue("customLineageSkill")||"none"} onValueChange={value=>setSpeciesChoice("customLineageSkill",value==="none"?"":value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli abilità</SelectItem>{skills.map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div>}</div>}
                {needsFlexibleAsi && <div className="form-grid compact"><div><Label>Schema aumenti</Label><Select value={flexibleAsiMode} onValueChange={value=>patch("classChoices",{...character.classChoices,"species:flexibleAsiMode":value,"species:flexibleAsiAbilities":""})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="2+1">+2 e +1</SelectItem><SelectItem value="1+1+1">+1, +1 e +1</SelectItem></SelectContent></Select></div>{Array.from({length:flexibleAsiMode==="1+1+1"?3:2},(_,index)=><div key={index}><Label>{flexibleAsiMode==="1+1+1"?`Caratteristica +1 (${index+1})`:index===0?"Caratteristica +2":"Caratteristica +1"}</Label><Select value={flexibleAsiChoices[index]||"none"} onValueChange={value=>{const next=[...flexibleAsiChoices];if(value==="none")next.splice(index,1);else next[index]=value as AbilityKey;setSpeciesChoice("flexibleAsiAbilities",next.filter(Boolean).join("|"));}}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli caratteristica</SelectItem>{abilities.filter(item=>!flexibleAsiChoices.includes(item.key)||flexibleAsiChoices[index]===item.key).map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div>)}</div>}
                {needsOneSpeciesAbility && <div className="single-choice"><Label>Aumento di caratteristica +1</Label><Select value={speciesChoiceValue("bonusAbility")||"none"} onValueChange={value=>setSpeciesChoice("bonusAbility",value==="none"?"":value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli caratteristica</SelectItem>{abilities.filter(item=>!race.bonuses[item.key]).map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div>}
                {selectableSpellAbilitySpecies.has(character.speciesKey) && <div className="single-choice"><Label>Caratteristica da incantatore della specie</Label><Select value={speciesChoiceValue("spellAbility")||"none"} onValueChange={value=>setSpeciesChoice("spellAbility",value==="none"?"":value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli caratteristica</SelectItem>{abilities.filter(item=>["int","wis","cha"].includes(item.key)).map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div>}
                {activeSpeciesChoiceDefinitions.map((definition,index)=>{
                  if(character.speciesKey==="simicHybrid"&&index===1&&(creationMode?creationTargetLevel:totalLevel)<5)return null;
                  const choiceKey=`option:${index}`;
                  const selected=speciesChoiceValue(choiceKey).split("|").filter(Boolean);
                  const limit=definition.limit||1;
                  return <div className={limit>1?"form-grid compact":"single-choice"} key={choiceKey}>{Array.from({length:limit},(_,choiceIndex)=><div key={choiceIndex}><Label>{limit>1?`${definition.label} ${choiceIndex+1}`:definition.label}</Label><Select value={selected[choiceIndex]||"none"} onValueChange={value=>{const next=[...selected];if(value==="none")next.splice(choiceIndex,1);else next[choiceIndex]=value;setSpeciesChoice(choiceKey,next.filter(Boolean).join("|"));}}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli opzione</SelectItem>{definition.options.filter(option=>!selected.includes(option.value)||selected[choiceIndex]===option.value).map(option=><SelectItem key={option.value} value={option.value}>{skills.find(skill=>skill.key===option.value)?.name||option.label}</SelectItem>)}</SelectContent></Select></div>)}</div>;
                })}
                {character.speciesKey==="kobold"&&koboldLegacy==="Astuzia"&&<div className="single-choice"><Label>Competenza dell’Astuzia cobolda</Label><Select value={speciesChoiceValue("koboldSkill")||"none"} onValueChange={value=>setSpeciesChoice("koboldSkill",value==="none"?"":value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli abilità</SelectItem>{skills.filter(item=>["arcana","investigation","medicine","sleight","survival"].includes(item.key)).map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div>}
                {character.speciesKey==="kobold"&&koboldLegacy==="Stregoneria Draconica"&&<div className="form-grid compact"><div><Label>Trucchetto da Stregone</Label><Select value={speciesChoiceValue("koboldCantrip")||"none"} onValueChange={value=>setSpeciesChoice("koboldCantrip",value==="none"?"":value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli trucchetto</SelectItem>{koboldCantrips.map(name=><SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select></div><div><Label>Caratteristica da incantatore</Label><Select value={speciesChoiceValue("koboldSpellAbility")||"none"} onValueChange={value=>setSpeciesChoice("koboldSpellAbility",value==="none"?"":value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Scegli caratteristica</SelectItem>{abilities.filter(item=>["int","wis","cha"].includes(item.key)).map(item=><SelectItem key={item.key} value={item.key}>{item.name}</SelectItem>)}</SelectContent></Select></div></div>}
              </Section>
            )}

            {!creationMode && (
              <Section title="Classi, livelli e sottoclassi" icon={<BookOpen />}>
                <p className="section-help">
                  Qui puoi correggere o ridurre una progressione esistente. Un
                  nuovo livello, una nuova multiclasse e le relative competenze
                  si ottengono esclusivamente dalla schermata Avanzamento.
                </p>
                <div className="edit-progression-list">
                  <article className="edit-progression-class">
                    <header>
                      <div>
                        <small>Classe principale</small>
                        <b>{cls.name} · livello {character.level}</b>
                      </div>
                      {character.level > 1 && (
                        <div className="edit-level-correction">
                          <Label>Riduci a</Label>
                          <Select
                            value={String(character.level)}
                            onValueChange={(value) =>
                              requestEditPrimaryLevel(Number(value))
                            }
                          >
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {Array.from(
                                { length: character.level },
                                (_, index) => index + 1,
                              ).map((level) => (
                                <SelectItem key={level} value={String(level)}>
                                  Livello {level}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </header>
                    <div className="edit-progression-controls">
                      <div>
                        <Label>Sottoclasse principale</Label>
                        <Select
                          value={character.subclass || "none"}
                          disabled={
                            character.level <
                            subclassUnlockLevel[character.classKey]
                          }
                          onValueChange={(value) =>
                            requestCreationSubclassChange(
                              value === "none" ? "" : value,
                            )
                          }
                        >
                          <SelectTrigger><SelectValue placeholder="Scegli sottoclasse" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">
                              {character.level < subclassUnlockLevel[character.classKey]
                                ? `Disponibile dal livello ${subclassUnlockLevel[character.classKey]}`
                                : "Scegli sottoclasse"}
                            </SelectItem>
                            {cls.subclasses.map((name) => (
                              <SelectItem key={name} value={name}>
                                {name} · {subclassSources[name]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </article>
                  {secondaryCls ? (
                    <article className="edit-progression-class secondary">
                      <header>
                        <div>
                          <small>Multiclasse esistente</small>
                          <b>{secondaryCls.name} · livello {character.secondaryLevel}</b>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => requestEditSecondaryClass("none")}
                        >
                          <Minus /> Rimuovi multiclasse
                        </Button>
                      </header>
                      <div className="edit-progression-controls">
                        {character.secondaryLevel > 1 && (
                          <div>
                            <Label>Riduci livello multiclasse</Label>
                            <Select
                              value={String(character.secondaryLevel)}
                              onValueChange={(value) =>
                                requestEditSecondaryLevel(Number(value))
                              }
                            >
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {Array.from(
                                  { length: character.secondaryLevel },
                                  (_, index) => index + 1,
                                ).map((level) => (
                                  <SelectItem key={level} value={String(level)}>
                                    Livello {level}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                        <div>
                          <Label>Sottoclasse multiclasse</Label>
                          <Select
                            value={character.secondarySubclass || "none"}
                            disabled={
                              character.secondaryLevel <
                              subclassUnlockLevel[character.secondaryClassKey]
                            }
                            onValueChange={(value) =>
                              requestEditSecondarySubclass(
                                value === "none" ? "" : value,
                              )
                            }
                          >
                            <SelectTrigger><SelectValue placeholder="Scegli sottoclasse" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">
                                {character.secondaryLevel <
                                subclassUnlockLevel[character.secondaryClassKey]
                                  ? `Disponibile dal livello ${subclassUnlockLevel[character.secondaryClassKey]}`
                                  : "Scegli sottoclasse"}
                              </SelectItem>
                              {secondaryCls.subclasses.map((name) => (
                                <SelectItem key={name} value={name}>
                                  {name} · {subclassSources[name]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </article>
                  ) : (
                    <div className="edit-progression-empty">
                      <b>Nessuna multiclasse</b>
                      <span>
                        Per ottenerne una il personaggio deve guadagnare un
                        livello, rispettare i requisiti di entrambe le classi e
                        completare le competenze concesse.
                      </span>
                    </div>
                  )}
                </div>
                <div className="edit-progression-summary">
                  <span>
                    Livello totale <b>{totalLevel}/20</b>
                  </span>
                  <span>
                    Bonus competenza <b>{fmt(proficiency)}</b>
                  </span>
                  <span>
                    Dadi vita <b>d{cls.hitDie}{secondaryCls ? ` / d${secondaryCls.hitDie}` : ""}</b>
                  </span>
                </div>
                <div className="edit-progression-action">
                  <Button onClick={() => setActiveTab("levelup")}>
                    <Plus /> Apri Avanzamento
                  </Button>
                  <small>
                    Aggiunge un solo livello alla volta e applica tutti i
                    requisiti della progressione.
                  </small>
                </div>
              </Section>
            )}

            {(!creationMode || creationStep === 1) && (
              <>
                <Section title="Caratteristiche" icon={<Dices />}>
                  <p className="section-help">
                    {creationMode
                      ? "Inserisci i sei valori prima dei bonus di specie. Gli aumenti ottenuti nei livelli successivi vengono applicati nella fase Progressione."
                      : `Correggi i valori base. Il limite attuale è ${maximumEditableBaseScore}; i bonus di specie e talento vengono riapplicati automaticamente. Gli aumenti disponibili dipendono dagli spazi di progressione non usati per i talenti.`}
                  </p>
                  {creationMode && <div className="form-grid compact ability-method-row">
                    <div>
                      <Label>Metodo di generazione</Label>
                      <Select
                        value={creationAbilityMethod}
                        onValueChange={(value) =>
                          changeCreationAbilityMethod(value as CreationAbilityMethod)
                        }
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="manual">Tiri manuali</SelectItem>
                          <SelectItem value="standard">Matrice standard</SelectItem>
                          <SelectItem value="pointBuy">Acquisto punti · 27</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="locked-field">
                      <Label>Controllo</Label>
                      <strong>
                        {creationAbilityMethod === "pointBuy"
                          ? `${creationPointBuySpent}/27 punti`
                          : creationAbilityMethod === "standard"
                            ? "15 · 14 · 13 · 12 · 10 · 8"
                            : "Valori da 3 a 18"}
                      </strong>
                    </div>
                  </div>}
                  <div className="score-builder">
                    {abilities.map((a) => (
                      <div key={a.key}>
                        <span>{a.name}</span>
                        {creationMode && creationAbilityMethod === "standard" ? (
                          <Select
                            value={String(character.scores[a.key])}
                            onValueChange={(value) =>
                              changeStandardAbilityScore(a.key, Number(value))
                            }
                          >
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {standardAbilityArray.map((value) => (
                                  <SelectItem key={value} value={String(value)}>{value}</SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <TinyStepper
                            value={character.scores[a.key]}
                            min={
                              creationMode && creationAbilityMethod === "pointBuy"
                                ? 8
                                : 3
                            }
                            max={
                              creationMode && creationAbilityMethod === "pointBuy"
                                ? 15
                                : creationMode
                                  ? 18
                                  : maximumEditableBaseScore
                            }
                            onChange={(v) => changeCreationScore(a.key, v)}
                            label={a.name}
                          />
                        )}
                        <small>
                          {creationMode ? (
                            <>
                              Specie {fmt(creationSpeciesBonuses[a.key] || 0)} · iniziale{" "}
                              <b>{creationResolvedEffects.scores[a.key]}</b>
                            </>
                          ) : (
                            <>
                              Base {character.scores[a.key]} · totale{" "}
                              <b>{finalScore(a.key)}</b>
                              {` · max base ${maximumEditableBaseScore}`}
                            </>
                          )}
                        </small>
                      </div>
                    ))}
                  </div>
                </Section>
                <Section title="Competenze nelle abilità" icon={<Check />}>
                  <p className="section-help">
                    {creationMode
                      ? `Scegli ${cls.skillChoices} abilità tra quelle evidenziate. Le competenze automatiche della specie sono già applicate; quelle del background verranno aggiunte nel passaggio dedicato.`
                      : "Correggi soltanto le competenze scelte alla creazione. L’expertise e le competenze automatiche restano legate alle capacità che le concedono."}
                  </p>
                  {!creationMode && (
                    <div
                      className={`edit-skill-budget${editableSkillCount > editableSkillLimit || hasUncontrolledExpertise ? " invalid" : ""}`}
                    >
                      <span>
                        Competenze manuali <b>{editableSkillCount}/{editableSkillLimit}</b>
                      </span>
                      <small>
                        {hasUncontrolledExpertise
                          ? "È presente expertise assegnata manualmente: rimuovila e usa la scelta di classe o talento corretta."
                          : editableSkillCount > editableSkillLimit
                            ? "Rimuovi le competenze oltre il limite prima di salvare."
                            : "Il limite comprende classe, background ed eventuale competenza da multiclasse."}
                      </small>
                    </div>
                  )}
                  <div className="proficiency-picker">
                    {skills.map((skill) => {
                      const automatic = creationMode
                        ? creationAutomaticSkillRank(skill.key)
                        : resolvedEffects.minimumSkillRanks[skill.key] || 0;
                      const rank = Math.max(
                        character.skillRanks[skill.key] || 0,
                        automatic,
                      );
                      const suggested = (
                        classSkillOptions[character.classKey] || []
                      ).includes(skill.key);
                      return (
                        <button
                          key={skill.key}
                          className={`${rank ? "selected " : ""}${suggested || automatic || !creationMode ? "suggested" : "unavailable"}`}
                          disabled={
                            Boolean(automatic) ||
                            (creationMode && !suggested) ||
                            (!creationMode &&
                              rank === 0 &&
                              editableSkillCount >= editableSkillLimit)
                          }
                          onClick={() => cycleRank(skill.key)}
                        >
                          <i>{rank === 2 ? "◆" : rank === 1 ? "●" : "○"}</i>
                          <span>{skill.name}</span>
                          <small>
                            {automatic
                              ? "Automatica da specie, classe o talento"
                              : suggested
                                ? "Selezionabile"
                                : creationMode
                                  ? "Non prevista"
                                    : rank > 1
                                      ? "Da correggere"
                                      : rank === 1
                                          ? "Competenza scelta"
                                          : "Non selezionata"}
                          </small>
                        </button>
                      );
                    })}
                  </div>
                </Section>
              </>
            )}

            {!creationMode && (
              <>
                <Section title="Talenti" icon={<Sparkles />}>
                  <p className="section-help">
                    I nuovi talenti si ottengono dalla specie, durante la
                    creazione o con Avanzamento ai livelli previsti dalla
                    classe. Qui puoi correggere un talento già acquisito e
                    completarne le scelte.
                  </p>
                  <div
                    className={`edit-feat-budget${progressionFeatOverflow ? " invalid" : ""}`}
                  >
                    <span>
                      Talenti dalla progressione{" "}
                      <b>{progressionFeatNames.length}/{progressionFeatSlots}</b>
                    </span>
                    <small>
                      {progressionFeatOverflow
                        ? `Rimuovi ${progressionFeatOverflow} ${progressionFeatOverflow === 1 ? "talento non concesso" : "talenti non concessi"} prima di salvare.`
                        : speciesGrantedFeatNames.length
                          ? `A parte: ${speciesGrantedFeatNames.join(", ")} è concesso dalla specie.`
                          : "Ogni spazio deriva da un livello di aumento caratteristiche della classe."}
                    </small>
                  </div>
                  <div className="edit-feat-list">
                    {character.feats.length === 0 && (
                      <div className="feat-empty">Nessun talento selezionato.</div>
                    )}
                    {character.feats.map((name) => {
                      const failure = featPrerequisiteFailure(
                        name,
                        editFeatContext,
                      );
                      const choicesComplete = featChoicesComplete(
                        name,
                        character.classChoices,
                      );
                      const locked = speciesGrantedFeatNames.includes(name);
                      const progressionIndex = progressionFeatNames.indexOf(name);
                      const exceedsSlot =
                        !locked && progressionIndex >= progressionFeatSlots;
                      return (
                        <article
                          key={name}
                          className={`edit-feat-card${failure || !choicesComplete || exceedsSlot ? " invalid" : ""}`}
                        >
                          <header>
                            <div>
                              <b>{name}</b>
                              <small>
                                {locked
                                  ? "Concesso dalla specie"
                                  : exceedsSlot
                                    ? "Non concesso dalla progressione attuale"
                                    : failure ||
                                    (!choicesComplete
                                      ? "Completa le scelte obbligatorie"
                                      : "Concesso da un livello di classe")}
                              </small>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={locked}
                              onClick={() => requestEditFeatToggle(name)}
                            >
                              <Minus /> Rimuovi
                            </Button>
                          </header>
                          {failure && (
                            <span className="dependency-warning">{failure}</span>
                          )}
                          {!locked && !exceedsSlot && (
                            <div className="edit-feat-replacement">
                              <Label>Sostituisci con un altro talento</Label>
                              <Select
                                value="none"
                                onValueChange={(value) =>
                                  requestEditFeatReplacement(name, value)
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Scegli un talento" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="none">Mantieni {name}</SelectItem>
                                  {feats
                                    .filter(
                                      (feat) =>
                                        feat.name === name ||
                                        !character.feats.includes(feat.name),
                                    )
                                    .map((feat) => (
                                      <SelectItem key={feat.name} value={feat.name}>
                                        {feat.name}
                                        {feat.prerequisite
                                          ? ` · ${feat.prerequisite}`
                                          : ""}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}
                          {renderFeatChoices(name)}
                        </article>
                      );
                    })}
                  </div>
                </Section>
                {editClassChoices.length > 0 && (
                  <Section title="Scelte di classe e sottoclasse" icon={<BookOpen />}>
                    <p className="section-help">
                      Le scelte disponibili dipendono dalle classi, dalle
                      sottoclassi e dai livelli impostati sopra.
                    </p>
                    <div className="class-choice-list">
                      {editClassChoices.map(({ entry, item }) => (
                        <div
                          className="edit-class-choice"
                          key={`${entry.key}-${item.key}`}
                        >
                          <small>
                            {classes[entry.key].name} {entry.level}
                          </small>
                          {renderClassChoice(
                            item,
                            entry.key,
                            entry.level,
                          )}
                        </div>
                      ))}
                    </div>
                  </Section>
                )}
              </>
            )}

            {creationMode && creationStep === 2 && (
              <>
                <Section
                  title={`Punti ferita · livelli 1–${creationTargetLevel}`}
                  icon={<Heart />}
                >
                  <p className="section-help">
                    Il 1° livello usa automaticamente il massimo del dado vita.
                    Per ogni livello successivo inserisci solo il risultato del
                    dado: Costituzione e gli altri bonus vengono sommati
                    automaticamente.
                  </p>
                  <div className="hp-level-grid">
                    {creationHpRolls
                      .slice(0, creationTargetLevel)
                      .map((value, index) => (
                        <label key={index}>
                          <span>
                            Livello {index + 1}
                            {index === 0 ? " · massimo" : ""}
                          </span>
                          <CommitNumberInput
                            value={value}
                            min={1}
                            max={cls.hitDie}
                            disabled={index === 0}
                            label={`Punti ferita base del livello ${index + 1}`}
                            onCommit={(nextValue) =>
                              setCreationHpRolls((values) =>
                                values.map((n, i) =>
                                  i === index
                                    ? nextValue
                                    : n,
                                ),
                              )
                            }
                          />
                          <small>
                            d{cls.hitDie}
                            {index > 0
                              ? ` · media ${Math.floor(cls.hitDie / 2) + 1}`
                              : ""}
                          </small>
                        </label>
                      ))}
                  </div>
                  <div className="hp-calculation">
                    <span>
                      Dadi vita <b>{creationRawHp}</b>
                    </span>
                    <span>
                      COS {fmt(creationConMod)} × {creationTargetLevel}{" "}
                      <b>{fmt(creationConMod * creationTargetLevel)}</b>
                    </span>
                    <span>
                      Razza/talenti{" "}
                      <b>{fmt(creationResolvedEffects.maxHpBonus)}</b>
                    </span>
                    <strong>PF massimi {creationMaxHp}</strong>
                  </div>
                </Section>
                {creationTargetLevel >=
                  subclassUnlockLevel[character.classKey] && (
                  <Section
                    title={`Sottoclasse · sbloccata al livello ${subclassUnlockLevel[character.classKey]}`}
                    icon={<Sparkles />}
                  >
                    <div className="single-choice">
                      <Select
                        value={character.subclass || "none"}
                        onValueChange={(v) =>
                          requestCreationSubclassChange(v === "none" ? "" : v)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Scegli sottoclasse" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">
                            Scegli sottoclasse
                          </SelectItem>
                          {cls.subclasses.map((name) => (
                            <SelectItem key={name} value={name}>
                              {name} · {subclassSources[name]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </Section>
                )}
                {creationAsiLevels.map((level) => {
                  const choice = creationAsi[level] || {
                    type: "none" as const,
                    ability1: "str" as AbilityKey,
                    ability2: "dex" as AbilityKey,
                    feat: "none",
                  };
                  return (
                    <Section
                      key={level}
                      title={`Livello ${level} · aumento caratteristiche o talento`}
                      icon={<Plus />}
                    >
                      <div className="levelup-choice">
                        <Select
                          value={choice.type}
                          onValueChange={(v) =>
                            setCreationAsi((current) => ({
                              ...current,
                              [level]: {
                                ...choice,
                                type: v as CreationAsi["type"],
                              },
                            }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">
                              Scegli cosa ottenere
                            </SelectItem>
                            <SelectItem value="asi">
                              Aumento caratteristiche
                            </SelectItem>
                            <SelectItem value="feat">
                              Talento opzionale
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        {choice.type === "asi" ? (
                          <div className="form-grid compact">
                            <Select
                              value={choice.ability1}
                              onValueChange={(v) =>
                                setCreationAsi((current) => ({
                                  ...current,
                                  [level]: {
                                    ...choice,
                                    ability1: v as AbilityKey,
                                  },
                                }))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {abilities.map((a) => (
                                  <SelectItem key={a.key} value={a.key}>
                                    +1 {a.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Select
                              value={choice.ability2}
                              onValueChange={(v) =>
                                setCreationAsi((current) => ({
                                  ...current,
                                  [level]: {
                                    ...choice,
                                    ability2: v as AbilityKey,
                                  },
                                }))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {abilities.map((a) => (
                                  <SelectItem key={a.key} value={a.key}>
                                    +1 {a.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        ) : choice.type === "feat" ? (
                          <Select
                            value={choice.feat}
                            onValueChange={(v) =>
                              setCreationAsi((current) => ({
                                ...current,
                                [level]: { ...choice, feat: v },
                              }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Scegli talento" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">
                                Scegli talento
                              </SelectItem>
                              {feats
                                .filter(
                                  (feat) =>
                                    !creationFeats.includes(feat.name) ||
                                    feat.name === choice.feat,
                                )
                                .map((feat) => (
                                  <SelectItem key={feat.name} value={feat.name}>
                                    {feat.name}
                                    {feat.source ? ` · ${feat.source}` : ""}
                                    {feat.prerequisite
                                      ? ` · ${feat.prerequisite}`
                                      : ""}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <small>
                            La scelta è obbligatoria per completare la
                            creazione.
                          </small>
                        )}
                      </div>
                    </Section>
                  );
                })}
                {creationFeats.length > 0 && (
                  <Section title="Scelte dei talenti" icon={<Sparkles />}>
                    <p className="section-help">
                      Le scelte richieste dai talenti sono obbligatorie e i loro effetti vengono applicati subito al ricalcolo.
                    </p>
                    {[...new Set(creationFeats)].map((feat) => (
                      <div key={feat} className="levelup-choice">
                        <Label>{feat}</Label>
                        {featPrerequisiteFailure(feat, creationFeatContext) && <small className="dependency-warning">{featPrerequisiteFailure(feat, creationFeatContext)}</small>}
                        {renderFeatChoices(feat)}
                      </div>
                    ))}
                  </Section>
                )}
                {creationClassChoices.length > 0 && (
                  <Section title="Scelte di classe" icon={<BookOpen />}>
                    <p className="section-help">
                      Le scelte meccaniche sono guidate e rispettano
                      automaticamente il numero previsto dal livello. I dettagli
                      narrativi restano liberi e facoltativi.
                    </p>
                    <div className="class-choice-list">
                      {creationClassChoices.map((item) =>
                        renderClassChoice(
                          item,
                          character.classKey,
                          creationTargetLevel,
                          true,
                        ),
                      )}
                    </div>
                  </Section>
                )}
              </>
            )}

            {(!creationMode || creationStep === 3) && (
              <Section title="Background e personalità" icon={<Feather />}>
                <div className="form-grid">
                  <div>
                    <Label>Background</Label>
                    <Select
                      value={character.background}
                      onValueChange={(v) => {
                        if (!creationMode) {
                          requestEditBackgroundChange(v);
                          return;
                        }
                        patch("background", v);
                        patch(
                          "classChoices",
                          Object.fromEntries(
                            Object.entries(character.classChoices).filter(
                              ([key]) => !key.startsWith("background:"),
                            ),
                          ),
                        );
                        setCreationBackgroundSkills(
                          backgroundProfiles[v].skills,
                        );
                        setCreationLanguageChoices([]);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {backgrounds.map((name) => (
                          <SelectItem key={name} value={name}>
                            {name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Privilegio</Label>
                    <Input readOnly value={creationBackground.feature} />
                  </div>
                  <div>
                    <Label>Strumenti</Label>
                    <Input readOnly value={creationBackground.tools} />
                  </div>
                  {creationBackgroundToolOptions.length > 0 && (
                    <div>
                      <Label>Competenza negli strumenti</Label>
                      <Select
                        value={character.classChoices["background:tool"] || "none"}
                        onValueChange={(value) =>
                          patch("classChoices", {
                            ...character.classChoices,
                            "background:tool": value === "none" ? "" : value,
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Scegli la competenza" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Scegli la competenza</SelectItem>
                          {creationBackgroundToolOptions.map((tool) => (
                            <SelectItem key={tool} value={tool}>{tool}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  {creationMode ? (
                    <div>
                      <Label>Lingue automatiche</Label>
                      <Input
                        readOnly
                        value={fixedCreationLanguages.join(", ")}
                      />
                      <small>
                        {creationBackground.languages === "—"
                          ? "Nessuna lingua aggiuntiva dal background."
                          : `Background: ${creationBackground.languages.toLocaleLowerCase("it")}.`}
                      </small>
                    </div>
                  ) : (
                    <div>
                      <Label>Lingue</Label>
                      <Input
                        value={character.languages}
                        onChange={(e) => patch("languages", e.target.value)}
                      />
                    </div>
                  )}
                </div>
                {creationMode ? (
                  <>
                    <div className="form-grid compact background-choice">
                      <div>
                        <Label>Competenza del background 1</Label>
                        <Select
                          value={creationBackgroundSkills[0]}
                          onValueChange={(v) =>
                            setCreationBackgroundSkills([
                              v as SkillKey,
                              creationBackgroundSkills[1],
                            ])
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {skills.map((skill) => (
                              <SelectItem key={skill.key} value={skill.key}>
                                {skill.name}
                                {creationBackground.skills.includes(skill.key)
                                  ? " · prevista"
                                  : ""}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Competenza del background 2</Label>
                        <Select
                          value={creationBackgroundSkills[1]}
                          onValueChange={(v) =>
                            setCreationBackgroundSkills([
                              creationBackgroundSkills[0],
                              v as SkillKey,
                            ])
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {skills.map((skill) => (
                              <SelectItem key={skill.key} value={skill.key}>
                                {skill.name}
                                {creationBackground.skills.includes(skill.key)
                                  ? " · prevista"
                                  : ""}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    {requiredCreationLanguageChoices > 0 && (
                      <div className="form-grid compact language-choices">
                        {Array.from(
                          { length: requiredCreationLanguageChoices },
                          (_, index) => (
                            <div key={index}>
                              <Label>Lingua aggiuntiva {index + 1}</Label>
                              <Select
                                value={creationLanguageChoices[index] || "none"}
                                onValueChange={(value) =>
                                  setCreationLanguageChoices((current) => {
                                    const next = [...current];
                                    if (value === "none") next.splice(index, 1);
                                    else next[index] = value;
                                    return next.filter(Boolean);
                                  })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Scegli lingua" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="none">
                                    Scegli lingua
                                  </SelectItem>
                                  {creationLanguageOptions
                                    .filter(
                                      (language) =>
                                        !creationLanguageChoices.includes(
                                          language,
                                        ) ||
                                        creationLanguageChoices[index] ===
                                          language,
                                    )
                                    .map((language) => (
                                      <SelectItem
                                        key={language}
                                        value={language}
                                      >
                                        {language}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                          ),
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="background-skills">
                    <b>Competenze previste</b>
                    {creationBackground.skills.map((key) => (
                      <span key={key}>
                        {skills.find((skill) => skill.key === key)?.name}
                      </span>
                    ))}
                  </div>
                )}
                <div className="form-grid story-grid">
                  <div>
                    <Label>Tratti caratteriali</Label>
                    <Textarea
                      value={character.personality}
                      onChange={(e) => patch("personality", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Ideali</Label>
                    <Textarea
                      value={character.ideals}
                      onChange={(e) => patch("ideals", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Legami</Label>
                    <Textarea
                      value={character.bonds}
                      onChange={(e) => patch("bonds", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Difetti</Label>
                    <Textarea
                      value={character.flaws}
                      onChange={(e) => patch("flaws", e.target.value)}
                    />
                  </div>
                  <div className="story-wide">
                    <Label>Storia e descrizione</Label>
                    <Textarea
                      value={character.notes}
                      onChange={(e) => patch("notes", e.target.value)}
                    />
                  </div>
                </div>
              </Section>
            )}

            {creationMode && creationStep === 4 && (
              <>
                <Section title="Equipaggiamento iniziale" icon={<Backpack />}>
                  <p className="section-help">
                    Parti da una proposta della classe, poi scegli i singoli
                    elementi. Le opzioni consigliate compaiono per prime; il
                    contenuto del background viene aggiunto automaticamente.
                  </p>
                  <div className="equipment-choices">
                    {classEquipment[character.classKey].map((pack, index) => (
                      <button
                        key={pack.label}
                        className={
                          creationEquipmentIndex === index ? "selected" : ""
                        }
                        onClick={() => {
                          setCreationEquipmentIndex(index);
                          setCreationEquipmentSelection(
                            equipmentSelectionForPackage(pack),
                          );
                        }}
                      >
                        <b>{pack.label}</b>
                        <span>{pack.equipment}</span>
                      </button>
                    ))}
                  </div>
                  <div className="initial-equipment-grid">
                    <div>
                      <Label>Arma principale</Label>
                      <Select
                        value={creationEquipmentSelection.mainWeapon || "none"}
                        onValueChange={(value) =>
                          setCreationEquipmentSelection((current) => ({
                            ...current,
                            mainWeapon: value === "none" ? "" : value,
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Scegli l’arma" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Scegli l’arma</SelectItem>
                          {creationMeleeWeaponOptions.map((weapon) => (
                            <SelectItem key={weapon.name} value={weapon.name}>
                              {weapon.name}
                              {creationSuggestedWeaponNames.has(weapon.name)
                                ? " · consigliata"
                                : ""}
                              {!creationWeaponProficient(weapon)
                                ? " · non competente"
                                : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Arma secondaria</Label>
                      <Select
                        value={creationEquipmentSelection.secondaryWeapon || "none"}
                        onValueChange={(value) =>
                          setCreationEquipmentSelection((current) => ({
                            ...current,
                            secondaryWeapon: value === "none" ? "" : value,
                          }))
                        }
                      >
                        <SelectTrigger><SelectValue placeholder="Nessuna" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Nessuna</SelectItem>
                          {creationMeleeWeaponOptions.map((weapon) => (
                            <SelectItem key={weapon.name} value={weapon.name}>
                              {weapon.name}
                              {creationSuggestedWeaponNames.has(weapon.name)
                                ? " · consigliata"
                                : ""}
                              {!creationWeaponProficient(weapon)
                                ? " · non competente"
                                : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Arma a distanza</Label>
                      <Select
                        value={creationEquipmentSelection.rangedWeapon || "none"}
                        onValueChange={(value) =>
                          setCreationEquipmentSelection((current) => ({
                            ...current,
                            rangedWeapon: value === "none" ? "" : value,
                          }))
                        }
                      >
                        <SelectTrigger><SelectValue placeholder="Nessuna" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Nessuna</SelectItem>
                          {creationRangedWeaponOptions.map((weapon) => (
                            <SelectItem key={weapon.name} value={weapon.name}>
                              {weapon.name}
                              {creationSuggestedWeaponNames.has(weapon.name)
                                ? " · consigliata"
                                : ""}
                              {!creationWeaponProficient(weapon)
                                ? " · non competente"
                                : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Armatura</Label>
                      <Select
                        value={creationEquipmentSelection.armor}
                        onValueChange={(armor) =>
                          setCreationEquipmentSelection((current) => ({
                            ...current,
                            armor,
                          }))
                        }
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {creationArmorOptions.map((armor) => (
                            <SelectItem key={armor.name} value={armor.name}>
                              {armor.name}
                              {armor.name === creationEquipment.armor
                                ? " · consigliata"
                                : ""}
                              {!creationArmorAllowedFor(armor)
                                ? " · non consentita al Druido"
                                : !creationArmorProficient(armor)
                                ? " · non competente"
                                : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <label className={
                      creationEquipmentSelection.shield && !creationShieldProficient
                        ? "initial-shield incompatible"
                        : "initial-shield"
                    }>
                      <Checkbox
                        checked={creationEquipmentSelection.shield}
                        onCheckedChange={(checked) =>
                          setCreationEquipmentSelection((current) => ({
                            ...current,
                            shield: checked === true,
                          }))
                        }
                      />
                      <span>
                        <b>Scudo</b>
                        <small>
                          +2 CA
                          {!creationShieldProficient ? " · non competente" : ""}
                        </small>
                      </span>
                    </label>
                  </div>
                  {creationEquipmentWarnings.length > 0 && (
                    <div className="equipment-warning" role="alert">
                      <b>Equipaggiamento non compatibile</b>
                      {creationEquipmentWarnings.map((warning) => (
                        <span key={warning}>{warning}</span>
                      ))}
                    </div>
                  )}
                  <div className="background-equipment">
                    <b>{character.background}</b>
                    <span>
                      {creationBackground.equipment} · {creationBackground.gold}{" "}
                      mo
                    </span>
                  </div>
                </Section>
                <Section title="Risultato difesa e attacchi" icon={<Shield />}>
                  <div className="equipment-result">
                    <div>
                      <small>Armatura</small>
                      <b>
                        {creationSelectedArmor.name}
                        {creationEquipmentSelection.shield ? " + scudo" : ""} · CA{" "}
                        {creationAc}
                      </b>
                    </div>
                    <div>
                      <small>Attacchi creati</small>
                      <b>
                        {creationPreviewAttacks
                          .map((attack) => {
                            const attackBonus =
                              creationAbilityMod(attack.ability) +
                              (attack.proficient
                                ? profByLevel(creationTargetLevel)
                                : 0);
                            return `${attack.name} ${fmt(attackBonus)} · ${attack.damage}${fmt(creationAbilityMod(attack.ability))}${attack.proficient ? "" : " · non competente"}`;
                          })
                          .join("; ") || "Nessuno"}
                      </b>
                    </div>
                  </div>
                </Section>
              </>
            )}

            {creationMode && creationStep === 5 && (
              <>
                <Section title="Incantesimi iniziali" icon={<WandSparkles />}>
                  {!hasSpellcastingFor(character.classKey, creationTargetLevel, character.subclass) ? (
                    <div className="feat-empty">
                      La classe non possiede incantesimi al livello selezionato.
                    </div>
                  ) : (
                    <>
                      <p className="section-help">
                        {spellSelectionGuidance(
                          character.classKey,
                          creationTargetLevel,
                          creationAbilityMod(creationCastingAbility),
                          character.subclass,
                        )}{" "}
                        Potrai modificarli anche dalla sezione Incantesimi.
                      </p>
                      <SpellLimitSummary
                        rules={creationSpellRules}
                        status={{
                          ...creationSpellStatus,
                          valid: creationSpellSelectionComplete,
                        }}
                      />
                      <div className="creation-spells">
                        {creationSpellOptions.map((spell) => {
                          const selected = character.prepared.includes(
                            spell.name,
                          );
                          const selectable = canSelectSpell(
                            spell.name,
                            creationSpellRules,
                          );
                          return (
                            <button
                              key={`${spell.name}-${spell.source || "core"}`}
                              className={selected ? "selected" : ""}
                              disabled={!selected && !selectable}
                              title={
                                !selected && !selectable
                                  ? "Limite raggiunto"
                                  : undefined
                              }
                              onClick={() =>
                                togglePrepared(spell.name, creationSpellRules)
                              }
                            >
                              <Check />
                              <span>
                                <b>{spell.name}</b>
                                <small>
                                  {spell.level === 0
                                    ? "Trucchetto"
                                    : `${spell.level}° livello`}{" "}
                                  · {spell.school}
                                </small>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </Section>
                <Section title="Controllo finale" icon={<Check />}>
                  <div className="final-review">
                    <div>
                      <span>Personaggio</span>
                      <b>
                        {character.name} · {race.name}
                      </b>
                    </div>
                    <div>
                      <span>Classe</span>
                      <b>
                        {cls.name} {creationTargetLevel}
                        {character.subclass ? ` · ${character.subclass}` : ""}
                      </b>
                    </div>
                    <div>
                      <span>PF massimi</span>
                      <b>{creationMaxHp}</b>
                    </div>
                    <div>
                      <span>Talenti</span>
                      <b>{creationFeats.join(", ") || "Nessuno"}</b>
                    </div>
                    <div>
                      <span>Background</span>
                      <b>{character.background}</b>
                    </div>
                    <div>
                      <span>Equipaggiamento</span>
                      <b>
                        {[
                          creationEquipmentSelection.mainWeapon,
                          creationEquipmentSelection.secondaryWeapon,
                          creationEquipmentSelection.rangedWeapon,
                          creationSelectedArmor.name,
                          creationEquipmentSelection.shield ? "Scudo" : "",
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </b>
                    </div>
                  </div>
                  <div className="dependency-checklist">
                    <header>
                      <b>Scelte obbligatorie</b>
                      <span>
                        {
                          activeCreationDependencies.filter(
                            (item) => item.complete,
                          ).length
                        }
                        /{activeCreationDependencies.length} complete
                      </span>
                    </header>
                    {activeCreationDependencies.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        className={item.complete ? "complete" : "missing"}
                        onClick={() =>
                          !item.complete && setCreationStep(item.step)
                        }
                      >
                        <i>{item.complete ? <Check /> : "!"}</i>
                        <span>
                          <b>{item.label}</b>
                          <small>
                            {item.complete ? "Completata" : item.detail}
                          </small>
                        </span>
                      </button>
                    ))}
                  </div>
                  <Button
                    className="complete-character"
                    onClick={completeCreation}
                    disabled={Boolean(
                      firstMissingDependency(creationDependencies),
                    )}
                  >
                    <Check /> Crea personaggio e apri la scheda
                  </Button>
                </Section>
              </>
            )}

            {!creationMode && (
              <>
                {(casterEntries.length > 0 || automaticSpeciesSpells.length > 0) && (
                  <Section
                    title="Incantesimi"
                    icon={<WandSparkles />}
                    action={
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setActiveTab("spells")}
                      >
                        Apri grimorio
                      </Button>
                    }
                  >
                    {spellCatalogLoading ? (
                      <div className="feat-empty">
                        Caricamento del conteggio…
                      </div>
                    ) : (
                      <>
                        <SpellLimitSummary
                          rules={spellSelectionRules}
                          status={spellSelectionStatus}
                        />
                        <div className="selected-spell-chips">
                          {preparedForActiveClasses.map((name) => {
                            const selectedClassLabels = spellSourceStatesFor(
                              spellByName.get(name),
                            )
                              .filter((source) => source.selected)
                              .map((source) => source.label);
                            return (
                              <button
                                key={name}
                                disabled={automaticSpellNames.has(name)}
                                onClick={() => togglePrepared(name)}
                              >
                                {name}
                                {selectedClassLabels.length > 0
                                  ? ` · ${selectedClassLabels.join(" · ")}`
                                  : ""}
                                {automaticSpellNames.has(name) ? (
                                  <Check />
                                ) : (
                                  <Minus />
                                )}
                              </button>
                            );
                          })}
                          {preparedForActiveClasses.length === 0 && (
                            <span>Nessun incantesimo selezionato.</span>
                          )}
                        </div>
                      </>
                    )}
                  </Section>
                )}
                <Section title="Punti ferita" icon={<Heart />}>
                  <div className="hp-calculation">
                    <span>
                      Dadi vita <b>{rawHitPoints}</b>
                    </span>
                    <span>
                      COS {fmt(conMod)} × {totalLevel}{" "}
                      <b>{fmt(constitutionHp)}</b>
                    </span>
                    <span>
                      Razza/classi/talenti{" "}
                      <b>{fmt(resolvedEffects.maxHpBonus)}</b>
                    </span>
                    <strong>PF massimi {maxHp}</strong>
                  </div>
                  <p className="section-help">
                    I PF vengono ricalcolati automaticamente dal motore degli
                    effetti.
                  </p>
                  <div className="form-grid compact hp-base-form">
                    <div>
                      <Label>Somma dei risultati dei dadi vita</Label>
                      <CommitNumberInput
                        value={rawHitPoints}
                        min={totalLevel}
                        max={maximumRawHitPoints}
                        label="Somma dei risultati dei dadi vita"
                        onCommit={setBaseHitPoints}
                      />
                      <small>
                        Inserisci il totale e premi Invio oppure esci dal campo.
                        Costituzione, razza, classe e talenti vengono aggiunti
                        automaticamente.
                      </small>
                    </div>
                  </div>
                </Section>
                <Section
                  title="Equipaggiamento e difesa"
                  icon={<Shield />}
                  action={
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setActiveTab("inventory")}
                    >
                      <Backpack /> Gestisci inventario
                    </Button>
                  }
                >
                  <div className="defense-builder">
                    <div className="defense-fields">
                      <div>
                        <Label>Metodo di difesa</Label>
                        <p className="edit-defense-method">{defenseModeLabel}</p>
                        <small>
                          Il metodo operativo si gestisce dalla schermata Inventario.
                        </small>
                      </div>
                      <div>
                        <Label>Equipaggiamento</Label>
                        <p className="edit-equipment-summary">
                          {structuredEquipmentText || "Nessun oggetto nell’inventario."}
                        </p>
                      </div>
                    </div>
                    <div className="defense-preview">
                      <Shield />
                      <small>Classe Armatura</small>
                      <b>{ac}</b>
                      <span>{fullDefenseFormula}</span>
                    </div>
                  </div>
                  <div className="edit-equipment-list">
                    {character.equipmentItems
                      .filter((item) => item.mode === "sheet")
                      .map((item) => (
                      <label key={item.id}>
                        <Checkbox
                          checked={item.equipped}
                          disabled={item.kind === "item"}
                          onCheckedChange={(checked) =>
                            requestEquipmentToggle(item.id, checked === true)
                          }
                        />
                        <span>
                          <b>{item.name}</b>
                          <small>
                            {item.kind === "weapon"
                              ? "Arma"
                              : item.kind === "armor"
                                ? "Armatura"
                                : item.kind === "shield"
                                  ? "Scudo"
                                  : "Oggetto"}
                            {item.equipped ? " · equipaggiato" : " · posseduto"}
                          </small>
                        </span>
                      </label>
                    ))}
                    {character.equipmentItems.length === 0 && (
                      <div className="feat-empty">
                        Nessun oggetto strutturato nell’inventario.
                      </div>
                    )}
                  </div>
                </Section>
                <Button
                  onClick={handleSaveCurrentCharacter}
                  disabled={
                    saveFeedback === "saving" ||
                    progressionFeatOverflow > 0 ||
                    editableSkillCount > editableSkillLimit ||
                    hasUncontrolledExpertise
                  }
                  aria-busy={saveFeedback === "saving"}
                  className={saveFeedback === "saved" ? "action-success" : ""}
                >
                  {saveFeedback === "saved" ? <Check /> : <Save />}
                  {saveFeedback === "saving"
                    ? "Salvataggio…"
                    : saveFeedback === "saved"
                      ? "Salvato"
                      : "Salva modifiche"}
                </Button>
              </>
            )}
            {creationMode && (
              <div className="creation-navigation">
                <Button
                  variant="outline"
                  disabled={creationStep === 0}
                  onClick={() =>
                    setCreationStep((step) => Math.max(0, step - 1))
                  }
                >
                  Indietro
                </Button>
                <span>
                  Passaggio {creationStep + 1} di 6
                  {!creationStepComplete(creationStep) && creationStep < 5 && (
                    <small>Completa le scelte obbligatorie di questo passaggio.</small>
                  )}
                </span>
                <Button
                  disabled={
                    creationStep === 5 || !creationStepComplete(creationStep)
                  }
                  onClick={() =>
                    setCreationStep((step) => Math.min(5, step + 1))
                  }
                >
                  Continua
                </Button>
              </div>
            )}
          </div>
          <aside className="builder-summary">
            <span className="avatar-rune large">
              {character.name.slice(0, 1) || "?"}
            </span>
            <h2>{character.name || "Senza nome"}</h2>
            <p>
              {race.name}
              <br />
              {cls.name} {creationMode ? creationTargetLevel : character.level}
              {character.subclass ? ` · ${character.subclass}` : ""}
            </p>
            <div className="summary-numbers">
              <div>
                <b>{creationMode ? creationAc : ac}</b>
                <span>CA</span>
              </div>
              <div>
                <b>{creationMode ? creationMaxHp : maxHp}</b>
                <span>PF</span>
              </div>
              <div>
                <b>
                  {fmt(
                    profByLevel(
                      creationMode ? creationTargetLevel : totalLevel,
                    ),
                  )}
                </b>
                <span>Competenza</span>
              </div>
            </div>
            {creationMode ? (
              <div className="summary-traits">
                <h3>Tratti di specie</h3>
                {race.traits.map((t) => (
                  <div key={t.name}>
                    <b>{t.name}</b>
                    <span>{t.text}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="edit-summary-checks">
                <h3>Controlli della scheda</h3>
                <div className="complete">
                  <Check />
                  <span>
                    <b>Progressione protetta</b>
                    <small>Nuovi livelli e multiclasse solo da Avanzamento.</small>
                  </span>
                </div>
                <div className={progressionFeatOverflow ? "invalid" : "complete"}>
                  {progressionFeatOverflow ? "!" : <Check />}
                  <span>
                    <b>Talenti {progressionFeatNames.length}/{progressionFeatSlots}</b>
                    <small>
                      {progressionFeatOverflow
                        ? "Sono presenti talenti non concessi."
                        : "Numero compatibile con i livelli di classe."}
                    </small>
                  </span>
                </div>
                <div
                  className={
                    editableSkillCount > editableSkillLimit ||
                    hasUncontrolledExpertise
                      ? "invalid"
                      : "complete"
                  }
                >
                  {editableSkillCount > editableSkillLimit ||
                  hasUncontrolledExpertise
                    ? "!"
                    : <Check />}
                  <span>
                    <b>Competenze {editableSkillCount}/{editableSkillLimit}</b>
                    <small>
                      {hasUncontrolledExpertise
                        ? "Expertise manuale da correggere."
                        : editableSkillCount > editableSkillLimit
                          ? "Limite superato."
                          : "Scelte entro il limite disponibile."}
                    </small>
                  </span>
                </div>
              </div>
            )}
            {!creationMode && (
              <Button className="w-full" onClick={() => setActiveTab("sheet")}>
                <Shield /> Torna alla scheda
              </Button>
            )}
          </aside>
        </TabsContent>

        <TabsContent value="levelup" className="content-wrap builder-layout">
          <div>
            <div className="page-intro">
              <span>PROGRESSIONE DEL PERSONAGGIO</span>
              <h1>Avanzamento di livello</h1>
              <p>
                Ogni avanzamento aumenta il livello della classe scelta, i PF
                base e tutti i modificatori collegati.
              </p>
            </div>
            <Section title="Scegli come avanzare" icon={<Plus />}>
              <div className="form-grid compact">
                <div>
                  <Label>Tipo di avanzamento</Label>
                  <Select
                    value={advanceMode}
                    onValueChange={(v) => {
                      setAdvanceMode(v as "primary" | "multiclass");
                      setLevelUpSubclass("");
                      setLevelUpFeat("none");
                      setLevelUpSpell("none");
                      setMulticlassSkill("");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="primary">
                        Avanza nella classe esistente · {cls.name}
                      </SelectItem>
                      <SelectItem value="multiclass">
                        {secondaryCls
                          ? `Avanza in ${secondaryCls.name}`
                          : "Aggiungi una seconda classe"}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {advanceMode === "multiclass" && (
                  <div>
                    <Label>Classe da aggiungere/avanzare</Label>
                    <Select
                      value={advanceClassKey || "none"}
                      onValueChange={(v) => {
                        setAdvanceClassKey(v === "none" ? "" : v);
                        setLevelUpSubclass("");
                        setLevelUpFeat("none");
                        setLevelUpSpell("none");
                        setMulticlassSkill("");
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Scegli classe" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Scegli classe</SelectItem>
                        {Object.entries(classes)
                          .filter(
                            ([key]) =>
                              key !== character.classKey &&
                              (!character.secondaryClassKey ||
                                key === character.secondaryClassKey),
                          )
                          .map(([key, data]) => (
                            <SelectItem key={key} value={key}>
                              {data.name}
                              {character.secondaryClassKey === key
                                ? ` · livello ${character.secondaryLevel}`
                                : ""}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {advanceMode === "multiclass" &&
                  !character.secondaryClassKey &&
                  advanceTargetKey &&
                  availableMulticlassSkills.length > 0 && (
                    <div>
                      <Label>Competenza ottenuta dal multiclasse</Label>
                      <Select
                        value={multiclassSkill || "none"}
                        onValueChange={(value) =>
                          setMulticlassSkill(
                            value === "none" ? "" : (value as SkillKey),
                          )
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Scegli una competenza" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">
                            Scegli una competenza
                          </SelectItem>
                          {availableMulticlassSkills.map((key) => (
                            <SelectItem key={key} value={key}>
                              {skillByKey.get(key)?.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <small>
                        {classes[advanceTargetKey].name} concede una sola
                        competenza di abilità quando viene acquisita tramite
                        multiclasse.
                      </small>
                    </div>
                  )}
                <div className="advance-hp-field">
                  <Label>PF base ottenuti al nuovo livello</Label>
                  <TinyStepper
                    value={manualAdvanceHp}
                    min={1}
                    max={advanceHitDie}
                    onChange={(value) => setAdvanceHpGain(String(value))}
                    label="PF base ottenuti al nuovo livello"
                  />
                  <div className="advance-hp-presets">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setAdvanceHpGain(String(averageAdvanceHp))}
                    >
                      Media {averageAdvanceHp}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setAdvanceHpGain(String(advanceHitDie))}
                    >
                      Massimo {advanceHitDie}
                    </Button>
                  </div>
                  <small>
                    Puoi scrivere direttamente il risultato del tiro oppure
                    usare −/+. Costituzione, razza e talenti vengono aggiunti
                    automaticamente.
                  </small>
                </div>
              </div>
              {advanceTargetKey && (
                <div className="unlock-summary">
                  <b>
                    {classes[advanceTargetKey].name}: dal livello{" "}
                    {advanceTargetLevel} al {nextClassLevel}
                  </b>
                  <span>
                    {classes[advanceTargetKey].features
                      .filter((feature) => feature.level === nextClassLevel)
                      .map((feature) => feature.name)
                      .join(" · ") ||
                      "Nessuna nuova capacità di classe elencata"}
                  </span>
                </div>
              )}
              {advanceTargetKey &&
                levelUpClassChoices.map((item) =>
                  renderClassChoice(item, advanceTargetKey, nextClassLevel),
                )}
              {unlocksSubclass && (
                <div className="levelup-choice">
                  <Label>
                    Sottoclasse sbloccata al livello {nextClassLevel}
                  </Label>
                  <Select
                    value={levelUpSubclass || "none"}
                    onValueChange={(v) =>
                      setLevelUpSubclass(v === "none" ? "" : v)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Scegli la sottoclasse" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">
                        Scegli la sottoclasse
                      </SelectItem>
                      {classes[advanceTargetKey].subclasses.map((name) => (
                        <SelectItem key={name} value={name}>
                          {name} · {subclassSources[name]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <small>
                    Questa scelta è obbligatoria per completare
                    l&apos;avanzamento.
                  </small>
                </div>
              )}
              {unlocksAsi && (
                <div className="levelup-choice">
                  <Label>Aumento dei Punteggi di Caratteristica</Label>
                  <Select
                    value={levelUpChoice}
                    onValueChange={(v) => setLevelUpChoice(v as "asi" | "feat")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asi">
                        +1 a due caratteristiche
                      </SelectItem>
                      <SelectItem value="feat">
                        Talento opzionale al posto dell&apos;aumento
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {levelUpChoice === "asi" ? (
                    <div className="form-grid compact">
                      <Select
                        value={levelUpAbility1}
                        onValueChange={(v) =>
                          setLevelUpAbility1(v as AbilityKey)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {abilities.map((a) => (
                            <SelectItem key={a.key} value={a.key}>
                              {a.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Select
                        value={levelUpAbility2}
                        onValueChange={(v) =>
                          setLevelUpAbility2(v as AbilityKey)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {abilities.map((a) => (
                            <SelectItem key={a.key} value={a.key}>
                              {a.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : (
                    <>
                      <Select value={levelUpFeat} onValueChange={setLevelUpFeat}>
                        <SelectTrigger>
                          <SelectValue placeholder="Scegli talento" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Scegli talento</SelectItem>
                          {feats
                            .filter(
                              (feat) => !character.feats.includes(feat.name),
                            )
                            .map((feat) => {
                              const failure = featPrerequisiteFailure(feat.name, levelUpFeatContext);
                              return (
                                <SelectItem key={feat.name} value={feat.name} disabled={Boolean(failure)}>
                                  {feat.name}
                                  {feat.source ? ` · ${feat.source}` : ""}
                                  {failure ? ` · ${failure}` : feat.prerequisite ? ` · ${feat.prerequisite}` : ""}
                                </SelectItem>
                              );
                            })}
                        </SelectContent>
                      </Select>
                      {levelUpFeat !== "none" && renderFeatChoices(levelUpFeat)}
                    </>
                  )}
                </div>
              )}
              {advanceTargetKey &&
                hasSpellcastingFor(
                  advanceTargetKey,
                  advanceTargetKey === character.classKey ? character.level + 1 : character.secondaryClassKey === advanceTargetKey ? character.secondaryLevel + 1 : 1,
                  advanceTargetSubclass,
                ) &&
                levelUpSpellOptions.length > 0 && (
                  <div className="levelup-choice">
                    <Label>
                      Incantesimo da aggiungere (se previsto dalla classe)
                    </Label>
                    <Select
                      value={levelUpSpell}
                      onValueChange={setLevelUpSpell}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Nessuno" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">
                          Nessuno / classe a preparazione
                        </SelectItem>
                        {levelUpSpellOptions.map((spell) => (
                          <SelectItem key={spell.name} value={spell.name}>
                            {spell.name} ·{" "}
                            {spell.level === 0
                              ? "trucchetto"
                              : `${spell.level}°`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <small>
                      Per le classi a preparazione puoi gestire gli incantesimi
                      dalla sezione Incantesimi.
                    </small>
                  </div>
                )}
              <div className="levelup-preview">
                <div>
                  <span>Livello attuale</span>
                  <b>{totalLevel}</b>
                </div>
                <div>
                  <span>PF massimi attuali</span>
                  <b>{maxHp}</b>
                </div>
                <div>
                  <span>PF base inseriti</span>
                  <b>+{manualAdvanceHp}</b>
                </div>
                <div>
                  <span>Prossimo bonus competenza</span>
                  <b>{fmt(profByLevel(Math.min(20, totalLevel + 1)))}</b>
                </div>
              </div>
              <div className="dependency-checklist compact">
                <header>
                  <b>Dipendenze dell’avanzamento</b>
                  <span>
                    {
                      activeLevelUpDependencies.filter((item) => item.complete)
                        .length
                    }
                    /{activeLevelUpDependencies.length} complete
                  </span>
                </header>
                {activeLevelUpDependencies.map((item) => (
                  <div
                    key={item.id}
                    className={item.complete ? "complete" : "missing"}
                  >
                    <i>{item.complete ? <Check /> : "!"}</i>
                    <span>
                      <b>{item.label}</b>
                      <small>
                        {item.complete ? "Verificata" : item.detail}
                      </small>
                    </span>
                  </div>
                ))}
              </div>
              <Button
                onClick={advanceLevel}
                disabled={Boolean(firstMissingDependency(levelUpDependencies))}
              >
                <Plus /> Avanza di un livello
              </Button>
            </Section>
            <Section title="Cosa viene aggiornato" icon={<Check />}>
              <ul className="section-help">
                <li>livello della classe scelta e capacità sbloccate;</li>
                <li>PF base e PF massimi, inclusi bonus di razza e talenti;</li>
                <li>
                  bonus di competenza, tiri salvezza, abilità, CA, slot e
                  incantesimi;
                </li>
                <li>competenze in armi e armature della nuova classe.</li>
              </ul>
            </Section>
          </div>
          <aside className="builder-summary">
            <span className="avatar-rune large">
              {character.name.slice(0, 1) || "?"}
            </span>
            <h2>{character.name || "Senza nome"}</h2>
            <p>
              {classLabel}
              <br />
              Livello totale {totalLevel}
            </p>
            <div className="summary-numbers">
              <div>
                <b>{maxHp}</b>
                <span>PF massimi</span>
              </div>
              <div>
                <b>{fmt(proficiency)}</b>
                <span>Competenza</span>
              </div>
              <div>
                <b>{rawHitPoints}</b>
                <span>Dadi vita</span>
              </div>
            </div>
            <Button className="w-full" onClick={() => setActiveTab("sheet")}>
              <Shield /> Vai alla scheda
            </Button>
          </aside>
        </TabsContent>

        <TabsContent value="spells" className="content-wrap editorial-view spells-view">
          <div className="page-intro with-stats">
            <div>
              <span>
                GRIMORIO ·{" "}
                {casterEntries
                  .map((e) => e.data.name.toUpperCase())
                  .join(" / ") || "NESSUNA CLASSE MAGICA"}
              </span>
              <h1>Incantesimi</h1>
              <p>
                {casterEntries
                  .map(
                    (e) =>
                      `${e.data.name}: fino al ${spellLevelFor(e.key, e.level, e.subclass)}° livello`,
                  )
                  .join(" · ") ||
                  (automaticSpeciesSpells.length ? `Magia razziale di ${race.name}.` : "Il personaggio non possiede classi incantatrici.")}
              </p>
            </div>
            {(spellStats.length > 0 || speciesSpellAbility) && (
              <div className="spell-math multiclass-spell-math">
                {spellStats.map((stat) => {
                  const rule = spellSelectionRules.find(
                    (item) => item.classKey === stat.key,
                  );
                  const count = rule
                    ? spellSelectionStatus.byClass[rule.classKey]
                    : undefined;
                  return (
                    <div key={stat.key}>
                      <span>
                        {stat.data.name} · {stat.ability}
                      </span>
                      <b>CD {stat.save}</b>
                      <em>Bonus attacco {fmt(stat.attack)}</em>
                      {rule && count && (
                        <small className="spell-selection-by-class">
                          {rule.mode === "known" ? "Conosciuti" : "Preparati"}{" "}
                          {count.leveled}/{rule.maxLeveled} · Trucchetti{" "}
                          {count.cantrips}/{rule.maxCantrips}
                        </small>
                      )}
                    </div>
                  );
                })}
                {speciesSpellAbility && <div><span>{race.name} · {abilities.find(item=>item.key===speciesSpellAbility)?.short}</span><b>CD {speciesSpellSave}</b><em>Bonus attacco {fmt(speciesSpellAttack)}</em></div>}
              </div>
            )}
          </div>
          {(slots.some((count) => count > 0) ||
            pactSlots.some((count) => count > 0)) && (
            <section className="spell-slot-summary" aria-label="Slot incantesimo">
              <div>
                <b>Slot normali</b>
                <div className="slot-row">
                  {slots.map(
                    (count, index) =>
                      count > 0 && (
                        <div className="slot-level" key={`spell-page-${index}`}>
                          <span>{index + 1}°</span>
                          {Array.from({ length: count }, (_, slot) => (
                            <button
                              key={slot}
                              className={
                                slot < (character.usedSlots[index] || 0)
                                  ? "used"
                                  : ""
                              }
                              onClick={() =>
                                patch(
                                  "usedSlots",
                                  character.usedSlots.map((value, slotIndex) =>
                                    slotIndex === index
                                      ? slot < value
                                        ? slot
                                        : Math.min(count, value + 1)
                                      : value,
                                  ),
                                )
                              }
                              aria-label={`Slot di ${index + 1}° livello ${slot + 1}`}
                            />
                          ))}
                        </div>
                      ),
                  )}
                </div>
              </div>
              {pactSlots.some((count) => count > 0) && (
                <div className="pact-slot-group">
                  <b>Slot del Patto</b>
                  <div className="slot-row">
                    {pactSlots.map(
                      (count, index) =>
                        count > 0 && (
                          <div className="slot-level pact-slots" key={`pact-page-${index}`}>
                            <span>{index + 1}°</span>
                            {Array.from({ length: count }, (_, slot) => (
                              <button
                                key={slot}
                                className={
                                  slot < (character.usedPactSlots[index] || 0)
                                    ? "used"
                                    : ""
                                }
                                onClick={() =>
                                  patch(
                                    "usedPactSlots",
                                    character.usedPactSlots.map((value, slotIndex) =>
                                      slotIndex === index
                                        ? slot < value
                                          ? slot
                                          : Math.min(count, value + 1)
                                        : value,
                                    ),
                                  )
                                }
                                aria-label={`Slot del Patto di ${index + 1}° livello ${slot + 1}`}
                              />
                            ))}
                          </div>
                        ),
                    )}
                  </div>
                </div>
              )}
            </section>
          )}
          {spellSelectionRules.length > 0 && (
            <aside
              className="prepared-list prepared-list-top"
              aria-label={`${spellSelectionNoun} divisi per classe`}
            >
              <h2>{spellSelectionNoun} per classe</h2>
              {spellSelectionRules.map((rule) => {
                const count = spellSelectionStatus.byClass[rule.classKey] || {
                  leveled: 0,
                  cantrips: 0,
                };
                const selectedNames = [
                  ...(spellSelectionStatus.assignmentsByClass[rule.classKey] || []),
                ].sort((left, right) => {
                  const leftSpell = spellByName.get(left);
                  const rightSpell = spellByName.get(right);
                  return (
                    (leftSpell?.level || 0) - (rightSpell?.level || 0) ||
                    left.localeCompare(right, "it")
                  );
                });
                return (
                  <section className="prepared-class-group" key={rule.classKey}>
                    <header>
                      <div>
                        <b>{rule.className}</b>
                        <small>
                          Trucchetti {count.cantrips} / {rule.maxCantrips}
                        </small>
                      </div>
                      <strong>
                        {count.leveled} / {rule.maxLeveled}{" "}
                        {rule.mode === "known" ? "conosciuti" : "preparati"}
                      </strong>
                    </header>
                    <div className="prepared-class-spells">
                      {selectedNames.map((name) => {
                        const spell = spellByName.get(name);
                        return (
                          <button
                            type="button"
                            key={name}
                            onClick={() =>
                              togglePreparedForClass(name, rule.classKey)
                            }
                            title={`Rimuovi da ${rule.className}`}
                          >
                            <span>
                              <b>{name}</b>
                              <small>
                                {spell?.level === 0
                                  ? "Trucchetto"
                                  : `${spell?.level || "?"}° livello`}
                              </small>
                            </span>
                            <Minus />
                          </button>
                        );
                      })}
                      {selectedNames.length === 0 && (
                        <span className="prepared-class-empty">
                          Nessun incantesimo selezionato.
                        </span>
                      )}
                    </div>
                  </section>
                );
              })}
              <p>
                Il limite viene calcolato automaticamente per classe, livello
                e caratteristica da incantatore.
              </p>
            </aside>
          )}
          {casterEntries.length === 0 && automaticSpeciesSpells.length === 0 ? (
            <div className="empty-state">
              <WandSparkles />
              <h2>Il personaggio non usa incantesimi</h2>
              <p>
                Le capacità delle classi sono disponibili nella sezione
                Capacità.
              </p>
            </div>
          ) : spellCatalogLoading && !spells.length ? (
            <div className="empty-state">
              <WandSparkles />
              <h2>Caricamento del grimorio</h2>
              <p>Il catalogo viene aperto solo quando serve.</p>
            </div>
          ) : (
            <>
              {automaticGrantedSpells.length > 0 && (
                <Section title="Incantesimi automatici" icon={<Sparkles />}>
                  <div className="class-resource-grid">
                    {automaticGrantedSpells.map((spell) => (
                      <article key={`${spell.source}-${spell.name}`}>
                        <div>
                          <b>{spell.name}</b>
                          <small>
                            {spell.source} · sempre disponibile, non conta nel limite
                          </small>
                        </div>
                      </article>
                    ))}
                  </div>
                </Section>
              )}
              <div className="spell-toolbar">
                <div className="search-box">
                  <Search />
                  <Input
                    placeholder="Cerca un incantesimo..."
                    value={spellSearch}
                    onChange={(e) => {
                      setSpellSearch(e.target.value);
                      setVisibleSpellCount(40);
                    }}
                  />
                </div>
                <Select
                  value={spellLevel}
                  onValueChange={(v) => {
                    setSpellLevel(v);
                    setVisibleSpellCount(40);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tutti i livelli</SelectItem>
                    <SelectItem value="0">Trucchetti</SelectItem>
                    {Array.from({ length: maxSpellLevel }, (_, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>
                        {i + 1}° livello
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={spellSource}
                  onValueChange={(v) => {
                    setSpellSource(v);
                    setVisibleSpellCount(40);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Fonte" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tutti i manuali</SelectItem>
                    {spellSources.map((source) => (
                      <SelectItem key={source} value={source}>
                        {source}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={activeSpellClassFilter}
                  onValueChange={(v) => {
                    setSpellClassFilter(v);
                    setVisibleSpellCount(40);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Classe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tutte le classi</SelectItem>
                    {spellClassSources.map((source) => (
                      <SelectItem key={source.key} value={source.key}>
                        {source.label}
                      </SelectItem>
                    ))}
                    {spellClassSources.some((source) => source.pact) && (
                      <SelectItem value="pact">Solo Pact Magic</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="spell-layout">
                <div className="spell-list">
                  {visibleClassSpells.map((spell) => {
                    const automatic = automaticSpellNames.has(
                      spell.name,
                    );
                    const sourceStates = spellSourceStatesFor(spell);
                    const prepared =
                      automatic ||
                      character.prepared.includes(canonicalSpellName(spell.name)) ||
                      sourceStates.some((source) => source.selected);
                    const selectable = canSelectSpell(spell.name);
                    return (
                      <article
                        key={`${spell.name}-${spell.source || "core"}`}
                        className={`${prepared ? "prepared " : ""}${!prepared && !selectable ? "selection-locked" : ""}`}
                      >
                        <button
                          type="button"
                          className="prepare"
                          disabled={automatic || (!prepared && !selectable)}
                          title={
                            automatic
                              ? "Sempre disponibile dalla specie o sottoclasse"
                              : !prepared && !selectable
                                ? "Limite raggiunto"
                                : undefined
                          }
                          onClick={() => togglePrepared(spell.name)}
                          aria-pressed={prepared}
                          aria-label={`${automatic ? "Automatico" : prepared ? "Rimuovi" : "Seleziona"} ${spell.name}`}
                        >
                          {prepared ? <Check /> : null}
                        </button>
                        <div className="spell-copy">
                          <div>
                            <h3>{spell.name}</h3>
                            {sourceStates.length > 0 && (
                              <div
                                className="spell-source-toggles"
                                aria-label={`Classi per ${spell.name}`}
                              >
                                {sourceStates.map((source) => {
                                  const sourceSelectable =
                                    source.selected ||
                                    canSelectSpellForClass(
                                      spell.name,
                                      source.key,
                                    );
                                  return (
                                    <button
                                      key={source.key}
                                      type="button"
                                      className={source.selected ? "selected" : ""}
                                      disabled={automatic || !sourceSelectable}
                                      aria-pressed={source.selected}
                                      title={
                                        !sourceSelectable
                                          ? `Limite di ${source.label} raggiunto`
                                          : source.selected
                                            ? `Rimuovi da ${source.label}`
                                            : `Seleziona per ${source.label}`
                                      }
                                      onClick={() =>
                                        togglePreparedForClass(
                                          spell.name,
                                          source.key,
                                        )
                                      }
                                    >
                                      {source.label}
                                      {source.selected ? " ✓" : ""}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                            <span>
                              {spell.level === 0
                                ? "Trucchetto"
                                : `${spell.level}° livello`}{" "}
                              · {spell.school}
                              {spell.source ? ` · ${spell.source}` : ""}
                            </span>
                          </div>
                          <p>{spell.text}</p>
                          <dl>
                            <div>
                              <dt>Lancio</dt>
                              <dd>{spell.casting}</dd>
                            </div>
                            <div>
                              <dt>Gittata</dt>
                              <dd>{spell.range}</dd>
                            </div>
                            <div>
                              <dt>Durata</dt>
                              <dd>{spell.duration}</dd>
                            </div>
                          </dl>
                          {(spell.concentration || spell.ritual) && (
                            <div className="spell-tags">
                              {spell.concentration && (
                                <span>Concentrazione</span>
                              )}
                              {spell.ritual && <span>Rituale</span>}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                  {visibleSpellCount < classSpells.length && (
                    <Button
                      variant="outline"
                      className="spell-load-more"
                      onClick={() =>
                        setVisibleSpellCount((count) => count + 40)
                      }
                    >
                      Carica altri incantesimi · {visibleClassSpells.length} di{" "}
                      {classSpells.length}
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="features" className="content-wrap editorial-view features-view">
          <div className="page-intro">
            <span>
              {classLabel.toUpperCase()} · LIVELLO TOTALE {totalLevel}
            </span>
            <h1>Capacità e tratti</h1>
            <p>
              Ogni classe e sottoclasse sblocca le proprie capacità in base al
              suo livello, non al livello totale.
            </p>
          </div>
          <div className="feature-grid">
            <div className="class-feature-stack">
              <Section title="Progressione verificata" icon={<CircleDot />}>
                <div className="class-progression-summary">
                  <div className="class-progression-proficiency">
                    <span>
                      Bonus di competenza · livello totale {totalLevel}
                    </span>
                    <b>{fmt(proficiency)}</b>
                  </div>
                  {classProgressions.map(({ entry, metrics }) => (
                    <div
                      className="class-progression-group"
                      key={`progression-${entry.key}`}
                    >
                      <header>
                        <b>{entry.data.name}</b>
                        <span>livello {entry.level}</span>
                      </header>
                      <div>
                        {metrics.map((item) => (
                          <article key={`${entry.key}-${item.label}`}>
                            <span>{item.label}</span>
                            <b>{item.value}</b>
                            <small>{item.detail}</small>
                          </article>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
              <Section
                title={`${cls.name} · livello ${character.level} (${availableFeatures.length})`}
                icon={<BookOpen />}
              >
                {availableFeatures.map((feature) => (
                  <article
                    className="feature-card"
                    key={`primary-${feature.level}-${feature.name}`}
                  >
                    <span>{feature.level}</span>
                    <div>
                      <h3>{feature.name}</h3>
                      <p>{feature.text}</p>
                    </div>
                  </article>
                ))}
              </Section>
              {character.subclass && (
                <Section
                  title={`${character.subclass} · ${subclassSources[character.subclass] || "Manuale base"} (${availableSubclassFeatures.length})`}
                  icon={<Sparkles />}
                >
                  {availableSubclassFeatures.map((feature) => (
                    <article
                      className="feature-card subclass-feature"
                      key={`primary-subclass-${feature.level}-${feature.name}`}
                    >
                      <span>{feature.level}</span>
                      <div>
                        <h3>{feature.name}</h3>
                        <p>{feature.text}</p>
                      </div>
                    </article>
                  ))}
                </Section>
              )}
              {subclassRuleSummaries.length > 0 && (
                <Section
                  title="Effetti applicati dalle sottoclassi"
                  icon={<Check />}
                >
                  <div className="class-progression-summary">
                    <div className="class-progression-group">
                      <div>
                        {subclassRuleSummaries.map((item) => (
                          <article key={`${item.category}-${item.label}`}>
                            <span>
                              {item.category} · {item.label}
                            </span>
                            <b>{item.value}</b>
                            <small>{item.detail}</small>
                          </article>
                        ))}
                      </div>
                    </div>
                  </div>
                </Section>
              )}
              {secondaryCls && (
                <>
                  <Section
                    title={`${secondaryCls.name} · livello ${character.secondaryLevel} (${secondaryFeatures.length})`}
                    icon={<BookOpen />}
                  >
                    {secondaryFeatures.map((feature) => (
                      <article
                        className="feature-card secondary-feature"
                        key={`secondary-${feature.level}-${feature.name}`}
                      >
                        <span>{feature.level}</span>
                        <div>
                          <h3>{feature.name}</h3>
                          <p>{feature.text}</p>
                        </div>
                      </article>
                    ))}
                  </Section>
                  {character.secondarySubclass && (
                    <Section
                      title={`${character.secondarySubclass} (${secondarySubclassFeatures.length})`}
                      icon={<Sparkles />}
                    >
                      {secondarySubclassFeatures.map((feature) => (
                        <article
                          className="feature-card subclass-feature secondary-feature"
                          key={`secondary-subclass-${feature.level}-${feature.name}`}
                        >
                          <span>{feature.level}</span>
                          <div>
                            <h3>{feature.name}</h3>
                            <p>{feature.text}</p>
                          </div>
                        </article>
                      ))}
                    </Section>
                  )}
                </>
              )}
            </div>
            <div>
              <Section title="Background" icon={<Feather />}>
                <article className="trait-card">
                  <h3>{character.background}</h3>
                  <small>Privilegio: {backgroundProfiles[character.background].feature}</small>
                  <p>
                    Competenze negli strumenti: {backgroundProficienciesFor(character.background, character.classChoices).join(", ") || "Nessuna"}.
                  </p>
                </article>
                <article className="trait-card">
                  <h3>Divinità</h3>
                  <p>{character.deity || "—"}</p>
                </article>
                {[
                  ["Tratti caratteriali", character.personality],
                  ["Ideali", character.ideals],
                  ["Legami", character.bonds],
                  ["Difetti", character.flaws],
                ].map(([label, value]) => (
                  <article className="trait-card" key={label}>
                    <h3>{label}</h3>
                    <p>{value || "—"}</p>
                  </article>
                ))}
              </Section>
              <Section title="Competenze e lingue" icon={<CircleDot />}>
                <article className="trait-card">
                  <h3>Armi, armature e strumenti</h3>
                  <p>{automaticProficiencies || character.proficiencies || "—"}</p>
                </article>
                <article className="trait-card">
                  <h3>Lingue</h3>
                  <p>
                    {[character.languages, ...featLanguages, ...classChoiceLanguages]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </p>
                </article>
              </Section>
              <Section title="Tratti di specie" icon={<UserRound />}>
                {race.traits.map((trait) => (
                  <article className="trait-card" key={trait.name}>
                    <h3>{trait.name}</h3>
                    <p>{trait.text}</p>
                  </article>
                ))}
              </Section>
              <Section
                title={"Talenti opzionali (" + character.feats.length + ")"}
                icon={<Sparkles />}
              >
                {character.feats.length === 0 ? (
                  <div className="feat-empty">Nessun talento selezionato.</div>
                ) : featCatalogLoading ? (
                  <div className="feat-empty">Caricamento dei talenti…</div>
                ) : (
                  character.feats.map((name) => {
                    const feat = feats.find((item) => item.name === name);
                    return (
                      <article className="trait-card" key={name}>
                        <h3>{name}</h3>
                        {feat?.source && <small>Fonte: {feat.source}</small>}
                        {feat?.prerequisite && (
                          <small>Requisito: {feat.prerequisite}</small>
                        )}
                        <p>{feat?.text}</p>
                      </article>
                    );
                  })
                )}
              </Section>
              <Section title="Ispirazione" icon={<Sparkles />}>
                <article className="trait-card">
                  <h3>
                    {character.inspiration
                      ? "Ispirazione disponibile"
                      : "Nessuna ispirazione"}
                  </h3>
                  <p>Il valore si modifica dalla schermata Modifica.</p>
                </article>
              </Section>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="inventory" className="content-wrap editorial-view inventory-view">
          <div className="inventory-grid equipment-inventory inventory-compact-layout">
            <div>
              <Section title="Monete" icon={<CircleDot />}>
                <div className="coin-grid">
                  {(
                    [
                      ["cp", "MR"],
                      ["sp", "MA"],
                      ["ep", "ME"],
                      ["gp", "MO"],
                      ["pp", "MP"],
                    ] as [keyof Character, string][]
                  ).map(([key, label]) => (
                    <label key={key}>
                      <span>{label}</span>
                      <CommitNumberInput
                        value={Number(character[key])}
                        min={0}
                        max={999999}
                        label={`Monete ${label}`}
                        onCommit={(value) => patch(key, value as never)}
                      />
                    </label>
                  ))}
                </div>
              </Section>
            </div>
            <div>
              <Section
                title={`Equipaggiamento (${character.equipmentItems.filter((item) => item.mode === "sheet").length})`}
                icon={<Shield />}
              >
                <div className="inventory-defense-control">
                  <div className="inventory-defense-summary">
                    <span>
                      <small>Difesa</small>
                      <b>{defenseModeLabel}</b>
                    </span>
                    <strong>CA {ac}</strong>
                  </div>
                  {(availableUnarmoredDefenseMode || draconicSorcerer) && (
                    <div className="inventory-defense-options">
                      {availableUnarmoredDefenseMode && (
                        <label>
                          <Checkbox
                            checked={
                              character.defenseMode ===
                              availableUnarmoredDefenseMode
                            }
                            disabled={
                              Boolean(unarmoredDefenseUnavailableReason) &&
                              character.defenseMode !==
                                availableUnarmoredDefenseMode
                            }
                            onCheckedChange={(checked) =>
                              requestDefenseMode(
                                checked === true
                                  ? availableUnarmoredDefenseMode
                                  : "armor",
                              )
                            }
                          />
                          <span>
                            <b>Difesa senza armatura</b>
                            <small>
                              {availableUnarmoredDefenseMode === "barbarian"
                                ? "Barbaro · 10 + DES + COS"
                                : "Monaco · 10 + DES + SAG"}
                            </small>
                          </span>
                          <em>
                            {character.defenseMode ===
                            availableUnarmoredDefenseMode
                              ? unarmoredDefenseUnavailableReason || "Attiva"
                              : unarmoredDefenseUnavailableReason || "Disattivata"}
                          </em>
                        </label>
                      )}
                      {draconicSorcerer && (
                        <label>
                          <Checkbox
                            checked={character.defenseMode === "draconic"}
                            disabled={
                              Boolean(equippedArmor) &&
                              character.defenseMode !== "draconic"
                            }
                            onCheckedChange={(checked) =>
                              requestDefenseMode(
                                checked === true ? "draconic" : "armor",
                              )
                            }
                          />
                          <span>
                            <b>Resilienza Draconica</b>
                            <small>13 + DES</small>
                          </span>
                          <em>
                            {character.defenseMode === "draconic"
                              ? equippedArmor
                                ? `Rimuovi ${activeArmorName}`
                                : "Attiva"
                              : equippedArmor
                                ? `Rimuovi ${activeArmorName}`
                                : "Disattivata"}
                          </em>
                        </label>
                      )}
                    </div>
                  )}
                </div>
                <div className="equipment-add-actions">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => addEquipmentItem("weapon")}
                  >
                    <Plus /> Arma
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => addEquipmentItem("armor")}
                  >
                    <Plus /> Armatura
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => addEquipmentItem("shield")}
                  >
                    <Plus /> Scudo
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => addEquipmentItem("item", "sheet")}
                  >
                    <Plus /> Oggetto con effetti
                  </Button>
                </div>
                <div className="equipment-item-list">
                  {structuredEquipmentItems.map((item, index) => (
                    <Fragment key={item.id}>
                    {(index === 0 ||
                      structuredEquipmentItems[index - 1]?.equipped !==
                        item.equipped) && (
                      <h3 className="equipment-group-title">
                        {item.equipped ? "Equipaggiati" : "Posseduti"}
                      </h3>
                    )}
                    <article
                      id={`equipment-item-${item.id}`}
                      className={`equipment-item-card ${item.equipped ? "equipped" : ""}`}
                    >
                      <header className="equipment-consultation-row">
                        <div className="equipment-consultation-copy">
                          <span>
                            <b>{item.name}</b>
                            <em>{equipmentKindLabel(item)}</em>
                          </span>
                          <small>{equipmentConsultationSummary(item)}</small>
                          {item.quantity > 1 && <i>Quantità {item.quantity}</i>}
                        </div>
                        <div className="equipment-consultation-actions">
                          <button
                            type="button"
                            className={`equipment-state ${item.equipped ? "active" : ""}`}
                            onClick={() =>
                              requestEquipmentToggle(item.id, !item.equipped)
                            }
                          >
                          <span>
                            {item.equipped
                              ? item.kind === "item"
                                ? "Indossato"
                                : "Equipaggiato"
                              : "Equipaggia"}
                          </span>
                          </button>
                        <button
                          type="button"
                          className="equipment-edit-trigger"
                          onClick={() =>
                            setInventoryEditingItemId((current) =>
                              current === item.id ? "" : item.id,
                            )
                          }
                        >
                          {inventoryEditingItemId === item.id
                            ? "Chiudi"
                            : "Modifica"}
                        </button>
                        </div>
                      </header>
                      {inventoryEditingItemId === item.id && (
                      <div className="equipment-item-editor">
                      <div className="equipment-item-fields">
                        {item.kind === "weapon" && (
                          <label className="equipment-catalog">
                            <span>Arma base</span>
                            <select
                              value={item.catalogId}
                              onChange={(event) =>
                                selectEquipmentCatalogEntry(
                                  item.id,
                                  event.target.value,
                                )
                              }
                            >
                              <option value="">Seleziona dal manuale</option>
                              {["Semplice da mischia", "Semplice a distanza", "Marziale da mischia", "Marziale a distanza"].map((category) => (
                                <optgroup label={category} key={category}>
                                  {weaponCatalog
                                    .filter((entry) => entry.category === category)
                                    .map((entry) => (
                                      <option value={entry.id} key={entry.id}>
                                        {entry.name}
                                      </option>
                                    ))}
                                </optgroup>
                              ))}
                            </select>
                          </label>
                        )}
                        {item.kind === "armor" && (
                          <label className="equipment-catalog">
                            <span>Armatura base</span>
                            <select
                              value={item.catalogId}
                              onChange={(event) =>
                                selectEquipmentCatalogEntry(
                                  item.id,
                                  event.target.value,
                                )
                              }
                            >
                              <option value="">Seleziona dal manuale</option>
                              {["Leggera", "Media", "Pesante"].map((category) => (
                                <optgroup label={category} key={category}>
                                  {armorCatalog
                                    .filter((entry) => entry.category === category)
                                    .map((entry) => (
                                      <option value={entry.id} key={entry.id}>
                                        {entry.name}
                                      </option>
                                    ))}
                                </optgroup>
                              ))}
                            </select>
                          </label>
                        )}
                        <label className="equipment-name">
                          <span>Nome</span>
                          <Input
                            value={item.name}
                            onChange={(event) =>
                              updateEquipmentItem(item.id, {
                                name: event.target.value,
                              })
                            }
                          />
                        </label>
                        {item.kind !== "item" && <label>
                          <span>Quantità</span>
                          <CommitNumberInput
                            value={item.quantity}
                            min={1}
                            label={`Quantità di ${item.name}`}
                            onCommit={(value) =>
                              updateEquipmentItem(item.id, {
                                quantity: value,
                              })
                            }
                          />
                        </label>}
                        {item.kind !== "item" && (
                          <label>
                            <span>Bonus magico</span>
                            <select
                              value={item.magicBonus}
                              onChange={(event) =>
                                setEquipmentMagicBonus(
                                  item.id,
                                  Number(event.target.value),
                                )
                              }
                            >
                              <option value={0}>Nessuno</option>
                              <option value={1}>+1</option>
                              <option value={2}>+2</option>
                              <option value={3}>+3</option>
                            </select>
                          </label>
                        )}
                        {item.kind === "weapon" && (
                          <>
                            <label>
                              <span>Caratteristica</span>
                              <select
                                value={item.ability}
                                onChange={(event) =>
                                  updateEquipmentItem(item.id, {
                                    ability: event.target.value as AbilityKey,
                                  })
                                }
                              >
                                {abilities.map((ability) => (
                                  <option value={ability.key} key={ability.key}>
                                    {ability.short}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label>
                              <span>Tipo di danno</span>
                              <select
                                value={item.damageType}
                                onChange={(event) =>
                                  updateEquipmentItem(item.id, {
                                    damageType: event.target.value,
                                  })
                                }
                              >
                                <option value="">Seleziona</option>
                                {damageTypes.map((type) => (
                                  <option value={type} key={type}>
                                    {type}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label>
                              <span>Gittata</span>
                              <Input
                                value={item.range}
                                placeholder="Es. 6/18 m"
                                onChange={(event) =>
                                  updateEquipmentItem(item.id, {
                                    range: event.target.value,
                                  })
                                }
                              />
                            </label>
                            <div className="equipment-base-summary">
                              <b>{item.damage || "—"} {item.damageType}</b>
                              <small>{item.category || "Arma personalizzata"}{item.range ? ` · ${item.range}` : ""}</small>
                              <small>{item.properties || "Nessuna proprietà"}</small>
                            </div>
                            <label className="equipment-proficiency">
                              <Checkbox
                                checked={standardEquipmentProficiency(item)}
                                disabled={Boolean(item.catalogId)}
                                onCheckedChange={(value) =>
                                  updateEquipmentItem(item.id, {
                                    proficient: value === true,
                                  })
                                }
                              />
                              <span>
                                Competenza nell’arma
                                {item.catalogId
                                  ? " · calcolata automaticamente"
                                  : ""}
                              </span>
                            </label>
                            <div className="equipment-subsection">
                              <div className="equipment-subsection-heading">
                                <b>Danni aggiuntivi</b>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    transformEquipmentItem(item.id, (current) => ({
                                      ...current,
                                      extraDamage: [
                                        ...current.extraDamage,
                                        createExtraWeaponDamage(createEntityId("danno")),
                                      ],
                                    }))
                                  }
                                >
                                  <Plus /> Aggiungi
                                </Button>
                              </div>
                              {item.extraDamage.map((entry) => (
                                <div className="equipment-effect-row" key={entry.id}>
                                  <select
                                    value={entry.dice}
                                    aria-label="Dado del danno aggiuntivo"
                                    onChange={(event) =>
                                      transformEquipmentItem(item.id, (current) => ({
                                        ...current,
                                        extraDamage: current.extraDamage.map((candidate) => candidate.id === entry.id ? { ...candidate, dice: event.target.value } : candidate),
                                      }))
                                    }
                                  >
                                    {["1d4", "1d6", "1d8", "1d10", "1d12", "2d6"].map((die) => <option key={die}>{die}</option>)}
                                  </select>
                                  <select
                                    value={entry.damageType}
                                    aria-label="Tipo del danno aggiuntivo"
                                    onChange={(event) =>
                                      transformEquipmentItem(item.id, (current) => ({
                                        ...current,
                                        extraDamage: current.extraDamage.map((candidate) => candidate.id === entry.id ? { ...candidate, damageType: event.target.value } : candidate),
                                      }))
                                    }
                                  >
                                    {damageTypes.map((type) => <option key={type}>{type}</option>)}
                                  </select>
                                  <select
                                    value={entry.activation}
                                    aria-label="Condizione del danno aggiuntivo"
                                    onChange={(event) =>
                                      transformEquipmentItem(item.id, (current) => ({
                                        ...current,
                                        extraDamage: current.extraDamage.map((candidate) => candidate.id === entry.id ? { ...candidate, activation: event.target.value as typeof entry.activation } : candidate),
                                      }))
                                    }
                                  >
                                    <option value="always">Sempre</option>
                                    <option value="active">Attivabile</option>
                                    <option value="conditional">Condizionale</option>
                                  </select>
                                  {entry.activation === "active" && (
                                    <label className="inline-check">
                                      <Checkbox
                                        checked={entry.active}
                                        onCheckedChange={(value) =>
                                          transformEquipmentItem(item.id, (current) => ({
                                            ...current,
                                            extraDamage: current.extraDamage.map((candidate) => candidate.id === entry.id ? { ...candidate, active: value === true } : candidate),
                                          }))
                                        }
                                      /> Attivo
                                    </label>
                                  )}
                                  {entry.activation === "conditional" && (
                                    <Input
                                      value={entry.condition}
                                      placeholder="Condizione"
                                      onChange={(event) =>
                                        transformEquipmentItem(item.id, (current) => ({
                                          ...current,
                                          extraDamage: current.extraDamage.map((candidate) => candidate.id === entry.id ? { ...candidate, condition: event.target.value } : candidate),
                                        }))
                                      }
                                    />
                                  )}
                                  <button
                                    type="button"
                                    aria-label="Elimina danno aggiuntivo"
                                    onClick={() =>
                                      transformEquipmentItem(item.id, (current) => ({
                                        ...current,
                                        extraDamage: current.extraDamage.filter((candidate) => candidate.id !== entry.id),
                                      }))
                                    }
                                  ><Trash2 /></button>
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                        {item.kind === "armor" && (
                          <div className="equipment-base-summary">
                            <b>CA {item.armorBase}{item.magicBonus ? ` + ${item.magicBonus}` : ""}</b>
                            <small>{item.category || "Armatura personalizzata"} · DES {item.armorDexCap === 99 ? "senza limite" : `max +${item.armorDexCap}`}</small>
                            <small>{item.strengthRequirement ? `FOR ${item.strengthRequirement}` : "Nessun requisito di FOR"}{item.stealthDisadvantage ? " · svantaggio a Furtività" : ""}</small>
                            {item.equipped && character.defenseMode !== "armor" && (
                              <small>L’armatura sospende la formula di Difesa senza armatura.</small>
                            )}
                          </div>
                        )}
                        {item.kind === "shield" && (
                          <div className="equipment-base-summary">
                            <b>CA +{item.acBonus}</b>
                            <small>+2 base{item.magicBonus ? ` · +${item.magicBonus} magico` : ""}</small>
                          </div>
                        )}
                        {["weapon", "armor", "shield"].includes(item.kind) &&
                          !standardEquipmentProficiency(item) && (
                            <div className="equipment-warning">
                              Il personaggio non risulta competente con questo
                              equipaggiamento.
                            </div>
                          )}
                        {druidArmorRestricted(item) && (
                          <div className="equipment-warning">
                            Il Druido normalmente evita questa armatura
                            metallica; la scelta dipende dal DM.
                          </div>
                        )}
                        {item.kind === "item" && (
                          <label className="equipment-description">
                            <span>Breve descrizione</span>
                            <Input
                              value={item.description}
                              onChange={(event) =>
                                updateEquipmentItem(item.id, {
                                  description: event.target.value,
                                })
                              }
                            />
                          </label>
                        )}
                        <div className="equipment-subsection magic-options">
                          <b>Attivazione e sintonizzazione</b>
                          <div className="equipment-toggle-grid">
                            <label className="inline-check">
                              <Checkbox
                                checked={item.requiresAttunement}
                                onCheckedChange={(value) =>
                                  updateEquipmentItem(item.id, {
                                    requiresAttunement: value === true,
                                    attuned: value === true ? item.attuned : false,
                                  })
                                }
                              /> Richiede sintonizzazione
                            </label>
                            {item.requiresAttunement && (
                              <label className="inline-check">
                                <Checkbox
                                  checked={item.attuned}
                                  onCheckedChange={(value) =>
                                    requestEquipmentAttunement(item.id, value === true)
                                  }
                                /> Sintonizzato
                              </label>
                            )}
                            <label className="inline-check">
                              <Checkbox
                                checked={item.requiresActivation}
                                onCheckedChange={(value) =>
                                  updateEquipmentItem(item.id, {
                                    requiresActivation: value === true,
                                    active: true,
                                  })
                                }
                              /> Effetto attivabile
                            </label>
                            {item.requiresActivation && (
                              <label className="inline-check">
                                <Checkbox
                                  checked={item.active}
                                  onCheckedChange={(value) =>
                                    updateEquipmentItem(item.id, { active: value === true })
                                  }
                                /> Effetto attivo
                              </label>
                            )}
                          </div>
                          <div className="charge-fields">
                            <label>
                              <span>Cariche massime</span>
                              <CommitNumberInput
                                value={item.chargesMax}
                                min={0}
                                label={`Cariche massime di ${item.name}`}
                                onCommit={(maximum) => {
                                  updateEquipmentItem(item.id, {
                                    chargesMax: maximum,
                                    chargesCurrent:
                                      item.chargesMax === 0
                                        ? maximum
                                      : Math.min(item.chargesCurrent, maximum),
                                  });
                                }}
                              />
                            </label>
                            {item.chargesMax > 0 && (
                              <label>
                                <span>Cariche attuali</span>
                                <CommitNumberInput
                                  value={item.chargesCurrent}
                                  min={0}
                                  max={item.chargesMax}
                                  label={`Cariche attuali di ${item.name}`}
                                  onCommit={(value) =>
                                    updateEquipmentItem(item.id, {
                                      chargesCurrent: value,
                                    })
                                  }
                                />
                              </label>
                            )}
                            {item.chargesMax > 0 && <label><span>Recupero</span><Input value={item.recharge} placeholder="Es. 1d6 all’alba" onChange={(event) => updateEquipmentItem(item.id, { recharge: event.target.value })} /></label>}
                          </div>
                        </div>
                        <div className="equipment-subsection">
                          <div className="equipment-subsection-heading">
                            <b>Effetti sulla scheda</b>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                transformEquipmentItem(item.id, (current) => ({
                                  ...current,
                                  effects: [...current.effects, createEquipmentEffect(createEntityId("effetto"))],
                                }))
                              }
                            ><Plus /> Aggiungi</Button>
                          </div>
                          {item.effects.map((entry) => (
                            <div className="equipment-effect-row sheet-effect" key={entry.id}>
                              <select
                                value={entry.kind}
                                aria-label="Tipo di effetto"
                                onChange={(event) => {
                                  const kind = event.target.value as EquipmentEffect["kind"];
                                  updateEquipmentEffect(item.id, entry.id, {
                                    kind,
                                    ...(["ability", "ability-minimum"].includes(kind) && entry.ability === "all"
                                      ? { ability: "str" as const }
                                      : {}),
                                  });
                                }}
                              >
                                {Object.entries(equipmentEffectLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                              </select>
                              {!["resistance", "reminder"].includes(entry.kind) && (
                                <CommitNumberInput
                                  value={entry.amount}
                                  label="Valore effetto"
                                  onCommit={(value) =>
                                    updateEquipmentEffect(item.id, entry.id, {
                                      amount: value,
                                    })
                                  }
                                />
                              )}
                              {["ability", "ability-minimum", "saving-throw"].includes(entry.kind) && <select value={entry.ability} aria-label="Caratteristica effetto" onChange={(event) => updateEquipmentEffect(item.id, entry.id, { ability: event.target.value as EquipmentEffect["ability"] })}>{entry.kind === "saving-throw" && <option value="all">Tutti</option>}{abilities.map((ability) => <option value={ability.key} key={ability.key}>{ability.short}</option>)}</select>}
                              {entry.kind === "passive-skill" && <select value={entry.skill} aria-label="Abilità effetto" onChange={(event) => updateEquipmentEffect(item.id, entry.id, { skill: event.target.value as SkillKey })}>{skills.map((skill) => <option value={skill.key} key={skill.key}>{skill.name}</option>)}</select>}
                              {entry.kind === "resistance" && <select value={entry.damageType} aria-label="Resistenza" onChange={(event) => updateEquipmentEffect(item.id, entry.id, { damageType: event.target.value })}>{damageTypes.map((type) => <option key={type}>{type}</option>)}</select>}
                              <Input value={entry.description} placeholder={entry.kind === "reminder" ? "Capacità, incantesimo o effetto" : "Descrizione facoltativa"} onChange={(event) => updateEquipmentEffect(item.id, entry.id, { description: event.target.value })} />
                              <button type="button" aria-label="Elimina effetto" onClick={() => transformEquipmentItem(item.id, (current) => ({ ...current, effects: current.effects.filter((candidate) => candidate.id !== entry.id) }))}><Trash2 /></button>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="equipment-editor-actions">
                        <Button
                          size="sm"
                          onClick={() => setInventoryEditingItemId("")}
                        >
                          <Check /> Fine modifica
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => requestEquipmentDelete(item.id)}
                        >
                          <Trash2 /> Elimina
                        </Button>
                      </div>
                      </div>
                      )}
                    </article>
                    </Fragment>
                  ))}
                  {character.equipmentItems.every(
                    (item) => item.mode !== "sheet",
                  ) && (
                    <div className="feat-empty">
                      Nessun equipaggiamento strutturato. Aggiungi un’arma,
                      un’armatura, uno scudo o un oggetto con effetti.
                    </div>
                  )}
                </div>
              </Section>
            </div>
            <div>
              <Section
                title={`Oggetti descrittivi (${character.equipmentItems.filter((item) => item.mode === "descriptive").length})`}
                icon={<Backpack />}
                action={
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setDescriptiveDraft({ name: "", description: "" });
                      revealInteractionTarget("descriptive-new-item");
                    }}
                  >
                    <Plus /> Aggiungi
                  </Button>
                }
              >
                {descriptiveDraft && (
                  <div
                    id="descriptive-new-item"
                    className="descriptive-item-editor descriptive-new-item"
                  >
                    <label>
                      <span>Nome</span>
                      <Input
                        autoFocus
                        value={descriptiveDraft.name}
                        onChange={(event) =>
                          setDescriptiveDraft((current) =>
                            current
                              ? { ...current, name: event.target.value }
                              : current,
                          )
                        }
                      />
                    </label>
                    <label>
                      <span>Descrizione facoltativa</span>
                      <Input
                        value={descriptiveDraft.description}
                        onChange={(event) =>
                          setDescriptiveDraft((current) =>
                            current
                              ? { ...current, description: event.target.value }
                              : current,
                          )
                        }
                      />
                    </label>
                    <div>
                      <Button
                        size="sm"
                        disabled={!descriptiveDraft.name.trim()}
                        onClick={() => {
                          runSingleCreation("descriptive-item", () => {
                            const item = createEquipmentItem(
                              "item",
                              createEntityId("oggetto"),
                              "descriptive",
                            );
                            item.name = descriptiveDraft.name.trim();
                            item.description = descriptiveDraft.description.trim();
                            patch("equipmentItems", [
                              ...character.equipmentItems,
                              item,
                            ]);
                            setDescriptiveDraft(null);
                            revealInteractionTarget(
                              `descriptive-item-${item.id}`,
                              "button",
                            );
                          });
                        }}
                      >
                        <Check /> Salva
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDescriptiveDraft(null)}
                      >
                        Annulla
                      </Button>
                    </div>
                  </div>
                )}
                <div className="descriptive-item-list compact">
                  {character.equipmentItems
                    .filter((item) => item.mode === "descriptive")
                    .map((item) => (
                      <article
                        id={`descriptive-item-${item.id}`}
                        className="descriptive-item-card"
                        key={item.id}
                      >
                        <div className="descriptive-item-summary">
                          <span>
                            <b>{item.name}</b>
                            {item.description && <small>{item.description}</small>}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setInventoryEditingItemId((current) =>
                                current === item.id ? "" : item.id,
                              )
                            }
                          >
                            {inventoryEditingItemId === item.id
                              ? "Chiudi"
                              : "Modifica"}
                          </button>
                        </div>
                        {inventoryEditingItemId === item.id && (
                          <div className="descriptive-item-editor">
                            <label>
                              <span>Nome</span>
                              <Input
                                aria-label="Nome oggetto"
                                value={item.name}
                                onChange={(event) =>
                                  updateEquipmentItem(item.id, {
                                    name: event.target.value,
                                  })
                                }
                              />
                            </label>
                            <label>
                              <span>Descrizione facoltativa</span>
                              <Input
                                aria-label={`Descrizione di ${item.name}`}
                                value={item.description}
                                onChange={(event) =>
                                  updateEquipmentItem(item.id, {
                                    description: event.target.value,
                                  })
                                }
                              />
                            </label>
                            <div>
                              <Button
                                size="sm"
                                onClick={() => setInventoryEditingItemId("")}
                              >
                                <Check /> Fine modifica
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => requestEquipmentDelete(item.id)}
                              >
                                <Trash2 /> Elimina
                              </Button>
                            </div>
                          </div>
                        )}
                      </article>
                    ))}
                  {character.equipmentItems.every(
                    (item) => item.mode !== "descriptive",
                  ) && !descriptiveDraft && (
                    <div className="feat-empty">
                      Nessun oggetto descrittivo nell’inventario.
                    </div>
                  )}
                </div>
              </Section>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="companions" className="content-wrap editorial-view companions-view">
          <div className="page-intro creature-intro">
            <div>
              <span>SCHEDE AGGIUNTIVE</span>
              <h1>Forme e creature</h1>
              <p>
                Apri una creatura alla volta oppure aggiungila dal catalogo SRD.
              </p>
            </div>
            <Button
              onClick={openCompanionDialog}
            >
              <Plus /> Aggiungi
            </Button>
          </div>
          <div className="choice-summary creature-access-summary">
            {availableCreatureKinds.map((kind) => (
              <span key={kind}>
                <b>{creatureKindLabel(kind)}</b> · {creatureAccess[kind].source}
              </span>
            ))}
          </div>
          <div className="creature-workspace">
            <aside
              className="creature-roster"
              aria-label="Elenco forme e creature"
            >
              <div className="creature-roster-heading">
                <b>
                  {visibleCompanions.length}{" "}
                  {visibleCompanions.length === 1 ? "scheda" : "schede"}
                </b>
                <span>Seleziona per aprire</span>
              </div>
              {visibleCompanions.map((item) => {
                const combatStats = companionCombatStatsFor(item);
                return (
                  <button
                    type="button"
                    key={item.id}
                    className={`creature-list-card ${selectedCompanion?.id === item.id ? "selected" : ""}`}
                    onClick={() => {
                      setSelectedCompanionId(item.id);
                      setCompanionEditing(false);
                    }}
                  >
                    <span className="creature-list-icon">
                      {item.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span>
                      <b>{item.name}</b>
                      <small>
                        {creatureKindLabel(item.kind)} · GS {item.cr || "—"}
                      </small>
                      <em>
                        CA {combatStats.ac || item.ac || "—"} · PF{" "}
                        {item.currentHp || combatStats.hp || item.hp || "—"}/
                        {combatStats.hp || item.hp || "—"}
                      </em>
                    </span>
                    {item.active && <i>Attiva</i>}
                  </button>
                );
              })}
              {visibleCompanions.length === 0 && (
                <div className="creature-roster-empty">
                  <Sparkles />
                  <span>Nessuna creatura salvata.</span>
                </div>
              )}
            </aside>
            <div className="creature-detail">
              {!selectedCompanion ? (
                <div className="empty-state">
                  <Sparkles />
                  <h2>Nessuna scheda aperta</h2>
                  <p>
                    Aggiungi una scheda tra quelle concesse dalle capacità del
                    personaggio.
                  </p>
                  <Button onClick={openCompanionDialog}>
                    <Plus /> Aggiungi creatura
                  </Button>
                </div>
              ) : (
                <article className="creature-sheet">
                  <header className="creature-sheet-header">
                    <div>
                      <span>
                        {creatureKindLabel(selectedCompanion.kind)} ·{" "}
                        {selectedCompanion.source}
                      </span>
                      <h2>{selectedCompanion.name}</h2>
                      <p>
                        {[
                          selectedCompanion.size,
                          selectedCompanion.creatureType,
                          selectedCompanion.cr
                            ? `GS ${selectedCompanion.cr}`
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <div className="creature-sheet-actions">
                      <Button
                        size="sm"
                        variant={
                          selectedCompanion.active ? "default" : "outline"
                        }
                        onClick={() => activateCompanion(selectedCompanion.id)}
                      >
                        <Check />{" "}
                        {selectedCompanion.active
                          ? selectedCompanion.kind === "Forma selvatica"
                            ? "Termina forma"
                            : "Disattiva"
                          : selectedCompanion.kind === "Forma selvatica"
                            ? "Attiva forma"
                            : "Segna attivo"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setCompanionEditing((value) => !value)}
                      >
                        {companionEditing ? "Chiudi modifica" : "Modifica"}
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Duplica ${selectedCompanion.name}`}
                        onClick={() => duplicateCompanion(selectedCompanion.id)}
                      >
                        <Copy />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Elimina ${selectedCompanion.name}`}
                        onClick={() => removeCompanion(selectedCompanion.id)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </header>
                  {companionEditing ? (
                    <div className="creature-edit-form">
                      <div className="form-grid compact">
                        <div>
                          <Label>Nome</Label>
                          <Input
                            value={selectedCompanion.name}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "name",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>Tipo di scheda</Label>
                          <Select
                            value={selectedCompanion.kind}
                            onValueChange={(v) => {
                              const kind = v as CreatureKind;
                              if (!creatureAccess[kind].allowed) return;
                              setCharacter((current) => ({
                                ...current,
                                companions: current.companions.map((item) =>
                                  item.id === selectedCompanion.id
                                    ? { ...item, kind, active: false }
                                    : item,
                                ),
                              }));
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {availableCreatureKinds.map((kind) => (
                                <SelectItem value={kind} key={kind}>
                                  {creatureKindLabel(kind)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Taglia</Label>
                          <Input
                            value={selectedCompanion.size}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "size",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>Tipo di creatura</Label>
                          <Input
                            value={selectedCompanion.creatureType}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "creatureType",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>Grado di sfida</Label>
                          <Input
                            value={selectedCompanion.cr}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "cr",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>Fonte</Label>
                          <Input
                            value={selectedCompanion.source}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "source",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>CA</Label>
                          <Input
                            inputMode="numeric"
                            value={selectedCompanion.ac}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "ac",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>PF massimi</Label>
                          <Input
                            inputMode="numeric"
                            value={selectedCompanion.hp}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "hp",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>PF attuali</Label>
                          <Input
                            inputMode="numeric"
                            value={selectedCompanion.currentHp}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "currentHp",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>Velocità</Label>
                          <Input
                            value={selectedCompanion.speed}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "speed",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                      </div>
                      <div className="creature-ability-editor">
                        {creatureAbilityLabels.map(([key, label]) => (
                          <label key={key}>
                            <span>{label}</span>
                            <CommitNumberInput
                              value={selectedCompanion.abilities[key]}
                              min={1}
                              max={30}
                              label={`${label} di ${selectedCompanion.name}`}
                              onCommit={(value) =>
                                updateCompanionAbility(
                                  selectedCompanion.id,
                                  key,
                                  value,
                                )
                              }
                            />
                          </label>
                        ))}
                      </div>
                      <div className="form-grid compact creature-text-fields">
                        <div>
                          <Label>Abilità</Label>
                          <Textarea
                            value={selectedCompanion.skills}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "skills",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>Sensi</Label>
                          <Textarea
                            value={selectedCompanion.senses}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "senses",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>Tratti</Label>
                          <Textarea
                            value={selectedCompanion.traits}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "traits",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label>Azioni e attacchi</Label>
                          <Textarea
                            value={selectedCompanion.actions}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "actions",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div className="story-wide">
                          <Label>Note</Label>
                          <Textarea
                            value={selectedCompanion.notes}
                            onChange={(e) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "notes",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                      </div>
                      <Button onClick={() => setCompanionEditing(false)}>
                        <Check /> Fine modifica
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="creature-combat-strip">
                        <div>
                          <span>Classe Armatura</span>
                          <b>
                            {selectedCompanionCombatStats?.ac ||
                              selectedCompanion.ac ||
                              "—"}
                          </b>
                          {selectedCompanionCombatStats?.formula && (
                            <small>{selectedCompanionCombatStats.formula}</small>
                          )}
                        </div>
                        <div className="creature-hp-control">
                          <span>Punti Ferita</span>
                          <TinyStepper
                            value={clamp(
                              Number(selectedCompanion.currentHp) || 0,
                              0,
                              Math.max(
                                1,
                                selectedCompanionCombatStats?.hp ||
                                  Number(selectedCompanion.hp) ||
                                  999,
                              ),
                            )}
                            min={0}
                            max={Math.max(
                              1,
                              selectedCompanionCombatStats?.hp ||
                                Number(selectedCompanion.hp) ||
                                999,
                            )}
                            onChange={(value) =>
                              updateCompanion(
                                selectedCompanion.id,
                                "currentHp",
                                String(value),
                              )
                            }
                            label={`Punti ferita di ${selectedCompanion.name}`}
                          />
                          <small>
                            su{" "}
                            {selectedCompanionCombatStats?.hp ||
                              selectedCompanion.hp ||
                              "—"}
                          </small>
                        </div>
                        <div>
                          <span>Velocità</span>
                          <b>{selectedCompanion.speed || "—"}</b>
                        </div>
                      </div>
                      <div className="creature-abilities">
                        {creatureAbilityLabels.map(([key, label]) => {
                          const inherited =
                            selectedCompanion.kind === "Forma selvatica" &&
                            (key === "int" || key === "wis" || key === "cha");
                          const score = inherited
                            ? finalScore(key as AbilityKey)
                            : selectedCompanion.abilities[key];
                          return (
                            <div key={key}>
                              <span>
                                {label}
                                {inherited && <small> PG</small>}
                              </span>
                              <b>{score}</b>
                              <em>{fmt(mod(score))}</em>
                            </div>
                          );
                        })}
                      </div>
                      {selectedCompanion.kind === "Forma selvatica" && (
                        <p className="wild-shape-note">
                          INT, SAG e CAR provengono dal personaggio; FOR, DES e
                          COS dalla forma.
                        </p>
                      )}
                      <div className="creature-information-grid">
                        <section>
                          <h3>Abilità</h3>
                          <p>{selectedCompanion.skills || "—"}</p>
                        </section>
                        <section>
                          <h3>Sensi</h3>
                          <p>{selectedCompanion.senses || "—"}</p>
                        </section>
                        <section>
                          <h3>Tratti</h3>
                          <p>{selectedCompanion.traits || "—"}</p>
                        </section>
                        {selectedCompanionClassFeatures.length > 0 && (
                          <section className="creature-features">
                            <h3>Capacità del personaggio applicabili</h3>
                            <ul>
                              {selectedCompanionClassFeatures.map((feature) => (
                                <li key={feature}>{feature}</li>
                              ))}
                            </ul>
                          </section>
                        )}
                        <section className="creature-actions">
                          <h3>Azioni e attacchi</h3>
                          <p>{selectedCompanion.actions || "—"}</p>
                        </section>
                        <section className="creature-notes">
                          <h3>Note</h3>
                          <p>{selectedCompanion.notes || "—"}</p>
                        </section>
                      </div>
                    </>
                  )}
                </article>
              )}
            </div>
          </div>
          <Dialog
            open={companionDialogOpen}
            onOpenChange={setCompanionDialogOpen}
          >
            <DialogContent className="creature-dialog">
              <DialogHeader>
                <DialogTitle>Aggiungi forma o creatura</DialogTitle>
                <DialogDescription>
                  Sono disponibili solo le tipologie concesse dalle capacità
                  del personaggio.
                </DialogDescription>
              </DialogHeader>
              <div className="creature-dialog-fields">
                <div>
                  <Label>Tipo di scheda</Label>
                  <Select
                    value={newCompanionKind}
                    onValueChange={(v) => {
                      setNewCompanionKind(v as CreatureKind);
                      setCatalogCreatureId("");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCreatureKinds.map((kind) => (
                        <SelectItem value={kind} key={kind}>
                          {creatureKindLabel(kind)} ·{" "}
                          {creatureAccess[kind].source}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Catalogo SRD 5.1</Label>
                  <Select
                    value={catalogCreatureId || "none"}
                    onValueChange={(v) =>
                      setCatalogCreatureId(v === "none" ? "" : v)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Scegli una creatura" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Scegli una creatura</SelectItem>
                      {catalogCompanions.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name} · GS {item.cr}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {newCompanionKind === "Forma selvatica" && druidLevel > 0 && (
                  <small>
                    Filtro attivo: Druido {druidLevel}
                    {moonDruid ? " · Circolo della Luna" : ""}, GS massimo{" "}
                    {wildShapeMaxCr}, nuoto dal 4° e volo dall’8° livello. La
                    forma deve comunque essere stata vista dal personaggio.
                  </small>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => addManualCompanion(newCompanionKind)}
                >
                  Crea vuota
                </Button>
                <Button
                  disabled={!catalogCreatureId}
                  onClick={addCatalogCompanion}
                >
                  <BookOpen /> Aggiungi dal catalogo
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>
      <Dialog
        open={armorClassDialogOpen}
        onOpenChange={setArmorClassDialogOpen}
      >
        <DialogContent className="armor-class-dialog">
          <DialogHeader>
            <DialogTitle>Classe Armatura</DialogTitle>
            <DialogDescription>
              Valore attuale e fattori applicati alla CA.
            </DialogDescription>
          </DialogHeader>
          <div className="armor-class-total">
            <span>CA</span>
            <strong>{displayedAc}</strong>
            <p>{displayedDefenseFormula}</p>
          </div>
          <div
            className="armor-class-factors"
            aria-label="Fattori della Classe Armatura"
          >
            {armorClassFactors.map((factor, index) => (
              <span key={`${factor.label}-${index}`}>
                <small>{factor.label}</small>
                <b>{factor.value}</b>
              </span>
            ))}
          </div>
          {activeWildShapeDefense ? (
            <p className="armor-class-note">
              La Forma selvatica <b>{activeWildShape?.name}</b> sostituisce
              temporaneamente la CA del personaggio.
            </p>
          ) : (
            <p className="armor-class-note">
              Metodo attivo: <b>{defenseModeLabel}</b>. Puoi cambiarlo nella
              schermata Equipaggiamento.
            </p>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={hitPointDialogOpen} onOpenChange={setHitPointDialogOpen}>
        <DialogContent className="hit-point-dialog">
          <DialogHeader>
            <DialogTitle>Gestisci punti ferita</DialogTitle>
            <DialogDescription>
              Applica rapidamente danni, cure e punti ferita temporanei.
            </DialogDescription>
          </DialogHeader>
          <div className="hit-point-totals" aria-live="polite">
            <div>
              <span>PF attuali</span>
              <strong>{clamp(character.currentHp, 0, maxHp)}</strong>
              <small>su {maxHp}</small>
            </div>
            <div className={character.tempHp > 0 ? "active" : ""}>
              <span>Temporanei</span>
              <strong>{character.tempHp}</strong>
              <small>assorbono prima i danni</small>
            </div>
          </div>
          <div className="hit-point-shortcuts" aria-label="Correzioni rapide">
            <button type="button" onClick={() => applyDamage(5)}>
              −5
            </button>
            <button type="button" onClick={() => applyDamage(1)}>
              −1
            </button>
            <button type="button" onClick={() => applyHealing(1)}>
              +1
            </button>
            <button type="button" onClick={() => applyHealing(5)}>
              +5
            </button>
          </div>
          <div className="hit-point-amount">
            <Label htmlFor="hit-point-adjustment">Quantità</Label>
            <Input
              id="hit-point-adjustment"
              type="number"
              inputMode="numeric"
              min={0}
              max={999}
              value={hitPointAdjustment}
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) => setHitPointAdjustment(event.target.value)}
            />
            <div>
              <Button
                type="button"
                variant="destructive"
                onClick={() => applyDamage()}
              >
                Subisci danni
              </Button>
              <Button type="button" onClick={() => applyHealing()}>
                Recupera PF
              </Button>
            </div>
          </div>
          <div className="hit-point-temporary">
            <div>
              <b>PF temporanei</b>
              <small>Non si sommano: imposta il nuovo valore.</small>
            </div>
            <CommitNumberInput
              value={character.tempHp}
              min={0}
              max={999}
              label="Punti ferita temporanei"
              onCommit={(value) => patch("tempHp", value)}
            />
          </div>
          {character.currentHp === 0 && (
            <div className="hit-point-death-saves">
              <h3>Tiri contro morte</h3>
              <div>
                <label>
                  <span>Successi</span>
                  <TinyStepper
                    value={character.deathSuccess}
                    min={0}
                    max={3}
                    onChange={(value) => patch("deathSuccess", value)}
                    label="Successi contro morte"
                  />
                </label>
                <label>
                  <span>Fallimenti</span>
                  <TinyStepper
                    value={character.deathFail}
                    min={0}
                    max={3}
                    onChange={(value) => patch("deathFail", value)}
                    label="Fallimenti contro morte"
                  />
                </label>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
        <DialogContent className="notes-dialog">
          <DialogHeader>
            <DialogTitle>Note di {character.name || "personaggio"}</DialogTitle>
            <DialogDescription>
              Storia, alleati, missioni e appunti del personaggio.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            className="notes-dialog-area"
            value={character.notes}
            onChange={(event) => patch("notes", event.target.value)}
            placeholder="Storia, alleati, missioni e appunti..."
          />
          <DialogFooter>
            <Button
              onClick={() => {
                handleSaveCurrentCharacter();
                setNotesDialogOpen(false);
              }}
            >
              <Save /> Salva note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={levelUpSavePromptOpen}
        onOpenChange={setLevelUpSavePromptOpen}
      >
        <DialogContent className="backup-dialog">
          <DialogHeader>
            <DialogTitle>Avanzamento completato</DialogTitle>
            <DialogDescription>
              Vuoi salvare ora le modifiche? L’avanzamento non viene salvato
              automaticamente e potrebbe andare perso se chiudi l’app.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setLevelUpSavePromptOpen(false)}
            >
              Più tardi
            </Button>
            <Button
              onClick={() => {
                setLevelUpSavePromptOpen(false);
                handleSaveCurrentCharacter({ askForBackup: false });
              }}
            >
              <Save /> Salva ora
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(backupPromptRecord)}
        onOpenChange={(open) => !open && setBackupPromptRecord(null)}
      >
        <DialogContent className="backup-dialog">
          <DialogHeader>
            <DialogTitle>Salvataggio completato</DialogTitle>
            <DialogDescription>
              Vuoi esportare anche una copia del personaggio?
            </DialogDescription>
          </DialogHeader>
          <label className="backup-dialog-preference">
            <Checkbox
              checked={backupPromptEnabled !== false}
              onCheckedChange={(checked) =>
                setBackupPromptEnabled(checked === true)
              }
            />
            <span>Chiedi di esportare una copia dopo il salvataggio</span>
          </label>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setBackupPromptRecord(null)}
            >
              No
            </Button>
            <Button
              onClick={() => {
                if (backupPromptRecord)
                  void exportCharacterRecord(backupPromptRecord);
                setBackupPromptRecord(null);
              }}
            >
              <Download /> Esporta file
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={importDialogOpen}
        onOpenChange={(open) => {
          setImportDialogOpen(open);
          if (!open) {
            setPendingImport(null);
            setImportError("");
          }
        }}
      >
        <DialogContent className="import-dialog">
          <DialogHeader>
            <DialogTitle>
              {importError
                ? "Importazione non riuscita"
                : pendingImport?.duplicates.length
                  ? "Personaggio già presente"
                  : "Importa personaggio"}
            </DialogTitle>
            <DialogDescription>
              {importError ||
                (pendingImport?.duplicates.length
                  ? `${pendingImport.record.name} coincide con ${pendingImport.duplicates.length === 1 ? "un personaggio già salvato" : "più personaggi già salvati"}. Scegli come procedere.`
                  : `Il file ${pendingImport?.sourceFilename || "selezionato"} è valido e pronto per l’importazione.`)}
            </DialogDescription>
          </DialogHeader>
          {!importError && pendingImport && (
            <div className="import-summary">
              <span>Personaggio</span>
              <b>{pendingImport.record.name}</b>
              <small>
                {classes[pendingImport.record.character.classKey]?.name} {pendingImport.record.character.level}
                {pendingImport.record.character.secondaryClassKey
                  ? ` / ${classes[pendingImport.record.character.secondaryClassKey]?.name} ${pendingImport.record.character.secondaryLevel}`
                  : ""}
              </small>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setImportDialogOpen(false)}
            >
              {importError ? "Chiudi" : "Annulla"}
            </Button>
            {!importError && pendingImport?.duplicates.length ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => completeCharacterImport("copy")}
                >
                  Importa come copia
                </Button>
                {pendingImport.duplicates.length === 1 && (
                  <Button
                    variant="destructive"
                    onClick={() => completeCharacterImport("replace")}
                  >
                    Sostituisci
                  </Button>
                )}
              </>
            ) : !importError && pendingImport ? (
              <Button onClick={() => completeCharacterImport("new")}>Importa</Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={Boolean(pendingWarning)}
        onOpenChange={(open) => !open && setPendingWarning(null)}
      >
        <AlertDialogContent className="impact-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>{pendingWarning?.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingWarning?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {pendingWarning?.consequences.length ? (
            <div className="impact-summary">
              <strong>Conseguenze della modifica</strong>
              <ul>
                {pendingWarning.consequences.map((consequence) => (
                  <li key={consequence}>{consequence}</li>
                ))}
              </ul>
            </div>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel>Annulla</AlertDialogCancel>
            <AlertDialogAction
              variant={pendingWarning?.destructive ? "destructive" : "default"}
              onClick={confirmWarning}
            >
              {pendingWarning?.confirmLabel || "Continua"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <footer>
        <span>EmberShaper</span>
        <p>Regole 5e 2014 · salvataggio locale automatico</p>
        <small>
          Questo lavoro include materiale del System Reference Document 5.1
          (“SRD 5.1”) di Wizards of the Coast LLC disponibile al sito{" "}
          <a
            href="https://dnd.wizards.com/it/resources/systems-reference-document"
            target="_blank"
            rel="noreferrer"
          >
            dnd.wizards.com
          </a>
          . L’SRD 5.1 è concesso in licenza sotto l’Attribuzione 4.0
          Internazionale di Creative Commons disponibile al sito{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/legalcode.it"
            target="_blank"
            rel="noreferrer"
          >
            creativecommons.org
          </a>
          .
        </small>
      </footer>
    </main>
  );
}
