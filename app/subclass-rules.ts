import { scaledValue } from "./progression-engine";

export type SubclassRuleEntry = {
  key: string;
  level: number;
  subclass: string;
};
export type SubclassSpellGrant = {
  name: string;
  level: number;
  source: string;
};
export type SubclassRuleSummary = {
  category:
    "Incantesimi" | "Risorsa" | "Competenza" | "Difesa" | "Attacco" | "Scaling";
  label: string;
  value: string;
  detail: string;
};

const spells = (
  source: string,
  values: Array<[number, string[]]>,
): SubclassSpellGrant[] =>
  values.flatMap(([level, names]) =>
    names.map((name) => ({ name, level, source })),
  );

// Incantesimi concessi dalla sottoclasse: non consumano il limite di preparati/conosciuti.
// I nomi seguono la localizzazione italiana usata dal catalogo della scheda.
const subclassSpells: Record<string, SubclassSpellGrant[]> = {
  "Mistificatore Arcano": spells("Mistificatore Arcano", [
    [3, ["Mano Magica"]],
  ]),
  Alchimista: spells("Alchimista", [
    [3, ["Parola Guaritrice", "Raggio di Malattia"]],
    [5, ["Sfera Infuocata", "Freccia Acida di Melf"]],
    [9, ["Forma Gassosa", "Parola Guaritrice di Massa"]],
    [13, ["Piaga", "Interdizione alla Morte"]],
    [17, ["Nube Mortale", "Rianimare Morti"]],
  ]),
  Armaiolo: spells("Armaiolo", [
    [3, ["Dardo Incantato", "Onda Tonante"]],
    [5, ["Immagine Speculare", "Frantumare"]],
    [9, ["Schema Ipnotico", "Fulmine"]],
    [13, ["Scudo di Fuoco", "Invisibilità Superiore"]],
    [17, ["Passapareti", "Muro di Forza"]],
  ]),
  Artigliere: spells("Artigliere", [
    [3, ["Scudo", "Onda Tonante"]],
    [5, ["Raggio Rovente", "Frantumare"]],
    [9, ["Palla di Fuoco", "Muro di Vento"]],
    [13, ["Tempesta di Ghiaccio", "Muro di Fuoco"]],
    [17, ["Cono di Freddo", "Muro di Forza"]],
  ]),
  "Fabbro da Battaglia": spells("Fabbro da Battaglia", [
    [3, ["Eroismo", "Punizione Incandescente"]],
    [5, ["Punizione Marchiante", "Vincolo di Interdizione"]],
    [9, ["Aura di Vitalità", "Evoca Raffica"]],
    [13, ["Aura di Purezza", "Scudo di Fuoco"]],
    [17, ["Punizione Esiliante", "Cura Ferite di Massa"]],
  ]),
  "Dominio della Conoscenza": spells("Dominio della Conoscenza", [
    [1, ["Comando", "Identificare"]],
    [3, ["Presagio", "Suggestione"]],
    [5, ["Anti-Individuazione", "Parlare con i Morti"]],
    [7, ["Occhio Arcano", "Confusione"]],
    [9, ["Conoscenza delle Leggende", "Scrutare"]],
  ]),
  "Dominio della Vita": spells("Dominio della Vita", [
    [1, ["Benedizione", "Cura Ferite"]],
    [3, ["Ristorare Inferiore", "Arma Spirituale"]],
    [5, ["Faro di Speranza", "Rinascita"]],
    [7, ["Interdizione alla Morte", "Guardiano della Fede"]],
    [9, ["Cura Ferite di Massa", "Rianimare Morti"]],
  ]),
  "Dominio della Luce": spells("Dominio della Luce", [
    [1, ["Mani Brucianti", "Luminescenza"]],
    [3, ["Sfera Infuocata", "Raggio Rovente"]],
    [5, ["Luce Diurna", "Palla di Fuoco"]],
    [7, ["Guardiano della Fede", "Muro di Fuoco"]],
    [9, ["Colpo Infuocato", "Scrutare"]],
  ]),
  "Dominio della Natura": spells("Dominio della Natura", [
    [1, ["Amicizia con gli Animali", "Parlare con gli Animali"]],
    [3, ["Pelle Coriacea", "Crescita di Spine"]],
    [5, ["Crescita Vegetale", "Muro di Vento"]],
    [7, ["Dominare Bestie", "Rampicante Afferrante"]],
    [9, ["Piaga degli Insetti", "Camminare sugli Alberi"]],
  ]),
  "Dominio della Tempesta": spells("Dominio della Tempesta", [
    [1, ["Nube di Nebbia", "Onda Tonante"]],
    [3, ["Folata di Vento", "Frantumare"]],
    [5, ["Invocare il Fulmine", "Tempesta di Nevischio"]],
    [7, ["Controllare Acqua", "Tempesta di Ghiaccio"]],
    [9, ["Onda Distruttiva", "Piaga degli Insetti"]],
  ]),
  "Dominio dell'Inganno": spells("Dominio dell'Inganno", [
    [1, ["Charme su Persone", "Camuffare Se Stesso"]],
    [3, ["Immagine Speculare", "Passare Senza Tracce"]],
    [5, ["Intermittenza", "Dissolvi Magie"]],
    [7, ["Porta Dimensionale", "Metamorfosi"]],
    [9, ["Dominare Persone", "Modificare Memoria"]],
  ]),
  "Dominio della Guerra": spells("Dominio della Guerra", [
    [1, ["Favore Divino", "Scudo della Fede"]],
    [3, ["Arma Magica", "Arma Spirituale"]],
    [5, ["Manto del Crociato", "Spiriti Guardiani"]],
    [7, ["Libertà di Movimento", "Pelle di Pietra"]],
    [9, ["Colpo Infuocato", "Blocca Mostri"]],
  ]),
  "Dominio della Morte": spells("Dominio della Morte", [
    [1, ["Falso Vita", "Raggio di Malattia"]],
    [3, ["Cecità/Sordità", "Raggio di Indebolimento"]],
    [5, ["Animare Morti", "Tocco del Vampiro"]],
    [7, ["Piaga", "Interdizione alla Morte"]],
    [9, ["Nube Mortale", "Guscio Anti-Vita"]],
  ]),
  "Dominio Arcano": spells("Dominio Arcano", [
    [1, ["Individuazione del Magico", "Dardo Incantato"]],
    [3, ["Arma Magica", "Aura Magica di Nystul"]],
    [5, ["Dissolvi Magie", "Cerchio Magico"]],
    [7, ["Occhio Arcano", "Scrigno Segreto di Leomund"]],
    [9, ["Legame Planare", "Cerchio di Teletrasporto"]],
  ]),
  "Dominio della Forgia": spells("Dominio della Forgia", [
    [1, ["Identificare", "Punizione Incandescente"]],
    [3, ["Arma Magica", "Riscaldare il Metallo"]],
    [5, ["Protezione dall'Energia", "Arma Elementale"]],
    [7, ["Fabbricare", "Muro di Fuoco"]],
    [9, ["Animare Oggetti", "Creazione"]],
  ]),
  "Dominio della Tomba": spells("Dominio della Tomba", [
    [1, ["Anatema", "Falso Vita"]],
    [3, ["Tocco Gentile", "Raggio di Indebolimento"]],
    [5, ["Rinascita", "Tocco del Vampiro"]],
    [7, ["Piaga", "Interdizione alla Morte"]],
    [9, ["Guscio Anti-Vita", "Rianimare Morti"]],
  ]),
  "Dominio dell'Ordine": spells("Dominio dell'Ordine", [
    [1, ["Comando", "Eroismo"]],
    [3, ["Blocca Persone", "Zona di Verità"]],
    [5, ["Parola Guaritrice di Massa", "Lentezza"]],
    [7, ["Compulsione", "Localizza Creatura"]],
    [9, ["Comunione", "Dominare Persone"]],
  ]),
  "Dominio della Pace": spells("Dominio della Pace", [
    [1, ["Eroismo", "Santuario"]],
    [3, ["Aiuto", "Vincolo di Interdizione"]],
    [5, ["Faro di Speranza", "Inviare"]],
    [7, ["Aura di Purezza", "Sfera Elastica di Otiluke"]],
    [9, ["Ristorare Superiore", "Legame Telepatico di Rary"]],
  ]),
  "Dominio del Crepuscolo": spells("Dominio del Crepuscolo", [
    [1, ["Luminescenza", "Sonno"]],
    [3, ["Raggio di Luna", "Vedere Invisibilità"]],
    [5, ["Aura di Vitalità", "Cerchio Magico"]],
    [7, ["Aura di Vita", "Invisibilità Superiore"]],
    [9, ["Fuorviare", "Cerchio di Potere"]],
  ]),
  "Giuramento di Devozione": spells("Giuramento di Devozione", [
    [3, ["Protezione dal Bene e dal Male", "Santuario"]],
    [5, ["Ristorare Inferiore", "Zona di Verità"]],
    [9, ["Faro di Speranza", "Dissolvi Magie"]],
    [13, ["Libertà di Movimento", "Guardiano della Fede"]],
    [17, ["Comunione", "Colpo Infuocato"]],
  ]),
  "Giuramento degli Antichi": spells("Giuramento degli Antichi", [
    [3, ["Colpo Intrappolante", "Parlare con gli Animali"]],
    [5, ["Passo Velato", "Raggio di Luna"]],
    [9, ["Crescita Vegetale", "Protezione dall'Energia"]],
    [13, ["Tempesta di Ghiaccio", "Pelle di Pietra"]],
    [17, ["Comunione con la Natura", "Camminare sugli Alberi"]],
  ]),
  "Giuramento di Vendetta": spells("Giuramento di Vendetta", [
    [3, ["Anatema", "Marchio del Cacciatore"]],
    [5, ["Blocca Persone", "Passo Velato"]],
    [9, ["Velocità", "Protezione dall'Energia"]],
    [13, ["Esilio", "Porta Dimensionale"]],
    [17, ["Blocca Mostri", "Scrutare"]],
  ]),
  Spergiuro: spells("Spergiuro", [
    [3, ["Infliggi Ferite", "Rimprovero Infernale"]],
    [5, ["Corona di Follia", "Oscurità"]],
    [9, ["Animare Morti", "Scagliare Maledizione"]],
    [13, ["Piaga", "Confusione"]],
    [17, ["Contagio", "Dominare Persone"]],
  ]),
  "Giuramento della Corona": spells("Giuramento della Corona", [
    [3, ["Comando", "Duello Obbligato"]],
    [5, ["Vincolo di Interdizione", "Zona di Verità"]],
    [9, ["Aura di Vitalità", "Guardiani Spirituali"]],
    [13, ["Esilio", "Guardiano della Fede"]],
    [17, ["Cerchio di Potere", "Costrizione"]],
  ]),
  "Giuramento di Conquista": spells("Giuramento di Conquista", [
    [3, ["Armatura di Agathys", "Comando"]],
    [5, ["Arma Spirituale", "Blocca Persone"]],
    [9, ["Paura", "Scagliare Maledizione"]],
    [13, ["Dominare Bestie", "Pelle di Pietra"]],
    [17, ["Nube Mortale", "Dominare Persone"]],
  ]),
  "Giuramento di Redenzione": spells("Giuramento di Redenzione", [
    [3, ["Santuario", "Sonno"]],
    [5, ["Calmare Emozioni", "Blocca Persone"]],
    [9, ["Controincantesimo", "Schema Ipnotico"]],
    [13, ["Sfera Elastica di Otiluke", "Pelle di Pietra"]],
    [17, ["Blocca Mostri", "Muro di Forza"]],
  ]),
  "Giuramento di Gloria": spells("Giuramento di Gloria", [
    [3, ["Dardo Tracciante", "Eroismo"]],
    [5, ["Potenziamento delle Caratteristiche", "Arma Magica"]],
    [9, ["Velocità", "Protezione dall'Energia"]],
    [13, ["Compulsione", "Libertà di Movimento"]],
    [17, ["Comunione", "Colpo Infuocato"]],
  ]),
  "Giuramento degli Osservatori": spells("Giuramento degli Osservatori", [
    [3, ["Allarme", "Individuazione del Magico"]],
    [5, ["Raggio Lunare", "Vedere Invisibilità"]],
    [9, ["Controincantesimo", "Anti-Individuazione"]],
    [13, ["Aura di Purezza", "Esilio"]],
    [17, ["Blocca Mostri", "Scrutare"]],
  ]),
  "Cacciatore delle Tenebre": spells("Cacciatore delle Tenebre", [
    [3, ["Camuffare Se Stesso"]],
    [5, ["Trucco della Corda"]],
    [9, ["Paura"]],
    [13, ["Invisibilità Superiore"]],
    [17, ["Sembrare"]],
  ]),
  "Viandante dell'Orizzonte": spells("Viandante dell'Orizzonte", [
    [3, ["Protezione dal Bene e dal Male"]],
    [5, ["Passo Velato"]],
    [9, ["Velocità"]],
    [13, ["Esilio"]],
    [17, ["Cerchio di Teletrasporto"]],
  ]),
  "Sterminatore di Mostri": spells("Sterminatore di Mostri", [
    [3, ["Protezione dal Bene e dal Male"]],
    [5, ["Zona di Verità"]],
    [9, ["Cerchio Magico"]],
    [13, ["Esilio"]],
    [17, ["Blocca Mostri"]],
  ]),
  "Viandante Fatato": spells("Viandante Fatato", [
    [3, ["Charme su Persone"]],
    [5, ["Passo Velato"]],
    [9, ["Dissolvi Magie"]],
    [13, ["Porta Dimensionale"]],
    [17, ["Fuorviare"]],
  ]),
  "Custode dello Sciame": spells("Custode dello Sciame", [
    [3, ["Luminescenza", "Mano Magica"]],
    [5, ["Ragnatela"]],
    [9, ["Forma Gassosa"]],
    [13, ["Occhio Arcano"]],
    [17, ["Piaga degli Insetti"]],
  ]),
  "Mente Aberrante": spells("Mente Aberrante", [
    [1, ["Sussurri Dissonanti", "Braccia di Hadar"]],
    [3, ["Calmare Emozioni", "Individuazione dei Pensieri"]],
    [5, ["Fame di Hadar", "Inviare"]],
    [7, ["Tentacoli Neri di Evard", "Evoca Aberrazione"]],
    [9, ["Legame Telepatico di Rary", "Telecinesi"]],
  ]),
  "Anima Meccanica": spells("Anima Meccanica", [
    [1, ["Allarme", "Protezione dal Bene e dal Male"]],
    [3, ["Aiuto", "Ristorare Inferiore"]],
    [5, ["Dissolvi Magie", "Protezione dall'Energia"]],
    [7, ["Libertà di Movimento", "Evoca Costrutto"]],
    [9, ["Ristorare Superiore", "Muro di Forza"]],
  ]),
};

export function subclassSpellGrantsFor(
  entries: SubclassRuleEntry[],
): SubclassSpellGrant[] {
  const result = entries.flatMap((entry) =>
    (subclassSpells[entry.subclass] || []).filter(
      (spell) => spell.level <= entry.level,
    ),
  );
  return [...new Map(result.map((spell) => [spell.name, spell])).values()];
}

export function subclassResistancesFor(entries: SubclassRuleEntry[]): string[] {
  const result: string[] = [];
  const add = (value: string) => {
    if (!result.includes(value)) result.push(value);
  };
  for (const { level, subclass } of entries) {
    if (subclass === "Grande Antico" && level >= 10) add("psichico");
    if (subclass === "Scuola di Necromanzia" && level >= 10) add("necrotico");
    if (subclass === "Giuramento degli Antichi" && level >= 7)
      add("danni da incantesimi (aura)");
    if (subclass === "Dominio della Guerra" && level >= 17)
      add("contundente, perforante e tagliente da armi non magiche");
    if (subclass === "Dominio della Forgia" && level >= 6) add("fuoco");
    if (subclass === "Dominio della Forgia" && level >= 17)
      add("contundente, perforante e tagliente da attacchi non magici");
    if (subclass === "Stregoneria della Tempesta" && level >= 6) {
      add("fulmine");
      add("tuono");
    }
    if (subclass === "Cammino del Guerriero Totemico" && level >= 3)
      add("secondo il totem scelto durante l’Ira");
  }
  return result;
}

export function subclassInitiativeBonusFor(
  entries: SubclassRuleEntry[],
  modifiers: { int: number; wis: number; cha: number },
) {
  let bonus = 0;
  for (const { level, subclass } of entries) {
    if (subclass === "Cacciatore delle Tenebre" && level >= 3)
      bonus += modifiers.wis;
    if (subclass === "Spadaccino" && level >= 3) bonus += modifiers.cha;
    if (subclass === "Magia della Guerra" && level >= 2) bonus += modifiers.int;
    if (subclass === "Cronurgia" && level >= 2) bonus += modifiers.int;
  }
  return bonus;
}

export function subclassRuleSummariesFor(
  entries: SubclassRuleEntry[],
  proficiency: number,
): SubclassRuleSummary[] {
  const result: SubclassRuleSummary[] = [];
  const add = (item: SubclassRuleSummary) => result.push(item);
  for (const entry of entries) {
    const { level, subclass } = entry;
    if (!subclass) continue;
    const grants = (subclassSpells[subclass] || []).filter(
      (spell) => spell.level <= level,
    );
    if (grants.length)
      add({
        category: "Incantesimi",
        label: `Incantesimi di ${subclass}`,
        value: `${grants.length} sempre disponibili`,
        detail:
          "Non consumano il limite di incantesimi preparati o conosciuti.",
      });
    if (subclass === "Cavaliere Mistico" && level >= 3)
      add({
        category: "Incantesimi",
        label: "Incantesimi",
        value: `INT · ${scaledValue(
          level,
          [
            { level: 4, value: 4 },
            { level: 7, value: 5 },
            { level: 8, value: 6 },
            { level: 10, value: 7 },
            { level: 11, value: 8 },
            { level: 13, value: 9 },
            { level: 14, value: 10 },
            { level: 16, value: 11 },
            { level: 19, value: 12 },
            { level: 20, value: 13 },
          ],
          3,
        )} conosciuti`,
        detail:
          "Slot da terzo incantatore, lista del Mago e progressione dei trucchetti applicati.",
      });
    if (subclass === "Mistificatore Arcano" && level >= 3)
      add({
        category: "Incantesimi",
        label: "Incantesimi",
        value: `INT · ${scaledValue(
          level,
          [
            { level: 4, value: 4 },
            { level: 7, value: 5 },
            { level: 8, value: 6 },
            { level: 10, value: 7 },
            { level: 11, value: 8 },
            { level: 13, value: 9 },
            { level: 14, value: 10 },
            { level: 16, value: 11 },
            { level: 19, value: 12 },
            { level: 20, value: 13 },
          ],
          3,
        )} conosciuti`,
        detail:
          "Slot da terzo incantatore, lista del Mago e Mano Magica inclusa nei trucchetti.",
      });
    if (subclass === "Campione" && level >= 3)
      add({
        category: "Attacco",
        label: "Intervallo di critico",
        value: level >= 15 ? "18–20" : "19–20",
        detail: "Applicato al riepilogo degli attacchi con arma.",
      });
    if (subclass === "Maestro di Battaglia" && level >= 3)
      add({
        category: "Risorsa",
        label: "Dadi Superiorità",
        value: `${scaledValue(
          level,
          [
            { level: 7, value: 5 },
            { level: 15, value: 6 },
          ],
          4,
        )}${scaledValue(
          level,
          [
            { level: 10, value: "d10" },
            { level: 18, value: "d12" },
          ],
          "d8",
        )}`,
        detail:
          "Usi e dado scalano col livello; recupero con riposo breve o lungo.",
      });
    if (
      [
        "Collegio del Valore",
        "Collegio delle Spade",
        "Armaiolo",
        "Fabbro da Battaglia",
        "Cantore della Lama",
      ].includes(subclass) &&
      level >=
        (subclass.startsWith("Collegio") || subclass === "Cantore della Lama"
          ? 6
          : 5)
    )
      add({
        category: "Attacco",
        label: "Attacco Extra",
        value: "2 attacchi",
        detail:
          "Integrato nel calcolo globale e non cumulabile con altre fonti.",
      });
    if (
      [
        "Cacciatore delle Tenebre",
        "Spadaccino",
        "Magia della Guerra",
        "Cronurgia",
      ].includes(subclass)
    )
      add({
        category: "Scaling",
        label: "Iniziativa",
        value: "modificatore della caratteristica",
        detail:
          "Bonus calcolato automaticamente dalla caratteristica prevista dalla sottoclasse.",
      });
    if (subclass === "Discendenza Draconica")
      add({
        category: "Difesa",
        label: "Resilienza Draconica",
        value: `+${level} PF · CA 13 + DES`,
        detail:
          "PF e formula di Classe Armatura vengono ricalcolati automaticamente.",
      });
    if (subclass === "Guerriero Psionico" && level >= 3)
      add({
        category: "Risorsa",
        label: "Dadi di Energia Psionica",
        value: `${proficiency * 2}${scaledValue(
          level,
          [
            { level: 5, value: "d8" },
            { level: 11, value: "d10" },
            { level: 17, value: "d12" },
          ],
          "d6",
        )}`,
        detail:
          "Numero basato sul bonus di competenza; dado scalato col livello.",
      });
    if (subclass === "Lama dell'Anima" && level >= 3)
      add({
        category: "Risorsa",
        label: "Dadi di Energia Psionica",
        value: `${proficiency * 2}${scaledValue(
          level,
          [
            { level: 5, value: "d8" },
            { level: 11, value: "d10" },
            { level: 17, value: "d12" },
          ],
          "d6",
        )}`,
        detail:
          "Numero basato sul bonus di competenza; dado scalato col livello.",
      });
  }
  return result;
}
