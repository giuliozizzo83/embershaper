import type { AbilityKey } from "./data";
import { scaledValue } from "./progression-engine";

export type ClassRuleEntry = { key: string; level: number; subclass: string };
export type ClassResource = {
  id: string;
  name: string;
  maximum: number;
  unit: string;
  recovery: "short" | "long";
  source: string;
};

const levelFor = (entries: ClassRuleEntry[], key: string) =>
  entries.find((entry) => entry.key === key)?.level || 0;
const subclassFor = (entries: ClassRuleEntry[], key: string) =>
  entries.find((entry) => entry.key === key)?.subclass || "";
const resource = (
  id: string,
  name: string,
  maximum: number,
  recovery: "short" | "long",
  source: string,
  unit = "usi",
): ClassResource => ({ id, name, maximum, recovery, source, unit });

export function classResourcesFor(
  entries: ClassRuleEntry[],
  abilityModifiers: Record<AbilityKey, number>,
): ClassResource[] {
  const result: ClassResource[] = [];
  const totalLevel = entries.reduce((sum, entry) => sum + entry.level, 0);
  const proficiency = 2 + Math.floor((Math.max(1, totalLevel) - 1) / 4);
  const artificer = levelFor(entries, "artificer");
  const barbarian = levelFor(entries, "barbarian");
  const bard = levelFor(entries, "bard");
  const cleric = levelFor(entries, "cleric");
  const druid = levelFor(entries, "druid");
  const fighter = levelFor(entries, "fighter");
  const monk = levelFor(entries, "monk");
  const paladin = levelFor(entries, "paladin");
  const rogue = levelFor(entries, "rogue");
  const sorcerer = levelFor(entries, "sorcerer");
  const warlock = levelFor(entries, "warlock");
  const wizard = levelFor(entries, "wizard");

  if (artificer >= 7)
    result.push(
      resource(
        "artificer-flash",
        "Lampo di Genio",
        Math.max(1, abilityModifiers.int),
        "long",
        "Artefice",
      ),
    );
  if (artificer >= 11)
    result.push(
      resource(
        "artificer-spell-storing-item",
        "Oggetto Conserva-Incantesimo",
        Math.max(2, abilityModifiers.int * 2),
        "long",
        "Artefice",
        "cariche",
      ),
    );
  if (barbarian > 0)
    result.push(
      resource(
        "barbarian-rage",
        "Ira",
        scaledValue(
          barbarian,
          [
            { level: 3, value: 3 },
            { level: 6, value: 4 },
            { level: 12, value: 5 },
            { level: 17, value: 6 },
            { level: 20, value: 99 },
          ],
          2,
        ),
        "long",
        "Barbaro",
        barbarian >= 20 ? "illimitata" : "usi",
      ),
    );
  if (bard > 0)
    result.push(
      resource(
        "bard-inspiration",
        "Ispirazione Bardica",
        Math.max(1, abilityModifiers.cha),
        bard >= 5 ? "short" : "long",
        "Bardo",
        scaledValue(
          bard,
          [
            { level: 5, value: "d8" },
            { level: 10, value: "d10" },
            { level: 15, value: "d12" },
          ],
          "d6",
        ),
      ),
    );
  if (cleric >= 2)
    result.push(
      resource(
        "cleric-channel",
        "Incanalare Divinità",
        scaledValue(
          cleric,
          [
            { level: 6, value: 2 },
            { level: 18, value: 3 },
          ],
          1,
        ),
        "short",
        "Chierico",
      ),
    );
  if (druid >= 2)
    result.push(
      resource(
        "druid-wild-shape",
        "Forma Selvatica",
        scaledValue(druid, [{ level: 20, value: 99 }], 2),
        "short",
        "Druido",
        druid >= 20 ? "illimitata" : "usi",
      ),
    );
  if (druid >= 2 && subclassFor(entries, "druid") === "Circolo della Terra")
    result.push(
      resource(
        "druid-natural-recovery",
        "Recupero Naturale",
        1,
        "short",
        "Circolo della Terra",
      ),
    );
  if (fighter > 0)
    result.push(
      resource(
        "fighter-second-wind",
        "Recuperare Energie",
        1,
        "short",
        "Guerriero",
      ),
    );
  if (fighter >= 2)
    result.push(
      resource(
        "fighter-action-surge",
        "Azione Impetuosa",
        scaledValue(fighter, [{ level: 17, value: 2 }], 1),
        "short",
        "Guerriero",
      ),
    );
  if (fighter >= 9)
    result.push(
      resource(
        "fighter-indomitable",
        "Indomito",
        scaledValue(
          fighter,
          [
            { level: 13, value: 2 },
            { level: 17, value: 3 },
          ],
          1,
        ),
        "long",
        "Guerriero",
      ),
    );
  if (monk >= 2)
    result.push(resource("monk-ki", "Ki", monk, "short", "Monaco", "punti"));
  if (paladin > 0)
    result.push(
      resource(
        "paladin-divine-sense",
        "Percezione del Divino",
        Math.max(1, 1 + abilityModifiers.cha),
        "long",
        "Paladino",
      ),
    );
  if (paladin > 0)
    result.push(
      resource(
        "paladin-lay-on-hands",
        "Imposizione delle Mani",
        paladin * 5,
        "long",
        "Paladino",
        "PF",
      ),
    );
  if (paladin >= 3)
    result.push(
      resource(
        "paladin-channel",
        "Incanalare Divinità",
        1,
        "short",
        "Paladino",
      ),
    );
  if (paladin >= 14)
    result.push(
      resource(
        "paladin-cleansing-touch",
        "Tocco Purificatore",
        Math.max(1, abilityModifiers.cha),
        "long",
        "Paladino",
      ),
    );
  if (rogue >= 20)
    result.push(
      resource("rogue-stroke-of-luck", "Colpo di Fortuna", 1, "short", "Ladro"),
    );
  if (sorcerer >= 2)
    result.push(
      resource(
        "sorcerer-points",
        "Punti Stregoneria",
        sorcerer,
        "long",
        "Stregone",
        "punti",
      ),
    );
  for (const spellLevel of [6, 7, 8, 9])
    if (warlock >= spellLevel * 2 - 1)
      result.push(
        resource(
          `warlock-arcanum-${spellLevel}`,
          `Arcanum Mistico di ${spellLevel}°`,
          1,
          "long",
          "Warlock",
        ),
      );
  if (warlock >= 20)
    result.push(
      resource(
        "warlock-eldritch-master",
        "Maestro dell’Occulto",
        1,
        "long",
        "Warlock",
      ),
    );
  if (wizard > 0)
    result.push(
      resource("wizard-arcane-recovery", "Recupero Arcano", 1, "short", "Mago"),
    );
  if (wizard >= 20)
    result.push(
      resource(
        "wizard-signature-spells",
        "Incantesimi Personali",
        2,
        "short",
        "Mago",
        "lanci",
      ),
    );

  if (
    fighter >= 3 &&
    subclassFor(entries, "fighter") === "Maestro di Battaglia"
  )
    result.push(
      resource(
        "battle-master-dice",
        "Dadi Superiorità",
        scaledValue(
          fighter,
          [
            { level: 7, value: 5 },
            { level: 15, value: 6 },
          ],
          4,
        ),
        "short",
        "Maestro di Battaglia",
        scaledValue(
          fighter,
          [
            { level: 10, value: "d10" },
            { level: 18, value: "d12" },
          ],
          "d8",
        ),
      ),
    );
  if (cleric > 0 && subclassFor(entries, "cleric") === "Dominio della Guerra")
    result.push(
      resource(
        "war-priest",
        "Sacerdote di Guerra",
        Math.max(1, abilityModifiers.wis),
        "long",
        "Dominio della Guerra",
      ),
    );
  if (cleric > 0 && subclassFor(entries, "cleric") === "Dominio della Luce")
    result.push(
      resource(
        "warding-flare",
        "Bagliore Protettivo",
        Math.max(1, abilityModifiers.wis),
        "long",
        "Dominio della Luce",
      ),
    );
  if (cleric > 0 && subclassFor(entries, "cleric") === "Dominio della Tempesta")
    result.push(
      resource(
        "wrath-storm",
        "Collera della Tempesta",
        Math.max(1, abilityModifiers.wis),
        "long",
        "Dominio della Tempesta",
      ),
    );
  if (monk >= 6 && subclassFor(entries, "monk") === "Via della Mano Aperta")
    result.push(
      resource(
        "wholeness-body",
        "Integrità del Corpo",
        1,
        "long",
        "Via della Mano Aperta",
      ),
    );
  if (wizard >= 2 && subclassFor(entries, "wizard") === "Scuola di Divinazione")
    result.push(
      resource(
        "portent",
        "Portento",
        scaledValue(wizard, [{ level: 14, value: 3 }], 2),
        "long",
        "Scuola di Divinazione",
        "d20",
      ),
    );
  const artificerSubclass = subclassFor(entries, "artificer");
  if (artificer >= 3 && artificerSubclass === "Alchimista")
    result.push(
      resource(
        "alchemist-elixir",
        "Elisir Sperimentale",
        scaledValue(
          artificer,
          [
            { level: 6, value: 2 },
            { level: 15, value: 3 },
          ],
          1,
        ),
        "long",
        "Alchimista",
        "elisir",
      ),
    );
  if (artificer >= 3 && artificerSubclass === "Artigliere")
    result.push(
      resource(
        "artillerist-cannon",
        "Cannone Occulto",
        1,
        "long",
        "Artigliere",
        "creazioni gratuite",
      ),
    );
  const bardSubclass = subclassFor(entries, "bard");
  if (bard >= 6 && bardSubclass === "Collegio dell'Ammaliamento")
    result.push(
      resource(
        "glamour-majesty",
        "Manto di Maestà",
        1,
        "long",
        "Collegio dell'Ammaliamento",
      ),
    );
  if (bard >= 14 && bardSubclass === "Collegio dei Sussurri")
    result.push(
      resource(
        "whispers-shadow",
        "Manto d'Ombra",
        1,
        "long",
        "Collegio dei Sussurri",
      ),
    );
  const druidSubclass = subclassFor(entries, "druid");
  if (druid >= 2 && druidSubclass === "Circolo dei Sogni")
    result.push(
      resource(
        "dreams-balm",
        "Balsamo della Corte d'Estate",
        druid * 2,
        "long",
        "Circolo dei Sogni",
        "d6",
      ),
    );
  if (druid >= 2 && druidSubclass === "Circolo del Pastore")
    result.push(
      resource(
        "shepherd-totem",
        "Totem Spirituale",
        1,
        "short",
        "Circolo del Pastore",
      ),
    );
  const fighterSubclass = subclassFor(entries, "fighter");
  if (fighter >= 3 && fighterSubclass === "Arciere Arcano")
    result.push(
      resource("arcane-shot", "Tiro Arcano", 2, "short", "Arciere Arcano"),
    );
  if (fighter >= 3 && fighterSubclass === "Samurai")
    result.push(
      resource("samurai-spirit", "Spirito Combattivo", 3, "long", "Samurai"),
    );
  if (fighter >= 3 && fighterSubclass === "Cavaliere dell'Eco")
    result.push(
      resource(
        "echo-incarnation",
        "Scatenare Incarnazione",
        Math.max(1, abilityModifiers.con),
        "long",
        "Cavaliere dell'Eco",
      ),
    );
  if (fighter >= 3 && fighterSubclass === "Cavaliere delle Rune")
    result.push(
      resource(
        "rune-giant-might",
        "Potenza del Gigante",
        proficiency,
        "long",
        "Cavaliere delle Rune",
      ),
    );
  if (fighter >= 3 && fighterSubclass === "Guerriero Psionico")
    result.push(
      resource(
        "psi-warrior-dice",
        "Dadi di Energia Psionica",
        proficiency * 2,
        "long",
        "Guerriero Psionico",
        scaledValue(
          fighter,
          [
            { level: 5, value: "d8" },
            { level: 11, value: "d10" },
            { level: 17, value: "d12" },
          ],
          "d6",
        ),
      ),
    );
  const ranger = levelFor(entries, "ranger");
  if (ranger >= 11 && subclassFor(entries, "ranger") === "Custode dei Draghi")
    result.push(
      resource(
        "drake-breath",
        "Soffio del Drake",
        proficiency,
        "long",
        "Custode dei Draghi",
      ),
    );
  if (rogue >= 3 && subclassFor(entries, "rogue") === "Fantasma")
    result.push(
      resource(
        "phantom-tokens",
        "Pegni dei Defunti",
        proficiency,
        "long",
        "Fantasma",
        "pegni",
      ),
    );
  if (rogue >= 3 && subclassFor(entries, "rogue") === "Lama dell'Anima")
    result.push(
      resource(
        "soulknife-dice",
        "Dadi di Energia Psionica",
        proficiency * 2,
        "long",
        "Lama dell'Anima",
        scaledValue(
          rogue,
          [
            { level: 5, value: "d8" },
            { level: 11, value: "d10" },
            { level: 17, value: "d12" },
          ],
          "d6",
        ),
      ),
    );
  if (sorcerer >= 1 && subclassFor(entries, "sorcerer") === "Magia delle Ombre")
    result.push(
      resource(
        "shadow-strength-grave",
        "Forza della Tomba",
        1,
        "long",
        "Magia delle Ombre",
      ),
    );
  const warlockSubclass = subclassFor(entries, "warlock");
  const patronResources: Record<string, string> = {
    Arcifata: "Presenza Fatata",
    Immondo: "Fortuna dell'Oscuro",
    "Grande Antico": "Interdizione Entropica",
    Celestiale: "Luce Curativa",
    "Lama del Sortilegio": "Maledizione del Sortilegio",
    Abissale: "Tentacolo degli Abissi",
    Genio: "Vaso del Genio",
    "Non Morto": "Forma del Terrore",
  };
  if (warlock > 0 && patronResources[warlockSubclass])
    result.push(
      resource(
        `warlock-patron-${warlockSubclass}`,
        patronResources[warlockSubclass],
        warlockSubclass === "Celestiale"
          ? Math.max(1, warlock + 1)
          : warlockSubclass === "Abissale" || warlockSubclass === "Non Morto"
            ? proficiency
            : 1,
        warlockSubclass === "Celestiale" ? "long" : "short",
        warlockSubclass,
        warlockSubclass === "Celestiale" ? "d6" : "usi",
      ),
    );
  const wizardSubclass = subclassFor(entries, "wizard");
  if (wizard >= 2 && wizardSubclass === "Scuola di Illusione")
    result.push(
      resource(
        "illusion-self",
        "Sé Illusorio",
        1,
        "short",
        "Scuola di Illusione",
      ),
    );
  if (wizard >= 2 && wizardSubclass === "Cantore della Lama")
    result.push(
      resource(
        "bladesong",
        "Canto della Lama",
        proficiency,
        "long",
        "Cantore della Lama",
      ),
    );
  if (wizard >= 2 && wizardSubclass === "Cronurgia")
    result.push(
      resource(
        "chronal-shift",
        "Mutamento Cronurgico",
        Math.max(1, abilityModifiers.int),
        "long",
        "Cronurgia",
      ),
    );
  if (wizard >= 6 && wizardSubclass === "Ordine degli Scribi")
    result.push(
      resource(
        "scribes-mind",
        "Manifestare la Mente",
        proficiency,
        "long",
        "Ordine degli Scribi",
      ),
    );

  return result;
}

export function resetClassResources(
  used: Record<string, number>,
  resources: ClassResource[],
  rest: "short" | "long",
) {
  const resetIds = new Set(
    resources
      .filter((item) => rest === "long" || item.recovery === "short")
      .map((item) => item.id),
  );
  return Object.fromEntries(
    Object.entries(used).map(([id, value]) => [
      id,
      resetIds.has(id) ? 0 : value,
    ]),
  );
}

export function subclassProficienciesFor(entries: ClassRuleEntry[]): string[] {
  const result: string[] = [];
  const add = (value: string) => {
    if (!result.includes(value)) result.push(value);
  };
  const artificer = subclassFor(entries, "artificer");
  const bard = subclassFor(entries, "bard");
  const cleric = subclassFor(entries, "cleric");
  const rogue = subclassFor(entries, "rogue");
  const warlock = subclassFor(entries, "warlock");
  const wizard = subclassFor(entries, "wizard");
  if (artificer === "Armaiolo") add("Armature pesanti");
  if (artificer === "Fabbro da Battaglia") add("Armi marziali");
  if (bard === "Collegio del Valore")
    add("Armature medie, scudi e armi marziali");
  if (bard === "Collegio delle Spade") add("Armature medie e scimitarre");
  if (
    [
      "Dominio della Vita",
      "Dominio della Natura",
      "Dominio della Forgia",
      "Dominio dell'Ordine",
      "Dominio del Crepuscolo",
    ].includes(cleric)
  )
    add("Armature pesanti");
  if (
    [
      "Dominio della Tempesta",
      "Dominio della Guerra",
      "Dominio della Morte",
    ].includes(cleric)
  )
    add("Armi marziali e armature pesanti");
  if (rogue === "Assassino")
    add("Kit da camuffamento e strumenti da avvelenatore");
  if (warlock === "Lama del Sortilegio")
    add("Armature medie, scudi e armi marziali");
  if (wizard === "Cantore della Lama")
    add("Armature leggere e un'arma da mischia a una mano");
  if (bard === "Collegio del Sapere") add("Tre abilità a scelta");
  if (cleric === "Dominio della Conoscenza")
    add("Due abilità di conoscenza con maestria e due lingue");
  if (cleric === "Dominio della Natura")
    add("Una abilità tra Addestrare Animali, Natura e Sopravvivenza");
  if (wizard === "Ordine degli Scribi") add("Strumenti da calligrafo");
  return result;
}
