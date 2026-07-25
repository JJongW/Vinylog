import { describe, it, expect } from "vitest";
import {
  SLOTS,
  ROOM_OBJECTS,
  objectsForSlot,
  getObject,
  DEFAULT_ROOM,
} from "./roomCatalog";

describe("roomCatalog", () => {
  it("turntable 슬롯은 필수(optional=false)이고 SLOTS에 존재", () => {
    const tt = SLOTS.find((s) => s.id === "turntable");
    expect(tt).toBeDefined();
    expect(tt!.optional).toBe(false);
  });

  it("objectsForSlot은 해당 슬롯의 오브젝트만 반환", () => {
    const floors = objectsForSlot("floor");
    expect(floors.length).toBeGreaterThan(0);
    expect(floors.every((o) => o.slot === "floor")).toBe(true);
  });

  it("getObject은 id로 오브젝트를 찾는다", () => {
    const any = ROOM_OBJECTS[0];
    expect(getObject(any.id)).toEqual(any);
    expect(getObject("nope")).toBeUndefined();
  });

  it("DEFAULT_ROOM의 모든 slot 값은 실제 오브젝트 id", () => {
    for (const [slot, id] of Object.entries(DEFAULT_ROOM.slots)) {
      const obj = getObject(id!);
      expect(obj, `${slot}=${id}`).toBeDefined();
      expect(obj!.slot).toBe(slot);
    }
  });

  it("벽 갤러리 variant는 포스터 3장을 가진다", () => {
    const walls = objectsForSlot("wall").filter((o) => o.posters);
    expect(walls.length).toBeGreaterThan(0);
    for (const w of walls) {
      expect(w.posters!.length).toBe(3);
      expect(w.src).toBe(""); // 렌더형이라 이미지 경로 없음
      for (const p of w.posters!) {
        expect(p.title.length).toBeGreaterThan(0);
        expect(p.bg).toMatch(/^#/);
        expect(p.ink).toMatch(/^#/);
      }
    }
  });

  it("DEFAULT_ROOM.wall은 포스터 갤러리다", () => {
    const w = getObject(DEFAULT_ROOM.slots.wall!);
    expect(w?.posters?.length).toBe(3);
  });
});
