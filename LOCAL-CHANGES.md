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
