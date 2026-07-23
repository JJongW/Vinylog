import { describe, it, expect, beforeEach } from "vitest";
import {
  KEYS,
  getLocalSnapshot,
  applySnapshot,
  mergeSnapshots,
  type Snapshot,
} from "./snapshot";

beforeEach(() => localStorage.clear());

const empty: Snapshot = {
  collection: [],
  wantlist: [],
  journal: {},
  curations: [],
  username: null,
  theme: null,
  room: { slots: {} },
};

describe("snapshot room 편입", () => {
  it("KEYS.room 존재", () => {
    expect(KEYS.room).toBe("lp-room-v1");
  });

  it("applySnapshot → getLocalSnapshot 왕복에서 room 유지", () => {
    applySnapshot({ ...empty, room: { slots: { floor: "floor-persian" } } });
    expect(getLocalSnapshot().room.slots.floor).toBe("floor-persian");
  });

  it("mergeSnapshots: 로컬 방이 비어있지 않으면 로컬 우선", () => {
    const local = { ...empty, room: { slots: { floor: "floor-wood" } } };
    const remote = { ...empty, room: { slots: { floor: "floor-geo" } } };
    expect(mergeSnapshots(local, remote).room.slots.floor).toBe("floor-wood");
  });

  it("mergeSnapshots: 로컬 방이 비어있으면 원격 사용", () => {
    const local = { ...empty, room: { slots: {} } };
    const remote = { ...empty, room: { slots: { floor: "floor-geo" } } };
    expect(mergeSnapshots(local, remote).room.slots.floor).toBe("floor-geo");
  });
});
