// 실사 무대 슬롯 메타 + 교체 오브젝트. 좌표는 refe_1(1200×1500) 픽셀에서 %환산.
// 초기값은 근사치 — Task 검증 스크린샷에서 미세 조정.
import type { RoomObject, RoomState, SlotId } from "../types";

export interface StageSlot {
  id: SlotId;
  label: string;
  layout: { left: string; top: string; width: string; z: number };
}

// top = 오브젝트 밑변이 닿는 지점(밑변 기준). 좌표는 크레덴자 상판 라인 근처.
export const STAGE_SLOTS: StageSlot[] = [
  { id: "turntable", label: "턴테이블", layout: { left: "51%", top: "63%", width: "26%", z: 3 } },
  { id: "plant", label: "화분", layout: { left: "14%", top: "70%", width: "16%", z: 3 } },
  { id: "album", label: "앨범", layout: { left: "82%", top: "70%", width: "16%", z: 3 } },
];

export const STAGE_OBJECTS: RoomObject[] = [
  { id: "tt-classic", slot: "turntable", label: "클래식 턴테이블", src: "/room/stage/turntable-classic.png", platter: { left: "50%", top: "38%", size: "46%" }, atmosphere: {} },
  { id: "tt-white", slot: "turntable", label: "화이트 턴테이블", src: "/room/stage/turntable-white.png", platter: { left: "50%", top: "38%", size: "46%" }, atmosphere: {} },
  { id: "plant-monstera", slot: "plant", label: "몬스테라", src: "/room/stage/plant-monstera.png", atmosphere: {} },
  { id: "plant-fern", slot: "plant", label: "고사리", src: "/room/stage/plant-fern.png", atmosphere: {} },
  { id: "album-green", slot: "album", label: "그린 앨범", src: "/room/stage/album-green.png", atmosphere: {} },
  { id: "album-mono", slot: "album", label: "모노 앨범", src: "/room/stage/album-mono.png", atmosphere: {} },
];

export function objectsForSlot(slot: SlotId): RoomObject[] {
  return STAGE_OBJECTS.filter((o) => o.slot === slot);
}
export function getObject(id: string): RoomObject | undefined {
  return STAGE_OBJECTS.find((o) => o.id === id);
}
export const DEFAULT_STAGE: RoomState = {
  slots: { turntable: "tt-classic", plant: "plant-monstera", album: "album-green" },
};
