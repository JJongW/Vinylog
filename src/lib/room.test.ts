import { describe, it, expect, beforeEach } from "vitest";
import { getRoom, setSlot, clearSlot, ROOM_KEY } from "./room";
import { DEFAULT_ROOM } from "../data/roomCatalog";

beforeEach(() => localStorage.clear());

describe("room store", () => {
  it("저장된 값이 없으면 DEFAULT_ROOM을 반환", () => {
    expect(getRoom().slots).toEqual(DEFAULT_ROOM.slots);
  });

  it("setSlot은 해당 슬롯을 교체하고 영속화", () => {
    setSlot("floor", "floor-persian");
    expect(getRoom().slots.floor).toBe("floor-persian");
    expect(JSON.parse(localStorage.getItem(ROOM_KEY)!).slots.floor).toBe(
      "floor-persian",
    );
  });

  it("clearSlot은 슬롯을 제거", () => {
    setSlot("props", "props-books");
    clearSlot("props");
    expect(getRoom().slots.props).toBeUndefined();
  });

  it("깨진 JSON이면 DEFAULT_ROOM으로 복구", () => {
    localStorage.setItem(ROOM_KEY, "{not json");
    expect(getRoom().slots).toEqual(DEFAULT_ROOM.slots);
  });

  it("slots가 빈 객체이면 DEFAULT_ROOM으로 복구 (첫 로그인 스냅샷 병합 유실 방지)", () => {
    localStorage.setItem(ROOM_KEY, JSON.stringify({ slots: {} }));
    expect(getRoom().slots).toEqual(DEFAULT_ROOM.slots);
  });
});
