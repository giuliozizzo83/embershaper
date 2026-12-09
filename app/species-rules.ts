import type { AbilityKey, SkillKey } from "./data";
import { scaledValue } from "./progression-engine";
import { flexibleSpeciesKeys } from "./official-species";

export type DragonAncestry = {
  damage: string;
  shape: string;
  save: "dex" | "con";
};
export const dragonAncestries: Record<string, DragonAncestry> = {
  Argento: { damage: "freddo", shape: "cono di 4,5 m", save: "con" },
  Bianco: { damage: "freddo", shape: "cono di 4,5 m", save: "con" },
  Blu: { damage: "fulmine", shape: "linea di 1,5 × 9 m", save: "dex" },
  Bronzo: { damage: "fulmine", shape: "linea di 1,5 × 9 m", save: "dex" },
  Nero: { damage: "acido", shape: "linea di 1,5 × 9 m", save: "dex" },
  Oro: { damage: "fuoco", shape: "cono di 4,5 m", save: "dex" },
  Ottone: { damage: "fuoco", shape: "linea di 1,5 × 9 m", save: "dex" },
  Rame: { damage: "acido", shape: "linea di 1,5 × 9 m", save: "dex" },
  Rosso: { damage: "fuoco", shape: "cono di 4,5 m", save: "dex" },
  Verde: { damage: "veleno", shape: "cono di 4,5 m", save: "con" },
};
const fizbanAncestries: Record<string, DragonAncestry> = {
  Nero: { damage: "acido", shape: "linea di 1,5 × 9 m", save: "dex" },
  Blu: { damage: "fulmine", shape: "linea di 1,5 × 9 m", save: "dex" },
  Verde: { damage: "veleno", shape: "linea di 1,5 × 9 m", save: "dex" },
  Rosso: { damage: "fuoco", shape: "linea di 1,5 × 9 m", save: "dex" },
  Bianco: { damage: "freddo", shape: "linea di 1,5 × 9 m", save: "dex" },
  Ottone: { damage: "fuoco", shape: "cono di 4,5 m", save: "dex" },
  Bronzo: { damage: "fulmine", shape: "cono di 4,5 m", save: "dex" },
  Rame: { damage: "acido", shape: "cono di 4,5 m", save: "dex" },
  Oro: { damage: "fuoco", shape: "cono di 4,5 m", save: "dex" },
  Argento: { damage: "freddo", shape: "cono di 4,5 m", save: "dex" },
  Ametista: { damage: "forza", shape: "cono di 4,5 m", save: "dex" },
  Cristallo: { damage: "radioso", shape: "cono di 4,5 m", save: "dex" },
  Smeraldo: { damage: "psichico", shape: "cono di 4,5 m", save: "dex" },
  Zaffiro: { damage: "tuono", shape: "cono di 4,5 m", save: "dex" },
  Topazio: { damage: "necrotico", shape: "cono di 4,5 m", save: "dex" },
};

export const highElfCantrips = [
  "Fiotto Acido",
  "Illusione Minore",
  "Luce",
  "Mano Magica",
  "Messaggio",
  "Prestidigitazione",
  "Raggio di Gelo",
  "Raggio di Fuoco",
  "Riparare",
  "Tocco Gelido",
];
export const koboldCantrips = [
  "Fiotto Acido",
  "Illusione Minore",
  "Luce",
  "Mano Magica",
  "Messaggio",
  "Prestidigitazione",
  "Raggio di Gelo",
  "Raggio di Fuoco",
  "Riparare",
  "Tocco Gelido",
];
export const dwarfTools = [
  "Strumenti da fabbro",
  "Scorte da birraio",
  "Strumenti da muratore",
];
const toolChoices = [
  "Arnesi da scasso",
  "Strumenti da alchimista",
  "Strumenti da calligrafo",
  "Strumenti da cartografo",
  "Strumenti da falegname",
  "Strumenti da fabbro",
  "Strumenti da inventore",
  "Strumenti da muratore",
  "Strumenti da navigatore",
  "Strumenti da tessitore",
  "Utensili da cuoco",
];
const allSkillKeys: SkillKey[] = [
  "acrobatics",
  "animal",
  "arcana",
  "athletics",
  "deception",
  "history",
  "insight",
  "intimidation",
  "investigation",
  "medicine",
  "nature",
  "perception",
  "performance",
  "persuasion",
  "religion",
  "sleight",
  "stealth",
  "survival",
];
export const selectableSpellAbilitySpecies = new Set([
  "aarakocra",
  "airGenasi",
  "earthGenasi",
  "fireGenasi",
  "waterGenasi",
  "fairy",
  "deepGnome",
  "duergar",
  "firbolg",
  "githyanki",
  "githzerai",
  "triton",
  "yuanTi",
  "astralElf",
]);
export const speciesChoiceDefinitions: Record<
  string,
  {
    label: string;
    options: { value: string; label: string }[];
    limit?: number;
  }[]
> = {
  customLineage: [
    {
      label: "Taglia",
      options: ["Piccola", "Media"].map((value) => ({ value, label: value })),
    },
    {
      label: "Tratto Variabile",
      options: ["Scurovisione", "Competenza"].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  chromaticDragonborn: [
    {
      label: "Ascendenza Cromatica",
      options: ["Nero", "Blu", "Verde", "Rosso", "Bianco"].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  metallicDragonborn: [
    {
      label: "Ascendenza Metallica",
      options: ["Ottone", "Bronzo", "Rame", "Oro", "Argento"].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  gemDragonborn: [
    {
      label: "Ascendenza Gemma",
      options: ["Ametista", "Cristallo", "Smeraldo", "Zaffiro", "Topazio"].map(
        (value) => ({ value, label: value }),
      ),
    },
  ],
  aasimar: [
    {
      label: "Rivelazione Celestiale",
      options: [
        { value: "Anima Radiosa", label: "Anima Radiosa" },
        { value: "Consumo Radioso", label: "Consumo Radioso" },
        { value: "Manto Necrotico", label: "Manto Necrotico" },
      ],
    },
  ],
  centaur: [
    {
      label: "Affinità con la Natura",
      options: ["animal", "medicine", "nature", "survival"].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  changeling: [
    {
      label: "Istinti del Cangiante",
      limit: 2,
      options: [
        "deception",
        "insight",
        "intimidation",
        "performance",
        "persuasion",
      ].map((value) => ({ value, label: value })),
    },
  ],
  eladrin: [
    {
      label: "Stagione Eladrin",
      options: ["Autunno", "Inverno", "Primavera", "Estate"].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  kenku: [
    {
      label: "Richiamo Esperto",
      limit: 2,
      options: ["acrobatics", "deception", "stealth", "sleight"].map(
        (value) => ({ value, label: value }),
      ),
    },
  ],
  kobold: [
    {
      label: "Retaggio Coboldo",
      options: ["Astuzia", "Ribellione", "Stregoneria Draconica"].map(
        (value) => ({ value, label: value }),
      ),
    },
  ],
  leonin: [
    {
      label: "Istinti del Cacciatore",
      options: ["athletics", "intimidation", "perception", "survival"].map(
        (value) => ({ value, label: value }),
      ),
    },
  ],
  shifter: [
    {
      label: "Istinti Bestiali",
      options: ["acrobatics", "athletics", "intimidation", "survival"].map(
        (value) => ({ value, label: value }),
      ),
    },
  ],
  simicHybrid: [
    {
      label: "Adattamento Animale iniziale",
      options: ["Manta Glide", "Nimble Climber", "Underwater Adaptation"].map(
        (value) => ({ value, label: value }),
      ),
    },
    {
      label: "Adattamento Animale del 5° livello",
      options: ["Grappling Appendages", "Carapace", "Acid Spit"].map(
        (value) => ({ value, label: value }),
      ),
    },
  ],
  githyanki: [
    {
      label: "Conoscenza Astrale",
      options: ["str", "dex", "con", "int", "wis", "cha"].map((value) => ({
        value,
        label: value.toUpperCase(),
      })),
    },
  ],
  warforged: [
    {
      label: "Disegno Specializzato",
      options: [
        "acrobatics",
        "animal",
        "arcana",
        "athletics",
        "deception",
        "history",
        "insight",
        "intimidation",
        "investigation",
        "medicine",
        "nature",
        "perception",
        "performance",
        "persuasion",
        "religion",
        "sleight",
        "stealth",
        "survival",
      ].map((value) => ({ value, label: value })),
    },
    {
      label: "Strumento del Disegno Specializzato",
      options: toolChoices.map((value) => ({ value, label: value })),
    },
  ],
  vedalken: [
    {
      label: "Precisione Instancabile",
      options: [
        "arcana",
        "history",
        "investigation",
        "medicine",
        "performance",
        "sleight",
      ].map((value) => ({ value, label: value })),
    },
    {
      label: "Strumento della Precisione Instancabile",
      options: toolChoices.map((value) => ({ value, label: value })),
    },
  ],
  autognome: [
    {
      label: "Strumenti del Disegno Specializzato",
      limit: 2,
      options: toolChoices.map((value) => ({ value, label: value })),
    },
  ],
  astralElf: [
    {
      label: "Fuoco Astrale",
      options: ["Fiamma Sacra", "Luce", "Luci Danzanti"].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      label: "Competenza della Trance Astrale",
      options: allSkillKeys.map((value) => ({ value, label: value })),
    },
    {
      label: "Arma o strumento della Trance Astrale",
      options: ["Un'arma semplice", "Un'arma marziale", ...toolChoices].map(
        (value) => ({ value, label: value }),
      ),
    },
  ],
  dhampir: [
    {
      label: "Retaggio Ancestrale",
      limit: 2,
      options: allSkillKeys.map((value) => ({ value, label: value })),
    },
  ],
  hexblood: [
    {
      label: "Retaggio Ancestrale",
      limit: 2,
      options: allSkillKeys.map((value) => ({ value, label: value })),
    },
  ],
  reborn: [
    {
      label: "Retaggio Ancestrale",
      limit: 2,
      options: allSkillKeys.map((value) => ({ value, label: value })),
    },
  ],
};

const parse = (value = "") =>
  value
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);

export function speciesBonusesFor(
  speciesKey: string,
  base: Partial<Record<AbilityKey, number>>,
  choices: Record<string, string>,
) {
  const result = { ...base };
  if (speciesKey === "customLineage") {
    const ability = choices["species:customLineageAbility"] as AbilityKey;
    if (ability) result[ability] = (result[ability] || 0) + 2;
  }
  if (speciesKey === "variantHuman")
    for (const ability of parse(choices["species:variantHumanAbilities"]).slice(
      0,
      2,
    ) as AbilityKey[])
      result[ability] = (result[ability] || 0) + 1;
  if (speciesKey === "halfElf")
    for (const ability of parse(choices["species:halfElfAbilities"]).slice(
      0,
      2,
    ) as AbilityKey[]) {
      if (ability !== "cha") result[ability] = (result[ability] || 0) + 1;
    }
  if (flexibleSpeciesKeys.has(speciesKey)) {
    const mode = choices["species:flexibleAsiMode"] || "2+1";
    const selected = parse(
      choices["species:flexibleAsiAbilities"],
    ) as AbilityKey[];
    selected.forEach((ability, index) => {
      result[ability] =
        (result[ability] || 0) + (mode === "1+1+1" ? 1 : index === 0 ? 2 : 1);
    });
  } else if (
    Object.values(base).reduce((sum, value) => sum + (value || 0), 0) === 2
  ) {
    const ability = choices["species:bonusAbility"] as AbilityKey;
    if (ability) result[ability] = (result[ability] || 0) + 1;
  }
  return result;
}

export function speciesSkillChoices(
  speciesKey: string,
  choices: Record<string, string>,
): SkillKey[] {
  const result = parse(choices["species:halfElfSkills"]).slice(
    0,
    2,
  ) as SkillKey[];
  result.push(
    ...(parse(choices["species:variantHumanSkill"]).slice(0, 1) as SkillKey[]),
  );
  if (
    speciesKey === "kobold" &&
    choices["species:option:0"] === "Astuzia" &&
    choices["species:koboldSkill"]
  )
    result.push(choices["species:koboldSkill"] as SkillKey);
  if (
    speciesKey === "customLineage" &&
    choices["species:option:1"] === "Competenza" &&
    choices["species:customLineageSkill"]
  )
    result.push(choices["species:customLineageSkill"] as SkillKey);
  const skillsByAbility: Partial<Record<AbilityKey, SkillKey[]>> = {
    str: ["athletics"],
    dex: ["acrobatics", "sleight", "stealth"],
    int: ["arcana", "history", "investigation", "nature", "religion"],
    wis: ["animal", "insight", "medicine", "perception", "survival"],
    cha: ["deception", "intimidation", "performance", "persuasion"],
  };
  if (speciesKey === "githyanki" && choices["species:option:0"])
    result.push(
      ...(skillsByAbility[choices["species:option:0"] as AbilityKey] || []),
    );
  for (const [key, value] of Object.entries(choices))
    if (key.startsWith("species:option:"))
      for (const selected of parse(value))
        if (allSkillKeys.includes(selected as SkillKey))
          result.push(selected as SkillKey);
  return [...new Set(result)];
}

export function dragonBreathFor(
  totalLevel: number,
  conModifier: number,
  proficiency: number,
  ancestryName: string,
) {
  const ancestry = dragonAncestries[ancestryName];
  if (!ancestry) return null;
  return {
    name: "Arma a Soffio",
    damage: scaledValue(
      totalLevel,
      [
        { level: 6, value: "3d6" },
        { level: 11, value: "4d6" },
        { level: 16, value: "5d6" },
      ],
      "2d6",
    ),
    damageType: ancestry.damage,
    area: ancestry.shape,
    save: ancestry.save.toUpperCase(),
    dc: 8 + conModifier + proficiency,
  };
}

export function fizbanDragonBreathFor(
  totalLevel: number,
  conModifier: number,
  proficiency: number,
  ancestryName: string,
) {
  const ancestry = fizbanAncestries[ancestryName];
  if (!ancestry) return null;
  return {
    name: "Arma a Soffio",
    damage: scaledValue(
      totalLevel,
      [
        { level: 5, value: "2d10" },
        { level: 11, value: "3d10" },
        { level: 17, value: "4d10" },
      ],
      "1d10",
    ),
    damageType: ancestry.damage,
    area: ancestry.shape,
    save: ancestry.save.toUpperCase(),
    dc: 8 + conModifier + proficiency,
  };
}

export function speciesResistancesFor(
  speciesKey: string,
  choices: Record<string, string>,
): string[] {
  if (["hillDwarf", "mountainDwarf"].includes(speciesKey)) return ["veleno"];
  if (speciesKey === "stoutHalfling") return ["veleno"];
  if (speciesKey === "tiefling") return ["fuoco"];
  const fixed: Record<string, string[]> = {
    aasimar: ["necrotico", "radioso"],
    duergar: ["veleno"],
    airGenasi: ["fulmine"],
    fireGenasi: ["fuoco"],
    waterGenasi: ["acido"],
    githyanki: ["psichico"],
    githzerai: ["psichico"],
    goliath: ["freddo"],
    seaElf: ["freddo"],
    shadarKai: ["necrotico"],
    triton: ["freddo"],
    yuanTi: ["veleno"],
    kalashtar: ["psichico"],
    plasmoid: ["acido", "veleno"],
    markStormHalfElf: ["fulmine"],
    warforged: ["veleno"],
    autognome: ["veleno"],
    reborn: ["veleno"],
  };
  if (fixed[speciesKey]) return fixed[speciesKey];
  if (speciesKey === "dragonborn") {
    const ancestry = dragonAncestries[choices["species:dragonAncestry"]];
    return ancestry ? [ancestry.damage] : [];
  }
  if (
    ["chromaticDragonborn", "metallicDragonborn", "gemDragonborn"].includes(
      speciesKey,
    )
  ) {
    const ancestry = fizbanAncestries[choices["species:option:0"]];
    return ancestry ? [ancestry.damage] : [];
  }
  return [];
}

export function speciesProficienciesFor(
  speciesKey: string,
  choices: Record<string, string>,
): string[] {
  const result: string[] = [];
  if (["hillDwarf", "mountainDwarf"].includes(speciesKey))
    result.push(
      "Ascia da battaglia, ascia, martello leggero e martello da guerra",
    );
  if (speciesKey === "mountainDwarf") result.push("Armature leggere e medie");
  if (["highElf", "woodElf", "drow"].includes(speciesKey))
    result.push("Spada lunga, spada corta, arco corto e arco lungo");
  if (speciesKey === "drow")
    result.push("Stocco, spada corta e balestra a mano");
  if (speciesKey === "rockGnome") result.push("Strumenti da inventore");
  const fixed: Record<string, string> = {
    bugbear: "Furtività",
    goliath: "Atletica",
    harengon: "Percezione",
    tabaxi: "Percezione e Furtività",
    owlin: "Furtività",
    verdan: "Persuasione",
  };
  if (fixed[speciesKey]) result.push(fixed[speciesKey]);
  const dwarfTool = choices["species:dwarfTool"];
  if (dwarfTool && ["hillDwarf", "mountainDwarf"].includes(speciesKey))
    result.push(dwarfTool);
  if (
    ["warforged", "vedalken"].includes(speciesKey) &&
    choices["species:option:1"]
  )
    result.push(choices["species:option:1"]);
  if (speciesKey === "autognome")
    result.push(...parse(choices["species:option:0"]));
  if (speciesKey === "astralElf" && choices["species:option:2"])
    result.push(choices["species:option:2"]);
  if (speciesKey === "giff") result.push("Armi da fuoco");
  return result;
}

export function speciesSpellGrantsFor(
  speciesKey: string,
  totalLevel: number,
  choices: Record<string, string>,
) {
  const result: { name: string; ability: AbilityKey; recovery?: "long" }[] = [];
  if (speciesKey === "highElf" && choices["species:highElfCantrip"])
    result.push({ name: choices["species:highElfCantrip"], ability: "int" });
  if (speciesKey === "forestGnome")
    result.push({ name: "Illusione Minore", ability: "int" });
  if (speciesKey === "tiefling") {
    result.push({ name: "Taumaturgia", ability: "cha" });
    if (totalLevel >= 3)
      result.push({
        name: "Rimprovero Infernale",
        ability: "cha",
        recovery: "long",
      });
    if (totalLevel >= 5)
      result.push({ name: "Oscurità", ability: "cha", recovery: "long" });
  }
  if (speciesKey === "drow") {
    result.push({ name: "Luci Danzanti", ability: "cha" });
    if (totalLevel >= 3)
      result.push({ name: "Luminescenza", ability: "cha", recovery: "long" });
    if (totalLevel >= 5)
      result.push({ name: "Oscurità", ability: "cha", recovery: "long" });
  }
  if (speciesKey === "pallidElf") {
    result.push({ name: "Luce", ability: "wis" });
    if (totalLevel >= 3)
      result.push({ name: "Sonno", ability: "wis", recovery: "long" });
    if (totalLevel >= 5)
      result.push({ name: "Invisibilità", ability: "wis", recovery: "long" });
  }
  if (speciesKey === "lotusdenHalfling") {
    result.push({ name: "Artificio Druidico", ability: "wis" });
    if (totalLevel >= 3)
      result.push({ name: "Intralciare", ability: "wis", recovery: "long" });
    if (totalLevel >= 5)
      result.push({
        name: "Crescita di Spine",
        ability: "wis",
        recovery: "long",
      });
  }
  const selectedAbility = (
    selectableSpellAbilitySpecies.has(speciesKey)
      ? choices["species:spellAbility"]
      : ""
  ) as AbilityKey;
  const add = (name: string, ability: AbilityKey, recovery?: "long") =>
    result.push({
      name,
      ability: selectedAbility || ability,
      ...(recovery ? { recovery } : {}),
    });
  if (speciesKey === "aasimar") add("Luce", "cha");
  if (speciesKey === "aarakocra" && totalLevel >= 3)
    add("Folata di Vento", "wis", "long");
  if (speciesKey === "airGenasi") {
    add("Stretta Folgorante", "int");
    if (totalLevel >= 3) add("Caduta Morbida", "int", "long");
    if (totalLevel >= 5) add("Levitazione", "int", "long");
  }
  if (speciesKey === "earthGenasi") {
    add("Protezione dalle Lame", "con");
    if (totalLevel >= 5) add("Passare Senza Tracce", "con", "long");
  }
  if (speciesKey === "fireGenasi") {
    add("Produrre Fiamma", "con");
    if (totalLevel >= 3) add("Mani Brucianti", "con", "long");
    if (totalLevel >= 5) add("Lama Infuocata", "con", "long");
  }
  if (speciesKey === "waterGenasi") {
    add("Spruzzo Acido", "wis");
    if (totalLevel >= 3) add("Creare o Distruggere Acqua", "wis", "long");
    if (totalLevel >= 5) add("Camminare sull'Acqua", "wis", "long");
  }
  if (["githyanki", "githzerai"].includes(speciesKey)) {
    add("Mano Magica", "int");
    if (totalLevel >= 3)
      add(speciesKey === "githyanki" ? "Salto" : "Scudo", "int", "long");
    if (totalLevel >= 5)
      add(
        speciesKey === "githyanki"
          ? "Passo Velato"
          : "Individuazione dei Pensieri",
        "int",
        "long",
      );
  }
  if (speciesKey === "fairy") {
    add("Artificio Druidico", "cha");
    if (totalLevel >= 3) add("Luminescenza", "cha", "long");
    if (totalLevel >= 5) add("Ingrandire/Ridurre", "cha", "long");
  }
  if (speciesKey === "firbolg") {
    add("Individuazione del Magico", "wis", "long");
    add("Camuffare Se Stesso", "wis", "long");
  }
  if (speciesKey === "deepGnome") {
    if (totalLevel >= 3) add("Camuffare Se Stesso", "int", "long");
    if (totalLevel >= 5) add("Anti-Individuazione", "int", "long");
  }
  if (speciesKey === "duergar") {
    if (totalLevel >= 3) add("Ingrandire/Ridurre", "int", "long");
    if (totalLevel >= 5) add("Invisibilità", "int", "long");
  }
  if (speciesKey === "yuanTi") {
    add("Spruzzo Velenoso", "cha");
    if (totalLevel >= 3) add("Amicizia con gli Animali", "cha", "long");
    if (totalLevel >= 5) add("Suggestione", "cha", "long");
  }
  if (speciesKey === "triton") {
    add("Nube di Nebbia", "cha", "long");
    if (totalLevel >= 3) add("Folata di Vento", "cha", "long");
    if (totalLevel >= 5) add("Camminare sull'Acqua", "cha", "long");
  }
  if (speciesKey === "hexblood") {
    add("Camuffare Se Stesso", "int", "long");
    add("Sortilegio", "int", "long");
  }
  if (speciesKey === "astralElf" && choices["species:option:0"])
    add(choices["species:option:0"], "int");
  if (
    speciesKey === "kobold" &&
    choices["species:option:0"] === "Stregoneria Draconica" &&
    choices["species:koboldCantrip"]
  )
    result.push({
      name: choices["species:koboldCantrip"],
      ability: (choices["species:koboldSpellAbility"] || "cha") as AbilityKey,
    });
  const dragonmarkSpells: Partial<
    Record<
      string,
      { name: string; ability: AbilityKey; recovery?: "long" }[]
    >
  > = {
    markDetectionHalfElf: [
      { name: "Individuazione del Magico", ability: "int", recovery: "long" },
      { name: "Individuazione del Veleno e delle Malattie", ability: "int", recovery: "long" },
    ],
    markFindingHalfOrc: [
      { name: "Marchio del Cacciatore", ability: "wis", recovery: "long" },
      { name: "Localizza Oggetto", ability: "wis", recovery: "long" },
    ],
    markHandlingHuman: [
      { name: "Amicizia con gli Animali", ability: "wis", recovery: "long" },
      { name: "Parlare con gli Animali", ability: "wis", recovery: "long" },
    ],
    markHealingHalfling: [
      { name: "Cura Ferite", ability: "wis", recovery: "long" },
      { name: "Ristorare Inferiore", ability: "wis", recovery: "long" },
    ],
    markHospitalityHalfling: [
      { name: "Prestidigitazione", ability: "cha" },
      { name: "Purificare Cibo e Bevande", ability: "cha", recovery: "long" },
    ],
    markMakingHuman: [
      { name: "Riparare", ability: "int" },
      { name: "Arma Magica", ability: "int", recovery: "long" },
    ],
    markPassageHuman: [
      { name: "Passo Velato", ability: "dex", recovery: "long" },
    ],
    markScribingGnome: [
      { name: "Messaggio", ability: "int" },
      { name: "Comprensione dei Linguaggi", ability: "int", recovery: "long" },
    ],
    markSentinelHuman: [
      { name: "Scudo", ability: "wis", recovery: "long" },
    ],
    markShadowElf: [
      { name: "Illusione Minore", ability: "cha" },
      { name: "Invisibilità", ability: "cha", recovery: "long" },
    ],
    markStormHalfElf: [
      { name: "Folata", ability: "cha" },
      { name: "Folata di Vento", ability: "cha", recovery: "long" },
    ],
    markWardingDwarf: [
      { name: "Allarme", ability: "int", recovery: "long" },
      { name: "Armatura di Agathys", ability: "int", recovery: "long" },
    ],
  };
  result.push(...(dragonmarkSpells[speciesKey] || []));
  return result;
}

export function speciesResourcesFor(
  speciesKey: string,
  totalLevel: number,
  choices: Record<string, string> = {},
  conModifier = 0,
) {
  const result: {
    id: string;
    name: string;
    maximum: number;
    unit: string;
    recovery: "short" | "long";
    source: string;
  }[] = [];
  if (
    ["dragonborn", "draconbloodDragonborn", "raveniteDragonborn"].includes(
      speciesKey,
    )
  )
    result.push({
      id: "species-dragon-breath",
      name: "Arma a Soffio",
      maximum: 1,
      unit: "usi",
      recovery: "short",
      source: "Dragonide",
    });
  if (speciesKey === "halfOrc")
    result.push({
      id: "species-relentless-endurance",
      name: "Tenacia Implacabile",
      maximum: 1,
      unit: "usi",
      recovery: "long",
      source: "Mezzorco",
    });
  if (speciesKey === "tiefling" && totalLevel >= 3)
    result.push({
      id: "species-hellish-rebuke",
      name: "Rimprovero Infernale",
      maximum: 1,
      unit: "lanci",
      recovery: "long",
      source: "Tiefling",
    });
  if (speciesKey === "tiefling" && totalLevel >= 5)
    result.push({
      id: "species-darkness",
      name: "Oscurità",
      maximum: 1,
      unit: "lanci",
      recovery: "long",
      source: "Tiefling",
    });
  if (speciesKey === "drow" && totalLevel >= 3)
    result.push({
      id: "species-faerie-fire",
      name: "Luminescenza",
      maximum: 1,
      unit: "lanci",
      recovery: "long",
      source: "Drow",
    });
  if (speciesKey === "drow" && totalLevel >= 5)
    result.push({
      id: "species-drow-darkness",
      name: "Oscurità",
      maximum: 1,
      unit: "lanci",
      recovery: "long",
      source: "Drow",
    });
  const proficiency = 2 + Math.floor((Math.max(1, totalLevel) - 1) / 4);
  const add = (
    id: string,
    name: string,
    maximum: number,
    recovery: "short" | "long",
    source: string,
    unit = "usi",
  ) => result.push({ id, name, maximum, recovery, source, unit });
  if (
    ["chromaticDragonborn", "metallicDragonborn", "gemDragonborn"].includes(
      speciesKey,
    )
  )
    add(
      "species-fizban-breath",
      "Arma a Soffio",
      proficiency,
      "long",
      "Dragonide",
    );
  if (speciesKey === "chromaticDragonborn" && totalLevel >= 5)
    add(
      "species-chromatic-warding",
      "Interdizione Cromatica",
      1,
      "long",
      "Dragonide Cromatico",
    );
  if (speciesKey === "metallicDragonborn" && totalLevel >= 5)
    add(
      "species-metallic-breath",
      "Soffio Metallico",
      1,
      "long",
      "Dragonide Metallico",
    );
  if (speciesKey === "gemDragonborn" && totalLevel >= 5)
    add("species-gem-flight", "Volo Gemma", 1, "long", "Dragonide Gemma");
  if (speciesKey === "aasimar") {
    add("species-healing-hands", "Mani Guaritrici", 1, "long", "Aasimar");
    if (totalLevel >= 3)
      add(
        "species-celestial-revelation",
        "Rivelazione Celestiale",
        1,
        "long",
        "Aasimar",
      );
  }
  if (speciesKey === "eladrin")
    add("species-fey-step", "Passo Fatato", proficiency, "long", "Eladrin");
  if (speciesKey === "shadarKai")
    add(
      "species-raven-step",
      "Benedizione della Regina Corvo",
      proficiency,
      "long",
      "Shadar-kai",
    );
  if (speciesKey === "firbolg")
    add("species-hidden-step", "Passo Celato", proficiency, "long", "Firbolg");
  if (speciesKey === "goblin")
    add(
      "species-fury-small",
      "Furia del Piccolo",
      proficiency,
      "long",
      "Goblin",
    );
  if (speciesKey === "kobold")
    add(
      "species-draconic-cry",
      "Ruggito Draconico",
      proficiency,
      "long",
      "Coboldo",
    );
  if (speciesKey === "harengon")
    add(
      "species-rabbit-hop",
      "Balzo del Coniglio",
      proficiency,
      "long",
      "Harengon",
    );
  if (speciesKey === "orc")
    add(
      "species-adrenaline-rush",
      "Scarica di Adrenalina",
      proficiency,
      "long",
      "Orco",
    );
  if (speciesKey === "shifter")
    add("species-shifting", "Mutamento", proficiency, "long", "Mutaforma");
  if (speciesKey === "astralElf")
    add(
      "species-starlight-step",
      "Passo della Luce Stellare",
      proficiency,
      "long",
      "Elfo Astrale",
    );
  if (speciesKey === "hadozee")
    add(
      "species-hadozee-resilience",
      "Resilienza Hadozee",
      proficiency,
      "long",
      "Hadozee",
    );
  const limitedFeatures: Partial<
    Record<
      string,
      { id: string; name: string; maximum: number; recovery: "short" | "long" }[]
    >
  > = {
    draconbloodDragonborn: [
      { id: "species-forceful-presence", name: "Mente Potente", maximum: 1, recovery: "short" },
    ],
    raveniteDragonborn: [
      { id: "species-vengeful-assault", name: "Assalto Vendicativo", maximum: 1, recovery: "short" },
    ],
    goliath: [
      { id: "species-stones-endurance", name: "Resistenza della Pietra", maximum: proficiency, recovery: "long" },
    ],
    harengon: [
      { id: "species-lucky-footwork", name: "Passo Fortunato", maximum: proficiency, recovery: "long" },
    ],
    kenku: [
      { id: "species-kenku-recall", name: "Richiamo Esperto", maximum: proficiency, recovery: "long" },
    ],
    lizardfolk: [
      { id: "species-hungry-jaws", name: "Fauci Affamate", maximum: proficiency, recovery: "long" },
    ],
    orc: [
      { id: "species-relentless-endurance-orc", name: "Tenacia Implacabile", maximum: 1, recovery: "long" },
    ],
    leonin: [
      { id: "species-daunting-roar", name: "Ruggito Intimidatorio", maximum: 1, recovery: "short" },
    ],
    autognome: [
      { id: "species-built-for-success", name: "Costruito per il Successo", maximum: proficiency, recovery: "long" },
    ],
    giff: [
      { id: "species-astral-spark", name: "Scintilla Astrale", maximum: proficiency, recovery: "long" },
    ],
    hexblood: [
      { id: "species-eerie-token", name: "Segno Inquietante", maximum: 1, recovery: "long" },
    ],
    reborn: [
      { id: "species-knowledge-past-life", name: "Conoscenza da una Vita Passata", maximum: proficiency, recovery: "long" },
    ],
  };
  for (const feature of limitedFeatures[speciesKey] || [])
    add(feature.id, feature.name, feature.maximum, feature.recovery, feature.name);
  if (
    speciesKey === "simicHybrid" &&
    choices["species:option:1"] === "Acid Spit"
  )
    add(
      "species-acid-spit",
      "Sputo Acido",
      Math.max(1, conModifier),
      "long",
      "Ibrido Simic",
    );
  const trackedNames = new Set(result.map((item) => item.name));
  const idPart = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  for (const spell of speciesSpellGrantsFor(speciesKey, totalLevel, choices)) {
    const resourceName =
      speciesKey === "markSentinelHuman" && spell.name === "Scudo"
        ? "Scudo del Guardiano"
        : spell.name;
    if (
      spell.recovery !== "long" ||
      trackedNames.has(spell.name) ||
      trackedNames.has(resourceName)
    )
      continue;
    add(
      `species-spell-${speciesKey}-${idPart(spell.name)}`,
      resourceName,
      1,
      "long",
      "Magia razziale",
      "lanci",
    );
    trackedNames.add(spell.name);
    trackedNames.add(resourceName);
  }
  return result;
}

export function speciesNaturalAttackFor(speciesKey: string) {
  const attacks: Record<
    string,
    { name: string; damage: string; type: string; ability: AbilityKey }
  > = {
    aarakocra: {
      name: "Artigli",
      damage: "1d6",
      type: "taglienti",
      ability: "str",
    },
    centaur: {
      name: "Zoccoli",
      damage: "1d6",
      type: "contundenti",
      ability: "str",
    },
    lizardfolk: {
      name: "Morso",
      damage: "1d6",
      type: "perforanti",
      ability: "str",
    },
    minotaur: {
      name: "Corna",
      damage: "1d6",
      type: "perforanti",
      ability: "str",
    },
    satyr: {
      name: "Ariete",
      damage: "1d6",
      type: "contundenti",
      ability: "str",
    },
    tabaxi: {
      name: "Artigli del Gatto",
      damage: "1d6",
      type: "taglienti",
      ability: "str",
    },
    tortle: {
      name: "Artigli",
      damage: "1d6",
      type: "taglienti",
      ability: "str",
    },
    leonin: {
      name: "Artigli",
      damage: "1d4",
      type: "taglienti",
      ability: "str",
    },
    dhampir: {
      name: "Morso Vampirico",
      damage: "1d4",
      type: "perforanti",
      ability: "con",
    },
  };
  return attacks[speciesKey] || null;
}

export function speciesNaturalArmorFor(
  speciesKey: string,
  dex: number,
  con: number,
) {
  if (
    ["lizardfolk", "autognome", "thriKreen"].includes(
      speciesKey,
    )
  )
    return {
      ac: 13 + dex,
      label: `Armatura naturale: 13 + DES ${dex >= 0 ? "+" : ""}${dex}`,
    };
  if (speciesKey === "loxodon")
    return {
      ac: 12 + con,
      label: `Armatura naturale: 12 + COS ${con >= 0 ? "+" : ""}${con}`,
    };
  if (speciesKey === "tortle")
    return { ac: 17, label: "Armatura naturale: 17" };
  return null;
}

export type SpeciesMovementMode = {
  label: "Volo" | "Nuoto" | "Scalata";
  speed: number;
  unavailableReason?: string;
  note?: string;
};

export function speciesMovementModesFor(
  speciesKey: string,
  walkingSpeed: number,
  choices: Record<string, string> = {},
  armorCategory = "",
): SpeciesMovementMode[] {
  const result: SpeciesMovementMode[] = [];
  const flightRestricted = ["Media", "Pesante"].includes(armorCategory);
  if (speciesKey === "aarakocra")
    result.push({
      label: "Volo",
      speed: 9,
      ...(flightRestricted
        ? { unavailableReason: `non disponibile con armatura ${armorCategory.toLowerCase()}` }
        : {}),
    });
  if (["fairy", "owlin"].includes(speciesKey))
    result.push({
      label: "Volo",
      speed: walkingSpeed,
      ...(flightRestricted
        ? { unavailableReason: `non disponibile con armatura ${armorCategory.toLowerCase()}` }
        : {}),
    });
  if (["waterGenasi", "lizardfolk", "seaElf", "triton"].includes(speciesKey))
    result.push({ label: "Nuoto", speed: 9 });
  if (
    speciesKey === "simicHybrid" &&
    choices["species:option:0"] === "Underwater Adaptation"
  )
    result.push({ label: "Nuoto", speed: walkingSpeed });
  if (speciesKey === "dhampir")
    result.push({
      label: "Scalata",
      speed: walkingSpeed,
      note: "Dal 3° livello puoi muoverti su pareti e soffitti lasciando le mani libere.",
    });
  return result;
}

export type SpeciesSaveNote = {
  abilities: AbilityKey[] | "all";
  text: string;
};

const addSkillNote = (
  target: Partial<Record<SkillKey, string[]>>,
  keys: SkillKey[],
  text: string,
) => {
  for (const key of keys) target[key] = [...(target[key] || []), text];
};

export function speciesSkillNotesFor(
  speciesKey: string,
  choices: Record<string, string> = {},
): Partial<Record<SkillKey, string[]>> {
  const result: Partial<Record<SkillKey, string[]>> = {};
  const map: Partial<Record<string, { keys: SkillKey[]; text: string }[]>> = {
    pallidElf: [{ keys: ["investigation", "insight"], text: "Vantaggio grazie a Intuizione Incisiva." }],
    draconbloodDragonborn: [{ keys: ["intimidation", "persuasion"], text: "Puoi ottenere vantaggio spendendo Mente Potente." }],
    minotaur: [{ keys: ["survival"], text: "Vantaggio quando la prova serve a orientarti o ricordare un percorso." }],
    loxodon: [{ keys: ["investigation", "perception", "survival"], text: "Vantaggio quando la prova dipende dall'olfatto." }],
    giff: [{ keys: ["athletics"], text: "Vantaggio alle prove di Forza; conti come una taglia superiore per trasporto, spinta e traino." }],
    plasmoid: [{ keys: ["acrobatics", "athletics"], text: "Vantaggio per iniziare o sfuggire a una lotta." }],
    thriKreen: [{ keys: ["stealth"], text: "Il carapace può concedere vantaggio quando ti nascondi." }],
    rockGnome: [{ keys: ["history"], text: "Raddoppia la competenza per oggetti magici, alchemici o tecnologici." }],
    drow: [{ keys: ["perception"], text: "Svantaggio alle prove visive in luce solare diretta." }],
    markDetectionHalfElf: [{ keys: ["investigation", "insight"], text: "+1d4 alla prova (Intuizione Deduttiva)." }],
    markFindingHalfOrc: [{ keys: ["perception", "survival"], text: "+1d4 alla prova (Intuizione del Cacciatore)." }],
    markHandlingHuman: [{ keys: ["animal", "nature"], text: "+1d4 alla prova (Intuizione Selvatica)." }],
    markHealingHalfling: [{ keys: ["medicine"], text: "+1d4 alla prova (Intuizione Medica)." }],
    markHospitalityHalfling: [{ keys: ["persuasion"], text: "+1d4 alla prova; vale anche con utensili da cuoco o scorte da birraio." }],
    markPassageHuman: [{ keys: ["acrobatics"], text: "+1d4 alla prova; vale anche per condurre veicoli terrestri." }],
    markScribingGnome: [{ keys: ["history"], text: "+1d4 alla prova; vale anche con strumenti da calligrafo." }],
    markSentinelHuman: [{ keys: ["perception", "insight"], text: "+1d4 alla prova (Intuizione della Sentinella)." }],
    markShadowElf: [{ keys: ["performance", "stealth"], text: "+1d4 alla prova (Intuizione Astuta)." }],
    markStormHalfElf: [{ keys: ["acrobatics"], text: "+1d4 alla prova; vale anche con strumenti da navigatore." }],
    markWardingDwarf: [{ keys: ["investigation"], text: "+1d4 alla prova; vale anche con arnesi da scasso." }],
  };
  for (const entry of map[speciesKey] || []) addSkillNote(result, entry.keys, entry.text);
  if (speciesKey === "kenku")
    addSkillNote(
      result,
      parse(choices["species:option:0"]).filter((key) => allSkillKeys.includes(key as SkillKey)) as SkillKey[],
      "Puoi ottenere vantaggio spendendo un uso di Richiamo Esperto.",
    );
  if (speciesKey === "vedalken" && choices["species:option:0"])
    addSkillNote(result, [choices["species:option:0"] as SkillKey], "+1d4 alla prova grazie a Precisione Instancabile.");
  return result;
}

export function speciesSaveNotesFor(speciesKey: string): SpeciesSaveNote[] {
  const result: SpeciesSaveNote[] = [];
  const add = (abilities: AbilityKey[] | "all", text: string) => result.push({ abilities, text });
  if (["ghostwiseHalfling", "lightfootHalfling", "stoutHalfling"].includes(speciesKey))
    add(["wis"], "Vantaggio contro la condizione spaventato.");
  if (["highElf", "woodElf", "drow", "halfElf", "eladrin", "seaElf", "shadarKai", "goblin", "hobgoblin"].includes(speciesKey))
    add(["wis"], "Vantaggio contro charme; il sonno magico non ha effetto.");
  if (["forestGnome", "rockGnome", "deepGnome"].includes(speciesKey))
    add(["int", "wis", "cha"], "Vantaggio contro la magia.");
  if (speciesKey === "duergar") {
    add(["con"], "Vantaggio contro veleno e stordimento.");
    add(["wis"], "Vantaggio contro charme.");
  }
  if (speciesKey === "githzerai") add(["wis"], "Vantaggio contro charme e paura.");
  if (["satyr", "yuanTi"].includes(speciesKey)) add("all", "Vantaggio contro incantesimi.");
  if (speciesKey === "yuanTi") add(["con"], "Vantaggio contro la condizione avvelenato.");
  if (speciesKey === "kalashtar") add(["wis"], "Vantaggio ai TS di Saggezza.");
  if (speciesKey === "loxodon") add(["wis"], "Vantaggio contro charme e paura.");
  if (speciesKey === "vedalken") add(["int", "wis", "cha"], "Vantaggio ai TS mentali.");
  if (speciesKey === "giff") add(["str"], "Vantaggio ai TS di Forza.");
  if (speciesKey === "harengon") add(["dex"], "Dopo un fallimento puoi spendere Passo Fortunato per aggiungere 1d4.");
  if (speciesKey === "reborn") add(["con"], "Vantaggio contro veleno e malattia; vantaggio ai TS contro la morte.");
  if (speciesKey === "verdan") add(["wis", "cha"], "Vantaggio grazie a Resilienza.");
  if (["hillDwarf", "mountainDwarf", "stoutHalfling"].includes(speciesKey))
    add(["con"], "Vantaggio contro veleno.");
  return result;
}

export function speciesRollRemindersFor(speciesKey: string): string[] {
  const reminders: Partial<Record<string, string[]>> = {
    ghostwiseHalfling: ["Fortunato: ritira un 1 naturale ottenuto su un d20."],
    lotusdenHalfling: ["Fortunato: ritira un 1 naturale ottenuto su un d20.", "Andatura nel Bosco: ignora parte del terreno difficile causato da vegetazione."],
    lightfootHalfling: ["Fortunato: ritira un 1 naturale ottenuto su un d20."],
    stoutHalfling: ["Fortunato: ritira un 1 naturale ottenuto su un d20."],
    bugbear: ["Attacco a Sorpresa: danni extra contro una creatura che non ha ancora agito nel combattimento."],
    hobgoblin: ["Fortuna dei Molti: aggiungi un bonus a un tiro fallito in base agli alleati vicini."],
    kenku: ["Duplicazione: vantaggio quando copi scrittura o creazioni artigianali."],
    tortle: ["Guscio Difensivo: azione per ottenere +4 CA e vantaggio ai TS FOR e COS; velocità 0 finché resti nel guscio."],
    giff: ["Maestria nelle Armi da Fuoco: ignori Caricamento e non subisci svantaggio a lunga gittata con armi da fuoco.", "Scintilla Astrale: puoi spendere un uso per aggiungere danni da forza pari alla competenza."],
    dhampir: ["Morso Vampirico: quando sei sotto metà PF hai vantaggio al tiro per colpire; puoi potenziarne l'effetto un numero limitato di volte."],
    hexblood: ["Segno Inquietante: il pegno consente comunicazione e scrutamento finché resta attivo."],
    reborn: ["Conoscenza da una Vita Passata: spendi un uso per aggiungere 1d6 a una prova di caratteristica.", "Resistenza alla Morte: vantaggio ai tiri salvezza contro la morte."],
    verdan: ["Sangue Nero Curativo: quando spendi un Dado Vita, ritira 1 o 2 una volta per dado."],
    halfOrc: ["Attacchi Selvaggi: nei critici in mischia aggiungi un dado dell'arma."],
    drow: ["Sensibilità alla Luce Solare: svantaggio agli attacchi e alle prove visive in luce solare diretta."],
    markMakingHuman: ["Intuizione dell'Artigiano: +1d4 alle prove con strumenti da artigiano."],
    markHospitalityHalfling: ["Sempre Ospitale: +1d4 con utensili da cuoco e scorte da birraio."],
    markScribingGnome: ["Intuizione dello Scriba: +1d4 con strumenti da calligrafo."],
    markStormHalfElf: ["Intuizione del Vento: +1d4 con strumenti da navigatore."],
    markWardingDwarf: ["Intuizione del Guardiano: +1d4 con arnesi da scasso."],
  };
  return reminders[speciesKey] || [];
}
