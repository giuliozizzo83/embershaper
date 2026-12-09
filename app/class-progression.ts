import { casterTypeFor, slotsFor } from "./data";
import { scaledValue } from "./progression-engine";

export type ClassProgressionEntry = {
  key: string;
  level: number;
  subclass: string;
};
export type ClassProgressionMetric = {
  label: string;
  value: string;
  detail: string;
};

export const proficiencyBonusForLevel = (totalLevel: number) =>
  2 + Math.floor((Math.max(1, totalLevel) - 1) / 4);

export const attacksPerActionFor = (entries: ClassProgressionEntry[]) => {
  let attacks = 1;
  for (const entry of entries) {
    if (entry.key === "fighter" && entry.level >= 5)
      attacks = Math.max(
        attacks,
        scaledValue(
          entry.level,
          [
            { level: 11, value: 3 },
            { level: 20, value: 4 },
          ],
          2,
        ),
      );
    if (
      ["barbarian", "monk", "paladin", "ranger"].includes(entry.key) &&
      entry.level >= 5
    )
      attacks = Math.max(attacks, 2);
    if (
      entry.key === "bard" &&
      entry.level >= 6 &&
      ["Collegio del Valore", "Collegio delle Spade"].includes(entry.subclass)
    )
      attacks = Math.max(attacks, 2);
    if (
      entry.key === "artificer" &&
      entry.level >= 5 &&
      ["Armaiolo", "Fabbro da Battaglia"].includes(entry.subclass)
    )
      attacks = Math.max(attacks, 2);
    if (
      entry.key === "wizard" &&
      entry.level >= 6 &&
      entry.subclass === "Cantore della Lama"
    )
      attacks = Math.max(attacks, 2);
  }
  return attacks;
};

const metric = (
  label: string,
  value: string,
  detail: string,
): ClassProgressionMetric => ({ label, value, detail });
const die = (
  level: number,
  steps: { level: number; value: string }[],
  fallback: string,
) => scaledValue(level, steps, fallback);

export function classProgressionMetrics(
  entry: ClassProgressionEntry,
): ClassProgressionMetric[] {
  const { key, level, subclass } = entry;
  if (key === "artificer") {
    const known = scaledValue(
      level,
      [
        { level: 6, value: 6 },
        { level: 10, value: 8 },
        { level: 14, value: 10 },
        { level: 18, value: 12 },
      ],
      4,
    );
    const active = scaledValue(
      level,
      [
        { level: 6, value: 3 },
        { level: 10, value: 4 },
        { level: 14, value: 5 },
        { level: 18, value: 6 },
      ],
      2,
    );
    const attunement = scaledValue(
      level,
      [
        { level: 10, value: 4 },
        { level: 14, value: 5 },
        { level: 18, value: 6 },
      ],
      3,
    );
    return [
      metric(
        "Infusioni",
        level >= 2 ? `${known} conosciute · ${active} attive` : "dal livello 2",
        "Numero aggiornato automaticamente con il livello.",
      ),
      metric(
        "Sintonizzazione",
        `${attunement} oggetti`,
        "Limite massimo di oggetti magici sintonizzati.",
      ),
    ];
  }
  if (key === "barbarian")
    return [
      metric(
        "Ira",
        `${
          scaledValue(
            level,
            [
              { level: 3, value: 3 },
              { level: 6, value: 4 },
              { level: 12, value: 5 },
              { level: 17, value: 6 },
              { level: 20, value: 99 },
            ],
            2,
          ) >= 99
            ? "illimitata"
            : scaledValue(
                level,
                [
                  { level: 3, value: 3 },
                  { level: 6, value: 4 },
                  { level: 12, value: 5 },
                  { level: 17, value: 6 },
                ],
                2,
              )
        } · +${scaledValue(
          level,
          [
            { level: 9, value: 3 },
            { level: 16, value: 4 },
          ],
          2,
        )} danni`,
        "Usi per riposo lungo e bonus ai danni con Forza.",
      ),
      metric(
        "Critico Brutale",
        level >= 9
          ? `+${scaledValue(
              level,
              [
                { level: 13, value: 2 },
                { level: 17, value: 3 },
              ],
              1,
            )} dado arma`
          : "dal livello 9",
        "Dadi aggiuntivi su un critico in mischia.",
      ),
    ];
  if (key === "bard")
    return [
      metric(
        "Ispirazione Bardica",
        die(
          level,
          [
            { level: 5, value: "d8" },
            { level: 10, value: "d10" },
            { level: 15, value: "d12" },
          ],
          "d6",
        ),
        level >= 5
          ? "Recupero con riposo breve o lungo."
          : "Recupero con riposo lungo.",
      ),
      metric(
        "Canto di Riposo",
        die(
          level,
          [
            { level: 9, value: "d8" },
            { level: 13, value: "d10" },
            { level: 17, value: "d12" },
          ],
          "d6",
        ),
        "Cura aggiuntiva durante un riposo breve.",
      ),
    ];
  if (key === "cleric") {
    const destroy =
      level < 5
        ? "—"
        : scaledValue(
            level,
            [
              { level: 8, value: "GS 1" },
              { level: 11, value: "GS 2" },
              { level: 14, value: "GS 3" },
              { level: 17, value: "GS 4" },
            ],
            "GS 1/2",
          );
    return [
      metric(
        "Incanalare Divinità",
        level >= 2
          ? `${scaledValue(
              level,
              [
                { level: 6, value: 2 },
                { level: 18, value: 3 },
              ],
              1,
            )} usi`
          : "dal livello 2",
        "Recupero con riposo breve o lungo.",
      ),
      metric(
        "Distruggere Non Morti",
        destroy,
        "Soglia massima delle creature distrutte da Scacciare Non Morti.",
      ),
    ];
  }
  if (key === "druid") {
    const limit =
      level < 2
        ? "—"
        : scaledValue(
            level,
            [
              { level: 4, value: "GS 1/2 · nuoto" },
              { level: 8, value: "GS 1 · volo" },
            ],
            "GS 1/4 · niente nuoto/volo",
          );
    return [
      metric(
        "Forma Selvatica",
        level >= 20 ? "illimitata" : level >= 2 ? "2 usi" : "dal livello 2",
        "Recupero con riposo breve o lungo.",
      ),
      metric(
        "Limite forma",
        limit,
        subclass === "Circolo della Luna"
          ? "Il Circolo della Luna applica limiti superiori nella scheda creature."
          : "GS massimo e movimenti consentiti dalla classe base.",
      ),
    ];
  }
  if (key === "fighter")
    return [
      metric(
        "Attacchi per azione",
        String(
          level >= 5
            ? scaledValue(
                level,
                [
                  { level: 11, value: 3 },
                  { level: 20, value: 4 },
                ],
                2,
              )
            : 1,
        ),
        "Progressione esclusiva del Guerriero.",
      ),
      metric(
        "Azione Impetuosa",
        level >= 2
          ? `${scaledValue(level, [{ level: 17, value: 2 }], 1)} usi`
          : "dal livello 2",
        "Recupero con riposo breve o lungo.",
      ),
      metric(
        "Indomito",
        level >= 9
          ? `${scaledValue(
              level,
              [
                { level: 13, value: 2 },
                { level: 17, value: 3 },
              ],
              1,
            )} usi`
          : "dal livello 9",
        "Recupero con riposo lungo.",
      ),
    ];
  if (key === "monk")
    return [
      metric(
        "Arti Marziali",
        die(
          level,
          [
            { level: 5, value: "1d6" },
            { level: 11, value: "1d8" },
            { level: 17, value: "1d10" },
          ],
          "1d4",
        ),
        "Dado dei colpi senz’armi e delle armi da monaco.",
      ),
      metric(
        "Ki",
        level >= 2 ? `${level} punti` : "dal livello 2",
        "Recupero con riposo breve o lungo.",
      ),
      metric(
        "Movimento",
        level >= 2
          ? `+${String(
              scaledValue(
                level,
                [
                  { level: 6, value: 4.5 },
                  { level: 10, value: 6 },
                  { level: 14, value: 7.5 },
                  { level: 18, value: 9 },
                ],
                3,
              ),
            ).replace(".", ",")} m`
          : "—",
        "Senza armatura e scudo.",
      ),
    ];
  if (key === "paladin")
    return [
      metric(
        "Imposizione delle Mani",
        `${level * 5} PF`,
        "Riserva recuperata con un riposo lungo.",
      ),
      metric(
        "Punizione Divina",
        level >= 2 ? "+2d8 base" : "dal livello 2",
        "+1d8 per ogni livello dello slot oltre il 1°, fino al limite previsto.",
      ),
      metric(
        "Raggio delle auree",
        level >= 18 ? "9 m" : level >= 6 ? "3 m" : "—",
        "Aura di Protezione e altre auree di classe.",
      ),
    ];
  if (key === "ranger")
    return [
      metric(
        "Nemici Prescelti",
        String(
          scaledValue(
            level,
            [
              { level: 6, value: 2 },
              { level: 14, value: 3 },
            ],
            1,
          ),
        ),
        "Categorie scelte con lingue associate quando disponibili.",
      ),
      metric(
        "Terreni Prescelti",
        String(
          scaledValue(
            level,
            [
              { level: 6, value: 2 },
              { level: 10, value: 3 },
            ],
            1,
          ),
        ),
        "Progressione di Esploratore Nato.",
      ),
      metric(
        "Incantesimi",
        casterTypeFor(key, subclass) === "none"
          ? "—"
          : `${slotsFor(key, level, subclass).reduce((max, count, index) => (count ? index + 1 : max), 0)}° livello max`,
        "La selezione degli incantesimi conosciuti è verificata separatamente.",
      ),
    ];
  if (key === "rogue")
    return [
      metric(
        "Attacco Furtivo",
        `${Math.ceil(level / 2)}d6`,
        "Una volta per turno quando sono soddisfatti i requisiti.",
      ),
      metric(
        "Maestria",
        `${level >= 6 ? 4 : 2} scelte`,
        "Competenze o arnesi da scasso con bonus raddoppiato.",
      ),
    ];
  if (key === "sorcerer")
    return [
      metric(
        "Punti Stregoneria",
        level >= 2 ? String(level) : "dal livello 2",
        "Recupero con riposo lungo.",
      ),
      metric(
        "Metamagia",
        level >= 3
          ? `${scaledValue(
              level,
              [
                { level: 10, value: 3 },
                { level: 17, value: 4 },
              ],
              2,
            )} opzioni`
          : "dal livello 3",
        "Numero di opzioni conosciute.",
      ),
    ];
  if (key === "warlock") {
    const pact = slotsFor(key, level, subclass);
    const count = Math.max(0, ...pact);
    const slotLevel = pact.reduce(
      (max, value, index) => (value ? index + 1 : max),
      0,
    );
    return [
      metric(
        "Magia del Patto",
        `${count} slot di ${slotLevel}°`,
        "Gli slot si recuperano con un riposo breve o lungo.",
      ),
      metric(
        "Suppliche Occulte",
        level >= 2
          ? `${scaledValue(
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
            )} conosciute`
          : "dal livello 2",
        "Numero aggiornato automaticamente con il livello.",
      ),
      metric(
        "Arcanum Mistico",
        level >= 17
          ? "6°–9°"
          : level >= 15
            ? "6°–8°"
            : level >= 13
              ? "6°–7°"
              : level >= 11
                ? "6°"
                : "dal livello 11",
        "Un uso per livello di Arcanum con riposo lungo.",
      ),
    ];
  }
  if (key === "wizard")
    return [
      metric(
        "Recupero Arcano",
        `${Math.ceil(level / 2)} livelli di slot`,
        "Una volta al giorno al termine di un riposo breve.",
      ),
      metric(
        "Libro degli incantesimi",
        `${6 + Math.max(0, level - 1) * 2} incantesimi minimi`,
        "Sei al 1° livello, poi almeno due nuovi incantesimi per livello da Mago.",
      ),
    ];
  return [];
}
