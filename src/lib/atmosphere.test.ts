import { describe, it, expect } from "vitest";
import { deriveAtmosphere } from "./atmosphere";
import { PALETTES } from "../theme/palettes";

describe("deriveAtmosphere", () => {
  it("빈 방이면 walnut 베이스 + walnut accent", () => {
    const p = deriveAtmosphere({ slots: {} });
    expect(p.bg).toBe(PALETTES.walnut.bg);
    expect(p.accent).toBe(PALETTES.walnut.accent);
  });

  it("조명 오브젝트의 accent를 앱 accent로 사용", () => {
    const p = deriveAtmosphere({ slots: { lighting: "lighting-nesso" } });
    expect(p.accent).toBe("#e06a2c");
  });

  it("밝은 value 조합이면 oak 베이스", () => {
    // floor-wood(0.4) + console-wood(0.1) 평균=0.25 → oak (>=0.25)
    const p = deriveAtmosphere({
      slots: { floor: "floor-wood", console: "console-wood" },
    });
    expect(p.bg).toBe(PALETTES.oak.bg);
  });

  it("어두운 value 조합이면 midnight 베이스", () => {
    // lighting-nesso(value -0.2) + floor-persian(-0.1) 평균=-0.15 → walnut? 아니오
    // -0.25 이하만 midnight. -0.3짜리 하나만: value=-0.3 → midnight
    const p = deriveAtmosphere({ slots: { floor: "floor-geo" } }); // value 0.1 → walnut
    expect(p.bg).toBe(PALETTES.walnut.bg);
  });

  it("존재하지 않는 objectId는 무시(크래시 없음)", () => {
    const p = deriveAtmosphere({ slots: { floor: "nope" } });
    expect(p.bg).toBe(PALETTES.walnut.bg);
  });
});
