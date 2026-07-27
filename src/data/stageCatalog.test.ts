import { describe, it, expect } from "vitest";
import { STAGE_SLOTS, objectsForSlot, getObject, DEFAULT_STAGE } from "./stageCatalog";

describe("stageCatalog", () => {
  it("모든 슬롯이 %좌표를 가진다", () => {
    for (const s of STAGE_SLOTS) {
      expect(s.layout.left, s.id).toMatch(/%$/);
      expect(s.layout.top, s.id).toMatch(/%$/);
      expect(s.layout.width, s.id).toMatch(/%$/);
    }
  });

  it("턴테이블은 재생 전용(baked), 나머지 슬롯은 교체 가능", () => {
    const tt = STAGE_SLOTS.find((s) => s.id === "turntable");
    expect(tt?.playOnly).toBe(true);
    for (const id of ["top-left", "top-right", "floor-left", "floor-right"] as const) {
      const s = STAGE_SLOTS.find((x) => x.id === id);
      expect(s, id).toBeDefined();
      expect(s!.playOnly).toBeFalsy();
      expect(objectsForSlot(id).length).toBeGreaterThanOrEqual(1);
    }
  });

  it("DEFAULT_STAGE의 모든 slot 값은 실제 오브젝트이고 slot이 일치한다", () => {
    for (const [slot, oid] of Object.entries(DEFAULT_STAGE.slots)) {
      const o = getObject(oid!);
      expect(o, `${slot}=${oid}`).toBeDefined();
      expect(o!.slot).toBe(slot);
    }
  });
});
