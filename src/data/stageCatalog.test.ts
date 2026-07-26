import { describe, it, expect } from "vitest";
import { STAGE_SLOTS, objectsForSlot, getObject, DEFAULT_STAGE } from "./stageCatalog";

describe("stageCatalog", () => {
  it("모형 슬롯(turntable/plant/album)이 좌표를 가진다", () => {
    for (const id of ["turntable", "plant", "album"]) {
      const s = STAGE_SLOTS.find((x) => x.id === id);
      expect(s, id).toBeDefined();
      expect(s!.layout.left).toMatch(/%$/);
      expect(s!.layout.top).toMatch(/%$/);
    }
  });
  it("각 슬롯 variant가 2종 이상", () => {
    for (const id of ["turntable", "plant", "album"]) {
      expect(objectsForSlot(id as any).length).toBeGreaterThanOrEqual(2);
    }
  });
  it("DEFAULT_STAGE의 모든 slot 값은 실제 오브젝트", () => {
    for (const [slot, oid] of Object.entries(DEFAULT_STAGE.slots)) {
      const o = getObject(oid!);
      expect(o, `${slot}=${oid}`).toBeDefined();
      expect(o!.slot).toBe(slot);
    }
  });
});
