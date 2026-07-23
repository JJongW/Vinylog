// 방 구성(어떤 오브젝트가 어떤 슬롯을 채우는지)을 localStorage에 저장하는 스토어.
// curations.ts / journal.ts 와 같은 패턴: 순수 함수 + 쓰기 후 emitStoreChange().

import type { RoomState, SlotId } from "../types";
import { DEFAULT_ROOM } from "../data/roomCatalog";
import { KEYS, emitStoreChange } from "./snapshot";

export const ROOM_KEY = KEYS.room;

export function getRoom(): RoomState {
  try {
    const raw = localStorage.getItem(ROOM_KEY);
    if (!raw) return { slots: { ...DEFAULT_ROOM.slots } };
    const parsed = JSON.parse(raw) as RoomState;
    if (!parsed || typeof parsed !== "object" || !parsed.slots) {
      return { slots: { ...DEFAULT_ROOM.slots } };
    }
    return { slots: { ...parsed.slots } };
  } catch {
    return { slots: { ...DEFAULT_ROOM.slots } };
  }
}

function write(room: RoomState): void {
  try {
    localStorage.setItem(ROOM_KEY, JSON.stringify(room));
    emitStoreChange();
  } catch {
    /* ignore quota / privacy-mode */
  }
}

export function setSlot(slot: SlotId, objectId: string): RoomState {
  const next: RoomState = { slots: { ...getRoom().slots, [slot]: objectId } };
  write(next);
  return next;
}

export function clearSlot(slot: SlotId): RoomState {
  const slots = { ...getRoom().slots };
  delete slots[slot];
  const next: RoomState = { slots };
  write(next);
  return next;
}
