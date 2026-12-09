import type { AbilityKey, SkillKey } from "./data";

export type EquipmentKind = "weapon" | "armor" | "shield" | "item";
export type EquipmentMode = "descriptive" | "sheet";
export type EquipmentEffectKind =
  | "ability"
  | "ability-minimum"
  | "armor-class"
  | "initiative"
  | "max-hp"
  | "speed"
  | "saving-throw"
  | "spell-attack"
  | "spell-save-dc"
  | "passive-skill"
  | "resistance"
  | "reminder";

export type EquipmentEffect = {
  id: string;
  kind: EquipmentEffectKind;
  amount: number;
  ability: AbilityKey | "all";
  skill: SkillKey;
  damageType: string;
  description: string;
};

export type ExtraWeaponDamage = {
  id: string;
  dice: string;
  damageType: string;
  activation: "always" | "active" | "conditional";
  active: boolean;
  condition: string;
};

export type EquipmentItem = {
  id: string;
  name: string;
  description: string;
  kind: EquipmentKind;
  mode: EquipmentMode;
  catalogId: string;
  equipped: boolean;
  quantity: number;
  ability: AbilityKey;
  proficient: boolean;
  damage: string;
  damageType: string;
  properties: string;
  range: string;
  category: string;
  armorBase: number;
  armorDexCap: number;
  strengthRequirement: number;
  stealthDisadvantage: boolean;
  acBonus: number;
  attackBonus: number;
  damageBonus: number;
  magicBonus: number;
  extraDamage: ExtraWeaponDamage[];
  requiresAttunement: boolean;
  attuned: boolean;
  requiresActivation: boolean;
  active: boolean;
  chargesMax: number;
  chargesCurrent: number;
  recharge: string;
  effects: EquipmentEffect[];
};

export type WeaponCatalogEntry = {
  id: string;
  name: string;
  category: "Semplice da mischia" | "Semplice a distanza" | "Marziale da mischia" | "Marziale a distanza";
  damage: string;
  damageType: string;
  properties: string;
  range?: string;
  ability: AbilityKey;
};

export type ArmorCatalogEntry = {
  id: string;
  name: string;
  category: "Leggera" | "Media" | "Pesante";
  armorBase: number;
  armorDexCap: number;
  strengthRequirement?: number;
  stealthDisadvantage?: boolean;
};

const weapon = (
  id: string,
  name: string,
  category: WeaponCatalogEntry["category"],
  damage: string,
  damageType: string,
  properties = "—",
  range = "",
  ability: AbilityKey = category.includes("distanza") ? "dex" : "str",
): WeaponCatalogEntry => ({ id, name, category, damage, damageType, properties, range, ability });

export const weaponCatalog: WeaponCatalogEntry[] = [
  weapon("club", "Randello", "Semplice da mischia", "1d4", "contundenti", "Leggera"),
  weapon("dagger", "Pugnale", "Semplice da mischia", "1d4", "perforanti", "Accurata, leggera, lancio", "6/18 m", "dex"),
  weapon("greatclub", "Randello pesante", "Semplice da mischia", "1d8", "contundenti", "Due mani"),
  weapon("handaxe", "Ascia", "Semplice da mischia", "1d6", "taglienti", "Leggera, lancio", "6/18 m"),
  weapon("javelin", "Giavellotto", "Semplice da mischia", "1d6", "perforanti", "Lancio", "9/36 m"),
  weapon("light-hammer", "Martello leggero", "Semplice da mischia", "1d4", "contundenti", "Leggera, lancio", "6/18 m"),
  weapon("mace", "Mazza", "Semplice da mischia", "1d6", "contundenti"),
  weapon("quarterstaff", "Bastone ferrato", "Semplice da mischia", "1d6", "contundenti", "Versatile (1d8)"),
  weapon("sickle", "Falcetto", "Semplice da mischia", "1d4", "taglienti", "Leggera"),
  weapon("spear", "Lancia", "Semplice da mischia", "1d6", "perforanti", "Lancio, versatile (1d8)", "6/18 m"),
  weapon("light-crossbow", "Balestra leggera", "Semplice a distanza", "1d8", "perforanti", "Munizioni, caricamento, due mani", "24/96 m"),
  weapon("dart", "Dardo", "Semplice a distanza", "1d4", "perforanti", "Accurata, lancio", "6/18 m", "dex"),
  weapon("shortbow", "Arco corto", "Semplice a distanza", "1d6", "perforanti", "Munizioni, due mani", "24/96 m"),
  weapon("sling", "Fionda", "Semplice a distanza", "1d4", "contundenti", "Munizioni", "9/36 m"),
  weapon("battleaxe", "Ascia da battaglia", "Marziale da mischia", "1d8", "taglienti", "Versatile (1d10)"),
  weapon("flail", "Flagello", "Marziale da mischia", "1d8", "contundenti"),
  weapon("glaive", "Falcione", "Marziale da mischia", "1d10", "taglienti", "Pesante, portata, due mani"),
  weapon("greataxe", "Ascia bipenne", "Marziale da mischia", "1d12", "taglienti", "Pesante, due mani"),
  weapon("greatsword", "Spadone", "Marziale da mischia", "2d6", "taglienti", "Pesante, due mani"),
  weapon("halberd", "Alabarda", "Marziale da mischia", "1d10", "taglienti", "Pesante, portata, due mani"),
  weapon("lance", "Lancia da cavaliere", "Marziale da mischia", "1d12", "perforanti", "Portata, speciale"),
  weapon("longsword", "Spada lunga", "Marziale da mischia", "1d8", "taglienti", "Versatile (1d10)"),
  weapon("maul", "Maglio", "Marziale da mischia", "2d6", "contundenti", "Pesante, due mani"),
  weapon("morningstar", "Mazzafrusto", "Marziale da mischia", "1d8", "perforanti"),
  weapon("pike", "Picca", "Marziale da mischia", "1d10", "perforanti", "Pesante, portata, due mani"),
  weapon("rapier", "Stocco", "Marziale da mischia", "1d8", "perforanti", "Accurata", "", "dex"),
  weapon("scimitar", "Scimitarra", "Marziale da mischia", "1d6", "taglienti", "Accurata, leggera", "", "dex"),
  weapon("shortsword", "Spada corta", "Marziale da mischia", "1d6", "perforanti", "Accurata, leggera", "", "dex"),
  weapon("trident", "Tridente", "Marziale da mischia", "1d6", "perforanti", "Lancio, versatile (1d8)", "6/18 m"),
  weapon("war-pick", "Piccone da guerra", "Marziale da mischia", "1d8", "perforanti"),
  weapon("warhammer", "Martello da guerra", "Marziale da mischia", "1d8", "contundenti", "Versatile (1d10)"),
  weapon("whip", "Frusta", "Marziale da mischia", "1d4", "taglienti", "Accurata, portata", "", "dex"),
  weapon("blowgun", "Cerbottana", "Marziale a distanza", "1", "perforanti", "Munizioni, caricamento", "7,5/30 m"),
  weapon("hand-crossbow", "Balestra a mano", "Marziale a distanza", "1d6", "perforanti", "Munizioni, leggera, caricamento", "9/36 m"),
  weapon("heavy-crossbow", "Balestra pesante", "Marziale a distanza", "1d10", "perforanti", "Munizioni, pesante, caricamento, due mani", "30/120 m"),
  weapon("longbow", "Arco lungo", "Marziale a distanza", "1d8", "perforanti", "Munizioni, pesante, due mani", "45/180 m"),
  weapon("net", "Rete", "Marziale a distanza", "—", "—", "Speciale, lancio", "1,5/4,5 m"),
];

const armor = (
  id: string,
  name: string,
  category: ArmorCatalogEntry["category"],
  armorBase: number,
  armorDexCap: number,
  strengthRequirement = 0,
  stealthDisadvantage = false,
): ArmorCatalogEntry => ({ id, name, category, armorBase, armorDexCap, strengthRequirement, stealthDisadvantage });

export const armorCatalog: ArmorCatalogEntry[] = [
  armor("padded", "Armatura imbottita", "Leggera", 11, 99, 0, true),
  armor("leather", "Armatura di pelle", "Leggera", 11, 99),
  armor("studded-leather", "Armatura di pelle borchiata", "Leggera", 12, 99),
  armor("hide", "Armatura di cuoio", "Media", 12, 2),
  armor("chain-shirt", "Giaco di maglia", "Media", 13, 2),
  armor("scale-mail", "Corazza di scaglie", "Media", 14, 2, 0, true),
  armor("breastplate", "Corazza di piastre", "Media", 14, 2),
  armor("half-plate", "Mezza armatura", "Media", 15, 2, 0, true),
  armor("ring-mail", "Corazza ad anelli", "Pesante", 14, 0, 0, true),
  armor("chain-mail", "Cotta di maglia", "Pesante", 16, 0, 13, true),
  armor("splint", "Corazza a strisce", "Pesante", 17, 0, 15, true),
  armor("plate", "Armatura completa", "Pesante", 18, 0, 15, true),
];

export const createEquipmentEffect = (id: string): EquipmentEffect => ({
  id,
  kind: "armor-class",
  amount: 1,
  ability: "all",
  skill: "perception",
  damageType: "fuoco",
  description: "",
});

export const createExtraWeaponDamage = (id: string): ExtraWeaponDamage => ({
  id,
  dice: "1d6",
  damageType: "fuoco",
  activation: "always",
  active: true,
  condition: "",
});

export const createEquipmentItem = (
  kind: EquipmentKind,
  id: string,
  mode: EquipmentMode = kind === "item" ? "descriptive" : "sheet",
): EquipmentItem => ({
  id,
  name:
    kind === "weapon"
      ? "Nuova arma"
      : kind === "armor"
        ? "Nuova armatura"
        : kind === "shield"
          ? "Scudo"
          : mode === "descriptive"
            ? "Nuovo oggetto"
            : "Nuovo oggetto magico",
  description: "",
  kind,
  mode,
  catalogId: "",
  equipped: kind !== "item" || mode === "sheet",
  quantity: 1,
  ability: "str",
  proficient: true,
  damage: kind === "weapon" ? "1d6" : "",
  damageType: "",
  properties: "",
  range: "",
  category: "",
  armorBase: kind === "armor" ? 10 : 0,
  armorDexCap: kind === "armor" ? 99 : 0,
  strengthRequirement: 0,
  stealthDisadvantage: false,
  acBonus: kind === "shield" ? 2 : 0,
  attackBonus: 0,
  damageBonus: 0,
  magicBonus: 0,
  extraDamage: [],
  requiresAttunement: false,
  attuned: false,
  requiresActivation: false,
  active: true,
  chargesMax: 0,
  chargesCurrent: 0,
  recharge: "",
  effects: [],
});

const normalizeEffect = (value: Partial<EquipmentEffect>, id: string): EquipmentEffect => ({
  ...createEquipmentEffect(value.id || id),
  ...value,
  id: value.id || id,
  amount: Number(value.amount) || 0,
});

const normalizeExtraDamage = (value: Partial<ExtraWeaponDamage>, id: string): ExtraWeaponDamage => ({
  ...createExtraWeaponDamage(value.id || id),
  ...value,
  id: value.id || id,
});

export const normalizeEquipmentItem = (
  value: Partial<EquipmentItem>,
  id: string,
): EquipmentItem => {
  const kind = value.kind || "item";
  const inferredMode = value.mode || (kind === "item" && (value.acBonus || value.effects?.length) ? "sheet" : kind === "item" ? "descriptive" : "sheet");
  const base = createEquipmentItem(kind, value.id || id, inferredMode);
  const weaponEntry =
    kind === "weapon"
      ? weaponCatalog.find((entry) => entry.name === value.name)
      : undefined;
  const armorEntry =
    kind === "armor"
      ? armorCatalog.find((entry) => entry.name === value.name)
      : undefined;
  const magicBonus =
    value.magicBonus ??
    (kind === "weapon" && value.attackBonus === value.damageBonus
      ? Number(value.attackBonus) || 0
      : kind === "armor"
        ? Number(value.acBonus) || 0
        : kind === "shield"
          ? Math.max(0, (Number(value.acBonus) || 2) - 2)
          : 0);
  return {
    ...base,
    ...value,
    id: value.id || id,
    name: value.name || "Oggetto",
    description: value.description || "",
    mode: inferredMode,
    catalogId: value.catalogId || weaponEntry?.id || armorEntry?.id || "",
    quantity: Math.max(1, Number(value.quantity) || 1),
    properties: value.properties || weaponEntry?.properties || "",
    range: value.range || weaponEntry?.range || "",
    category: value.category || weaponEntry?.category || armorEntry?.category || "",
    armorBase:
      value.armorBase === undefined
        ? armorEntry?.armorBase || base.armorBase
        : Number(value.armorBase) || 0,
    armorDexCap:
      value.armorDexCap === undefined
        ? armorEntry?.armorDexCap ?? base.armorDexCap
        : value.armorDexCap === 0
          ? 0
          : Number(value.armorDexCap) || 99,
    strengthRequirement:
      value.strengthRequirement === undefined
        ? armorEntry?.strengthRequirement || 0
        : Number(value.strengthRequirement) || 0,
    stealthDisadvantage:
      value.stealthDisadvantage ?? Boolean(armorEntry?.stealthDisadvantage),
    acBonus:
      value.acBonus === undefined ? base.acBonus : Number(value.acBonus) || 0,
    attackBonus: Number(value.attackBonus) || 0,
    damageBonus: Number(value.damageBonus) || 0,
    magicBonus,
    extraDamage: (value.extraDamage || []).map((entry, index) => normalizeExtraDamage(entry, `${value.id || id}-danno-${index}`)),
    chargesMax: Math.max(0, Number(value.chargesMax) || 0),
    chargesCurrent: Math.max(
      0,
      Math.min(
        value.chargesCurrent === undefined
          ? Number(value.chargesMax) || 0
          : Number(value.chargesCurrent) || 0,
        Number(value.chargesMax) || 0,
      ),
    ),
    attuned: Boolean(value.requiresAttunement && value.attuned),
    effects: (value.effects || []).map((entry, index) => normalizeEffect(entry, `${value.id || id}-effetto-${index}`)),
  };
};

export const equipmentItemEffectsActive = (item: EquipmentItem) =>
  item.mode === "sheet" &&
  item.equipped &&
  (!item.requiresAttunement || item.attuned) &&
  (!item.requiresActivation || item.active);

export const applyWeaponCatalogEntry = (item: EquipmentItem, catalogId: string): EquipmentItem => {
  const entry = weaponCatalog.find((candidate) => candidate.id === catalogId);
  if (!entry) return { ...item, catalogId };
  return {
    ...item,
    catalogId,
    name: entry.name,
    category: entry.category,
    damage: entry.damage,
    damageType: entry.damageType,
    properties: entry.properties,
    range: entry.range || "",
    ability: entry.ability,
  };
};

export const applyArmorCatalogEntry = (item: EquipmentItem, catalogId: string): EquipmentItem => {
  const entry = armorCatalog.find((candidate) => candidate.id === catalogId);
  if (!entry) return { ...item, catalogId };
  return {
    ...item,
    catalogId,
    name: entry.name,
    category: entry.category,
    armorBase: entry.armorBase,
    armorDexCap: entry.armorDexCap,
    strengthRequirement: entry.strengthRequirement || 0,
    stealthDisadvantage: Boolean(entry.stealthDisadvantage),
  };
};

export const applyMagicBonus = (item: EquipmentItem, magicBonus: number): EquipmentItem => ({
  ...item,
  magicBonus,
  attackBonus: item.kind === "weapon" ? magicBonus : item.attackBonus,
  damageBonus: item.kind === "weapon" ? magicBonus : item.damageBonus,
  acBonus:
    item.kind === "armor"
      ? magicBonus
      : item.kind === "shield"
        ? 2 + magicBonus
        : item.acBonus,
});

export const equippedArmorFor = (items: EquipmentItem[]) =>
  items.find((item) => item.kind === "armor" && item.equipped);
export const equippedShieldFor = (items: EquipmentItem[]) =>
  items.find((item) => item.kind === "shield" && item.equipped);
