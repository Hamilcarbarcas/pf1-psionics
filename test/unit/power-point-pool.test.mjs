import { describe, it, expect } from "vitest";
import { PowerPoints } from "../../scripts/actor/power-points.mjs";

/** Pool over a fake actor that stores what `update` writes. */
function pool(current, maximum) {
  const flags = { "powerPoints.current": current };
  return new PowerPoints({
    system: { psionics: { powerPoints: { maximum } } },
    getFlag: (_scope, key) => flags[key],
    update: async (data) => {
      for (const [path, value] of Object.entries(data)) flags[path.replace("flags.pf1-psionics.", "")] = value;
    },
  });
}

describe("PowerPoints.add", () => {
  const after = async (current, amount) => {
    const points = pool(current, 10);
    await points.add(amount);
    return points.current;
  };

  it("stops at the maximum and at 0", async () => {
    expect(await after(4, 3)).toBe(7);
    expect(await after(8, 5)).toBe(10);
    expect(await after(4, -9)).toBe(0);
  });

  it("a pool above its maximum is not cut down to it", async () => {
    expect(await after(15, 2)).toBe(15);
    expect(await after(15, -2)).toBe(13);
  });
});
