import { describe, it, expect } from "vitest";
import { powerNoteContexts, addLevelNotes, addSpellEffectNotes } from "../../scripts/action/card-notes.mjs";

describe("powerNoteContexts", () => {
  it("covers the manifester and the discipline's school", () => {
    expect(powerNoteContexts("psion", "psychokinesis")).toEqual([
      { kind: "cl", contexts: ["spell.cl.psion", "pf1-psionics.cl", "pf1-psionics.cl.psion"] },
      { kind: "dcSchool", contexts: ["dc.school.evo"] },
      { kind: "clSchool", contexts: ["cl.school.evo"] },
    ]);
  });

  it("has no school notes for psychoportation, nor manifester ones for an unlinked power", () => {
    expect(powerNoteContexts("", "psychoportation")).toEqual([{ kind: "cl", contexts: ["spell.cl.", "pf1-psionics.cl"] }]);
  });
});

/** Notes by context; anything else has none. */
const actorWith = (notes) => ({
  getContextNotesParsed: async (context) => (notes[context] ?? []).map((text) => ({ text })),
});

describe("notes on a power use", () => {
  it("spell effect notes go on every attack but manyshot", async () => {
    const chatAttacks = [{ effectNotes: [{ text: "own" }] }, { type: "manyshot", effectNotes: [] }];
    await addSpellEffectNotes({ actor: actorWith({ spellEffect: ["glows"] }), shared: { chatAttacks, rollData: {} } });
    expect(chatAttacks.map((a) => a.effectNotes.map((n) => n.text))).toEqual([["own", "glows"], []]);
  });

  it("only groups with notes are added to the card", async () => {
    globalThis.game = { i18n: { localize: (key) => key, format: (key, { school }) => `${key} ${school}` } };
    globalThis.pf1 = { config: { psionics: { disciplines: { telepathy: "Telepathy" } } } };
    const properties = [];
    await addLevelNotes({
      actor: actorWith({ "spell.cl.psion": ["a"], "pf1-psionics.cl.psion": ["b"], "dc.school.enc": ["c"] }),
      item: { system: { manifester: "psion", discipline: "telepathy" } },
      shared: { templateData: { properties }, rollData: {} },
    });
    expect(properties.map((p) => [p.header, p.value.map((n) => n.text)])).toEqual([
      ["PF1.CLNotes", ["a", "b"]],
      ["PF1.DCSchoolNotes Telepathy", ["c"]],
    ]);
  });
});
