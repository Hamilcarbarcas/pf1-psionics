import { MODULE_ID } from "../const.mjs";
import { DISCIPLINE_TO_SCHOOL } from "../data/disciplines.mjs";

/**
 * Actor context notes on power cards. PF1 adds these to spell cards only (`item.type === "spell"`):
 * spell effect notes, caster level notes, and the DC and caster level notes of the spell's school.
 * Under Psionics-Magic Transparency they apply to powers too, through the manifester and the
 * school equivalent to the power's discipline.
 */

const POWER_TYPE = `${MODULE_ID}.power`;

/**
 * Note contexts for a power card's properties, in display order.
 * @param {string} manifester Linked manifester identifier, or ""
 * @param {string} discipline
 * @returns {Array<{kind: "cl" | "dcSchool" | "clSchool", contexts: string[]}>}
 */
export function powerNoteContexts(manifester, discipline) {
  const cl = [`spell.cl.${manifester}`, `${MODULE_ID}.cl`];
  if (manifester) cl.push(`${MODULE_ID}.cl.${manifester}`);
  /** @type {Array<{kind: "cl" | "dcSchool" | "clSchool", contexts: string[]}>} */
  const result = [{ kind: "cl", contexts: cl }];

  const school = /** @type {Record<string, string | null>} */ (DISCIPLINE_TO_SCHOOL)[discipline];
  if (school) {
    result.push({ kind: "dcSchool", contexts: [`dc.school.${school}`] });
    result.push({ kind: "clSchool", contexts: [`cl.school.${school}`] });
  }
  return result;
}

/**
 * @param {any} actor
 * @param {string[]} contexts
 * @param {any} rollData
 * @returns {Promise<any[]>}
 */
async function parsedNotes(actor, contexts, rollData) {
  const notes = [];
  for (const context of contexts) notes.push(...await actor.getContextNotesParsed(context, { rollData }));
  return notes;
}

/**
 * Add the "spell effect" notes to every attack of a power use, as PF1 does for spells.
 * @param {any} actionUse
 */
export async function addSpellEffectNotes(actionUse) {
  const { actor, shared } = actionUse;
  if (!actor) return;
  for (const attack of shared.chatAttacks) {
    if (attack.type === "manyshot") continue;
    attack.effectNotes.push(...await parsedNotes(actor, ["spellEffect"], shared.rollData));
  }
}

/**
 * Add the manifester level and school notes to a power card's properties.
 * @param {any} actionUse
 */
export async function addLevelNotes(actionUse) {
  const { actor, item, shared } = actionUse;
  const properties = shared.templateData?.properties;
  if (!actor || !properties) return; // no card

  const { manifester, discipline } = item.system;
  const school = game.i18n.localize(pf1.config.psionics.disciplines[discipline] ?? discipline);
  const display = {
    cl: { header: game.i18n.localize("PF1.CLNotes"), css: "cl-notes" },
    dcSchool: { header: game.i18n.format("PF1.DCSchoolNotes", { school }), css: "dc-notes" },
    clSchool: { header: game.i18n.format("PF1.CLSchoolNotes", { school }), css: "cl-notes" },
  };
  for (const { kind, contexts } of powerNoteContexts(manifester, discipline)) {
    const value = await parsedNotes(actor, contexts, shared.rollData);
    if (value.length) properties.push({ ...display[kind], value });
  }
}

/**
 * `pf1.action.message.configure`: keep the power level on the message, as PF1 does for spells, so
 * `@sl` in the card's links includes the level offset of this use.
 * @param {any} actionUse
 */
export function onActionMessageConfigureLevel(actionUse) {
  if (actionUse.item?.type !== POWER_TYPE) return;
  const config = actionUse.shared.messageData?.system?.config;
  const level = actionUse.shared.rollData?.sl;
  if (config && Number.isFinite(level)) config.sl = Math.max(0, level);
}

/**
 * Register the hook and wrappers. Call from `init`.
 *
 * libWrapper justification: reading context notes is async, and PF1's hooks at these points
 * (`pf1.action.prepared`, `pf1.action.message.configure`) are not awaited. Both methods are async and
 * awaited by `ActionUse#process`. WRAPPERs that only add to PF1's result, for powers.
 */
export function registerCardNotes() {
  Hooks.on(/** @type {any} */ ("pf1.action.message.configure"), onActionMessageConfigureLevel);

  /** @type {Array<[string, (actionUse: any) => Promise<void>]>} */
  const additions = [["addEffectNotes", addSpellEffectNotes], ["getMessageData", addLevelNotes]];
  for (const [method, add] of additions) {
    libWrapper.register(
      MODULE_ID,
      `pf1.components.ActionUse.prototype.${method}`,
      async function (/** @type {any} */ wrapped, /** @type {any[]} */ ...args) {
        const result = await wrapped(...args);
        if (this.item?.type === POWER_TYPE) await add(this);
        return result;
      },
      "WRAPPER",
    );
  }
}
