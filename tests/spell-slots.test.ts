import assert from "node:assert/strict";
import { test } from "node:test";
import { multiclassSlots, slotsFor } from "../app/data.ts";

// Tabelle del Manuale del Giocatore 2014.
const paladin: Record<number, number[]> = {
  1: [], 2: [2], 3: [3], 5: [4, 2], 9: [4, 3, 2], 13: [4, 3, 3, 1], 17: [4, 3, 3, 3, 1], 20: [4, 3, 3, 3, 2],
};
const pact: Record<number, number[]> = {
  1: [1], 2: [2], 3: [0, 2], 5: [0, 0, 2], 7: [0, 0, 0, 2], 9: [0, 0, 0, 0, 2], 11: [0, 0, 0, 0, 3], 17: [0, 0, 0, 0, 4],
};

test("tabelle a classe singola", () => {
  for (const [level, slots] of Object.entries(paladin))
    assert.deepEqual(slotsFor("paladin", Number(level)), slots, `paladino ${level}`);
  for (const [level, slots] of Object.entries(pact))
    assert.deepEqual(slotsFor("warlock", Number(level)), slots, `warlock ${level}`);
  assert.deepEqual(slotsFor("wizard", 5), [4, 3, 2]);
  assert.deepEqual(slotsFor("fighter", 3, "Cavaliere Mistico"), [2]);
});

test("Paladino 5 + Warlock 1: slot del paladino più il Patto", () => {
  assert.deepEqual(multiclassSlots("paladin", 5, "warlock", 1), { standard: [4, 2], pact: [1] });
  // L'ordine delle classi non cambia il risultato.
  assert.deepEqual(multiclassSlots("warlock", 1, "paladin", 5), { standard: [4, 2], pact: [1] });
});

test("Ranger 5 + Warlock 2 e Stregone 3 + Warlock 3", () => {
  assert.deepEqual(multiclassSlots("ranger", 5, "warlock", 2), { standard: [4, 2], pact: [2] });
  assert.deepEqual(multiclassSlots("sorcerer", 3, "warlock", 3), { standard: [4, 2], pact: [0, 2] });
});

test("Warlock con una classe che non ha ancora incantesimi", () => {
  assert.deepEqual(multiclassSlots("paladin", 1, "warlock", 3), { standard: [], pact: [0, 2] });
  assert.deepEqual(multiclassSlots("fighter", 5, "warlock", 2), { standard: [], pact: [2] });
});

test("due incantatori veri usano ancora la tabella combinata", () => {
  // Paladino 4 + Mago 3: livello incantatore 2 + 3 = 5.
  assert.deepEqual(multiclassSlots("paladin", 4, "wizard", 3).standard, [4, 3, 2]);
  // Chierico 1 + Mago 1: livello incantatore 2.
  assert.deepEqual(multiclassSlots("cleric", 1, "wizard", 1).standard, [3]);
  // Cavaliere Mistico 3 + Mago 2: 1 + 2 = 3.
  assert.deepEqual(multiclassSlots("fighter", 3, "wizard", 2, "Cavaliere Mistico").standard, [4, 2]);
});

test("classe singola senza seconda classe", () => {
  assert.deepEqual(multiclassSlots("warlock", 5), { standard: [], pact: [0, 0, 2] });
  assert.deepEqual(multiclassSlots("paladin", 5), { standard: [4, 2], pact: [] });
});
