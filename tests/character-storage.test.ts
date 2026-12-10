import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ACTIVE_KEY,
  COLLECTION_KEY,
  LEGACY_KEY,
  RECOVERY_PREFIX,
  loadCharacterCollection,
  saveCharacterCollection,
  type StorageLike,
} from "../app/character-storage.ts";

class MemoryStorage implements StorageLike {
  data = new Map<string, string>();
  failWrites = false;
  get length() {
    return this.data.size;
  }
  key(index: number) {
    return [...this.data.keys()][index] ?? null;
  }
  getItem(key: string) {
    return this.data.has(key) ? this.data.get(key)! : null;
  }
  setItem(key: string, value: string) {
    if (this.failWrites) throw new Error("QuotaExceededError");
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  recoveryKeys() {
    return [...this.data.keys()].filter((key) => key.startsWith(RECOVERY_PREFIX));
  }
}

type Char = { name: string; speciesKey: string };
const knownSpecies = new Set(["umano", "elfo"]);
// Come la normalizzazione vera: lancia un errore su una specie sconosciuta.
const normalize = (raw: unknown): Char => {
  const value = raw as Partial<Char>;
  if (!value.speciesKey || !knownSpecies.has(value.speciesKey))
    throw new TypeError("specie sconosciuta");
  return { name: value.name ?? "", speciesKey: value.speciesKey };
};
const record = (id: string, speciesKey: string) => ({
  id,
  name: id,
  updatedAt: "2026-01-01T00:00:00.000Z",
  character: { name: id, speciesKey },
});
const now = new Date("2026-12-10T08:00:00.000Z");

test("carica una raccolta valida e il personaggio attivo", () => {
  const storage = new MemoryStorage();
  storage.setItem(COLLECTION_KEY, JSON.stringify([record("a", "umano"), record("b", "elfo")]));
  storage.setItem(ACTIVE_KEY, "b");
  const result = loadCharacterCollection(storage, normalize, now);
  assert.equal(result.records.length, 2);
  assert.equal(result.activeId, "b");
  assert.equal(result.recovery, null);
  assert.deepEqual(storage.recoveryKeys(), []);
});

test("un personaggio rovinato non fa perdere gli altri", () => {
  const storage = new MemoryStorage();
  const raw = JSON.stringify([record("a", "umano"), record("rotto", "drago-misterioso"), record("c", "elfo")]);
  storage.setItem(COLLECTION_KEY, raw);
  const result = loadCharacterCollection(storage, normalize, now);
  assert.deepEqual(result.records.map((item) => item.id), ["a", "c"]);
  assert.equal(result.recovery?.unreadable, 1);
  // Il testo originale completo è conservato prima di qualsiasi riscrittura.
  assert.equal(storage.getItem(result.recovery!.key), raw);
});

test("una raccolta illeggibile viene conservata, non cancellata", () => {
  const storage = new MemoryStorage();
  const raw = '[{"id":"a","character":{"name":"A"';
  storage.setItem(COLLECTION_KEY, raw);
  const result = loadCharacterCollection(storage, normalize, now);
  assert.equal(result.records.length, 0);
  assert.ok(result.recovery);
  assert.equal(storage.getItem(result.recovery.key), raw);
  // Anche dopo il salvataggio della raccolta vuota, la copia resta.
  saveCharacterCollection(storage, [], "");
  assert.equal(storage.getItem(result.recovery.key), raw);
});

test("voci senza forma valida vengono scartate ma conservate", () => {
  const storage = new MemoryStorage();
  storage.setItem(COLLECTION_KEY, JSON.stringify([null, "testo", { id: "x" }, record("a", "umano")]));
  const result = loadCharacterCollection(storage, normalize, now);
  assert.deepEqual(result.records.map((item) => item.id), ["a"]);
  assert.equal(result.recovery?.unreadable, 3);
});

test("migra il vecchio formato a personaggio singolo", () => {
  const storage = new MemoryStorage();
  storage.setItem(LEGACY_KEY, JSON.stringify({ name: "Vecchio", speciesKey: "elfo" }));
  const result = loadCharacterCollection(storage, normalize, now);
  assert.equal(result.migratedFromLegacy, true);
  assert.equal(result.records[0].name, "Vecchio");
});

test("vecchio formato illeggibile: conservato", () => {
  const storage = new MemoryStorage();
  storage.setItem(LEGACY_KEY, "{rotto");
  const result = loadCharacterCollection(storage, normalize, now);
  assert.equal(result.records.length, 0);
  assert.equal(storage.getItem(result.recovery!.key), "{rotto");
});

test("nessun dato: raccolta vuota senza copie di recupero", () => {
  const storage = new MemoryStorage();
  const result = loadCharacterCollection(storage, normalize, now);
  assert.equal(result.records.length, 0);
  assert.equal(result.recovery, null);
});

test("memoria piena: il salvataggio fallisce senza eccezioni", () => {
  const storage = new MemoryStorage();
  storage.failWrites = true;
  assert.equal(saveCharacterCollection(storage, [record("a", "umano")], "a"), false);
  storage.failWrites = false;
  assert.equal(saveCharacterCollection(storage, [record("a", "umano")], "a"), true);
  assert.equal(storage.getItem(ACTIVE_KEY), "a");
});

test("storage che lancia in lettura non rompe il caricamento", () => {
  const storage = new MemoryStorage();
  storage.getItem = () => {
    throw new Error("SecurityError");
  };
  const result = loadCharacterCollection(storage, normalize, now);
  assert.equal(result.records.length, 0);
});

import {
  UNSAVED_KEY,
  clearUnsavedEdits,
  readUnsavedEdits,
  saveUnsavedEdits,
} from "../app/character-storage.ts";

test("copia di emergenza delle modifiche non salvate", () => {
  const storage = new MemoryStorage();
  assert.equal(readUnsavedEdits(storage), null);
  assert.equal(saveUnsavedEdits("a", { name: "Nuovo" }, storage, now), true);
  const pending = readUnsavedEdits(storage);
  assert.equal(pending?.characterId, "a");
  assert.deepEqual(pending?.character, { name: "Nuovo" });
  // Non cancella la copia di un altro personaggio.
  clearUnsavedEdits("b", storage);
  assert.ok(readUnsavedEdits(storage));
  clearUnsavedEdits("a", storage);
  assert.equal(readUnsavedEdits(storage), null);
  // La raccolta dei personaggi non viene toccata.
  assert.equal(storage.getItem(COLLECTION_KEY), null);
});

test("copia di emergenza rovinata o senza id viene ignorata", () => {
  const storage = new MemoryStorage();
  storage.setItem(UNSAVED_KEY, "{rotto");
  assert.equal(readUnsavedEdits(storage), null);
  assert.equal(saveUnsavedEdits("", { name: "x" }, storage), false);
});
