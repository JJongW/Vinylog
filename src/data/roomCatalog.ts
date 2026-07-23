// 청음장 슬롯 메타 + 배치 가능한 오브젝트 카탈로그. 오브젝트 이미지(투명 PNG)는
// public/room/<id>.png 에 나중에 주입한다(자산 없이도 카탈로그/로직은 동작).

import type { RoomObject, RoomState, SlotId } from "../types";

export interface SlotMeta {
  id: SlotId;
  label: string;
  /** 이 슬롯을 비워둘 수 있는가 */
  optional: boolean;
  /** 장면 내 배치(CSS %) + 스택 순서 */
  layout: { left: string; top: string; width: string; z: number };
}

export const SLOTS: SlotMeta[] = [
  { id: "floor", label: "바닥·러그", optional: true, layout: { left: "50%", top: "80%", width: "80%", z: 1 } },
  { id: "wall", label: "벽 아트", optional: true, layout: { left: "50%", top: "22%", width: "34%", z: 1 } },
  { id: "console", label: "콘솔", optional: false, layout: { left: "50%", top: "62%", width: "54%", z: 2 } },
  { id: "seat", label: "좌석", optional: true, layout: { left: "18%", top: "66%", width: "26%", z: 3 } },
  { id: "lighting", label: "조명", optional: true, layout: { left: "84%", top: "48%", width: "16%", z: 3 } },
  { id: "props", label: "화분·소품", optional: true, layout: { left: "72%", top: "54%", width: "16%", z: 3 } },
  { id: "turntable", label: "턴테이블", optional: false, layout: { left: "50%", top: "55%", width: "22%", z: 4 } },
];

export const ROOM_OBJECTS: RoomObject[] = [
  // floor
  { id: "floor-persian", slot: "floor", label: "페르시안 러그", src: "/room/floor-persian.png", atmosphere: { accent: "#b3624a", value: -0.1, warmth: 0.6 } },
  { id: "floor-sisal", slot: "floor", label: "자연 소재 러그", src: "/room/floor-sisal.png", atmosphere: { value: 0.3, warmth: 0.2 } },
  { id: "floor-geo", slot: "floor", label: "흑백 기하 러그", src: "/room/floor-geo.png", atmosphere: { value: 0.1, warmth: -0.3 } },
  { id: "floor-wood", slot: "floor", label: "원목 마루", src: "/room/floor-wood.png", atmosphere: { value: 0.4, warmth: 0.3 } },
  // wall
  { id: "wall-poster", slot: "wall", label: "에디토리얼 포스터", src: "/room/wall-poster.png", atmosphere: { value: 0.2 } },
  { id: "wall-mirror", slot: "wall", label: "아치 거울", src: "/room/wall-mirror.png", atmosphere: { value: 0.3 } },
  // console
  { id: "console-wood", slot: "console", label: "원목 콘솔", src: "/room/console-wood.png", atmosphere: { value: 0.1, warmth: 0.5, accent: "#9c6a30" } },
  { id: "console-metal", slot: "console", label: "메탈 랙", src: "/room/console-metal.png", atmosphere: { value: 0.2, warmth: -0.4 } },
  // seat
  { id: "seat-green", slot: "seat", label: "그린 체어", src: "/room/seat-green.png", atmosphere: { accent: "#2f6a4a" } },
  { id: "seat-eames", slot: "seat", label: "이젤 체어", src: "/room/seat-eames.png", atmosphere: { warmth: 0.4 } },
  // lighting
  { id: "lighting-nesso", slot: "lighting", label: "네소 램프", src: "/room/lighting-nesso.png", atmosphere: { accent: "#e06a2c", value: -0.2, warmth: 0.9 } },
  { id: "lighting-floor", slot: "lighting", label: "플로어 램프", src: "/room/lighting-floor.png", atmosphere: { accent: "#d8a24a", value: 0.0, warmth: 0.6 } },
  { id: "lighting-orb", slot: "lighting", label: "오브 조명", src: "/room/lighting-orb.png", atmosphere: { accent: "#e8c060", value: 0.1, warmth: 0.7 } },
  // props
  { id: "props-monstera", slot: "props", label: "몬스테라", src: "/room/props-monstera.png", atmosphere: { accent: "#3a5a34", value: 0.0 } },
  { id: "props-books", slot: "props", label: "책 스택", src: "/room/props-books.png", atmosphere: { value: 0.1 } },
  // turntable (항상 존재; 변형 두 종)
  { id: "turntable-classic", slot: "turntable", label: "클래식 턴테이블", src: "/room/turntable-classic.png", atmosphere: { warmth: 0.2 } },
  { id: "turntable-white", slot: "turntable", label: "화이트 턴테이블", src: "/room/turntable-white.png", atmosphere: { value: 0.3 } },
];

export function objectsForSlot(slot: SlotId): RoomObject[] {
  return ROOM_OBJECTS.filter((o) => o.slot === slot);
}

export function getObject(id: string): RoomObject | undefined {
  return ROOM_OBJECTS.find((o) => o.id === id);
}

/** 처음 방문자의 기본 방(자산 부재 시에도 슬롯 상태로서 유효). */
export const DEFAULT_ROOM: RoomState = {
  slots: {
    floor: "floor-wood",
    console: "console-wood",
    lighting: "lighting-nesso",
    props: "props-monstera",
    turntable: "turntable-classic",
  },
};
