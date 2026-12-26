/**
 * The level a class learns a power at.
 *
 * Psion disciplines have their own keys in `learnedAt.class` (`egoist`, `seer`...), but they are not
 * classes: the manifester's class is `psion`. A discipline-only power therefore has no `psion` entry
 * and takes its discipline's.
 */

const PSION_DISCIPLINES = ["egoist", "kineticist", "nomad", "seer", "shaper", "telepath"];

/**
 * @param {Record<string, number> | undefined} learnedAt `system.learnedAt.class`
 * @param {string | undefined} classTag The manifester's class
 * @returns {number | null} null when the class does not learn the power
 */
export function learnedLevel(learnedAt, classTag) {
  if (!learnedAt || !classTag) return null;
  const candidates = [learnedAt[classTag]];
  if (classTag === "psion") candidates.push(...PSION_DISCIPLINES.map((key) => learnedAt[key]));
  const level = candidates.find((value) => Number.isFinite(value));
  return level === undefined ? null : Math.min(9, Math.max(0, level));
}
