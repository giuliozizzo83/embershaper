import { officialSubclasses, supplementSubclassFeatures } from "./official-options";
import { officialSupplementSpecies } from "./official-species";

export type AbilityKey = "str" | "dex" | "con" | "int" | "wis" | "cha";

export const abilities: { key: AbilityKey; short: string; name: string }[] = [
  { key: "str", short: "FOR", name: "Forza" },
  { key: "dex", short: "DES", name: "Destrezza" },
  { key: "con", short: "COS", name: "Costituzione" },
  { key: "int", short: "INT", name: "Intelligenza" },
  { key: "wis", short: "SAG", name: "Saggezza" },
  { key: "cha", short: "CAR", name: "Carisma" },
];

export type SkillKey =
  | "acrobatics" | "animal" | "arcana" | "athletics" | "deception" | "history"
  | "insight" | "intimidation" | "investigation" | "medicine" | "nature"
  | "perception" | "performance" | "persuasion" | "religion" | "sleight"
  | "stealth" | "survival";

export const skills: { key: SkillKey; name: string; ability: AbilityKey }[] = [
  { key: "acrobatics", name: "Acrobazia", ability: "dex" },
  { key: "animal", name: "Addestrare Animali", ability: "wis" },
  { key: "arcana", name: "Arcano", ability: "int" },
  { key: "athletics", name: "Atletica", ability: "str" },
  { key: "deception", name: "Inganno", ability: "cha" },
  { key: "history", name: "Storia", ability: "int" },
  { key: "insight", name: "Intuizione", ability: "wis" },
  { key: "intimidation", name: "Intimidire", ability: "cha" },
  { key: "investigation", name: "Indagare", ability: "int" },
  { key: "medicine", name: "Medicina", ability: "wis" },
  { key: "nature", name: "Natura", ability: "int" },
  { key: "perception", name: "Percezione", ability: "wis" },
  { key: "performance", name: "Intrattenere", ability: "cha" },
  { key: "persuasion", name: "Persuasione", ability: "cha" },
  { key: "religion", name: "Religione", ability: "int" },
  { key: "sleight", name: "Rapidità di Mano", ability: "dex" },
  { key: "stealth", name: "Furtività", ability: "dex" },
  { key: "survival", name: "Sopravvivenza", ability: "wis" },
];

export interface SpeciesData {
  name: string;
  speed: number;
  bonuses: Partial<Record<AbilityKey, number>>;
  languages: string[];
  languageChoices: number;
  traits: { name: string; text: string }[];
  source?: string;
}

export const species: Record<string, SpeciesData> = {
  ...officialSupplementSpecies,
  hillDwarf: { name: "Nano delle Colline", speed: 7.5, bonuses: { con: 2, wis: 1 }, languages:["Comune","Nanico"], languageChoices:0, traits: [
    { name: "Scurovisione", text: "Vedi nell'oscurità entro 18 m." },
    { name: "Resilienza Nanica", text: "Vantaggio contro veleno e resistenza ai danni da veleno." },
    { name: "Robustezza Nanica", text: "+1 PF massimo per livello." },
  ]},
  mountainDwarf: { name: "Nano delle Montagne", speed: 7.5, bonuses: { con: 2, str: 2 }, languages:["Comune","Nanico"], languageChoices:0, traits: [
    { name: "Scurovisione", text: "Vedi nell'oscurità entro 18 m." },
    { name: "Addestramento Nanico", text: "Competenze marziali e nelle armature leggere e medie." },
    { name: "Resilienza Nanica", text: "Vantaggio contro veleno e resistenza ai danni da veleno." },
  ]},
  highElf: { name: "Elfo Alto", speed: 9, bonuses: { dex: 2, int: 1 }, languages:["Comune","Elfico"], languageChoices:1, traits: [
    { name: "Sensi Acuti", text: "Competenza in Percezione e scurovisione entro 18 m." },
    { name: "Retaggio Fatato", text: "Vantaggio contro charme; la magia non può farti dormire." },
    { name: "Trucchetto", text: "Conosci un trucchetto da mago basato su INT." },
  ]},
  woodElf: { name: "Elfo dei Boschi", speed: 10.5, bonuses: { dex: 2, wis: 1 }, languages:["Comune","Elfico"], languageChoices:0, traits: [
    { name: "Sensi Acuti", text: "Competenza in Percezione e scurovisione entro 18 m." },
    { name: "Maschera della Selva", text: "Puoi nasconderti quando sei leggermente oscurato dalla natura." },
    { name: "Piede Veloce", text: "Velocità base 10,5 m." },
  ]},
  lightfootHalfling: { name: "Halfling Piedelesto", speed: 7.5, bonuses: { dex: 2, cha: 1 }, languages:["Comune","Halfling"], languageChoices:0, traits: [
    { name: "Fortunato", text: "Quando ottieni 1 su un d20, puoi ritirarlo." },
    { name: "Coraggioso", text: "Vantaggio ai TS contro essere spaventato." },
    { name: "Furtività Innata", text: "Puoi nasconderti dietro creature più grandi." },
  ]},
  stoutHalfling: { name: "Halfling Tozzo", speed: 7.5, bonuses: { dex: 2, con: 1 }, languages:["Comune","Halfling"], languageChoices:0, traits: [
    { name: "Fortunato", text: "Quando ottieni 1 su un d20, puoi ritirarlo." },
    { name: "Coraggioso", text: "Vantaggio ai TS contro essere spaventato." },
    { name: "Resilienza dei Tozzi", text: "Vantaggio contro veleno e resistenza ai danni da veleno." },
  ]},
  human: { name: "Umano", speed: 9, bonuses: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 }, languages:["Comune"], languageChoices:1, traits: [
    { name: "Versatile", text: "+1 a tutte le caratteristiche." },
  ]},
  dragonborn: { name: "Dragonide", speed: 9, bonuses: { str: 2, cha: 1 }, languages:["Comune","Draconico"], languageChoices:0, traits: [
    { name: "Retaggio Draconico", text: "Scegli un tipo di drago, che determina soffio e resistenza." },
    { name: "Arma a Soffio", text: "Azione ad area; il danno cresce con il livello." },
  ]},
  forestGnome: { name: "Gnomo delle Foreste", speed: 7.5, bonuses: { int: 2, dex: 1 }, languages:["Comune","Gnomesco"], languageChoices:0, traits: [
    { name: "Astuzia Gnomesca", text: "Vantaggio ai TS mentali contro la magia." },
    { name: "Illusionista Nato", text: "Conosci Illusione Minore." },
    { name: "Parlare con Piccole Bestie", text: "Comunichi idee semplici a bestie Piccole o più piccole." },
  ]},
  rockGnome: { name: "Gnomo delle Rocce", speed: 7.5, bonuses: { int: 2, con: 1 }, languages:["Comune","Gnomesco"], languageChoices:0, traits: [
    { name: "Scurovisione", text: "Vedi nell'oscurità entro 18 m." },
    { name: "Astuzia Gnomesca", text: "Vantaggio ai TS mentali contro la magia." },
    { name: "Conoscenze dell'Artefice", text: "Competenza raddoppiata nelle prove di storia relative a oggetti magici, alchemici o tecnologici." },
    { name: "Inventore", text: "Competenza negli strumenti da inventore e capacità di creare piccoli congegni." },
  ]},
  drow: { name: "Elfo Oscuro (Drow)", speed: 9, bonuses: { dex: 2, cha: 1 }, languages:["Comune","Elfico"], languageChoices:0, traits: [
    { name: "Sensi Acuti", text: "Competenza in Percezione." },
    { name: "Retaggio Fatato", text: "Vantaggio contro charme; la magia non può farti dormire." },
    { name: "Scurovisione Superiore", text: "Vedi nell'oscurità entro 36 m." },
    { name: "Sensibilità alla Luce Solare", text: "Svantaggio a determinati attacchi e prove visive alla luce solare diretta." },
    { name: "Magia Drow", text: "Luci Danzanti; Luminescenza dal 3° livello e Oscurità dal 5°." },
  ]},
  halfElf: { name: "Mezzelfo", speed: 9, bonuses: { cha: 2 }, languages:["Comune","Elfico"], languageChoices:1, traits: [
    { name: "Versatilità nelle Abilità", text: "Competenza in due abilità a scelta." },
    { name: "Retaggio Fatato", text: "Vantaggio contro charme; immunità al sonno magico." },
    { name: "Scurovisione", text: "Vedi nell'oscurità entro 18 m." },
  ]},
  halfOrc: { name: "Mezzorco", speed: 9, bonuses: { str: 2, con: 1 }, languages:["Comune","Orchesco"], languageChoices:0, traits: [
    { name: "Tenacia Implacabile", text: "Una volta per riposo lungo, resti a 1 PF invece di scendere a 0." },
    { name: "Attacchi Selvaggi", text: "Aggiungi un dado dell'arma ai critici in mischia." },
    { name: "Minaccioso", text: "Competenza in Intimidire." },
  ]},
  tiefling: { name: "Tiefling", speed: 9, bonuses: { cha: 2, int: 1 }, languages:["Comune","Infernale"], languageChoices:0, traits: [
    { name: "Resistenza Infernale", text: "Resistenza ai danni da fuoco." },
    { name: "Retaggio Infernale", text: "Conosci Taumaturgia e ottieni incantesimi con il livello." },
    { name: "Scurovisione", text: "Vedi nell'oscurità entro 18 m." },
  ]},
};

export type Feature = { level: number; name: string; text: string };
export interface ClassData {
  name: string;
  hitDie: number;
  saves: AbilityKey[];
  primary: AbilityKey;
  caster: "full" | "half" | "artificer" | "third" | "pact" | "none";
  skillChoices: number;
  subclasses: string[];
  features: Feature[];
}

export type CasterType = ClassData["caster"];

export function casterTypeFor(classKey:string,subclass=""):CasterType {
  if((classKey==="fighter"&&subclass==="Cavaliere Mistico")||(classKey==="rogue"&&subclass==="Mistificatore Arcano")) return "third";
  return classes[classKey]?.caster||"none";
}

/** True when the class or subclass has reached its Spellcasting feature. */
export function hasSpellcastingFor(classKey:string, level:number, subclass=""):boolean {
  const type = casterTypeFor(classKey, subclass);
  if (type === "none") return false;
  if (type === "half") return level >= 2;
  if (type === "third") return level >= 3;
  return level >= 1;
}

export function castingAbilityFor(classKey:string,subclass=""):AbilityKey {
  return casterTypeFor(classKey,subclass)==="third"?"int":classes[classKey].primary;
}

export function spellListClassFor(classKey:string,subclass=""):string {
  return casterTypeFor(classKey,subclass)==="third"?"wizard":classKey;
}

const f = (level: number, name: string, text: string): Feature => ({ level, name, text });

export const classes: Record<string, ClassData> = {
  artificer: { name: "Artefice", hitDie: 8, saves: ["con", "int"], primary: "int", caster: "artificer", skillChoices: 2, subclasses: [], features: [
    f(1,"Armeggiare Magico","Conferisci piccoli effetti magici permanenti a oggetti non magici."), f(1,"Incantesimi","Prepari incantesimi da artefice usando INT; al 1° livello possiedi già slot da incantatore."),
    f(2,"Infondere Oggetti","Conosci infusioni e trasformi oggetti comuni in oggetti magici temporanei."), f(3,"Specialista Artefice","Scegli la tua specializzazione."),
    f(3,"Lo Strumento Giusto per il Lavoro","Crei magicamente un set di strumenti da artigiano."), f(4,"Aumento dei Punteggi","Aumenta le caratteristiche o scegli un talento."),
    f(6,"Maestria negli Strumenti","Raddoppi il bonus di competenza nelle prove con strumenti competenti."), f(7,"Lampo di Genio","Aggiungi INT a una prova o tiro salvezza vicino con la reazione."),
    f(10,"Adepto degli Oggetti Magici","Sintonia aggiuntiva e creazione più rapida di oggetti comuni o non comuni."), f(11,"Oggetto Conserva-Incantesimo","Conservi un incantesimo in un oggetto per usi ripetuti."),
    f(14,"Sapiente degli Oggetti Magici","Ignori molti requisiti di sintonia e aumenti gli oggetti sintonizzati."), f(18,"Maestro degli Oggetti Magici","Puoi sintonizzarti con sei oggetti magici."),
    f(20,"Anima dell'Artificio","Bonus ai tiri salvezza per ogni oggetto sintonizzato e difesa contro lo scendere a 0 PF."),
  ]},
  barbarian: { name: "Barbaro", hitDie: 12, saves: ["str", "con"], primary: "str", caster: "none", skillChoices: 2, subclasses: ["Cammino del Berserker", "Cammino del Guerriero Totemico"], features: [
    f(1,"Ira","Bonus ai danni, resistenza ai danni fisici e vantaggio alle prove di FOR durante l'ira."), f(1,"Difesa Senza Armatura","CA = 10 + DES + COS senza armatura."), f(2,"Attacco Irruento","Ottieni vantaggio agli attacchi in mischia basati su FOR, ma ti esponi."), f(2,"Percezione del Pericolo","Vantaggio ai TS DES contro effetti visibili."), f(3,"Cammino Primordiale","Ottieni le capacità del tuo cammino."), f(4,"Aumento dei Punteggi","Aumenta le caratteristiche o scegli un talento."), f(5,"Attacco Extra","Due attacchi con l'azione Attaccare."), f(5,"Movimento Veloce","Velocità +3 m senza armatura pesante."), f(7,"Istinto Ferino","Vantaggio all'iniziativa e azione normale se sorpreso entrando in ira."), f(9,"Critico Brutale","Un dado dell'arma extra ai critici; cresce ai livelli 13 e 17."), f(11,"Ira Implacabile","Prova di COS per restare a 1 PF durante l'ira."), f(15,"Ira Persistente","L'ira termina anticipatamente solo se lo scegli o perdi conoscenza."), f(18,"Potenza Indomabile","Una prova di FOR non può essere inferiore al tuo punteggio di FOR."), f(20,"Campione Primordiale","FOR e COS aumentano di 4, fino a 24."),
  ]},
  bard: { name: "Bardo", hitDie: 8, saves: ["dex", "cha"], primary: "cha", caster: "full", skillChoices: 3, subclasses: ["Collegio del Sapere", "Collegio del Valore"], features: [
    f(1,"Incantesimi","Lanci incantesimi da bardo usando CAR."), f(1,"Ispirazione Bardica","Conferisci un dado bonus a una creatura; il dado cresce col livello."), f(2,"Factotum","Metà bonus competenza alle prove non competenti."), f(2,"Canto di Riposo","Alleati recuperano PF extra durante un riposo breve."), f(3,"Collegio Bardico","Scegli il tuo collegio."), f(3,"Maestria","Raddoppia il bonus competenza in due abilità; altre due al livello 10."), f(4,"Aumento dei Punteggi","Aumenta le caratteristiche o scegli un talento."), f(5,"Fonte di Ispirazione","Recuperi Ispirazione Bardica con riposo breve o lungo."), f(6,"Controfascino","Conferisci vantaggio contro spaventato o affascinato."), f(10,"Segreti Magici","Apprendi incantesimi da qualsiasi lista; di nuovo ai livelli 14 e 18."), f(20,"Ispirazione Superiore","Se tiri iniziativa senza usi di Ispirazione, ne recuperi uno."),
  ]},
  cleric: { name: "Chierico", hitDie: 8, saves: ["wis", "cha"], primary: "wis", caster: "full", skillChoices: 2, subclasses: ["Dominio della Conoscenza", "Dominio della Vita", "Dominio della Luce", "Dominio della Natura", "Dominio della Tempesta", "Dominio dell'Inganno", "Dominio della Guerra"], features: [
    f(1,"Incantesimi","Prepari e lanci incantesimi da chierico usando SAG."), f(1,"Dominio Divino","Ottieni incantesimi e capacità del tuo dominio."), f(2,"Incanalare Divinità","Usa Scacciare Non Morti o un effetto del dominio."), f(4,"Aumento dei Punteggi","Aumenta le caratteristiche o scegli un talento."), f(5,"Distruggere Non Morti","Gli undead di GS basso fallendo Scacciare sono distrutti; soglia crescente."), f(10,"Intervento Divino","Chiedi alla divinità di intervenire; probabilità basata sul livello."), f(20,"Intervento Divino Migliorato","L'intervento riesce automaticamente."),
  ]},
  druid: { name: "Druido", hitDie: 8, saves: ["int", "wis"], primary: "wis", caster: "full", skillChoices: 2, subclasses: ["Circolo della Terra", "Circolo della Luna"], features: [
    f(1,"Druidico","Conosci il linguaggio segreto dei druidi."), f(1,"Incantesimi","Prepari e lanci incantesimi da druido usando SAG."), f(2,"Forma Selvatica","Assumi la forma di una bestia conosciuta; limiti crescono col livello."), f(2,"Circolo Druidico","Scegli il tuo circolo."), f(4,"Aumento dei Punteggi","Aumenta le caratteristiche o scegli un talento."), f(18,"Corpo Senza Tempo","Invecchi molto più lentamente."), f(18,"Incantesimi Bestiali","Lanci molti incantesimi anche in Forma Selvatica."), f(20,"Arcidruido","Usi Forma Selvatica senza limiti e ignori molte componenti."),
  ]},
  fighter: { name: "Guerriero", hitDie: 10, saves: ["str", "con"], primary: "str", caster: "none", skillChoices: 2, subclasses: ["Campione", "Maestro di Battaglia", "Cavaliere Mistico"], features: [
    f(1,"Stile di Combattimento","Scegli una specializzazione marziale."), f(1,"Recuperare Energie","Recupera PF con un'azione bonus una volta per riposo."), f(2,"Azione Impetuosa","Ottieni un'azione aggiuntiva nel tuo turno."), f(3,"Archetipo Marziale","Scegli il tuo archetipo."), f(4,"Aumento dei Punteggi","Aumenti extra ai livelli 6 e 14, oltre alla normale progressione."), f(5,"Attacco Extra","Due attacchi; diventano tre al livello 11 e quattro al 20."), f(9,"Indomito","Ritira un TS fallito; più usi ai livelli 13 e 17."),
  ]},
  monk: { name: "Monaco", hitDie: 8, saves: ["str", "dex"], primary: "dex", caster: "none", skillChoices: 2, subclasses: ["Via della Mano Aperta", "Via dell'Ombra", "Via dei Quattro Elementi"], features: [
    f(1,"Difesa Senza Armatura","CA = 10 + DES + SAG senza armatura e scudo."), f(1,"Arti Marziali","Usa DES e un dado marziale con armi da monaco e colpi senz'armi."), f(2,"Ki","Spendi punti ki per Raffica di Colpi, Difesa Paziente e Passo del Vento."), f(2,"Movimento Senza Armatura","Velocità crescente senza armatura."), f(3,"Tradizione Monastica","Scegli la tua via."), f(3,"Deviare Proiettili","Riduci i danni degli attacchi a distanza."), f(4,"Caduta Lenta","Riduci i danni da caduta."), f(5,"Attacco Extra","Due attacchi con l'azione Attaccare."), f(5,"Colpo Stordente","Spendi ki per tentare di stordire."), f(6,"Colpi Ki Potenziati","I colpi senz'armi sono magici."), f(7,"Elusione","Eviti o dimezzi molti effetti su TS DES."), f(7,"Mente Lucida","Termina su di te charme o paura."), f(10,"Purezza del Corpo","Immunità a malattia e veleno."), f(13,"Lingua del Sole e della Luna","Comprendi tutte le lingue parlate e sei compreso."), f(14,"Anima Adamantina","Competenza in tutti i TS."), f(15,"Corpo Senza Tempo","Non subisci la fragilità della vecchiaia."), f(18,"Corpo Vuoto","Invisibilità e resistenza spendendo ki."), f(20,"Perfezione Interiore","Recuperi ki quando tiri iniziativa senza punti."),
  ]},
  paladin: { name: "Paladino", hitDie: 10, saves: ["wis", "cha"], primary: "cha", caster: "half", skillChoices: 2, subclasses: ["Giuramento di Devozione", "Giuramento degli Antichi", "Giuramento di Vendetta"], features: [
    f(1,"Percezione del Divino","Percepisci celestiali, immondi e non morti."), f(1,"Imposizione delle Mani","Riserva di guarigione pari a 5 × livello."), f(2,"Stile di Combattimento","Scegli una specializzazione marziale."), f(2,"Incantesimi","Prepari incantesimi da paladino usando CAR."), f(2,"Punizione Divina","Spendi slot per danni radiosi extra dopo un colpo."), f(3,"Salute Divina","Immunità alle malattie."), f(3,"Giuramento Sacro","Ottieni incantesimi e capacità del giuramento."), f(4,"Aumento dei Punteggi","Aumenta le caratteristiche o scegli un talento."), f(5,"Attacco Extra","Due attacchi con l'azione Attaccare."), f(6,"Aura di Protezione","Tu e gli alleati vicini aggiungete CAR ai TS."), f(10,"Aura di Coraggio","Tu e gli alleati vicini non potete essere spaventati."), f(11,"Punizione Divina Migliorata","Ogni colpo in mischia infligge danni radiosi extra."), f(14,"Tocco Purificatore","Termina un incantesimo su te o una creatura."),
  ]},
  ranger: { name: "Ranger", hitDie: 10, saves: ["str", "dex"], primary: "dex", caster: "half", skillChoices: 3, subclasses: ["Cacciatore", "Signore delle Bestie"], features: [
    f(1,"Nemico Prescelto","Vantaggi nel seguire e ricordare informazioni sui nemici scelti."), f(1,"Esploratore Nato","Benefici di viaggio nel terreno prescelto."), f(2,"Stile di Combattimento","Scegli una specializzazione marziale."), f(2,"Incantesimi","Conosci e lanci incantesimi da ranger usando SAG."), f(3,"Archetipo Ranger","Scegli il tuo archetipo."), f(3,"Consapevolezza Primordiale","Spendi uno slot per percepire alcuni tipi di creature."), f(4,"Aumento dei Punteggi","Aumenta le caratteristiche o scegli un talento."), f(5,"Attacco Extra","Due attacchi con l'azione Attaccare."), f(8,"Andatura sul Territorio","Ignori terreno difficile non magico e resisti alle piante."), f(10,"Nascondersi in Piena Vista","Prepari un camuffamento naturale restando fermo."), f(14,"Svanire","Nasconderti come azione bonus; non lasci tracce."), f(18,"Sensi Ferini","Percepisci creature invisibili vicine non nascoste."), f(20,"Sterminatore di Nemici","Aggiungi SAG a un attacco o danno contro un nemico prescelto."),
  ]},
  rogue: { name: "Ladro", hitDie: 8, saves: ["dex", "int"], primary: "dex", caster: "none", skillChoices: 4, subclasses: ["Furfante", "Assassino", "Mistificatore Arcano"], features: [
    f(1,"Maestria","Raddoppia il bonus competenza in due abilità o strumenti; altre due al 6."), f(1,"Attacco Furtivo","Danni extra una volta per turno con vantaggio o un alleato vicino al bersaglio."), f(1,"Gergo Ladresco","Codice segreto dei ladri."), f(2,"Azione Scaltra","Scatto, Disimpegno o Nascondersi come azione bonus."), f(3,"Archetipo Ladresco","Scegli il tuo archetipo."), f(4,"Aumento dei Punteggi","Ottieni anche un aumento extra al livello 10."), f(5,"Schivata Prodigiosa","Dimezza i danni di un attacco visibile con la reazione."), f(7,"Elusione","Eviti o dimezzi molti effetti su TS DES."), f(11,"Dote Affidabile","I tiri da 9 o meno nelle prove competenti diventano 10."), f(14,"Percezione Cieca","Rilevi creature nascoste o invisibili entro 3 m."), f(15,"Mente Sfuggente","Competenza nei TS SAG."), f(18,"Inafferrabile","Nessun attacco ha vantaggio contro di te finché sei cosciente."), f(20,"Colpo di Fortuna","Trasforma un attacco mancato o una prova fallita in successo."),
  ]},
  sorcerer: { name: "Stregone", hitDie: 6, saves: ["con", "cha"], primary: "cha", caster: "full", skillChoices: 2, subclasses: ["Discendenza Draconica", "Magia Selvaggia"], features: [
    f(1,"Incantesimi","Conosci e lanci incantesimi da stregone usando CAR."), f(1,"Origine Stregonesca","Ottieni capacità legate all'origine dei tuoi poteri."), f(2,"Fonte di Magia","Punti stregoneria convertibili in slot e viceversa."), f(3,"Metamagia","Modifica gli incantesimi spendendo punti stregoneria."), f(4,"Aumento dei Punteggi","Aumenta le caratteristiche o scegli un talento."), f(20,"Ripristino Stregonesco","Recuperi 4 punti stregoneria con un riposo breve."),
  ]},
  warlock: { name: "Warlock", hitDie: 8, saves: ["wis", "cha"], primary: "cha", caster: "pact", skillChoices: 2, subclasses: ["Arcifata", "Immondo", "Grande Antico"], features: [
    f(1,"Patrono Ultraterreno","Stringi un patto e ottieni capacità dal patrono."), f(1,"Magia del Patto","Slot che si ricaricano con riposo breve, basati su CAR."), f(2,"Suppliche Occulte","Personalizza i tuoi poteri con capacità speciali."), f(3,"Dono del Patto","Scegli Patto della Catena, della Lama o del Tomo."), f(4,"Aumento dei Punteggi","Aumenta le caratteristiche o scegli un talento."), f(11,"Arcanum Mistico","Lanci un incantesimo di 6° senza slot; nuovi Arcanum fino al 9°."), f(20,"Maestro dell'Occulto","Recuperi tutti gli slot del patto in 1 minuto."),
  ]},
  wizard: { name: "Mago", hitDie: 6, saves: ["int", "wis"], primary: "int", caster: "full", skillChoices: 2, subclasses: ["Scuola di Abiurazione", "Scuola di Ammaliamento", "Scuola di Divinazione", "Scuola di Evocazione", "Scuola di Illusione", "Scuola di Invocazione", "Scuola di Necromanzia", "Scuola di Trasmutazione"], features: [
    f(1,"Incantesimi","Prepari incantesimi dal libro usando INT."), f(1,"Recupero Arcano","Recuperi parte degli slot durante un riposo breve."), f(2,"Tradizione Arcana","Scegli la tua scuola di magia."), f(4,"Aumento dei Punteggi","Aumenta le caratteristiche o scegli un talento."), f(18,"Maestria negli Incantesimi","Lanci a volontà un incantesimo di 1° e uno di 2°."), f(20,"Incantesimi Personali","Due incantesimi di 3° sempre preparati, lanciabili gratis una volta per riposo."),
  ]},
};

for (const [classKey, options] of Object.entries(officialSubclasses)) {
  if (classes[classKey]) classes[classKey].subclasses = options.map(option => option.name);
}

export const subclassFeatures: Record<string, Feature[]> = {
  ...supplementSubclassFeatures,
  "Cammino del Berserker": [f(3,"Frenesia","Durante l'ira puoi entrare in frenesia e attaccare come azione bonus, subendo un livello di indebolimento al termine."),f(6,"Ira Incontenibile","Non puoi essere affascinato o spaventato mentre sei in ira."),f(10,"Presenza Intimidatoria","Puoi spaventare una creatura con una prova di Carisma."),f(14,"Ritorsione","Quando una creatura vicina ti danneggia, puoi attaccarla con la reazione.")],
  "Cammino del Guerriero Totemico": [f(3,"Cercatore di Spiriti","Ottieni rituali per comunicare con la natura."),f(3,"Spirito Totemico","Scegli Orso, Aquila o Lupo e ottieni un beneficio durante l'ira."),f(6,"Aspetto della Bestia","Il totem scelto concede una capacità esplorativa."),f(10,"Viandante Spirituale","Puoi lanciare Comunione con la Natura come rituale."),f(14,"Sintonia Totemica","Il totem scelto concede un potente beneficio in combattimento.")],
  "Collegio del Sapere": [f(3,"Competenze Bonus","Ottieni competenza in tre abilità a scelta."),f(3,"Parole Taglienti","Spendi Ispirazione Bardica per ridurre un attacco, una prova o un danno nemico."),f(6,"Segreti Magici Aggiuntivi","Apprendi due incantesimi da qualsiasi classe."),f(14,"Abilità Impareggiabile","Puoi usare Ispirazione Bardica sulle tue prove di caratteristica.")],
  "Collegio del Valore": [f(3,"Competenze Bonus","Ottieni competenza in armature medie, scudi e armi marziali."),f(3,"Ispirazione in Combattimento","L'Ispirazione può aumentare danni o Classe Armatura."),f(6,"Attacco Extra","Puoi attaccare due volte con l'azione Attaccare."),f(14,"Magia da Battaglia","Dopo un incantesimo da bardo puoi attaccare come azione bonus.")],
  "Dominio della Conoscenza": [f(1,"Benedizioni della Conoscenza","Apprendi due lingue e ottieni maestria in due conoscenze."),f(2,"Conoscenza dei Secoli","Incanalare Divinità concede temporaneamente una competenza."),f(6,"Leggere Pensieri","Leggi pensieri superficiali e puoi impartire una suggestione."),f(8,"Incantesimi Potenti","Aggiungi SAG ai danni dei trucchetti da chierico."),f(17,"Visioni del Passato","Leggi la storia di un oggetto o di un luogo.")],
  "Dominio della Vita": [f(1,"Competenza Bonus","Ottieni competenza nelle armature pesanti."),f(1,"Discepolo della Vita","Gli incantesimi di cura ripristinano PF aggiuntivi."),f(2,"Preservare Vita","Incanalare Divinità distribuisce cure tra creature vicine."),f(6,"Guaritore Benedetto","Quando curi altri con un incantesimo, recuperi anche tu PF."),f(8,"Colpo Divino","Un attacco con arma per turno infligge danni radiosi extra."),f(17,"Guarigione Suprema","I dadi di guarigione degli incantesimi usano sempre il risultato massimo.")],
  "Dominio della Luce": [f(1,"Trucchetto Bonus","Apprendi il trucchetto Luce."),f(1,"Bagliore Protettivo","Imponi svantaggio a un attacco con la reazione."),f(2,"Radiosità dell'Alba","Incanalare Divinità disperde oscurità e infligge danni radiosi."),f(6,"Bagliore Migliorato","Puoi proteggere con Bagliore una creatura vicina."),f(8,"Incantesimi Potenti","Aggiungi SAG ai danni dei trucchetti da chierico."),f(17,"Corona di Luce","Emetti luce che rende i nemici vulnerabili ai tuoi effetti di fuoco e radiante.")],
  "Dominio della Natura": [f(1,"Accolito della Natura","Apprendi un trucchetto da druido e una competenza naturale."),f(1,"Competenza Bonus","Ottieni competenza nelle armature pesanti."),f(2,"Ammaliare Animali e Vegetali","Incanalare Divinità può affascinare bestie e vegetali."),f(6,"Smorzare Elementi","Conferisci resistenza a un danno elementale con la reazione."),f(8,"Colpo Divino","Un attacco con arma per turno infligge danni elementali extra."),f(17,"Maestro della Natura","Puoi comandare bestie e vegetali affascinati.")],
  "Dominio della Tempesta": [f(1,"Competenze Bonus","Ottieni competenza in armi marziali e armature pesanti."),f(1,"Collera della Tempesta","Reagisci a un attacco vicino con tuono o fulmine."),f(2,"Ira Distruttiva","Incanalare Divinità massimizza un danno da tuono o fulmine."),f(6,"Colpo di Tuono","Il danno da fulmine può spingere creature Grandi o più piccole."),f(8,"Colpo Divino","Un attacco con arma per turno infligge danni da tuono extra."),f(17,"Nato dalla Tempesta","Ottieni velocità di volare quando non sei al chiuso.")],
  "Dominio dell'Inganno": [f(1,"Benedizione dell'Ingannatore","Conferisci vantaggio alle prove di Furtività di un alleato."),f(2,"Invocare Duplicato","Incanalare Divinità crea un duplicato illusorio mobile."),f(6,"Manto d'Ombra","Incanalare Divinità ti rende invisibile per un turno."),f(8,"Colpo Divino","Un attacco con arma per turno infligge danni da veleno extra."),f(17,"Duplicato Migliorato","Puoi creare fino a quattro duplicati.")],
  "Dominio della Guerra": [f(1,"Competenze Bonus","Ottieni competenza in armi marziali e armature pesanti."),f(1,"Sacerdote di Guerra","Puoi effettuare attacchi aggiuntivi come azione bonus."),f(2,"Colpo Guidato","Incanalare Divinità concede +10 a un tiro per colpire."),f(6,"Benedizione del Dio della Guerra","Concedi il bonus di Colpo Guidato a un alleato."),f(8,"Colpo Divino","Un attacco con arma per turno infligge danni extra."),f(17,"Avatar della Battaglia","Ottieni resistenza ai danni fisici da armi non magiche.")],
  "Circolo della Terra": [f(2,"Trucchetto Bonus","Apprendi un trucchetto da druido aggiuntivo."),f(2,"Recupero Naturale","Durante un riposo breve recuperi parte degli slot."),f(3,"Incantesimi del Circolo","Il terreno scelto concede incantesimi sempre preparati."),f(6,"Passo della Terra","Ignori molti ostacoli naturali e vegetali magici."),f(10,"Interdizione della Natura","Non puoi essere affascinato o spaventato da elementali o folletti e sei immune a veleno e malattia."),f(14,"Rifugio della Natura","Bestie e vegetali esitano ad attaccarti.")],
  "Circolo della Luna": [f(2,"Forma Selvatica da Combattimento","Usi Forma Selvatica come azione bonus e puoi curarti spendendo slot."),f(2,"Forme del Circolo","Assumi forme più potenti del normale."),f(6,"Colpo Primordiale","Gli attacchi in forma bestiale contano come magici."),f(10,"Forma Selvatica Elementale","Puoi trasformarti in un elementale spendendo due usi."),f(14,"Mille Forme","Puoi alterare il tuo aspetto a volontà.")],
  "Campione": [f(3,"Critico Migliorato","I tuoi attacchi con arma sono critici con 19–20."),f(7,"Atleta Straordinario","Aggiungi metà competenza ad alcune prove fisiche e salti più lontano."),f(10,"Stile di Combattimento Aggiuntivo","Scegli un secondo stile di combattimento."),f(15,"Critico Superiore","I tuoi attacchi con arma sono critici con 18–20."),f(18,"Sopravvissuto","Recuperi PF ogni turno quando sei sotto metà del massimo.")],
  "Maestro di Battaglia": [f(3,"Superiorità in Combattimento","Ottieni dadi superiorità e manovre marziali."),f(3,"Studioso della Guerra","Ottieni competenza in un tipo di strumenti da artigiano."),f(7,"Conosci il Tuo Nemico","Osservi una creatura per stimarne le capacità."),f(10,"Superiorità Migliorata","I dadi superiorità diventano d10 e poi d12 al 18°."),f(15,"Implacabile","Recuperi un dado superiorità tirando iniziativa se non ne hai.")],
  "Cavaliere Mistico": [f(3,"Incantesimi","Apprendi magia da mago, soprattutto Abiurazione e Invocazione."),f(3,"Legame con l'Arma","Leghi fino a due armi e puoi richiamarle."),f(7,"Magia da Guerra","Dopo un trucchetto puoi attaccare come azione bonus."),f(10,"Colpo Mistico","Un bersaglio colpito ha svantaggio al prossimo TS contro un tuo incantesimo."),f(15,"Carica Arcana","Azione Impetuosa ti permette anche un breve teletrasporto."),f(18,"Magia da Guerra Migliorata","Dopo un incantesimo puoi attaccare come azione bonus.")],
  "Via della Mano Aperta": [f(3,"Tecnica della Mano Aperta","Raffica di Colpi può far cadere, spingere o negare reazioni."),f(6,"Integrità del Corpo","Recuperi PF una volta per riposo lungo."),f(11,"Tranquillità","Dopo un riposo lungo sei protetto come da Santuario."),f(17,"Palmo Tremante","Imprimi vibrazioni letali che puoi attivare in seguito.")],
  "Via dell'Ombra": [f(3,"Arti dell'Ombra","Spendi ki per effetti furtivi e apprendi Illusione Minore."),f(6,"Passo nell'Ombra","Ti teletrasporti tra zone di luce fioca o oscurità."),f(11,"Manto d'Ombra","Diventi invisibile in luce fioca o oscurità."),f(17,"Opportunista","Reagisci quando una creatura vicina viene colpita.")],
  "Via dei Quattro Elementi": [f(3,"Discepolo degli Elementi","Apprendi discipline elementali alimentate dal ki."),f(6,"Disciplina Elementale Aggiuntiva","Apprendi una nuova disciplina e puoi sostituirne una."),f(11,"Disciplina Elementale Aggiuntiva","Apprendi un'altra disciplina elementale."),f(17,"Disciplina Elementale Aggiuntiva","Apprendi un'ultima disciplina elementale.")],
  "Giuramento di Devozione": [f(3,"Incantesimi e Incanalare Divinità","Ottieni incantesimi del giuramento, Arma Sacra e Scacciare Sacrilego."),f(7,"Aura di Devozione","Tu e gli alleati vicini non potete essere affascinati."),f(15,"Purezza di Spirito","Sei sempre protetto contro celestiali, elementali, folletti, immondi e non morti."),f(20,"Aureola Sacra","Emetti luce solare e danneggi i nemici vicini.")],
  "Giuramento degli Antichi": [f(3,"Incantesimi e Incanalare Divinità","Ottieni incantesimi del giuramento, Ira della Natura e Scacciare gli Infedeli."),f(7,"Aura di Interdizione","Tu e gli alleati vicini resistete ai danni degli incantesimi."),f(15,"Sentinella Imperitura","Una volta al giorno resti a 1 PF e non subisci gli effetti della vecchiaia."),f(20,"Campione Antico","Assumi una forma primordiale che rigenera e potenzia gli incantesimi.")],
  "Giuramento di Vendetta": [f(3,"Incantesimi e Incanalare Divinità","Ottieni incantesimi del giuramento, Abiurare Nemico e Voto di Inimicizia."),f(7,"Vendicatore Implacabile","Dopo un attacco di opportunità puoi muoverti."),f(15,"Anima di Vendetta","Il bersaglio del Voto provoca tuoi attacchi di reazione."),f(20,"Angelo Vendicatore","Ottieni ali, aura terrificante e velocità di volare.")],
  "Cacciatore": [f(3,"Preda del Cacciatore","Scegli una tecnica offensiva contro orde, giganti o bersagli feriti."),f(7,"Tattiche Difensive","Scegli una difesa contro attacchi multipli, opportunità o paura."),f(11,"Multiattacco","Ottieni Raffica o Turbine per colpire più nemici."),f(15,"Difesa del Cacciatore Superiore","Scegli Elusione, Schivata Prodigiosa o Opporsi alla Marea.")],
  "Signore delle Bestie": [f(3,"Compagno del Ranger","Una bestia compagna combatte e viaggia con te."),f(7,"Addestramento Eccezionale","La bestia può Scattare, Disimpegnarsi o Aiutare come azione bonus."),f(11,"Furia Bestiale","La bestia effettua due attacchi quando le ordini di attaccare."),f(15,"Condividere Incantesimi","Gli incantesimi lanciati su di te possono influenzare anche la bestia.")],
  "Furfante": [f(3,"Mani Veloci","Usi Azione Scaltra per Rapidità di Mano, strumenti o oggetti."),f(3,"Lavoro al Secondo Piano","Scali più rapidamente e salti più lontano."),f(9,"Furtività Suprema","Ottieni vantaggio a Furtività se ti muovi lentamente."),f(13,"Usare Oggetto Magico","Ignori molti requisiti degli oggetti magici."),f(17,"Riflessi da Furfante","Ottieni un turno aggiuntivo nel primo round.")],
  "Assassino": [f(3,"Competenze Bonus","Ottieni competenza con arnesi da avvelenatore e trucchi da camuffamento."),f(3,"Assassinare","Hai vantaggio contro chi non ha agito; i colpi sui sorpresi sono critici."),f(9,"Esperto di Infiltrazione","Costruisci identità false convincenti."),f(13,"Impostore","Imiti parola, scrittura e comportamento di un'altra persona."),f(17,"Colpo Mortale","Un bersaglio sorpreso può subire danni raddoppiati.")],
  "Mistificatore Arcano": [f(3,"Incantesimi","Apprendi magia da mago, soprattutto Ammaliamento e Illusione."),f(3,"Prestidigitazione della Mano Magica","La Mano Magica diventa invisibile e più abile."),f(9,"Imboscata Magica","Da nascosto imponi svantaggio ai TS contro i tuoi incantesimi."),f(13,"Ingannatore Versatile","La Mano Magica può concederti vantaggio agli attacchi."),f(17,"Ladro di Incantesimi","Reagisci per neutralizzare e sottrarre un incantesimo.")],
  "Discendenza Draconica": [f(1,"Antenato Draconico","Scegli un tipo di drago e apprendi il Draconico."),f(1,"Resilienza Draconica","PF massimi aumentati e CA naturale 13 + DES."),f(6,"Affinità Elementale","Aggiungi CAR ai danni del tuo elemento e puoi ottenerne resistenza."),f(14,"Ali Draconiche","Fai comparire ali con velocità di volare."),f(18,"Presenza Draconica","Crei un'aura di timore o soggezione.")],
  "Magia Selvaggia": [f(1,"Impulso di Magia Selvaggia","Gli incantesimi possono generare effetti imprevedibili."),f(1,"Maree del Caos","Ottieni vantaggio a un tiro; la magia selvaggia può ricaricarlo."),f(6,"Piegare la Fortuna","Spendi punti stregoneria per modificare un tiro vicino."),f(14,"Caos Controllato","Quando tiri sulla tabella della magia selvaggia, scegli tra due risultati."),f(18,"Bombardamento di Incantesimi","Un dado di danno massimo può essere ritirato e aggiunto.")],
  "Arcifata": [f(1,"Presenza Fatata","Affascini o spaventi le creature in un cubo vicino."),f(6,"Fuga Velata","Quando subisci danni, diventi invisibile e ti teletrasporti."),f(10,"Difese Seducenti","Sei immune all'affascinato e puoi riflettere il tentativo."),f(14,"Delirio Oscuro","Intrappoli una creatura in un regno illusorio.")],
  "Immondo": [f(1,"Benedizione dell'Oscuro","Ottieni PF temporanei quando riduci una creatura a 0 PF."),f(6,"Fortuna dell'Oscuro","Aggiungi 1d10 a una prova o tiro salvezza."),f(10,"Resilienza Immondo","Dopo un riposo scegli resistenza a un tipo di danno."),f(14,"Scagliare all'Inferno","Dopo un colpo, bandisci temporaneamente il bersaglio e gli infliggi danni.")],
  "Grande Antico": [f(1,"Mente Risvegliata","Comunichi telepaticamente con creature vicine."),f(6,"Interdizione Entropica","Puoi imporre svantaggio a un attacco e ottenere vantaggio in risposta."),f(10,"Scudo dei Pensieri","I tuoi pensieri non possono essere letti e resisti ai danni psichici."),f(14,"Creare Servitore","Affascini permanentemente un umanoide incapacitato.")],
  "Scuola di Abiurazione": [f(2,"Sapiente di Abiurazione","Copi gli incantesimi di Abiurazione più rapidamente e a costo ridotto."),f(2,"Interdizione Arcana","Crei una protezione che assorbe danni quando lanci Abiurazione."),f(6,"Interdizione Proiettata","Usi la protezione per assorbire danni a un alleato."),f(10,"Abiurazione Migliorata","Aggiungi competenza alle prove per Controincantesimo e Dissolvi Magie."),f(14,"Resistenza agli Incantesimi","Hai vantaggio ai TS contro incantesimi e resistenza ai loro danni.")],
  "Scuola di Ammaliamento": [f(2,"Sapiente di Ammaliamento","Copi gli incantesimi di Ammaliamento più rapidamente e a costo ridotto."),f(2,"Sguardo Ipnotico","Affascini e incapaciti una creatura vicina."),f(6,"Fascino Istintivo","Devii un attacco verso un altro bersaglio."),f(10,"Ammaliamento Condiviso","Un Ammaliamento a bersaglio singolo può colpire due creature."),f(14,"Alterare Ricordi","Le creature ammaliate possono dimenticare di essere state influenzate.")],
  "Scuola di Divinazione": [f(2,"Sapiente di Divinazione","Copi gli incantesimi di Divinazione più rapidamente e a costo ridotto."),f(2,"Portento","Dopo un riposo lungo tiri due d20 da sostituire a tiri futuri."),f(6,"Divinazione Esperta","Recuperi parte dello slot quando lanci Divinazione."),f(10,"Terzo Occhio","Ottieni una percezione soprannaturale a scelta."),f(14,"Portento Superiore","Tiri tre d20 di Portento invece di due.")],
  "Scuola di Evocazione": [f(2,"Sapiente di Evocazione","Copi gli incantesimi di Evocazione più rapidamente e a costo ridotto."),f(2,"Evocazione Minore","Crei temporaneamente un piccolo oggetto non magico."),f(6,"Trasposizione Benigna","Ti teletrasporti o scambi posto con un alleato."),f(10,"Evocazione Focalizzata","Il danno non spezza la concentrazione sui tuoi incantesimi di Evocazione."),f(14,"Evocazioni Durevoli","Le creature evocate ottengono PF temporanei aggiuntivi.")],
  "Scuola di Illusione": [f(2,"Sapiente di Illusione","Copi gli incantesimi di Illusione più rapidamente e a costo ridotto."),f(2,"Illusione Minore Migliorata","Apprendi Illusione Minore e crei suono e immagine insieme."),f(6,"Illusioni Malleabili","Modifichi un'illusione già lanciata."),f(10,"Sé Illusorio","Crei un duplicato che fa mancare un attacco."),f(14,"Realtà Illusoria","Rendi temporaneamente reale parte di un'illusione.")],
  "Scuola di Invocazione": [f(2,"Sapiente di Invocazione","Copi gli incantesimi di Invocazione più rapidamente e a costo ridotto."),f(2,"Plasmare Incantesimi","Proteggi alleati dagli effetti ad area delle tue Invocazioni."),f(6,"Trucchetto Potente","I trucchetti infliggono metà danni anche su un TS riuscito."),f(10,"Invocazione Potenziata","Aggiungi INT a un tiro di danno degli incantesimi da mago."),f(14,"Sovraccarico","Massimizzi i danni di un incantesimo di 1°–5° livello, rischiando danni agli usi successivi.")],
  "Scuola di Necromanzia": [f(2,"Sapiente di Necromanzia","Copi gli incantesimi di Necromanzia più rapidamente e a costo ridotto."),f(2,"Raccolto Macabro","Recuperi PF quando un tuo incantesimo uccide una creatura."),f(6,"Servitori Non Morti","Animare Morti crea servitori più forti e numerosi."),f(10,"Avvezzo alla Non Morte","Resisti ai danni necrotici e il massimo dei PF non può essere ridotto."),f(14,"Comandare Non Morti","Puoi assoggettare un non morto.")],
  "Scuola di Trasmutazione": [f(2,"Sapiente di Trasmutazione","Copi gli incantesimi di Trasmutazione più rapidamente e a costo ridotto."),f(2,"Alchimia Minore","Trasformi temporaneamente un materiale comune in un altro."),f(6,"Pietra del Trasmutatore","Crei una pietra che concede un beneficio a scelta."),f(10,"Mutaforma","Aggiungi Metamorfosi al libro e la lanci su te stesso senza slot."),f(14,"Maestro Trasmutatore","Consumando la pietra ottieni una potente trasformazione o guarigione.")],
};

export interface Feat { name: string; prerequisite?: string; text: string; source?: string }
export const coreFeats: Feat[] = [
  {name:"Allerta",text:"+5 all'iniziativa; non puoi essere sorpreso da cosciente e gli attaccanti nascosti non hanno vantaggio contro di te."},
  {name:"Atleta",text:"+1 a FOR o DES; rialzarti costa meno movimento e migliori arrampicata e salti."},
  {name:"Attore",text:"+1 a CAR; vantaggio nel fingersi altri e capacità di imitarne voce e suoni."},
  {name:"Carica",text:"Dopo uno Scatto puoi attaccare o spingere come azione bonus, ottenendo un beneficio se hai percorso almeno 3 metri."},
  {name:"Esperto di Balestre",text:"Ignori la proprietà ricarica, non subisci svantaggio a distanza in mischia e puoi attaccare con una balestra a mano come azione bonus."},
  {name:"Duellante Difensivo",prerequisite:"DES 13",text:"Con un'arma accurata puoi usare la reazione per aggiungere la competenza alla CA contro un attacco."},
  {name:"Combattente a Due Armi",text:"+1 CA con due armi, puoi impugnare due armi non leggere ed estrarle o riporle insieme."},
  {name:"Esploratore di Dungeon",text:"Vantaggi nel trovare porte e trappole, resistenza alle trappole e ricerca senza rallentare il viaggio."},
  {name:"Durevole",text:"+1 a COS; quando spendi dadi vita recuperi un minimo di PF per dado."},
  {name:"Adepto Elementale",prerequisite:"Capacità di lanciare almeno un incantesimo",text:"Scegli un elemento: i tuoi incantesimi ne ignorano la resistenza e trattano gli 1 sui dadi di danno come 2."},
  {name:"Lottatore",prerequisite:"FOR 13",text:"Vantaggio contro creature afferrate e possibilità di immobilizzare te e il bersaglio."},
  {name:"Maestro d'Armi Possenti",text:"Attacco bonus dopo un critico o un abbattimento; puoi scambiare precisione con +10 danni usando armi pesanti."},
  {name:"Guaritore",text:"Con una borsa da guaritore stabilizzi meglio e puoi ripristinare PF a una creatura."},
  {name:"Corazzato Pesante",prerequisite:"Competenza nelle armature medie",text:"+1 a FOR e competenza nelle armature pesanti."},
  {name:"Maestro delle Armature Pesanti",prerequisite:"Competenza nelle armature pesanti",text:"+1 a FOR; riduci di 3 i danni fisici non magici mentre indossi un'armatura pesante."},
  {name:"Condottiero Ispiratore",prerequisite:"CAR 13",text:"Dopo un discorso di 10 minuti concedi PF temporanei al gruppo in base a livello e Carisma."},
  {name:"Mente Acuta",text:"+1 a INT; orientamento, senso del tempo e memoria accurata dell'ultimo mese."},
  {name:"Corazzato Leggero",text:"+1 a FOR o DES e competenza nelle armature leggere."},
  {name:"Linguista",text:"+1 a INT; impari tre lingue e crei cifrari scritti."},
  {name:"Fortunato",text:"Ottieni 3 punti fortuna per riposo lungo da spendere per ritirare d20 tuoi o degli attaccanti."},
  {name:"Sterminatore di Maghi",text:"Reazioni contro incantesimi vicini, vantaggio ai TS contro magia in mischia e concentrazione più difficile per chi colpisci."},
  {name:"Iniziato alla Magia",text:"Scegli una classe: apprendi due trucchetti e un incantesimo di 1° livello utilizzabile una volta per riposo lungo."},
  {name:"Adepto Marziale",text:"Apprendi due manovre del Maestro di Battaglia e ottieni un dado superiorità d6."},
  {name:"Maestro delle Armature Medie",prerequisite:"Competenza nelle armature medie",text:"Niente svantaggio a Furtività e bonus DES massimo +3 con armature medie."},
  {name:"Mobilità",text:"+3 metri di velocità, Scatto più efficace sul terreno difficile e niente opportunità dai bersagli che attacchi."},
  {name:"Corazzato Medio",prerequisite:"Competenza nelle armature leggere",text:"+1 a FOR o DES; competenza in armature medie e scudi."},
  {name:"Combattente in Sella",text:"Vantaggi negli attacchi da cavalcatura e maggiore protezione per la cavalcatura."},
  {name:"Osservatore",text:"+1 a INT o SAG; lettura labiale e +5 a Percezione e Indagare passive."},
  {name:"Maestro delle Armi ad Asta",text:"Attacco bonus con l'asta e attacco di opportunità quando un nemico entra nella tua portata."},
  {name:"Resiliente",text:"+1 a una caratteristica e competenza nei relativi tiri salvezza."},
  {name:"Incantatore Rituale",prerequisite:"INT o SAG 13",text:"Ottieni un libro rituale e impari a lanciare rituali della classe scelta."},
  {name:"Attaccante Selvaggio",text:"Una volta per turno puoi ritirare i dadi di danno di un attacco con arma e scegliere il risultato."},
  {name:"Sentinella",text:"Ferma i nemici con attacchi di opportunità e punisce chi attacca i tuoi alleati."},
  {name:"Tiratore Scelto",text:"Ignori copertura e lunga gittata; puoi scambiare precisione con +10 danni usando armi a distanza."},
  {name:"Maestro degli Scudi",text:"Usi lo scudo per spingere, migliori alcuni TS DES e puoi evitare interamente certi danni."},
  {name:"Abile",text:"Ottieni competenza in tre abilità o strumenti a scelta."},
  {name:"Furtivo",prerequisite:"DES 13",text:"Ti nascondi con oscuramento leggero, non riveli la posizione mancando a distanza e attenui gli svantaggi della luce fioca."},
  {name:"Cecchino Magico",prerequisite:"Capacità di lanciare almeno un incantesimo",text:"Raddoppi la gittata degli attacchi magici, ignori copertura e impari un trucchetto d'attacco."},
  {name:"Lottatore da Taverna",text:"+1 a FOR o COS; competenza con armi improvvisate, d4 senz'armi e presa come azione bonus dopo un colpo."},
  {name:"Robusto",text:"I PF massimi aumentano di 2 per livello e continuano a crescere di 2 a ogni nuovo livello."},
  {name:"Incantatore da Guerra",prerequisite:"Capacità di lanciare almeno un incantesimo",text:"Vantaggio alla concentrazione, componenti somatiche con mani occupate e incantesimi negli attacchi di opportunità."},
  {name:"Maestro d'Armi",text:"+1 a FOR o DES e competenza in quattro armi a scelta."},
];

export const backgrounds = ["Accolito","Artigiano di Gilda","Ciarlatano","Criminale","Eremita","Eroe Popolare","Forestiero","Intrattenitore","Marinaio","Monello","Nobile","Sapiente","Soldato"];

export interface Spell {
  name: string; level: number; school: string; casting: string; range: string; duration: string;
  concentration?: boolean; ritual?: boolean; classes: string[]; text: string; source?: string;
}

const s = (name:string, level:number, school:string, classes:string[], text:string, casting="1 azione", range="18 m", duration="Istantanea", extra:Partial<Spell>={}):Spell => ({name,level,school,classes,text,casting,range,duration,...extra});

export const legacySpells: Spell[] = [
  s("Guida",0,"Divinazione",["cleric","druid"],"Una creatura aggiunge 1d4 a una prova di caratteristica.","1 azione","Contatto","1 minuto",{concentration:true}),
  s("Luce",0,"Invocazione",["bard","cleric","sorcerer","wizard"],"Un oggetto emette luce intensa e fioca."),
  s("Mano Magica",0,"Evocazione",["bard","sorcerer","warlock","wizard"],"Una mano spettrale manipola piccoli oggetti."),
  s("Raggio di Gelo",0,"Invocazione",["sorcerer","wizard"],"Attacco a distanza, 1d8 freddo e velocità ridotta."),
  s("Taumaturgia",0,"Trasmutazione",["cleric"],"Produci un piccolo prodigio soprannaturale."),
  s("Fiamma Sacra",0,"Invocazione",["cleric"],"Il bersaglio effettua TS DES o subisce 1d8 radiante."),
  s("Frusta di Spine",0,"Trasmutazione",["druid"],"Attacco magico, 1d6 perforante e trascina il bersaglio."),
  s("Produrre Fiamma",0,"Evocazione",["druid"],"Crei una fiamma luminosa che può essere scagliata."),
  s("Beffa Crudele",0,"Ammaliamento",["bard"],"1d4 psichico e svantaggio al prossimo attacco del bersaglio."),
  s("Deflagrazione Occulta",0,"Invocazione",["warlock"],"Attacco a distanza che infligge 1d10 forza."),
  s("Dardo di Fuoco",0,"Invocazione",["sorcerer","wizard"],"Attacco a distanza che infligge 1d10 fuoco."),
  s("Illusione Minore",0,"Illusione",["bard","sorcerer","warlock","wizard"],"Crei un suono o un'immagine illusoria di piccole dimensioni."),
  s("Allarme",1,"Abiurazione",["ranger","wizard"],"Protegge un'area e ti avverte delle intrusioni.","1 minuto","9 m","8 ore",{ritual:true}),
  s("Armatura Magica",1,"Abiurazione",["sorcerer","wizard"],"La CA base del bersaglio diventa 13 + DES.","1 azione","Contatto","8 ore"),
  s("Benedizione",1,"Ammaliamento",["cleric","paladin"],"Fino a tre creature aggiungono 1d4 ad attacchi e TS.","1 azione","9 m","1 minuto",{concentration:true}),
  s("Cura Ferite",1,"Invocazione",["bard","cleric","druid","paladin","ranger"],"Una creatura recupera 1d8 + modificatore da incantatore PF.","1 azione","Contatto"),
  s("Dardo Incantato",1,"Invocazione",["sorcerer","wizard"],"Tre dardi colpiscono automaticamente per 1d4+1 forza.","1 azione","36 m"),
  s("Individuazione del Magico",1,"Divinazione",["bard","cleric","druid","paladin","ranger","sorcerer","wizard"],"Percepisci magia entro 9 m.","1 azione","Personale","10 minuti",{concentration:true,ritual:true}),
  s("Marchio del Cacciatore",1,"Divinazione",["ranger"],"Danni extra 1d6 al bersaglio marchiato.","1 azione bonus","27 m","1 ora",{concentration:true}),
  s("Parola Guaritrice",1,"Invocazione",["bard","cleric","druid"],"Una creatura a distanza recupera 1d4 + modificatore PF.","1 azione bonus","18 m"),
  s("Scudo",1,"Abiurazione",["sorcerer","wizard"],"Reazione: +5 CA fino al tuo turno successivo.","1 reazione","Personale","1 round"),
  s("Sortilegio",1,"Ammaliamento",["warlock"],"Danni extra 1d6 necrotici e svantaggio a prove scelte.","1 azione bonus","27 m","1 ora",{concentration:true}),
  s("Sonno",1,"Ammaliamento",["bard","sorcerer","wizard"],"Addormenta creature per un totale di 5d8 PF.","1 azione","27 m","1 minuto"),
  s("Mani Brucianti",1,"Invocazione",["sorcerer","wizard"],"Cono di fuoco: 3d6, TS DES dimezza.","1 azione","Personale"),
  s("Amicizia con gli Animali",1,"Ammaliamento",["bard","druid","ranger"],"Una bestia deve superare un TS o essere affascinata.","1 azione","9 m","24 ore"),
  s("Aiuto",2,"Abiurazione",["cleric","paladin"],"Tre creature aumentano PF massimi e attuali di 5.","1 azione","9 m","8 ore"),
  s("Arma Spirituale",2,"Invocazione",["cleric"],"Crei un'arma che attacca come azione bonus.","1 azione bonus","18 m","1 minuto"),
  s("Blocca Persone",2,"Ammaliamento",["bard","cleric","druid","sorcerer","warlock","wizard"],"Paralizza un umanoide che fallisce il TS.","1 azione","18 m","1 minuto",{concentration:true}),
  s("Invisibilità",2,"Illusione",["bard","sorcerer","warlock","wizard"],"Il bersaglio diventa invisibile finché non attacca o lancia.","1 azione","Contatto","1 ora",{concentration:true}),
  s("Passo Velato",2,"Evocazione",["sorcerer","warlock","wizard"],"Ti teletrasporti di 9 m come azione bonus.","1 azione bonus","Personale"),
  s("Passare Senza Tracce",2,"Abiurazione",["druid","ranger"],"Il gruppo ottiene +10 a Furtività e non lascia tracce.","1 azione","Personale","1 ora",{concentration:true}),
  s("Raggio Rovente",2,"Invocazione",["sorcerer","wizard"],"Tre raggi, ciascuno infligge 2d6 fuoco.","1 azione","36 m"),
  s("Ristorare Inferiore",2,"Abiurazione",["bard","cleric","druid","paladin","ranger"],"Termina una malattia o una condizione.","1 azione","Contatto"),
  s("Silenzio",2,"Illusione",["bard","cleric","ranger"],"Nessun suono né incantesimo verbale in una sfera.","1 azione","36 m","10 minuti",{concentration:true,ritual:true}),
  s("Lama Infuocata",2,"Invocazione",["druid"],"Evoca una lama che infligge 3d6 fuoco.","1 azione bonus","Personale","10 minuti",{concentration:true}),
  s("Controincantesimo",3,"Abiurazione",["sorcerer","warlock","wizard"],"Interrompi una creatura mentre lancia un incantesimo.","1 reazione","18 m"),
  s("Dissolvi Magie",3,"Abiurazione",["bard","cleric","druid","paladin","sorcerer","warlock","wizard"],"Termina un incantesimo su una creatura, oggetto o effetto.","1 azione","36 m"),
  s("Fulmine",3,"Invocazione",["sorcerer","wizard"],"Linea di energia: 8d6 fulmine, TS DES dimezza.","1 azione","Personale"),
  s("Guardiani Spirituali",3,"Evocazione",["cleric"],"Spiriti danneggiano e rallentano nemici vicini.","1 azione","Personale","10 minuti",{concentration:true}),
  s("Palla di Fuoco",3,"Invocazione",["sorcerer","wizard"],"Esplosione: 8d6 fuoco, TS DES dimezza.","1 azione","45 m"),
  s("Parlare con i Morti",3,"Necromanzia",["bard","cleric"],"Un cadavere risponde a cinque domande.","1 azione","3 m","10 minuti"),
  s("Rinascita",3,"Necromanzia",["cleric","paladin"],"Riporta in vita una creatura morta da non oltre 1 minuto.","1 azione","Contatto"),
  s("Velocità",3,"Trasmutazione",["sorcerer","wizard"],"Il bersaglio ottiene velocità, CA e un'azione limitata extra.","1 azione","9 m","1 minuto",{concentration:true}),
  s("Crescita Vegetale",3,"Trasmutazione",["bard","druid","ranger"],"Rende la vegetazione fitta o arricchisce i raccolti.","1 azione","45 m"),
  s("Forma Gassosa",3,"Trasmutazione",["sorcerer","warlock","wizard"],"Il bersaglio diventa una nube volante.","1 azione","Contatto","1 ora",{concentration:true}),
  s("Esilio",4,"Abiurazione",["cleric","paladin","sorcerer","warlock","wizard"],"Bandisce temporaneamente una creatura su un altro piano.","1 azione","18 m","1 minuto",{concentration:true}),
  s("Libertà di Movimento",4,"Abiurazione",["bard","cleric","druid","ranger"],"Il bersaglio ignora molti impedimenti al movimento.","1 azione","Contatto","1 ora"),
  s("Metamorfosi",4,"Trasmutazione",["bard","druid","sorcerer","wizard"],"Trasforma una creatura in una bestia.","1 azione","18 m","1 ora",{concentration:true}),
  s("Porta Dimensionale",4,"Evocazione",["bard","sorcerer","warlock","wizard"],"Teletrasporta te e un alleato fino a 150 m.","1 azione","150 m"),
  s("Tempesta di Ghiaccio",4,"Invocazione",["druid","sorcerer","wizard"],"Grandine: danni contundenti e freddo in un'area.","1 azione","90 m"),
  s("Animare Oggetti",5,"Trasmutazione",["bard","sorcerer","wizard"],"Dai vita a oggetti che combattono per te.","1 azione","36 m","1 minuto",{concentration:true}),
  s("Blocca Mostri",5,"Ammaliamento",["bard","sorcerer","warlock","wizard"],"Paralizza una creatura che fallisce il TS.","1 azione","27 m","1 minuto",{concentration:true}),
  s("Comunione con la Natura",5,"Divinazione",["druid","ranger"],"Ottieni conoscenza del territorio circostante.","1 minuto","Personale","Istantanea",{ritual:true}),
  s("Cura Ferite di Massa",5,"Invocazione",["bard","cleric","druid"],"Guarisce fino a sei creature in un'area.","1 azione","18 m"),
  s("Cono di Freddo",5,"Invocazione",["sorcerer","wizard"],"Cono: 8d8 freddo, TS COS dimezza.","1 azione","Personale"),
  s("Disintegrazione",6,"Trasmutazione",["sorcerer","wizard"],"Raggio devastante: 10d6+40 forza su TS DES fallito.","1 azione","18 m"),
  s("Guarigione",6,"Invocazione",["cleric","druid"],"Una creatura recupera 70 PF e termina varie condizioni.","1 azione","18 m"),
  s("Suggestione di Massa",6,"Ammaliamento",["bard","sorcerer","warlock","wizard"],"Influenzi fino a dodici creature per 24 ore.","1 azione","18 m","24 ore"),
  s("Forma Eterea",7,"Trasmutazione",["bard","cleric","sorcerer","warlock","wizard"],"Entri nel Piano Etereo.","1 azione","Personale","8 ore"),
  s("Rigenerazione",7,"Trasmutazione",["bard","cleric","druid"],"Ripristina PF nel tempo e fa ricrescere arti.","1 minuto","Contatto","1 ora"),
  s("Teletrasporto",7,"Evocazione",["bard","sorcerer","wizard"],"Trasporta istantaneamente il gruppo verso una destinazione.","1 azione","3 m"),
  s("Dominare Mostri",8,"Ammaliamento",["bard","sorcerer","warlock","wizard"],"Prendi il controllo di una creatura.","1 azione","18 m","1 ora",{concentration:true}),
  s("Terremoto",8,"Invocazione",["cleric","druid","sorcerer"],"Scuoti un'enorme area causando crepacci e crolli.","1 azione","150 m","1 minuto",{concentration:true}),
  s("Parola del Potere Stordire",8,"Ammaliamento",["bard","sorcerer","warlock","wizard"],"Stordisce una creatura con 150 PF o meno.","1 azione","18 m"),
  s("Desiderio",9,"Evocazione",["sorcerer","wizard"],"Alterazione della realtà e replica di incantesimi inferiori.","1 azione","Personale"),
  s("Guarigione di Massa",9,"Invocazione",["cleric"],"Distribuisci 700 PF tra creature visibili.","1 azione","18 m"),
  s("Parola del Potere Uccidere",9,"Ammaliamento",["bard","sorcerer","warlock","wizard"],"Una creatura con 100 PF o meno muore.","1 azione","18 m"),
  s("Vera Resurrezione",9,"Necromanzia",["cleric","druid"],"Riporta in vita una creatura morta da non oltre 200 anni.","1 ora","Contatto"),
  // Ulteriori incantesimi PHB 2014: il catalogo copre le liste delle classi fino al 9° livello.
  s("Amici",0,"Ammaliamento",["bard","sorcerer","warlock","wizard"],"Ottieni vantaggio alle prove di CAR contro una creatura non ostile; al termine capisce di essere stata influenzata."),
  s("Resistenza",0,"Abiurazione",["cleric","druid"],"Una creatura aggiunge 1d4 al prossimo tiro salvezza.","1 azione","Contatto","1 minuto",{concentration:true}),
  s("Riparare",0,"Trasmutazione",["bard","cleric","druid","sorcerer","wizard"],"Ripari una singola rottura o strappo in un oggetto."),
  s("Prestidigitazione",0,"Trasmutazione",["bard","sorcerer","warlock","wizard"],"Produci piccoli effetti magici innocui e sensoriali."),
  s("Randello Incantato",0,"Trasmutazione",["druid"],"Un bastone o randello diventa magico e usa il tuo modificatore da incantatore per colpire e i danni."),
  s("Druidismo",0,"Trasmutazione",["druid"],"Produci piccoli effetti naturali e sensoriali."),
  s("Artificio Druidico",0,"Trasmutazione",["druid"],"Crei un effetto naturale minore legato a piante, vento, acqua o animali."),
  s("Onda Tonante",1,"Invocazione",["bard","druid","sorcerer","wizard"],"Un'onda sonora infligge 2d8 tuono e spinge le creature; TS COS dimezza.","1 azione","Personale"),
  s("Intrappolare",1,"Invocazione",["druid","ranger"],"Erbacce e rovi trattengono le creature in un'area; TS FOR nega.","1 azione","27 m","1 minuto",{concentration:true}),
  s("Fuoco Fatato",1,"Invocazione",["bard","druid"],"Le creature e gli oggetti brillano e gli attacchi contro di loro hanno vantaggio; TS DES nega.","1 azione","18 m","1 minuto",{concentration:true}),
  s("Bacche Benefiche",1,"Trasmutazione",["druid","ranger"],"Crei dieci bacche; ciascuna ristora 1 PF e nutre per un giorno."),
  s("Parlare con gli Animali",1,"Divinazione",["bard","druid","ranger"],"Comprendi e puoi comunicare verbalmente con le bestie.","1 azione","Personale","10 minuti",{ritual:true}),
  s("Scudo della Fede",1,"Abiurazione",["cleric","paladin"],"Il bersaglio ottiene +2 alla CA.","1 azione bonus","18 m","10 minuti",{concentration:true}),
  s("Passo Lungo",1,"Trasmutazione",["bard","druid","ranger","sorcerer","wizard"],"La velocità del bersaglio aumenta di 3 m.","1 azione","Contatto","1 ora"),
  s("Identificare",1,"Divinazione",["bard","wizard"],"Scopri le proprietà magiche di una creatura, oggetto o incantesimo.","1 minuto","Contatto","Istantanea",{ritual:true}),
  s("Comprendere Linguaggi",1,"Divinazione",["bard","sorcerer","warlock","wizard"],"Comprendi il significato letterale di ogni lingua parlata o scritta.","1 azione","Personale","1 ora",{ritual:true}),
  s("Charme su Persone",1,"Ammaliamento",["bard","druid","sorcerer","warlock","wizard"],"Una creatura umanoide affascinata ti considera un conoscente amichevole; TS SAG nega.","1 azione","9 m","1 ora"),
  s("Oscurità",2,"Invocazione",["sorcerer","warlock","wizard"],"Crei un'area di oscurità magica che blocca la scurovisione.","1 azione","18 m","10 minuti",{concentration:true}),
  s("Pelle Coriacea",2,"Trasmutazione",["druid","ranger"],"La CA del bersaglio diventa 16 se inferiore.","1 azione","Contatto","1 ora",{concentration:true}),
  s("Individuazione dei Pensieri",2,"Divinazione",["bard","sorcerer","wizard"],"Leggi pensieri superficiali e sondi la mente di una creatura; TS SAG nega.","1 azione","Personale","1 minuto",{concentration:true}),
  s("Luna di Luce",2,"Evocazione",["druid"],"Un raggio di luce lunare infligge 2d10 radianti e può essere spostato ogni turno.","1 azione","36 m","1 minuto",{concentration:true}),
  s("Ragnatela",2,"Evocazione",["sorcerer","wizard"],"Una massa di ragnatele trattiene le creature; TS DES nega.","1 azione","18 m","1 ora",{concentration:true}),
  s("Potenziare Abilità",2,"Trasmutazione",["bard","cleric","druid","sorcerer"],"Concedi vantaggio alle prove di una caratteristica e PF temporanei.","1 azione","Contatto","1 ora",{concentration:true}),
  s("Evoca Animali",3,"Evocazione",["druid","ranger"],"Evoca spiriti bestiali che assumono forme di animali e combattono per te.","1 azione","18 m","1 ora",{concentration:true}),
  s("Fulmine Evocato",3,"Invocazione",["druid","sorcerer","wizard"],"Un fulmine colpisce una linea; TS DES dimezza il danno.","1 azione","Personale","1 minuto",{concentration:true}),
  s("Volare",3,"Trasmutazione",["sorcerer","warlock","wizard"],"Il bersaglio ottiene velocità di volare 18 m.","1 azione","Contatto","10 minuti",{concentration:true}),
  s("Schema Ipnotico",3,"Illusione",["bard","sorcerer","wizard"],"Ammalia e incapacitа le creature in un'area; TS SAG nega.","1 azione","36 m","1 minuto",{concentration:true}),
  s("Rianimare",3,"Necromanzia",["cleric","paladin"],"Riporti in vita una creatura morta da non più di un minuto.","1 azione","Contatto"),
  s("Miasma",4,"Necromanzia",["druid","sorcerer","wizard"],"Una creatura subisce 8d8 danni necrotici e TS COS dimezza."),
  s("Confusione",4,"Ammaliamento",["bard","druid","sorcerer","wizard"],"Le creature agiscono in modo imprevedibile; TS SAG nega.","1 azione","27 m","1 minuto",{concentration:true}),
  s("Scudo di Fuoco",4,"Invocazione",["wizard"],"Ottieni resistenza al freddo o al fuoco e danneggi chi ti colpisce in mischia.","1 azione","Personale","10 minuti"),
  s("Invisibilità Superiore",4,"Illusione",["bard","sorcerer","wizard"],"Il bersaglio resta invisibile anche mentre attacca o lancia incantesimi.","1 azione","Contatto","1 minuto",{concentration:true}),
  s("Evoca Elementale",5,"Evocazione",["druid","wizard"],"Evoca un elementale che obbedisce ai tuoi comandi.","1 minuto","27 m","1 ora",{concentration:true}),
  s("Ristorare Superiore",5,"Abiurazione",["bard","cleric","druid"],"Riduci esaurimento e termina charme, pietrificazione, maledizioni e altre condizioni."),
  s("Rianimare Morti",5,"Necromanzia",["bard","cleric","paladin"],"Riporta in vita una creatura morta da non oltre 10 giorni.","1 ora","Contatto"),
  s("Banchetto degli Eroi",6,"Evocazione",["cleric","druid"],"Un banchetto concede immunità a veleno e paura, vantaggio ai TS SAG e PF massimi aumentati.","10 minuti","9 m","24 ore"),
  s("Raggio Solare",6,"Evocazione",["druid","sorcerer","wizard"],"Un raggio acceca e infligge 6d8 radianti; TS COS dimezza.","1 azione","Personale","1 minuto",{concentration:true}),
  s("Vera Vista",6,"Divinazione",["bard","sorcerer","warlock","wizard"],"Il bersaglio vede nell'oscurità, attraverso illusioni e nel Piano Etereo.","1 azione","Contatto","1 ora"),
  s("Catena di Fulmini",6,"Invocazione",["sorcerer","wizard"],"Un fulmine colpisce un bersaglio e fino a tre creature aggiuntive; TS DES dimezza."),
  s("Resurrezione",7,"Necromanzia",["bard","cleric"],"Riporta in vita una creatura morta da non oltre un secolo."),
  s("Campo Antimagia",8,"Abiurazione",["cleric","wizard"],"Una sfera sopprime la magia e gli effetti magici.","1 azione","Personale","1 ora",{concentration:true}),
  s("Controllare il Tempo",8,"Trasmutazione",["cleric","druid","wizard"],"Modifichi gradualmente le condizioni atmosferiche in un'area.","10 minuti","Personale","8 ore",{concentration:true}),
  s("Debilitazione Mentale",8,"Incantamento",["bard","wizard"],"Riduci INT e CAR del bersaglio e ne impedisci il lancio di incantesimi; TS INT nega."),
  s("Preveggenza",9,"Divinazione",["bard","druid","warlock","wizard"],"Il bersaglio ottiene vantaggio a prove e TS, mentre gli attacchi contro di lui hanno svantaggio.","1 minuto","Contatto","8 ore"),
  s("Tempesta di Vendetta",9,"Evocazione",["druid"],"Una tempesta crea fulmini, pioggia e vento devastanti in un'area.","1 azione","Personale","1 minuto",{concentration:true}),
  // Incantesimi aggiuntivi del Manuale del Giocatore 2014, per completare le liste per classe.
  s("Amicizia",0,"Ammaliamento",["bard","sorcerer","warlock","wizard"],"Ottieni vantaggio alle prove di Carisma contro una creatura non ostile; poi comprende di essere stata influenzata."),
  s("Spruzzo Acido",0,"Invocazione",["sorcerer","wizard"],"Spruzzi acido contro una o due creature vicine; TS DES nega."),
  s("Scossa Gelida",0,"Invocazione",["sorcerer","wizard"],"Un raggio di freddo infligge danni e impedisce le reazioni fino al tuo prossimo turno."),
  s("Lama Tonante",0,"Invocazione",["sorcerer","warlock","wizard"],"Un attacco in mischia infligge danni sonori aggiuntivi se il bersaglio si muove."),
  s("Messaggio",0,"Trasmutazione",["bard","sorcerer","wizard"],"Sussurri un messaggio a una creatura entro gittata e ricevi una risposta."),
  s("Raggio di Fuoco",0,"Invocazione",["sorcerer","wizard"],"Un raggio infuocato infligge 1d10 danni da fuoco."),
  s("Sacrificio",0,"Necromanzia",["warlock"],"Sottrai PF a una creatura consenziente per alimentare un effetto oscuro."),
  s("Spruzzo Velenoso",0,"Invocazione",["druid","sorcerer","warlock","wizard"],"Una creatura deve superare un TS COS o subire danni da veleno."),
  s("Tocco Gelido",0,"Necromanzia",["sorcerer","warlock","wizard"],"Un teschio spettrale infligge danni necrotici e impedisce la guarigione."),
  s("Bardo",1,"Ammaliamento",["bard"],"Una creatura aggiunge 1d4 a una prova o a un tiro salvezza una volta prima della fine dell'incantesimo.","1 azione bonus","18 m","Concentrazione, 1 minuto",{concentration:true}),
  s("Comando",1,"Ammaliamento",["bard","cleric","paladin"],"Dai un comando di una parola a una creatura; TS SAG nega."),
  s("Creare o Distruggere Acqua",1,"Trasmutazione",["cleric","druid"],"Crei o distruggi acqua in un contenitore o in un cubo d'area."),
  s("Duello Forzato",1,"Ammaliamento",["paladin"],"Costringi una creatura a concentrarsi su di te; TS SAG nega.","1 azione bonus","9 m","1 minuto",{concentration:true}),
  s("Eroismo",1,"Ammaliamento",["bard","paladin"],"Una creatura è immune alla paura e ottiene PF temporanei ogni turno.","1 azione","Contatto","1 minuto",{concentration:true}),
  s("Individuazione del Bene e del Male",1,"Divinazione",["cleric","paladin"],"Percepisci creature e luoghi celestiali, immondi o non morti.","1 azione","Personale","10 minuti",{concentration:true}),
  s("Parola Radiosa",1,"Evocazione",["cleric"],"Una creatura recupera PF e può terminare una condizione di charme o paura."),
  s("Ritirata Rapida",1,"Trasmutazione",["sorcerer","warlock","wizard"],"Puoi effettuare Disimpegno come azione bonus.","1 azione bonus","Personale","10 minuti",{concentration:true}),
  s("Trovare Famiglio",1,"Evocazione",["wizard"],"Ottieni un famiglio che obbedisce ai tuoi comandi e condivide i sensi.","1 ora","3 m","Istantanea",{ritual:true}),
  s("Vincolo del Guardiano",1,"Abiurazione",["paladin"],"Proteggi una creatura e condividi parte dei danni subiti.","1 azione","Contatto","1 ora"),
  s("Evoca Folletto",6,"Evocazione",["druid","warlock"],"Evoca una creatura fatata al tuo servizio.","1 minuto","27 m","1 ora",{concentration:true}),
  s("Gabbia di Forza",7,"Invocazione",["bard","warlock","wizard"],"Crei una prigione di forza invisibile che trattiene le creature.","1 azione","30 m","1 ora"),
  s("Miraggio",7,"Illusione",["bard","druid","wizard"],"Rendi un terreno fino a un chilometro un'illusione persistente.","10 minuti","Vista","10 giorni"),
  s("Parola Divina",7,"Evocazione",["cleric"],"Pronunci una parola che può stordire, accecare o uccidere creature vicine."),
  s("Forma Animale",8,"Trasmutazione",["druid"],"Trasformi una creatura consenziente in una bestia potente.","1 azione","9 m","8 ore",{concentration:true}),
  s("Imprigionamento",9,"Abiurazione",["warlock","wizard"],"Costringi una creatura a una prigionia magica duratura.","1 minuto","9 m","Finché dissolto"),
  s("Portale",9,"Evocazione",["cleric","sorcerer","wizard"],"Colleghi due punti del multiverso creando un portale permanente.","1 azione","18 m","Concentrazione, 1 minuto",{concentration:true}),
];

export const fullCasterSlots: number[][] = [
  [], [2], [3], [4,2], [4,3], [4,3,2], [4,3,3], [4,3,3,1], [4,3,3,2], [4,3,3,3,1],
  [4,3,3,3,2], [4,3,3,3,2,1], [4,3,3,3,2,1], [4,3,3,3,2,1,1], [4,3,3,3,2,1,1],
  [4,3,3,3,2,1,1,1], [4,3,3,3,2,1,1,1], [4,3,3,3,2,1,1,1,1], [4,3,3,3,3,1,1,1,1],
  [4,3,3,3,3,2,1,1,1], [4,3,3,3,3,2,2,1,1]
];

// Normal single-class progression for Paladin and Ranger (2014 rules).
const halfCasterSlots: number[][] = [
  [], [], [2], [3], [3], [4,2], [4,2], [4,3], [4,3], [4,3,2], [4,3,2],
  [4,3,3], [4,3,3], [4,3,3,1], [4,3,3,1], [4,3,3,2], [4,3,3,2],
  [4,3,3,3,1], [4,3,3,3,1], [4,3,3,3,2], [4,3,3,3,2],
];

// Normal single-class progression for Eldritch Knight and Arcane Trickster.
const thirdCasterSlots: number[][] = [
  [], [], [], [2], [3], [3], [3], [4,2], [4,2], [4,2], [4,3], [4,3],
  [4,3], [4,3,2], [4,3,2], [4,3,2], [4,3,3], [4,3,3], [4,3,3],
  [4,3,3,1], [4,3,3,1],
];

export function slotsFor(classKey: string, level: number, subclass = ""): number[] {
  const type = casterTypeFor(classKey,subclass);
  if (type === "none") return [];
  if (!hasSpellcastingFor(classKey, level, subclass)) return [];
  if (type === "pact") {
    const slotLevel = level < 3 ? 1 : level < 5 ? 2 : level < 7 ? 3 : level < 9 ? 4 : 5;
    const count = level === 1 ? 1 : level < 11 ? 2 : level < 17 ? 3 : 4;
    return Array.from({length: slotLevel}, (_, i) => i === slotLevel - 1 ? count : 0);
  }
  if (type === "full") return fullCasterSlots[Math.max(0, level)] || [];
  if (type === "half") return halfCasterSlots[Math.max(0, level)] || [];
  if (type === "third") return thirdCasterSlots[Math.max(0, level)] || [];
  const casterLevel = Math.ceil(level / 2);
  return fullCasterSlots[Math.max(0, casterLevel)] || [];
}

export function multiclassSlots(primaryKey: string, primaryLevel: number, secondaryKey = "", secondaryLevel = 0, primarySubclass = "", secondarySubclass = ""): { standard: number[]; pact: number[] } {
  const entries = [{key:primaryKey,level:primaryLevel,subclass:primarySubclass}, ...(secondaryKey && secondaryLevel > 0 ? [{key:secondaryKey,level:secondaryLevel,subclass:secondarySubclass}] : [])];
  const pactEntry = entries.find(entry => casterTypeFor(entry.key,entry.subclass) === "pact");
  // Pact Magic is not the Spellcasting feature (PHB 2014, p. 164): a Warlock
  // never counts towards the combined multiclass table.
  const activeEntries = entries.filter(entry =>
    casterTypeFor(entry.key, entry.subclass) !== "pact" &&
    hasSpellcastingFor(entry.key, entry.level, entry.subclass));
  // A single Spellcasting source keeps its own class table. The combined
  // table is reserved for characters with multiple active Spellcasting sources.
  if (activeEntries.length <= 1) {
    const only = activeEntries[0];
    return {
      standard: only && casterTypeFor(only.key, only.subclass) !== "pact"
        ? slotsFor(only.key, only.level, only.subclass)
        : [],
      pact: pactEntry ? slotsFor(pactEntry.key, pactEntry.level, pactEntry.subclass) : [],
    };
  }
  let casterLevel = 0;
  for (const {key,level,subclass} of entries) {
    const type = casterTypeFor(key,subclass);
    if (!hasSpellcastingFor(key, level, subclass)) continue;
    if (type === "full") casterLevel += level;
    if (type === "artificer") casterLevel += Math.ceil(level / 2);
    if (type === "half") casterLevel += Math.floor(level / 2);
    if (type === "third") casterLevel += Math.floor(level / 3);
  }
  return {
    standard: casterLevel > 0 ? (fullCasterSlots[casterLevel] || []) : [],
    pact: pactEntry ? slotsFor(pactEntry.key, pactEntry.level, pactEntry.subclass) : [],
  };
}
