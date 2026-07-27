// 실사 무대(back_clear_final) 슬롯 + 배치 오브젝트. 좌표는 사진 레이어(%) 기준.
// 턴테이블은 사진에 baked(재생 전용). 나머지 슬롯에 사용자 컷아웃 PNG를 얹는다.
import type { RoomObject, RoomState, SlotId } from "../types";

export interface StageSlot {
  id: SlotId;
  label: string;
  /** top = 오브젝트 밑변이 닿는 지점(밑변 기준) */
  layout: { left: string; top: string; width: string; z: number };
  /** 사진에 baked라 교체 불가, 클릭은 재생 */
  playOnly?: boolean;
}

export const STAGE_SLOTS: StageSlot[] = [
  // 상판 턴테이블 — baked, 클릭 시 재생
  { id: "turntable", label: "턴테이블", layout: { left: "51%", top: "62.5%", width: "20%", z: 3 }, playOnly: true },
  // 상판 소형 물품 — 턴테이블 좌·우
  { id: "top-left", label: "소품(좌)", layout: { left: "33%", top: "64.5%", width: "8%", z: 3 } },
  { id: "top-right", label: "소품(우)", layout: { left: "68%", top: "66.5%", width: "8.5%", z: 3 } },
  // 바닥 대형 물품 — 크레덴자 좌·우(안쪽을 바라봄)
  { id: "floor-left", label: "가구(좌)", layout: { left: "12.5%", top: "90%", width: "12.5%", z: 3 } },
  { id: "floor-right", label: "가구(우)", layout: { left: "87.5%", top: "90%", width: "12.5%", z: 3 } },
];

// 오브젝트는 사용자가 /room/stage/ 에 넣는 컷아웃 PNG. 파일이 없으면 onError로 숨김.
// 방향: 바닥 슬롯은 안쪽을 바라보게 — 좌측은 *-left, 우측은 *-right 파일.
export const STAGE_OBJECTS: RoomObject[] = [
  { id: "top-left-candle", slot: "top-left", label: "촛대", src: "/room/stage/obj-top-left-1.png", atmosphere: {} },
  { id: "top-right-cup", slot: "top-right", label: "컵", src: "/room/stage/obj-top-right-1.png", atmosphere: {} },
  { id: "floor-left-plant", slot: "floor-left", label: "화분(좌)", src: "/room/stage/obj-floor-left-1.png", atmosphere: {} },
  { id: "floor-right-lamp", slot: "floor-right", label: "조명(우)", src: "/room/stage/obj-floor-right-1.png", atmosphere: {} },
];

export function objectsForSlot(slot: SlotId): RoomObject[] {
  return STAGE_OBJECTS.filter((o) => o.slot === slot);
}
export function getObject(id: string): RoomObject | undefined {
  return STAGE_OBJECTS.find((o) => o.id === id);
}
export const DEFAULT_STAGE: RoomState = {
  slots: {
    "top-left": "top-left-candle",
    "top-right": "top-right-cup",
    "floor-left": "floor-left-plant",
    "floor-right": "floor-right-lamp",
  },
};
