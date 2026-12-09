export const CHARACTER_BACKUP_APP = "EmberShaper" as const;
export const CHARACTER_BACKUP_FORMAT_VERSION = 1 as const;
export const MAX_CHARACTER_BACKUP_BYTES = 5 * 1024 * 1024;

type JsonRecord = Record<string, unknown>;

export type CharacterBackup<TCharacter = unknown, TDraft = unknown> = {
  appName: typeof CHARACTER_BACKUP_APP;
  formatVersion: typeof CHARACTER_BACKUP_FORMAT_VERSION;
  exportedAt: string;
  characterId: string;
  character: {
    id: string;
    name: string;
    updatedAt: string;
    data: TCharacter;
    draft?: TDraft;
  };
};

export class CharacterBackupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CharacterBackupError";
  }
}

export type CharacterIdentity = { id: string; name: string };

const isRecord = (value: unknown): value is JsonRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasFiniteNumbers = (value: unknown[]) =>
  value.every((entry) => typeof entry === "number" && Number.isFinite(entry));

const requireString = (value: JsonRecord, key: string) => {
  if (typeof value[key] !== "string")
    throw new CharacterBackupError(`Il campo “${key}” manca o non è valido.`);
};

const requireNumber = (value: JsonRecord, key: string) => {
  if (typeof value[key] !== "number" || !Number.isFinite(value[key]))
    throw new CharacterBackupError(`Il campo “${key}” manca o non è valido.`);
};

const requireArray = (value: JsonRecord, key: string) => {
  if (!Array.isArray(value[key]))
    throw new CharacterBackupError(`Il campo “${key}” manca o non è valido.`);
};

const validateCharacterData = (value: unknown): JsonRecord => {
  if (!isRecord(value))
    throw new CharacterBackupError("I dati del personaggio non sono validi.");

  [
    "name",
    "player",
    "alignment",
    "speciesKey",
    "classKey",
    "subclass",
    "secondaryClassKey",
    "secondarySubclass",
    "background",
    "languages",
    "proficiencies",
    "notes",
  ].forEach((key) => requireString(value, key));

  [
    "level",
    "secondaryLevel",
    "hpBase",
    "currentHp",
    "tempHp",
  ].forEach((key) => requireNumber(value, key));

  [
    "hpRolls",
    "attacks",
    "prepared",
    "usedSlots",
    "usedPactSlots",
    "equipmentItems",
    "feats",
    "companions",
  ].forEach((key) => requireArray(value, key));

  for (const key of [
    "scores",
    "skillRanks",
    "classChoices",
    "usedClassResources",
    "temporaryEffects",
  ]) {
    if (!isRecord(value[key]))
      throw new CharacterBackupError(`Il campo “${key}” manca o non è valido.`);
  }

  const scores = value.scores as JsonRecord;
  for (const ability of ["str", "dex", "con", "int", "wis", "cha"]) {
    if (
      typeof scores[ability] !== "number" ||
      !Number.isFinite(scores[ability]) ||
      (scores[ability] as number) < 1 ||
      (scores[ability] as number) > 30
    )
      throw new CharacterBackupError(
        `Il punteggio di ${ability.toUpperCase()} non è valido.`,
      );
  }

  const level = value.level as number;
  const secondaryLevel = value.secondaryLevel as number;
  if (
    !Number.isInteger(level) ||
    !Number.isInteger(secondaryLevel) ||
    level < 1 ||
    secondaryLevel < 0 ||
    level + secondaryLevel > 20
  )
    throw new CharacterBackupError("I livelli del personaggio non sono validi.");

  if (!hasFiniteNumbers(value.hpRolls as unknown[]))
    throw new CharacterBackupError("I dadi vita del personaggio non sono validi.");
  if (
    !hasFiniteNumbers(value.usedSlots as unknown[]) ||
    !hasFiniteNumbers(value.usedPactSlots as unknown[])
  )
    throw new CharacterBackupError("Lo stato degli slot non è valido.");
  if (
    !(value.prepared as unknown[]).every((entry) => typeof entry === "string") ||
    !(value.feats as unknown[]).every((entry) => typeof entry === "string")
  )
    throw new CharacterBackupError("Incantesimi o talenti non sono validi.");

  if (
    !(value.equipmentItems as unknown[]).every(isRecord) ||
    !(value.attacks as unknown[]).every(isRecord) ||
    !(value.companions as unknown[]).every(isRecord)
  )
    throw new CharacterBackupError(
      "Equipaggiamento, attacchi o compagni contengono dati incompatibili.",
    );

  return value;
};

const validateCreationDraft = (value: unknown) => {
  if (value === undefined) return undefined;
  if (!isRecord(value))
    throw new CharacterBackupError("La bozza di creazione non è valida.");
  for (const key of ["step", "targetLevel", "equipmentIndex"])
    requireNumber(value, key);
  for (const key of ["hpRolls", "backgroundSkills", "languageChoices"])
    requireArray(value, key);
  if (!isRecord(value.asi))
    throw new CharacterBackupError("Le scelte di avanzamento della bozza non sono valide.");
  if (!hasFiniteNumbers(value.hpRolls as unknown[]))
    throw new CharacterBackupError("I punti ferita della bozza non sono validi.");
  if (
    !Number.isInteger(value.step) ||
    (value.step as number) < 0 ||
    (value.step as number) > 5 ||
    !Number.isInteger(value.targetLevel) ||
    (value.targetLevel as number) < 1 ||
    (value.targetLevel as number) > 20 ||
    !Number.isInteger(value.equipmentIndex) ||
    (value.equipmentIndex as number) < 0
  )
    throw new CharacterBackupError("La progressione della bozza non è valida.");
  if (
    !(value.backgroundSkills as unknown[]).every(
      (entry) => typeof entry === "string",
    ) ||
    !(value.languageChoices as unknown[]).every(
      (entry) => typeof entry === "string",
    )
  )
    throw new CharacterBackupError("Le scelte della bozza non sono valide.");
  if (
    value.abilityMethod !== undefined &&
    !["manual", "standard", "pointBuy"].includes(String(value.abilityMethod))
  )
    throw new CharacterBackupError("Il metodo delle caratteristiche non è valido.");
  if (value.equipmentSelection !== undefined && !isRecord(value.equipmentSelection))
    throw new CharacterBackupError("L’equipaggiamento della bozza non è valido.");
  return value;
};

const migrateBackup = (backup: JsonRecord) => {
  const version = backup.formatVersion;
  if (typeof version !== "number" || !Number.isInteger(version))
    throw new CharacterBackupError("La versione del backup manca o non è valida.");
  if (version > CHARACTER_BACKUP_FORMAT_VERSION)
    throw new CharacterBackupError(
      `Questo backup usa il formato ${version}, più recente di quello supportato dall’app (${CHARACTER_BACKUP_FORMAT_VERSION}).`,
    );
  if (version < 1)
    throw new CharacterBackupError(`Il formato ${version} non è supportato.`);

  // Le future migrazioni verranno applicate qui, in sequenza: v1 -> v2 -> ...
  return backup;
};

export const createCharacterBackup = <TCharacter, TDraft>(input: {
  id: string;
  name: string;
  updatedAt: string;
  character: TCharacter;
  draft?: TDraft;
}): CharacterBackup<TCharacter, TDraft> => ({
  appName: CHARACTER_BACKUP_APP,
  formatVersion: CHARACTER_BACKUP_FORMAT_VERSION,
  exportedAt: new Date().toISOString(),
  characterId: input.id,
  character: {
    id: input.id,
    name: input.name,
    updatedAt: input.updatedAt,
    data: input.character,
    ...(input.draft === undefined ? {} : { draft: input.draft }),
  },
});

export const parseCharacterBackup = (
  text: string,
): CharacterBackup<JsonRecord, unknown> => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new CharacterBackupError("Il file non contiene un JSON valido.");
  }
  if (!isRecord(parsed))
    throw new CharacterBackupError("Il contenuto del file non è valido.");
  if (parsed.appName !== CHARACTER_BACKUP_APP)
    throw new CharacterBackupError("Il file non è un backup di EmberShaper.");

  const migrated = migrateBackup(parsed);
  requireString(migrated, "exportedAt");
  requireString(migrated, "characterId");
  if (!isRecord(migrated.character))
    throw new CharacterBackupError("Il blocco del personaggio manca o non è valido.");
  requireString(migrated.character, "id");
  requireString(migrated.character, "name");
  requireString(migrated.character, "updatedAt");
  if (
    !(migrated.characterId as string).trim() ||
    !(migrated.character.id as string).trim() ||
    !(migrated.character.name as string).trim()
  )
    throw new CharacterBackupError("Identificativo o nome del personaggio è vuoto.");
  if (
    Number.isNaN(Date.parse(migrated.exportedAt as string)) ||
    Number.isNaN(Date.parse(migrated.character.updatedAt as string))
  )
    throw new CharacterBackupError("Le date del backup non sono valide.");
  if (migrated.characterId !== migrated.character.id)
    throw new CharacterBackupError("Gli identificativi del personaggio non coincidono.");
  const data = validateCharacterData(migrated.character.data);
  if ((data.name as string).trim() !== (migrated.character.name as string).trim())
    throw new CharacterBackupError("Il nome del personaggio non coincide con i dati salvati.");
  const draft = validateCreationDraft(migrated.character.draft);

  return {
    appName: CHARACTER_BACKUP_APP,
    formatVersion: CHARACTER_BACKUP_FORMAT_VERSION,
    exportedAt: migrated.exportedAt as string,
    characterId: migrated.characterId as string,
    character: {
      id: migrated.character.id as string,
      name: migrated.character.name as string,
      updatedAt: migrated.character.updatedAt as string,
      data,
      ...(draft === undefined ? {} : { draft }),
    },
  };
};

export const safeCharacterBackupFilename = (name: string) => {
  const safeName = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_-]+/gi, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80);
  return `EmberShaper_${safeName || "Personaggio"}.json`;
};

export const findCharacterImportConflicts = <T extends CharacterIdentity>(
  items: T[],
  imported: CharacterIdentity,
) => {
  const normalizedName = imported.name.trim().toLocaleLowerCase("it");
  return items.filter(
    (item) =>
      item.id === imported.id ||
      item.name.trim().toLocaleLowerCase("it") === normalizedName,
  );
};

export const uniqueCharacterCopyName = <T extends Pick<CharacterIdentity, "name">>(
  items: T[],
  baseName: string,
) => {
  const names = new Set(
    items.map((item) => item.name.trim().toLocaleLowerCase("it")),
  );
  let candidate = `${baseName} (copia)`;
  let index = 2;
  while (names.has(candidate.toLocaleLowerCase("it"))) {
    candidate = `${baseName} (copia ${index})`;
    index += 1;
  }
  return candidate;
};
