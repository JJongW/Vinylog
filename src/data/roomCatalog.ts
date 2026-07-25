// 청음장 슬롯 메타 + 배치 가능한 오브젝트 카탈로그. 오브젝트 이미지(투명 PNG)는
// public/room/<id>.png 에 나중에 주입한다(자산 없이도 카탈로그/로직은 동작).

import type { RoomObject, RoomState, SlotId } from "../types";

export interface SlotMeta {
  id: SlotId;
  label: string;
  /** 이 슬롯을 비워둘 수 있는가 */
  optional: boolean;
  /** 장면 내 배치(CSS %). top = 오브젝트가 "딛고 선" 바닥선(밑변 기준) */
  layout: { left: string; top: string; width: string; z: number };
}

// 바닥선 ≈ 88%. 가구는 밑변이 이 선에 닿고, 콘솔 위 물건은 콘솔 상판(≈50%)에 선다.
export const SLOTS: SlotMeta[] = [
  { id: "floor", label: "바닥·러그", optional: true, layout: { left: "50%", top: "94%", width: "52%", z: 1 } },
  { id: "wall", label: "벽 아트", optional: true, layout: { left: "50%", top: "44%", width: "15%", z: 1 } },
  { id: "console", label: "콘솔", optional: false, layout: { left: "50%", top: "88%", width: "26%", z: 2 } },
  { id: "seat", label: "좌석", optional: true, layout: { left: "20%", top: "90%", width: "15%", z: 3 } },
  { id: "lighting", label: "조명", optional: true, layout: { left: "86%", top: "88%", width: "9%", z: 3 } },
  { id: "props", label: "화분·소품", optional: true, layout: { left: "73%", top: "90%", width: "10%", z: 3 } },
  { id: "turntable", label: "턴테이블", optional: false, layout: { left: "47%", top: "73%", width: "11%", z: 4 } },
];

export const ROOM_OBJECTS: RoomObject[] = [
  // floor
  { id: "floor-persian", slot: "floor", label: "블루 패턴 러그", src: "/room/floor-persian.png", atmosphere: { accent: "#2b4a7a", value: -0.05, warmth: -0.2 } },
  { id: "floor-sisal", slot: "floor", label: "자연 소재 러그", src: "/room/floor-sisal.png", atmosphere: { value: 0.3, warmth: 0.2 } },
  { id: "floor-geo", slot: "floor", label: "흑백 기하 러그", src: "/room/floor-geo.png", atmosphere: { value: 0.1, warmth: -0.3 } },
  { id: "floor-wood", slot: "floor", label: "원목 마루", src: "/room/floor-wood.png", atmosphere: { value: 0.4, warmth: 0.3 } },
  // wall
  { id: "wall-poster", slot: "wall", label: "에디토리얼 포스터", src: "/room/wall-poster.png", atmosphere: { value: 0.2 } },
  { id: "wall-mirror", slot: "wall", label: "아치 거울", src: "/room/wall-mirror.png", atmosphere: { value: 0.3 } },
  // 코드 렌더 포스터 갤러리(3장 밴드) — 레퍼런스의 주인공
  {
    id: "wall-editorial", slot: "wall", label: "에디토리얼 3면", src: "",
    layout: { top: "42%", width: "46%" },
    posters: [
      { title: "DO IT\nFOR\nTHE PLOT", bg: "#e9e2d0", ink: "#274b8a", sub: "MAIN CHARACTER" },
      { title: "coffee, yes\nyou, maybe", bg: "#f2ede2", ink: "#c0472e" },
      { title: "vibe", bg: "#3f7fb8", ink: "#e8c33a" },
    ],
    atmosphere: { value: 0.2, accent: "#c0472e" },
  },
  {
    id: "wall-mono", slot: "wall", label: "모노 3면", src: "",
    layout: { top: "42%", width: "46%" },
    posters: [
      { title: "SIDE\nA", bg: "#ede8dd", ink: "#20201c" },
      { title: "33⅓", bg: "#20201c", ink: "#ede8dd" },
      { title: "SIDE\nB", bg: "#ede8dd", ink: "#20201c" },
    ],
    atmosphere: { value: 0.15 },
  },
  // console
  { id: "console-wood", slot: "console", label: "원목 콘솔", src: "/room/console-wood.png", atmosphere: { value: 0.1, warmth: 0.5, accent: "#9c6a30" } },
  { id: "console-metal", slot: "console", label: "메탈 랙", src: "/room/console-metal.png", layout: { width: "16%" }, atmosphere: { value: 0.2, warmth: -0.4 } },
  { id: "console-oak", slot: "console", label: "오크 콘솔", src: "/room/console-oak.png", layout: { width: "32%" }, atmosphere: { value: 0.25, warmth: 0.7, accent: "#c79a5e" } },
  // seat
  { id: "seat-green", slot: "seat", label: "그린 체어", src: "/room/seat-green.png", layout: { width: "12%" }, atmosphere: { accent: "#2f6a4a" } },
  { id: "seat-eames", slot: "seat", label: "소파", src: "/room/seat-eames.png", layout: { left: "22%", width: "22%" }, atmosphere: { warmth: 0.4 } },
  // lighting
  // 탁상 램프라 바닥이 아니라 콘솔 상판 위에 선다.
  { id: "lighting-nesso", slot: "lighting", label: "네소 램프", src: "/room/lighting-nesso.png", layout: { left: "57%", top: "74%", width: "5%" }, atmosphere: { accent: "#e06a2c", value: -0.2, warmth: 0.9 } },
  { id: "lighting-floor", slot: "lighting", label: "플로어 램프", src: "/room/lighting-floor.png", layout: { width: "6%" }, atmosphere: { accent: "#d8a24a", value: 0.0, warmth: 0.6 } },
  // 탁상 오브 조명 — 콘솔 위.
  { id: "lighting-orb", slot: "lighting", label: "오브 조명", src: "/room/lighting-orb.png", layout: { left: "40%", top: "73%", width: "5%" }, atmosphere: { accent: "#e8c060", value: 0.1, warmth: 0.7 } },
  // props
  { id: "props-monstera", slot: "props", label: "몬스테라", src: "/room/props-monstera.png", atmosphere: { accent: "#3a5a34", value: 0.0 } },
  { id: "props-books", slot: "props", label: "책 스택", src: "/room/props-books.png", atmosphere: { value: 0.1 } },
  // turntable (항상 존재; 변형 두 종)
  { id: "turntable-classic", slot: "turntable", label: "클래식 턴테이블", src: "/room/turntable-classic.png", platter: { left: "50%", top: "42%", size: "34%" }, atmosphere: { warmth: 0.2 } },
  { id: "turntable-white", slot: "turntable", label: "화이트 턴테이블", src: "/room/turntable-white.png", platter: { left: "50%", top: "42%", size: "34%" }, atmosphere: { value: 0.3 } },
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
    floor: "floor-persian",
    wall: "wall-editorial",
    console: "console-oak",
    lighting: "lighting-nesso",
    props: "props-monstera",
    turntable: "turntable-classic",
  },
};
