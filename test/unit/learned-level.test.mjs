import { describe, it, expect } from "vitest";
import { learnedLevel } from "../../scripts/data/learned-level.mjs";

describe("learnedLevel", () => {
  it("is the class's own level", () => {
    expect(learnedLevel({ psion: 7, dread: 3 }, "psion")).toBe(7);
    expect(learnedLevel({ psion: 7, dread: 3 }, "dread")).toBe(3);
  });

  it("keeps level 0", () => {
    expect(learnedLevel({ psion: 0 }, "psion")).toBe(0);
  });

  it("a psion takes the discipline's level when psion has none", () => {
    expect(learnedLevel({ egoist: 3, vitalist: 2 }, "psion")).toBe(3);
    expect(learnedLevel({ psion: 4, egoist: 3 }, "psion")).toBe(4);
    expect(learnedLevel({ egoist: 3 }, "wilder")).toBeNull();
  });

  it("is null without a list, a class or an entry", () => {
    expect(learnedLevel(undefined, "psion")).toBeNull();
    expect(learnedLevel({ psion: 1 }, "")).toBeNull();
    expect(learnedLevel({ psion: 1 }, "_hd")).toBeNull();
  });
});
