import type { AbilityKey, SkillKey } from "./data";

export type FeatChoiceDefinition = {
  key: string;
  label: string;
  options: { value: string; label: string }[];
  limit?: number;
};

const option = (value: string, label = value) => ({ value, label });
const abilityOptions = (keys: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"]) =>
  keys.map((key) => option(key, ({ str: "Forza", dex: "Destrezza", con: "Costituzione", int: "Intelligenza", wis: "Saggezza", cha: "Carisma" })[key]));
const mentalOptions = abilityOptions(["int", "wis", "cha"]);
const physicalOptions = abilityOptions(["str", "dex"]);
const skillOptions: { value: string; label: string }[] = [
  ["acrobatics", "Acrobazia"], ["animal", "Addestrare Animali"], ["arcana", "Arcano"], ["athletics", "Atletica"],
  ["deception", "Inganno"], ["history", "Storia"], ["insight", "Intuizione"], ["intimidation", "Intimidire"],
  ["investigation", "Indagare"], ["medicine", "Medicina"], ["nature", "Natura"], ["perception", "Percezione"],
  ["performance", "Intrattenere"], ["persuasion", "Persuasione"], ["religion", "Religione"], ["sleight", "Rapidità di Mano"],
  ["stealth", "Furtività"], ["survival", "Sopravvivenza"],
].map(([value, label]) => option(`skill:${value}`, label));
const tools = ["Arnesi da scasso", "Arnesi da avvelenatore", "Borsa da erborista", "Kit da camuffamento", "Kit da falsario", "Strumenti da alchimista", "Strumenti da birraio", "Strumenti da calligrafo", "Strumenti da cartografo", "Strumenti da cuoco", "Strumenti da fabbro", "Strumenti da falegname", "Strumenti da gioielliere", "Strumenti da intagliatore", "Strumenti da inventore", "Strumenti da muratore", "Strumenti da navigatore", "Strumenti da pittore", "Strumenti da soffiatore", "Strumenti da tessitore", "Strumenti da vasaio", "Un gioco", "Uno strumento musicale"].map((name) => option(`tool:${name}`, name));
const languages = ["Abissale", "Celestiale", "Draconico", "Elfico", "Gigante", "Gnomesco", "Goblin", "Halfling", "Infernale", "Nanico", "Orchesco", "Primordiale", "Silvano", "Sottocomune"].map((name) => option(`language:${name}`, name));
const weapons = ["Alabarda", "Arco corto", "Arco lungo", "Ascia da battaglia", "Balestra a mano", "Balestra leggera", "Balestra pesante", "Frusta", "Lancia", "Martello da guerra", "Picca", "Scimitarra", "Spada corta", "Spada lunga", "Spadone", "Stocco"].map((name) => option(`weapon:${name}`, name));
const maneuvers = ["Attacco adescante", "Attacco con affondo", "Attacco disarmante", "Attacco distraente", "Attacco intimidatorio", "Attacco manovrante", "Attacco preciso", "Attacco provocatorio", "Attacco spazzante", "Attacco triplo", "Colpo del comandante", "Contrattacco", "Gioco di gambe evasivo", "Parata", "Radunare", "Spingere"].map((name) => option(name));
const metamagic = ["Incantesimo Accelerato", "Incantesimo Attento", "Incantesimo Celato", "Incantesimo Distante", "Incantesimo Esteso", "Incantesimo Gemellato", "Incantesimo Intensificato", "Incantesimo Potenziato", "Incantesimo Preciso", "Incantesimo Trasmutato"].map((name) => option(name));
const fightingStyles = ["Combattere alla Cieca", "Combattere con Armi Possenti", "Combattere con Due Armi", "Difesa", "Duellare", "Intercettazione", "Protezione", "Tiro", "Tecnica Superiore"].map((name) => option(name));
const invocations = ["Armatura delle Ombre", "Esplosione Agonizzante", "Influenza Seducente", "Ladro delle Cinque Sorti", "Lettura di Tutti gli Scritti", "Maschera dei Molti Volti", "Passo Ascendente", "Vista del Diavolo", "Vista Eldritch", "Visioni delle Lontane Contrade"].map((name) => option(name));
const classes = ["Bardo", "Chierico", "Druido", "Mago", "Stregone", "Warlock"].map((name) => option(name));
const damageTypes = ["Acido", "Freddo", "Fuoco", "Fulmine", "Tuono"].map((name) => option(name));

const one = (key: string, label: string, options: FeatChoiceDefinition["options"]): FeatChoiceDefinition => ({ key, label, options });
const many = (key: string, label: string, options: FeatChoiceDefinition["options"], limit: number): FeatChoiceDefinition => ({ key, label, options, limit });

export const featChoiceDefinitions: Record<string, FeatChoiceDefinition[]> = {
  "Atleta": [one("ability", "Caratteristica da aumentare", physicalOptions)],
  "Adepto Elementale": [one("damage", "Tipo di danno elementale", damageTypes)],
  "Corazzato Leggero": [one("ability", "Caratteristica da aumentare", physicalOptions)],
  "Linguista": [many("languages", "Tre lingue", languages, 3)],
  "Iniziato alla Magia": [one("class", "Lista da incantatore", classes), many("cantrips", "Due trucchetti (annotali per nome)", [], 2), one("spell", "Incantesimo di 1° livello (annotalo per nome)", [])],
  "Adepto Marziale": [many("maneuvers", "Due manovre", maneuvers, 2)],
  "Corazzato Medio": [one("ability", "Caratteristica da aumentare", physicalOptions)],
  "Osservatore": [one("ability", "Caratteristica da aumentare", abilityOptions(["int", "wis"]))],
  "Resiliente": [one("ability", "Caratteristica e tiro salvezza", abilityOptions())],
  "Incantatore Rituale": [one("class", "Classe del libro rituale", classes), many("rituals", "Due rituali di 1° livello (annotali per nome)", [], 2)],
  "Abile": [many("proficiencies", "Tre competenze in abilità o strumenti", [...skillOptions, ...tools], 3)],
  "Cecchino Magico": [one("class", "Lista da incantatore", classes), one("cantrip", "Trucchetto con tiro per colpire (annotalo per nome)", [])],
  "Lottatore da Taverna": [one("ability", "Caratteristica da aumentare", abilityOptions(["str", "con"]))],
  "Maestro d'Armi": [one("ability", "Caratteristica da aumentare", physicalOptions), many("weapons", "Quattro armi", weapons, 4)],
  "Artificer Initiate": [one("tool", "Strumenti da artigiano", tools), one("cantrip", "Trucchetto da artefice (annotalo per nome)", []), one("spell", "Incantesimo da artefice di 1° livello (annotalo per nome)", [])],
  "Chef": [one("ability", "Caratteristica da aumentare", abilityOptions(["con", "wis"]))],
  "Crusher": [one("ability", "Caratteristica da aumentare", physicalOptions)],
  "Dragon Fear": [one("ability", "Caratteristica da aumentare", abilityOptions(["str", "con", "cha"]))],
  "Dragon Hide": [one("ability", "Caratteristica da aumentare", abilityOptions(["str", "con", "cha"]))],
  "Eldritch Adept": [one("invocation", "Supplica occulta", invocations)],
  "Elven Accuracy": [one("ability", "Caratteristica da aumentare", abilityOptions(["dex", "int", "wis", "cha"]))],
  "Ember of the Fire Giant": [one("ability", "Caratteristica da aumentare", abilityOptions(["str", "con", "wis"]))],
  "Fade away": [one("ability", "Caratteristica da aumentare", abilityOptions(["dex", "int"]))],
  "Fey Teleportation": [one("ability", "Caratteristica da aumentare", abilityOptions(["int", "cha"]))],
  "Fey Touched": [one("ability", "Caratteristica da aumentare", mentalOptions), one("spell", "Incantesimo di 1° livello di Divinazione o Ammaliamento (annotalo per nome)", [])],
  "Fighting Initiate": [one("style", "Stile di combattimento", fightingStyles)],
  "Flames of Phlegethos": [one("ability", "Caratteristica da aumentare", abilityOptions(["int", "cha"]))],
  "Fury of the Frost Giant": [one("ability", "Caratteristica da aumentare", abilityOptions(["str", "con", "wis"]))],
  "Gift of the Chromatic Dragon": [one("damage", "Energia cromatica", damageTypes)],
  "Gift of the Gem Dragon": [one("ability", "Caratteristica da aumentare", mentalOptions)],
  "Gift of the Metallic Dragon": [one("ability", "Caratteristica da incantatore", mentalOptions)],
  "Guile of the Cloud Giant": [one("ability", "Caratteristica da aumentare", abilityOptions(["str", "con", "cha"]))],
  "Gunner": [one("ability", "Aumento di Destrezza", abilityOptions(["dex"]))],
  "Keenness of the Stone Giant": [one("ability", "Caratteristica da aumentare", abilityOptions(["str", "con", "wis"]))],
  "Metamagic Adept": [many("metamagic", "Due opzioni di Metamagia", metamagic, 2)],
  "Orcish Fury": [one("ability", "Caratteristica da aumentare", abilityOptions(["str", "con"]))],
  "Piercer": [one("ability", "Caratteristica da aumentare", physicalOptions)],
  "Prodigy": [one("skill", "Competenza in una abilità", skillOptions), one("expertise", "Maestria in una abilità", skillOptions), one("tool", "Competenza in strumenti", tools), one("language", "Una lingua", languages)],
  "Rune Shaper": [many("runes", "Rune conosciute", ["Cloud", "Death", "Dragon", "Enemy", "Fire", "Friend", "Frost", "Hill", "Journey", "King", "Life", "Light", "Mountain", "Stone", "Storm"].map(option), 2)],
  "Second Chance": [one("ability", "Caratteristica da aumentare", abilityOptions(["dex", "con", "cha"]))],
  "Shadow Touched": [one("ability", "Caratteristica da aumentare", mentalOptions), one("spell", "Incantesimo di 1° livello di Illusione o Necromanzia (annotalo per nome)", [])],
  "Skill Expert": [one("ability", "Caratteristica da aumentare", abilityOptions()), one("skill", "Nuova competenza", skillOptions), one("expertise", "Maestria", skillOptions)],
  "Slasher": [one("ability", "Caratteristica da aumentare", physicalOptions)],
  "Soul of the Storm Giant": [one("ability", "Caratteristica da aumentare", abilityOptions(["str", "con", "wis"]))],
  "Squat Nimbleness": [one("ability", "Caratteristica da aumentare", physicalOptions), one("skill", "Competenza", skillOptions.filter((item) => ["skill:acrobatics", "skill:athletics"].includes(item.value)))],
  "Strike of the Giants": [one("strike", "Tipo di colpo del gigante", ["Cloud", "Fire", "Frost", "Hill", "Stone", "Storm"].map(option))],
  "Telekinetic": [one("ability", "Caratteristica da aumentare", mentalOptions)],
  "Telepathic": [one("ability", "Caratteristica da aumentare", mentalOptions)],
  "Vigor of the Hill Giant": [one("ability", "Caratteristica da aumentare", abilityOptions(["str", "con", "wis"]))],
  "Aberrant Dragonmark": [one("ability", "Aumento di Costituzione", abilityOptions(["con"])), one("cantrip", "Trucchetto da stregone (annotalo per nome)", []), one("spell", "Incantesimo da stregone di 1° livello (annotalo per nome)", [])],
  "Scion of the Outer Planes": [one("plane", "Affinità planare", ["Chaotic", "Evil", "Good", "Lawful", "Outlands"].map(option))],
  "Agent of Order": [one("ability", "Caratteristica da aumentare", mentalOptions)],
  "Baleful Scion": [one("ability", "Caratteristica da aumentare", mentalOptions)],
  "Cohort of Chaos": [one("ability", "Caratteristica da aumentare", mentalOptions)],
  "Outlands Envoy": [one("ability", "Caratteristica da aumentare", mentalOptions)],
  "Planar Wanderer": [one("ability", "Caratteristica da aumentare", mentalOptions), one("resistance", "Resistenza planare", ["Acido", "Freddo", "Fuoco", "Fulmine", "Necrotico", "Psichico", "Radioso", "Tuono"].map(option))],
  "Righteous Heritor": [one("ability", "Caratteristica da aumentare", mentalOptions)],
  "Strixhaven Initiate": [one("college", "Collegio di Strixhaven", ["Lorehold", "Prismari", "Quandrix", "Silverquill", "Witherbloom"].map(option)), many("cantrips", "Due trucchetti del collegio (annotali per nome)", [], 2), one("spell", "Incantesimo di 1° livello del collegio (annotalo per nome)", [])],
};

export const featChoiceKey = (feat: string, key: string) => `feat:${feat}:${key}`;
export const parseFeatChoice = (value = "") => value.split("|").filter(Boolean);
export const featChoicesComplete = (feat: string, choices: Record<string, string>) =>
  (featChoiceDefinitions[feat] || []).every((definition) => parseFeatChoice(choices[featChoiceKey(feat, definition.key)]).length === (definition.limit || 1));

export function featAbilityBonuses(feats: string[], choices: Record<string, string>) {
  const fixed: Partial<Record<string, AbilityKey>> = { "Attore": "cha", "Durevole": "con", "Corazzato Pesante": "str", "Maestro delle Armature Pesanti": "str", "Mente Acuta": "int", "Linguista": "int", "Gunner": "dex", "Dwarf Fortitude": "con", "Infernal Constitution": "con", "Aberrant Dragonmark": "con" };
  const result: { feat: string; ability: AbilityKey }[] = [];
  for (const feat of feats) {
    const chosen = parseFeatChoice(choices[featChoiceKey(feat, "ability")])[0] as AbilityKey | undefined;
    const ability = fixed[feat] || chosen;
    if (ability) result.push({ feat, ability });
  }
  return result;
}

export function featSkillRanks(feats: string[], choices: Record<string, string>) {
  const result: { feat: string; skill: SkillKey; rank: 1 | 2 }[] = [];
  const add = (feat: string, value: string, rank: 1 | 2) => { if (value.startsWith("skill:")) result.push({ feat, skill: value.slice(6) as SkillKey, rank }); };
  for (const feat of feats) {
    for (const value of parseFeatChoice(choices[featChoiceKey(feat, "proficiencies")])) add(feat, value, 1);
    for (const key of ["skill"] as const) for (const value of parseFeatChoice(choices[featChoiceKey(feat, key)])) add(feat, value, 1);
    for (const value of parseFeatChoice(choices[featChoiceKey(feat, "expertise")])) add(feat, value, 2);
  }
  return result;
}

export function featSavingThrowProficiencies(feats: string[], choices: Record<string, string>): AbilityKey[] {
  return feats.includes("Resiliente") ? parseFeatChoice(choices[featChoiceKey("Resiliente", "ability")]) as AbilityKey[] : [];
}

export function featResistances(feats: string[], choices: Record<string, string>) {
  const result: { feat: string; damageType: string }[] = [];
  if (feats.includes("Infernal Constitution")) result.push({ feat: "Infernal Constitution", damageType: "Freddo" }, { feat: "Infernal Constitution", damageType: "Veleno" });
  const fixed: Record<string, string> = { "Ember of the Fire Giant": "Fuoco", "Fury of the Frost Giant": "Freddo", "Soul of the Storm Giant": "Tuono" };
  for (const feat of feats) if (fixed[feat]) result.push({ feat, damageType: fixed[feat] });
  if (feats.includes("Planar Wanderer")) for (const damageType of parseFeatChoice(choices[featChoiceKey("Planar Wanderer", "resistance")])) result.push({ feat: "Planar Wanderer", damageType });
  if (feats.includes("Scion of the Outer Planes")) {
    const plane = parseFeatChoice(choices[featChoiceKey("Scion of the Outer Planes", "plane")])[0];
    const byPlane: Record<string, string> = { Chaotic: "Veleno", Evil: "Necrotico", Good: "Radioso", Lawful: "Forza", Outlands: "Psichico" };
    if (byPlane[plane]) result.push({ feat: "Scion of the Outer Planes", damageType: byPlane[plane] });
  }
  return result;
}

export function featProficienciesFor(feats: string[], choices: Record<string, string>) {
  const result: string[] = [];
  const fixed: Record<string, string> = { "Corazzato Pesante": "Armature pesanti", "Corazzato Leggero": "Armature leggere", "Corazzato Medio": "Armature medie e scudi", "Gunner": "Armi da fuoco", "Chef": "Strumenti da cuoco", "Poisoner": "Arnesi da avvelenatore", "Fey Teleportation": "Lingua Silvana" };
  for (const feat of feats) {
    if (fixed[feat]) result.push(`${fixed[feat]} (${feat}).`);
    for (const key of ["proficiencies", "tool", "weapons", "language"]) for (const value of parseFeatChoice(choices[featChoiceKey(feat, key)])) if (!value.startsWith("skill:")) result.push(`${value.replace(/^(tool|weapon|language):/, "")} (${feat}).`);
  }
  return result;
}

export function featResourcesFor(feats: string[]) {
  const entries: Record<string, [string, number, "short" | "long"]> = {
    "Fortunato": ["Punti fortuna", 3, "long"], "Adepto Marziale": ["Dado superiorità d6", 1, "short"], "Metamagic Adept": ["Punti stregoneria del talento", 2, "long"],
    "Gift of the Chromatic Dragon": ["Protezione reattiva", 1, "long"], "Gift of the Metallic Dragon": ["Cure Draconiche", 1, "long"], "Second Chance": ["Seconda possibilità", 1, "short"], "Fey Teleportation": ["Passo Velato fatato", 1, "short"], "Drow High Magic": ["Magia superiore drow", 2, "long"],
  };
  return feats.flatMap((feat) => entries[feat] ? [{ id: `feat-${feat.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, name: entries[feat][0], maximum: entries[feat][1], unit: entries[feat][0].includes("Punti") ? "punti" : "usi", recovery: entries[feat][2], source: feat }] : []);
}

export function featSpellGrantsFor(feats: string[], choices: Record<string, string>) {
  const result: { name: string; ability: AbilityKey; recovery?: "long"; source: string }[] = [];
  const chosenAbility = (feat: string, fallback: AbilityKey) => (parseFeatChoice(choices[featChoiceKey(feat, "ability")])[0] as AbilityKey) || fallback;
  const add = (feat: string, name: string, ability: AbilityKey, recovery?: "long") => { if (name) result.push({ name, ability, recovery, source: feat }); };
  for (const feat of feats) {
    const typedCantrips = parseFeatChoice(choices[featChoiceKey(feat, "cantrips")]);
    const typedCantrip = parseFeatChoice(choices[featChoiceKey(feat, "cantrip")]);
    const typedSpell = parseFeatChoice(choices[featChoiceKey(feat, "spell")]);
    const selectedClass = parseFeatChoice(choices[featChoiceKey(feat, "class")])[0];
    const classAbility: Record<string, AbilityKey> = { Bardo: "cha", Chierico: "wis", Druido: "wis", Mago: "int", Stregone: "cha", Warlock: "cha" };
    const fallback: AbilityKey = feat === "Aberrant Dragonmark" ? "con" : feat === "Artificer Initiate" ? "int" : classAbility[selectedClass] || chosenAbility(feat, "cha");
    for (const name of [...typedCantrips, ...typedCantrip]) add(feat, name, fallback);
    for (const name of typedSpell) add(feat, name, fallback, "long");
  }
  if (feats.includes("Drow High Magic")) { add("Drow High Magic", "Individuazione del Magico", "cha"); add("Drow High Magic", "Levitazione", "cha", "long"); add("Drow High Magic", "Dissolvi Magie", "cha", "long"); }
  if (feats.includes("Fey Teleportation")) add("Fey Teleportation", "Passo Velato", chosenAbility("Fey Teleportation", "int"), "long");
  if (feats.includes("Fey Touched")) add("Fey Touched", "Passo Velato", chosenAbility("Fey Touched", "int"), "long");
  if (feats.includes("Shadow Touched")) add("Shadow Touched", "Invisibilità", chosenAbility("Shadow Touched", "int"), "long");
  if (feats.includes("Gift of the Metallic Dragon")) add("Gift of the Metallic Dragon", "Cura Ferite", chosenAbility("Gift of the Metallic Dragon", "int"), "long");
  if (feats.includes("Telepathic")) add("Telepathic", "Individuazione dei Pensieri", chosenAbility("Telepathic", "int"), "long");
  if (feats.includes("Wood Elf Magic")) { add("Wood Elf Magic", "Passo Veloce", "wis", "long"); add("Wood Elf Magic", "Passare Senza Tracce", "wis", "long"); }
  if (feats.includes("Outlands Envoy")) { add("Outlands Envoy", "Passo Velato", chosenAbility("Outlands Envoy", "int"), "long"); add("Outlands Envoy", "Lingue", chosenAbility("Outlands Envoy", "int"), "long"); }
  return result;
}

export function featLanguagesFor(feats: string[], choices: Record<string, string>) {
  const result: string[] = [];
  for (const feat of feats) for (const key of ["languages", "language"]) for (const value of parseFeatChoice(choices[featChoiceKey(feat, key)])) result.push(value.replace(/^language:/, ""));
  if (feats.includes("Fey Teleportation")) result.push("Silvano");
  return [...new Set(result)];
}

export type FeatPrerequisiteContext = { totalLevel: number; speciesKey: string; speciesName: string; scores: Record<AbilityKey, number>; feats: string[]; canCast: boolean; proficiencies: string };
export function featPrerequisiteFailure(feat: string, ctx: FeatPrerequisiteContext): string | null {
  const score = (key: AbilityKey) => ctx.scores[key] || 0;
  const species = `${ctx.speciesKey} ${ctx.speciesName}`.toLowerCase();
  const has = (name: string) => ctx.feats.includes(name);
  if (feat === "Duellante Difensivo" && score("dex") < 13) return "Richiede Destrezza 13";
  if (feat === "Lottatore" && score("str") < 13) return "Richiede Forza 13";
  if (feat === "Condottiero Ispiratore" && score("cha") < 13) return "Richiede Carisma 13";
  if (feat === "Incantatore Rituale" && score("int") < 13 && score("wis") < 13) return "Richiede Intelligenza o Saggezza 13";
  if (["Adepto Elementale", "Eldritch Adept", "Metamagic Adept", "Cartomancer"].includes(feat) && !ctx.canCast) return "Richiede la capacità di lanciare incantesimi";
  const ancestry: Record<string, RegExp> = { "Bountiful Luck": /halfling/, "Dragon Fear": /dragonborn|dragonide/, "Dragon Hide": /dragonborn|dragonide/, "Drow High Magic": /drow/, "Dwarf Fortitude": /dwarf|nano/, "Elven Accuracy": /elf|elfo|mezzelfo|halfelf/, "Fade away": /gnome|gnomo/, "Fey Teleportation": /high.?elf|elfo alto/, "Flames of Phlegethos": /tiefling/, "Infernal Constitution": /tiefling/, "Orcish Fury": /half.?orc|mezzorco/, "Prodigy": /human|umano|half.?elf|mezzelfo|half.?orc|mezzorco/, "Second Chance": /halfling/, "Squat Nimbleness": /dwarf|nano|gnome|gnomo|halfling|kobold|goblin|small|piccol/ , "Wood Elf Magic": /wood.?elf|elfo dei boschi/ };
  if (ancestry[feat] && !ancestry[feat].test(species)) return "Prerequisito razziale non soddisfatto";
  const fourth = ["Ember of the Fire Giant", "Fury of the Frost Giant", "Guile of the Cloud Giant", "Keenness of the Stone Giant", "Soul of the Storm Giant", "Vigor of the Hill Giant", "Agent of Order", "Baleful Scion", "Cohort of Chaos", "Outlands Envoy", "Planar Wanderer", "Righteous Heritor", "Strixhaven Mascot"];
  if (fourth.includes(feat) && ctx.totalLevel < 4) return "Richiede il 4° livello";
  if (["Ember of the Fire Giant", "Fury of the Frost Giant", "Guile of the Cloud Giant", "Keenness of the Stone Giant", "Soul of the Storm Giant", "Vigor of the Hill Giant"].includes(feat) && !has("Strike of the Giants")) return "Richiede Strike of the Giants";
  if (["Agent of Order", "Baleful Scion", "Cohort of Chaos", "Outlands Envoy", "Planar Wanderer", "Righteous Heritor"].includes(feat) && !has("Scion of the Outer Planes")) return "Richiede Scion of the Outer Planes";
  if (feat === "Strixhaven Mascot" && !has("Strixhaven Initiate")) return "Richiede Strixhaven Initiate";
  if (["Corazzato Pesante", "Maestro delle Armature Pesanti", "Maestro delle Armature Medie", "Corazzato Medio"].includes(feat)) {
    const needed = feat === "Corazzato Pesante" || feat === "Maestro delle Armature Medie" ? "armature medie" : feat === "Maestro delle Armature Pesanti" ? "armature pesanti" : "armature leggere";
    if (!ctx.proficiencies.toLowerCase().includes(needed)) return `Richiede competenza nelle ${needed}`;
  }
  return null;
}

export const featRuleSummaries: Record<string, string> = {
  "Artificer Initiate": "Apprendi un trucchetto e un incantesimo di 1° livello da artefice e ottieni competenza in strumenti da artigiano; il lancio gratuito si recupera con un riposo lungo.",
  "Bountiful Luck": "Quando un alleato vicino ottiene 1 naturale, puoi usare la reazione per fargli ripetere il d20, rinunciando temporaneamente alla tua Fortuna halfling.",
  "Chef": "+1 a COS o SAG, competenza negli strumenti da cuoco e preparazioni che migliorano cure e concedono PF temporanei.",
  "Crusher": "+1 a FOR o DES; i danni contundenti possono spostare il bersaglio e i critici concedono vantaggio agli attacchi contro di esso.",
  "Dragon Fear": "+1 a FOR, COS o CAR; puoi spendere il soffio per emettere un ruggito che spaventa.",
  "Dragon Hide": "+1 a FOR, COS o CAR; artigli naturali e CA 13 + DES senza armatura.",
  "Drow High Magic": "Apprendi Individuazione del Magico a volontà e puoi lanciare Levitazione e Dissolvi Magie una volta per riposo lungo.",
  "Dwarf Fortitude": "+1 a COS; quando Schivi puoi spendere un Dado Vita per curarti.",
  "Eldritch Adept": "Apprendi una Supplica Occulta di cui soddisfi i prerequisiti e puoi sostituirla salendo di livello.",
  "Elven Accuracy": "+1 a DES, INT, SAG o CAR; con vantaggio su un attacco basato su tali caratteristiche puoi ritirare uno dei dadi.",
  "Ember of the Fire Giant": "+1 a FOR, COS o SAG; ottieni resistenza al fuoco e una reazione ad area infuocata.",
  "Fade away": "+1 a DES o INT; dopo aver subito danni puoi diventare invisibile con una reazione.",
  "Fey Teleportation": "+1 a INT o CAR, impari il Silvano e puoi lanciare Passo Velato una volta per riposo breve o lungo.",
  "Fey Touched": "+1 a INT, SAG o CAR; apprendi Passo Velato e un incantesimo di Divinazione o Ammaliamento di 1° livello.",
  "Fighting Initiate": "Apprendi uno stile di combattimento da guerriero per cui soddisfi i requisiti.",
  "Flames of Phlegethos": "+1 a INT o CAR; migliori i dadi di fuoco e puoi avvolgerti in fiamme protettive dopo un incantesimo di fuoco.",
  "Fury of the Frost Giant": "+1 a FOR, COS o SAG, resistenza al freddo e reazione gelida che può ridurre a 0 la velocità dell'attaccante.",
  "Gift of the Chromatic Dragon": "Infondi un'arma con danni elementali e reagisci per ottenere resistenza a un tipo di danno elementale.",
  "Gift of the Gem Dragon": "+1 a INT, SAG o CAR; reazione telecinetica contro chi ti danneggia.",
  "Gift of the Metallic Dragon": "Apprendi Cura Ferite e puoi manifestare ali protettive che aumentano la CA con una reazione.",
  "Guile of the Cloud Giant": "+1 a FOR, COS o CAR; dopo essere colpito puoi reagire con resistenza al danno e teletrasporto.",
  "Gunner": "+1 a DES, competenza nelle armi da fuoco, ignori Ricarica e lo svantaggio a distanza in mischia.",
  "Infernal Constitution": "+1 a COS; resistenza a freddo e veleno e vantaggio ai TS contro essere avvelenato.",
  "Keenness of the Stone Giant": "+1 a FOR, COS o SAG; scurovisione estesa e attacco con pietra che può abbattere.",
  "Metamagic Adept": "Apprendi due opzioni di Metamagia e ottieni 2 punti stregoneria dedicati.",
  "Orcish Fury": "+1 a FOR o COS; aggiungi una volta un dado di danno dell'arma e reagisci con un attacco quando usi Tenacia Implacabile.",
  "Piercer": "+1 a FOR o DES; ritiri un dado di danno perforante e aggiungi un dado ai critici perforanti.",
  "Poisoner": "Ignori la resistenza al veleno, applichi veleni rapidamente e puoi fabbricare dosi di veleno potente.",
  "Prodigy": "Ottieni una competenza in abilità, una in strumenti, una lingua e Maestria in una abilità competente.",
  "Rune Shaper": "Conosci rune che concedono incantesimi e puoi invocare gratuitamente una runa una volta per riposo lungo.",
  "Second Chance": "+1 a DES, COS o CAR; quando vieni colpito puoi costringere l'attaccante a ritirare il d20.",
  "Shadow Touched": "+1 a INT, SAG o CAR; apprendi Invisibilità e un incantesimo di Illusione o Necromanzia di 1° livello.",
  "Skill Expert": "+1 a una caratteristica, una nuova competenza in abilità e Maestria in una abilità competente.",
  "Slasher": "+1 a FOR o DES; i danni taglienti rallentano e i critici penalizzano gli attacchi del bersaglio.",
  "Soul of the Storm Giant": "+1 a FOR, COS o SAG, resistenza al tuono e aura tempestosa difensiva.",
  "Squat Nimbleness": "+1 a FOR o DES, +1,5 m di velocità, competenza in Acrobazia o Atletica e vantaggi contro le prese.",
  "Strike of the Giants": "Scegli un retaggio gigante e aggiungi al colpo un effetto speciale un numero limitato di volte per riposo lungo.",
  "Telekinetic": "+1 a INT, SAG o CAR; Mano Magica invisibile e spinta telecinetica come azione bonus.",
  "Telepathic": "+1 a INT, SAG o CAR; telepatia e Individuazione dei Pensieri una volta per riposo lungo.",
  "Vigor of the Hill Giant": "+1 a FOR, COS o SAG; migliori le cure ricevute e puoi evitare di essere spostato o abbattuto.",
  "Wood Elf Magic": "Apprendi un trucchetto da druido e puoi lanciare Passo Veloce e Passare Senza Tracce una volta per riposo lungo.",
};
