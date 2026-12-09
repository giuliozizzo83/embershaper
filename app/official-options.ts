import type { Feature, Feat } from "./data";

export type OfficialSubclass = { name: string; source: string };

const o = (name: string, source: string): OfficialSubclass => ({ name, source });

export const officialSubclasses: Record<string, OfficialSubclass[]> = {
  artificer: [
    o("Alchimista", "Tasha's Cauldron of Everything"), o("Armaiolo", "Tasha's Cauldron of Everything"),
    o("Artigliere", "Tasha's Cauldron of Everything"), o("Fabbro da Battaglia", "Tasha's Cauldron of Everything"),
  ],
  barbarian: [
    o("Cammino del Berserker", "Player's Handbook"), o("Cammino del Guerriero Totemico", "Player's Handbook"),
    o("Cammino del Combattente Furioso", "Sword Coast Adventurer's Guide"), o("Cammino del Guardiano Ancestrale", "Xanathar's Guide to Everything"),
    o("Cammino dell'Araldo della Tempesta", "Xanathar's Guide to Everything"), o("Cammino dello Zelota", "Xanathar's Guide to Everything"),
    o("Cammino della Bestia", "Tasha's Cauldron of Everything"), o("Cammino della Magia Selvaggia", "Tasha's Cauldron of Everything"),
    o("Cammino del Gigante", "Bigby Presents: Glory of the Giants"),
  ],
  bard: [
    o("Collegio del Sapere", "Player's Handbook"), o("Collegio del Valore", "Player's Handbook"),
    o("Collegio dell'Ammaliamento", "Xanathar's Guide to Everything"), o("Collegio delle Spade", "Xanathar's Guide to Everything"),
    o("Collegio dei Sussurri", "Xanathar's Guide to Everything"), o("Collegio della Creazione", "Tasha's Cauldron of Everything"),
    o("Collegio dell'Eloquenza", "Tasha's Cauldron of Everything"), o("Collegio degli Spiriti", "Van Richten's Guide to Ravenloft"),
  ],
  cleric: [
    o("Dominio della Conoscenza", "Player's Handbook"), o("Dominio della Vita", "Player's Handbook"), o("Dominio della Luce", "Player's Handbook"),
    o("Dominio della Natura", "Player's Handbook"), o("Dominio della Tempesta", "Player's Handbook"), o("Dominio dell'Inganno", "Player's Handbook"),
    o("Dominio della Guerra", "Player's Handbook"), o("Dominio della Morte", "Dungeon Master's Guide"), o("Dominio Arcano", "Sword Coast Adventurer's Guide"),
    o("Dominio della Forgia", "Xanathar's Guide to Everything"), o("Dominio della Tomba", "Xanathar's Guide to Everything"),
    o("Dominio dell'Ordine", "Tasha's Cauldron of Everything"), o("Dominio della Pace", "Tasha's Cauldron of Everything"),
    o("Dominio del Crepuscolo", "Tasha's Cauldron of Everything"),
  ],
  druid: [
    o("Circolo della Terra", "Player's Handbook"), o("Circolo della Luna", "Player's Handbook"),
    o("Circolo dei Sogni", "Xanathar's Guide to Everything"), o("Circolo del Pastore", "Xanathar's Guide to Everything"),
    o("Circolo delle Spore", "Tasha's Cauldron of Everything"), o("Circolo delle Stelle", "Tasha's Cauldron of Everything"),
    o("Circolo dell'Incendio", "Tasha's Cauldron of Everything"),
  ],
  fighter: [
    o("Campione", "Player's Handbook"), o("Maestro di Battaglia", "Player's Handbook"), o("Cavaliere Mistico", "Player's Handbook"),
    o("Cavaliere del Drago Purpureo", "Sword Coast Adventurer's Guide"), o("Arciere Arcano", "Xanathar's Guide to Everything"),
    o("Cavaliere", "Xanathar's Guide to Everything"), o("Samurai", "Xanathar's Guide to Everything"),
    o("Cavaliere dell'Eco", "Explorer's Guide to Wildemount"), o("Guerriero Psionico", "Tasha's Cauldron of Everything"),
    o("Cavaliere delle Rune", "Tasha's Cauldron of Everything"),
  ],
  monk: [
    o("Via della Mano Aperta", "Player's Handbook"), o("Via dell'Ombra", "Player's Handbook"), o("Via dei Quattro Elementi", "Player's Handbook"),
    o("Via della Lunga Morte", "Sword Coast Adventurer's Guide"), o("Via del Maestro Ubriaco", "Xanathar's Guide to Everything"),
    o("Via del Kensei", "Xanathar's Guide to Everything"), o("Via dell'Anima Solare", "Xanathar's Guide to Everything"),
    o("Via del Sé Astrale", "Tasha's Cauldron of Everything"), o("Via della Misericordia", "Tasha's Cauldron of Everything"),
    o("Via del Drago Ascendente", "Fizban's Treasury of Dragons"),
  ],
  paladin: [
    o("Giuramento di Devozione", "Player's Handbook"), o("Giuramento degli Antichi", "Player's Handbook"), o("Giuramento di Vendetta", "Player's Handbook"),
    o("Spergiuro", "Dungeon Master's Guide"), o("Giuramento della Corona", "Sword Coast Adventurer's Guide"),
    o("Giuramento di Conquista", "Xanathar's Guide to Everything"), o("Giuramento di Redenzione", "Xanathar's Guide to Everything"),
    o("Giuramento di Gloria", "Tasha's Cauldron of Everything"), o("Giuramento degli Osservatori", "Tasha's Cauldron of Everything"),
  ],
  ranger: [
    o("Cacciatore", "Player's Handbook"), o("Signore delle Bestie", "Player's Handbook"), o("Cacciatore delle Tenebre", "Xanathar's Guide to Everything"),
    o("Viandante dell'Orizzonte", "Xanathar's Guide to Everything"), o("Sterminatore di Mostri", "Xanathar's Guide to Everything"),
    o("Viandante Fatato", "Tasha's Cauldron of Everything"), o("Custode dello Sciame", "Tasha's Cauldron of Everything"),
    o("Custode dei Draghi", "Fizban's Treasury of Dragons"),
  ],
  rogue: [
    o("Furfante", "Player's Handbook"), o("Assassino", "Player's Handbook"), o("Mistificatore Arcano", "Player's Handbook"),
    o("Inquisitivo", "Xanathar's Guide to Everything"), o("Cervellone", "Xanathar's Guide to Everything"), o("Esploratore", "Xanathar's Guide to Everything"),
    o("Spadaccino", "Xanathar's Guide to Everything"), o("Fantasma", "Tasha's Cauldron of Everything"), o("Lama dell'Anima", "Tasha's Cauldron of Everything"),
  ],
  sorcerer: [
    o("Discendenza Draconica", "Player's Handbook"), o("Magia Selvaggia", "Player's Handbook"), o("Anima Divina", "Xanathar's Guide to Everything"),
    o("Magia delle Ombre", "Xanathar's Guide to Everything"), o("Stregoneria della Tempesta", "Xanathar's Guide to Everything"),
    o("Mente Aberrante", "Tasha's Cauldron of Everything"), o("Anima Meccanica", "Tasha's Cauldron of Everything"),
  ],
  warlock: [
    o("Arcifata", "Player's Handbook"), o("Immondo", "Player's Handbook"), o("Grande Antico", "Player's Handbook"),
    o("Imperituro", "Sword Coast Adventurer's Guide"), o("Celestiale", "Xanathar's Guide to Everything"), o("Lama del Sortilegio", "Xanathar's Guide to Everything"),
    o("Abissale", "Tasha's Cauldron of Everything"), o("Genio", "Tasha's Cauldron of Everything"), o("Non Morto", "Van Richten's Guide to Ravenloft"),
  ],
  wizard: [
    o("Scuola di Abiurazione", "Player's Handbook"), o("Scuola di Ammaliamento", "Player's Handbook"), o("Scuola di Divinazione", "Player's Handbook"),
    o("Scuola di Evocazione", "Player's Handbook"), o("Scuola di Illusione", "Player's Handbook"), o("Scuola di Invocazione", "Player's Handbook"),
    o("Scuola di Necromanzia", "Player's Handbook"), o("Scuola di Trasmutazione", "Player's Handbook"),
    o("Cantore della Lama", "Tasha's Cauldron of Everything"), o("Magia della Guerra", "Xanathar's Guide to Everything"),
    o("Cronurgia", "Explorer's Guide to Wildemount"), o("Graviturgy", "Explorer's Guide to Wildemount"),
    o("Ordine degli Scribi", "Tasha's Cauldron of Everything"),
  ],
};

export const subclassSources = Object.fromEntries(
  Object.values(officialSubclasses).flat().map(option => [option.name, option.source]),
) as Record<string, string>;

const progression: Record<string, number[]> = {
  artificer: [3, 5, 9, 15], barbarian: [3, 6, 10, 14], bard: [3, 6, 14], cleric: [1, 2, 6, 8, 17],
  druid: [2, 6, 10, 14], fighter: [3, 7, 10, 15, 18], monk: [3, 6, 11, 17], paladin: [3, 7, 15, 20],
  ranger: [3, 7, 11, 15], rogue: [3, 9, 13, 17], sorcerer: [1, 6, 14, 18], warlock: [1, 6, 10, 14], wizard: [2, 6, 10, 14],
};

export const supplementSubclassFeatures: Record<string, Feature[]> = Object.fromEntries(
  Object.entries(officialSubclasses).flatMap(([classKey, options]) => options.map(option => [
    option.name,
    progression[classKey].map((level, index) => ({
      level,
      name: index === 0 ? `Privilegi di ${option.name}` : `Privilegio di sottoclasse · livello ${level}`,
      text: `Capacità ufficiale descritta in ${option.source}. Le modifiche numeriche deterministiche vengono applicate dalla scheda; le capacità condizionali restano consultabili e gestibili dal giocatore.`,
    })),
  ])),
) as Record<string, Feature[]>;

export const additionalSettingFeats: Feat[] = [
  { name: "Aberrant Dragonmark", prerequisite: "Eberron", source: "Eberron: Rising from the Last War", text: "Marchio aberrante, incremento di Costituzione e magia associata; consulta il manuale per le scelte." },
  { name: "Cartomancer", prerequisite: "4° livello e capacità di lanciare incantesimi", source: "The Book of Many Things", text: "Usi un mazzo di carte come focus e puoi conservare temporaneamente un incantesimo in una carta." },
  { name: "Scion of the Outer Planes", prerequisite: "Campagna planare", source: "Planescape: Adventures in the Multiverse", text: "Ottieni un trucchetto e una resistenza collegati al piano esterno scelto." },
  { name: "Agent of Order", prerequisite: "4° livello, Scion of the Outer Planes (Lawful)", source: "Planescape: Adventures in the Multiverse", text: "Incremento mentale e capacità di vincolare magicamente una creatura colpita." },
  { name: "Baleful Scion", prerequisite: "4° livello, Scion of the Outer Planes (Evil)", source: "Planescape: Adventures in the Multiverse", text: "Incremento mentale e capacità di sottrarre vitalità quando infliggi danni." },
  { name: "Cohort of Chaos", prerequisite: "4° livello, Scion of the Outer Planes (Chaotic)", source: "Planescape: Adventures in the Multiverse", text: "Incremento mentale e manifestazioni casuali del caos durante il combattimento." },
  { name: "Outlands Envoy", prerequisite: "4° livello, Scion of the Outer Planes (Outlands)", source: "Planescape: Adventures in the Multiverse", text: "Incremento mentale e incantesimi legati al viaggio e alla comunicazione planare." },
  { name: "Planar Wanderer", prerequisite: "4° livello, Scion of the Outer Planes", source: "Planescape: Adventures in the Multiverse", text: "Incremento mentale, resistenza planare e mobilità attraverso portali." },
  { name: "Righteous Heritor", prerequisite: "4° livello, Scion of the Outer Planes (Good)", source: "Planescape: Adventures in the Multiverse", text: "Incremento mentale e protezione reattiva per te o un alleato." },
  { name: "Strixhaven Initiate", source: "Strixhaven: A Curriculum of Chaos", text: "Scegli un collegio, apprendi due trucchetti e un incantesimo di 1° livello associato." },
  { name: "Strixhaven Mascot", prerequisite: "4° livello, Strixhaven Initiate", source: "Strixhaven: A Curriculum of Chaos", text: "Ottieni un famiglio mascotte migliorato e capacità di scambiarti di posto con esso." },
];
