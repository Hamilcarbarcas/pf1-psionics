# Local Changes (v14 line)

Fork-tracking record for the `v14` branch of **pf1-psionics**: our stopgap for Foundry 14.371 and PF1 v12.1
until upstream releases 1.0. The v13 line (`local-mods`) has its own copy of this file.

- **Upstream:** <https://github.com/SoxMax/pf1-psionics>, branch `v1.0` (unreleased)
- **Base commit:** `c1b94d2f` ("metapsionic"), 2026-12-24
- **Module version:** 1.0.0, unchanged

Upstream's 1.0 is a rewrite, so nothing from `local-mods` merges. Each local change was checked by hand.
**Do not include this file in any PR.**

## Added

| Change | Files | Why |
|---|---|---|
| Power use checks moved from `pf1.action.configure` to `pf1.action.prepared` | `scripts/action/action-use.mjs`, `test/quench/augments.test.mjs` | PF1 12.0 fired `configure` twice, the second time as the late check that can cancel a use. 12.1 renamed the second one. Without this, a power could cost more than the manifester level, augments never needed or spent psionic focus, and augment notes were missing |
| PF1 minimum and verified version 12.1 | `module.json`, `README.md`, `CLAUDE.md` | The hook above does not exist in 12.0 |
| A dropped power gets the level its manifester's class learns it at | `scripts/data/learned-level.mjs`, `scripts/models/power-model.mjs`, `test/unit/learned-level.test.mjs`, `test/quench/actor-tab.test.mjs` | It kept the pack's level, often the lowest of any class: 75 powers were too cheap, with too low a DC, for some class. Discipline-only powers count for a psion |
| Gaining power points never lowers a pool that is above its maximum | `scripts/actor/power-points.mjs`, `test/unit/power-point-pool.test.mjs`, `test/quench/actor-psionics.test.mjs` | It was cut down to the maximum |
| The sheet's cost column lists each action's cost | `scripts/sheets/actor-psionics-tab.mjs` | It ignored costs set on an action (Guide the Willing: 1/5/11) |
| Replacing a power keeps its manifester level and power level offsets | `scripts/sheets/actor-psionics-tab.mjs` | PF1 copies only the spell fields |
| Energy Splash and Energy Touch: +2 against power resistance is a note | the two files in `packs-source/powers/psychokinesis.wv2tB7DsEYZGDsBW/` | It raised the manifester level, and with it the spending limit |
| Power cards show spell effect, manifester level, and school notes; `@sl` in a card's links includes the level offset | `scripts/action/card-notes.mjs`, `scripts/psionics.mjs`, `test/unit/card-notes.test.mjs` | PF1 does both for spells only |
| Armor, shield, and natural armor buffs are type `base`: Inertial Armor, Force Screen, Crystalline Aura, Ectoplasmic Carpet, Form of Doom | five files in `packs-source/buffs/powers.9ybKxaq2jUL8O8NW/` | They were `untyped` (Form of Doom: `enh`) and stacked with worn armor, shields, or natural armor |
| Buff durations follow the power: Grip of Iron, Ghostslayer's Blade, Telekinetic Barrier, Resist Death, Endorphin Surge, Expose Weakness, Biofeedback, Claws of the Beast | eight files in the same folder | They were a flat 1, the wrong unit, or missing |
| Vigor's temporary hit points do not stack and end with the buff | `packs-source/macros/powers.sPlaP29TJOPP21oo/vigor-temp-hp.qNvulr2EQOdj7eWI.yaml` | Without pf1-temp-hp-manager they were added on top and stayed. Uses pf1-defense-manager when it is on |
| Energy Retort: the Duration augment is on all four energies | `packs-source/powers/psychokinesis.wv2tB7DsEYZGDsBW/energy-retort.6Kjo6jYjXS5NYMUI.yaml` | Only Cold had it |

## Carried from `local-mods`

| Change | Files |
|---|---|
| PR 3: `packs:compile` and `packs:extract` did nothing on Windows | `tools/packs.mjs` |
| PR 5: Oak Body's and Toughen's natural armor is type `base`, not `untyped` | the two files in `packs-source/buffs/powers.9ybKxaq2jUL8O8NW/` |

## Dropped

| Change | Reason |
|---|---|
| PR 1: sheet crash on trap, haunt, vehicle, and NPC Lite | The new tab only acts on sheets that have a Psionics part |
| PR 2: manifester "Class Level Modification" | Upstream has its own: **Class Level Offset** (`system.classOffset`) on the manifester item. It raises manifester level, power points, and highest power level, and is limited to 0-20 like ours. Use `@classes.<tag>.unlevel`, not `.level`: negative levels are subtracted separately |
| PR 4: section filters | The combat section and the Psionics tab now go through PF1's own section filters |

## Updating

When upstream moves, merge `upstream/v1.0` (or the release) into `v14`. If upstream made the same hook change,
take theirs. Then run `npm test`, `npm run lint`, and `npm run packs:compile` with Foundry closed.
`packs/` is ignored by git, so every machine has to compile it.

`npm ci` fails on this machine: npm is set to refuse git and remote packages, and `fvtt-types` needs them.
The tools for tests, lint, and packs were installed without it, so `npm run typecheck` and the Quench runner
are not available here.
