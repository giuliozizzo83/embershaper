// Lettura e scrittura sicure dei personaggi salvati nel browser.
//
// Obiettivo: un dato rovinato non deve mai portare alla cancellazione degli
// altri personaggi. Se qualcosa non si legge, il testo originale viene
// conservato in una chiave di recupero prima che l'app scriva di nuovo.

export const COLLECTION_KEY = "arcana-sheet-characters-v2";
export const ACTIVE_KEY = "arcana-sheet-active-character";
export const LEGACY_KEY = "arcana-sheet-character";
export const RECOVERY_PREFIX = "embershaper-recovery-";

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem"> & {
  readonly length: number;
  key(index: number): string | null;
};

export type StoredRecord<C> = {
  id: string;
  name: string;
  updatedAt: string;
  character: C;
  [extra: string]: unknown;
};

export type LoadResult<C> = {
  records: StoredRecord<C>[];
  activeId: string | null;
  /** Testo originale dei dati non leggibili, già copiato in una chiave di recupero. */
  recovery: { key: string; raw: string; unreadable: number } | null;
  migratedFromLegacy: boolean;
};

function readItem(storage: StorageLike, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

/** Scrive senza lanciare eccezioni (memoria piena, modalità privata…). */
export function safeSetItem(
  storage: StorageLike | null | undefined,
  key: string,
  value: string,
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function preserveRaw(storage: StorageLike, raw: string, now: Date): string {
  const key = `${RECOVERY_PREFIX}${now.toISOString().replace(/[:.]/g, "-")}`;
  safeSetItem(storage, key, raw);
  return key;
}

function isRecordShape(value: unknown): value is StoredRecord<unknown> {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    item.id.length > 0 &&
    !!item.character &&
    typeof item.character === "object"
  );
}

/**
 * Legge la raccolta dei personaggi. Ogni personaggio viene normalizzato
 * separatamente: se uno non si legge viene escluso, ma il testo originale
 * dell'intera raccolta resta salvato in una chiave di recupero.
 */
export function loadCharacterCollection<C>(
  storage: StorageLike,
  normalize: (raw: unknown) => C,
  now: Date = new Date(),
): LoadResult<C> {
  const activeId = readItem(storage, ACTIVE_KEY);
  const rawCollection = readItem(storage, COLLECTION_KEY);

  if (rawCollection !== null) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawCollection);
    } catch {
      parsed = undefined;
    }
    if (!Array.isArray(parsed)) {
      const key = preserveRaw(storage, rawCollection, now);
      return {
        records: [],
        activeId,
        recovery: { key, raw: rawCollection, unreadable: 1 },
        migratedFromLegacy: false,
      };
    }
    const records: StoredRecord<C>[] = [];
    let unreadable = 0;
    for (const item of parsed) {
      if (!isRecordShape(item)) {
        unreadable += 1;
        continue;
      }
      try {
        records.push({
          ...item,
          name: typeof item.name === "string" ? item.name : "Personaggio",
          updatedAt:
            typeof item.updatedAt === "string"
              ? item.updatedAt
              : now.toISOString(),
          character: normalize(item.character),
        });
      } catch {
        unreadable += 1;
      }
    }
    const recovery = unreadable
      ? {
          key: preserveRaw(storage, rawCollection, now),
          raw: rawCollection,
          unreadable,
        }
      : null;
    return { records, activeId, recovery, migratedFromLegacy: false };
  }

  const legacy = readItem(storage, LEGACY_KEY);
  if (legacy) {
    try {
      const character = normalize(JSON.parse(legacy));
      const name =
        (character as { name?: unknown })?.name &&
        typeof (character as { name?: unknown }).name === "string"
          ? ((character as { name: string }).name || "Personaggio")
          : "Personaggio";
      return {
        records: [
          {
            id: "personaggio-migrato",
            name,
            updatedAt: now.toISOString(),
            character,
          },
        ],
        activeId,
        recovery: null,
        migratedFromLegacy: true,
      };
    } catch {
      const key = preserveRaw(storage, legacy, now);
      return {
        records: [],
        activeId,
        recovery: { key, raw: legacy, unreadable: 1 },
        migratedFromLegacy: false,
      };
    }
  }

  return { records: [], activeId, recovery: null, migratedFromLegacy: false };
}

/** Salva la raccolta e il personaggio attivo; restituisce false se non riesce. */
export function saveCharacterCollection(
  storage: StorageLike | null | undefined,
  records: readonly unknown[],
  activeId: string,
): boolean {
  let serialized: string;
  try {
    serialized = JSON.stringify(records);
  } catch {
    return false;
  }
  const ok = safeSetItem(storage, COLLECTION_KEY, serialized);
  safeSetItem(storage, ACTIVE_KEY, activeId);
  return ok;
}

// --- Modifiche non salvate -------------------------------------------------
// Copia di emergenza delle modifiche non ancora salvate, scritta quando la
// pagina viene chiusa o messa in background. Non tocca mai la raccolta.

export const UNSAVED_KEY = "embershaper-unsaved-edits";

export type UnsavedEdits = {
  characterId: string;
  savedAt: string;
  character: unknown;
};

function browserStorage(): StorageLike | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function saveUnsavedEdits(
  characterId: string,
  character: unknown,
  storage: StorageLike | null = browserStorage(),
  now: Date = new Date(),
): boolean {
  if (!characterId) return false;
  let serialized: string;
  try {
    serialized = JSON.stringify({
      characterId,
      savedAt: now.toISOString(),
      character,
    } satisfies UnsavedEdits);
  } catch {
    return false;
  }
  return safeSetItem(storage, UNSAVED_KEY, serialized);
}

export function readUnsavedEdits(
  storage: StorageLike | null = browserStorage(),
): UnsavedEdits | null {
  if (!storage) return null;
  const raw = readItem(storage, UNSAVED_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<UnsavedEdits>;
    if (
      typeof parsed?.characterId !== "string" ||
      !parsed.characterId ||
      !parsed.character ||
      typeof parsed.character !== "object"
    )
      return null;
    return {
      characterId: parsed.characterId,
      savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : "",
      character: parsed.character,
    };
  } catch {
    return null;
  }
}

/** Cancella la copia; con characterId, solo se appartiene a quel personaggio. */
export function clearUnsavedEdits(
  characterId?: string,
  storage: StorageLike | null = browserStorage(),
): void {
  if (!storage) return;
  if (characterId !== undefined) {
    const pending = readUnsavedEdits(storage);
    if (pending && pending.characterId !== characterId) return;
  }
  try {
    storage.removeItem(UNSAVED_KEY);
  } catch {
    // Memoria non disponibile: niente da cancellare.
  }
}
