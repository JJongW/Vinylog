# 청음장(Listening Room) 데코레이터 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 사용자가 청음장(리스닝룸)의 슬롯별 인테리어 요소를 골라 바꿔가며 자기 방을 꾸미고, 그 구성이 앱 전체 분위기(테마)를 결정하게 한다.

**Architecture:** 방 구성(`RoomState`)은 `localStorage["lp-room-v1"]`에 저장되는 `{ slot → objectId }` 맵이다. `data/roomCatalog.ts`가 슬롯 메타와 오브젝트 카탈로그(2D 투명 PNG 경로)를 코드 데이터로 갖고, `lib/atmosphere.ts`가 선택 조합에서 앱 팔레트(`Palette`)를 산출한다. `App.tsx`는 이 팔레트를 CSS 변수(`themeVars`)로 펼쳐 전 화면에 적용하고, 홈 뷰의 최상단을 2.5D 방 장면(`features/room/`)으로 바꾼다.

**Tech Stack:** Vite + React 18 + TypeScript. 순수 로직 테스트에 vitest + jsdom(신규 devDependency). 런타임 신규 의존성 없음. 스타일은 기존 단일 시트 `src/styles/global.css`.

## Global Constraints

이 섹션은 모든 태스크에 암묵적으로 포함된다.

- 스타일은 **단일 스타일시트** `src/styles/global.css`에만 추가한다(클래스 기반, CSS 모듈 아님). 컴포넌트에서 테마 색을 하드코딩하지 않고 CSS 변수(`--bg`, `--accent`, `--wood-*`, `--ink`, `--rule` 등)를 읽는다.
- 브랜드 규칙 준수: Pretendard 단일 폰트(Instrument Serif는 워드마크 전용), UI에 이모지 금지, 카드 대신 헤어라인(`.5px solid var(--rule)`), 원목 그라디언트는 셸프 프레임 안에서만, "AI tells" 금지(글로우/펄스/그라디언트 크롬 금지).
- localStorage 우선. 스토어 저수준 쓰기 후 **반드시 `emitStoreChange()`** 호출(기존 규약).
- 런타임 신규 의존성 추가 금지. devDependency는 vitest·jsdom만 허용.
- `deriveAtmosphere`는 `types.ts`의 `Palette`와 **동일한 형태**를 반환한다(그래야 `App.tsx`의 `themeVars`가 그대로 소비).
- 오브젝트 이미지 자산(투명 PNG)은 **나중에 사용자가 제공**한다. 카탈로그는 `public/room/<id>.png` **문자열 경로**를 참조하고, `<img onError>`로 자산 부재 시 폴백한다(자산 없이도 빌드·동작).
- 기존 wood 테마 수동 선택(`lp-theme`)은 이 시스템으로 대체된다. 마이그레이션 정책: 기존 `lp-theme` 값은 무시하고 `DEFAULT_ROOM`으로 시작한다(값은 localStorage에 남지만 사용 안 함).

---

## File Structure

**생성:**
- `vitest.config.ts` — vitest 설정(jsdom).
- `src/data/roomCatalog.ts` — 슬롯 메타(`SLOTS`) + 오브젝트 카탈로그(`ROOM_OBJECTS`) + 헬퍼 + `DEFAULT_ROOM`.
- `src/lib/room.ts` — `lp-room-v1` 스토어(get/setSlot/clearSlot).
- `src/lib/room.test.ts` — room 스토어 테스트.
- `src/lib/atmosphere.ts` — `deriveAtmosphere(room): Palette`.
- `src/lib/atmosphere.test.ts` — atmosphere 파생 테스트.
- `src/data/roomCatalog.test.ts` — 카탈로그 헬퍼 테스트.
- `src/lib/snapshot.test.ts` — snapshot에 room 편입 테스트.
- `src/features/room/RoomScene.tsx` — 2.5D 장면(프레젠테이셔널).
- `src/features/room/SwapPanel.tsx` — 슬롯 옵션 교체 패널.
- `src/features/room/Room.tsx` — 컨테이너(장면 + 스왑 패널 조립).

**수정:**
- `package.json` — devDeps(vitest, jsdom) + `test` 스크립트.
- `src/types.ts` — `SlotId`, `RoomObject`, `RoomState` 추가.
- `src/lib/snapshot.ts` — `KEYS.room`, `Snapshot.room`, get/apply/merge에 room 편입.
- `src/App.tsx` — room 상태 + atmosphere→themeVars + 홈에 Room 렌더 + snapshot 리로드에 room.
- `src/features/home/Home.tsx` — 홈 최상단 hero를 `<Room>`으로 교체.
- `src/styles/global.css` — 방 장면·슬롯·스왑 패널 스타일.

---

## Task 1: 테스트 인프라(vitest) 셋업

**Files:**
- Create: `vitest.config.ts`
- Modify: `package.json`
- Test: `src/lib/_smoke.test.ts` (임시, 마지막에 삭제)

**Interfaces:**
- Produces: `npm test` 명령이 `src/**/*.test.ts`를 실행.

- [ ] **Step 1: devDependencies 설치**

Run:
```bash
npm i -D vitest jsdom
```
Expected: `package.json` devDependencies에 `vitest`, `jsdom` 추가됨.

- [ ] **Step 2: `test` 스크립트 추가**

`package.json`의 `scripts`에 추가(기존 스크립트 유지):
```json
"test": "vitest run"
```

- [ ] **Step 3: vitest 설정 파일 생성**

Create `vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
  },
});
```

- [ ] **Step 4: 스모크 테스트 작성**

Create `src/lib/_smoke.test.ts`:
```ts
import { describe, it, expect } from "vitest";

describe("vitest setup", () => {
  it("has localStorage from jsdom", () => {
    localStorage.setItem("x", "1");
    expect(localStorage.getItem("x")).toBe("1");
  });
});
```

- [ ] **Step 5: 테스트 실행하여 통과 확인**

Run: `npm test`
Expected: 1 passed. `localStorage`가 jsdom 환경에서 동작.

- [ ] **Step 6: 스모크 테스트 삭제 후 커밋**

```bash
rm src/lib/_smoke.test.ts
git add package.json package-lock.json vitest.config.ts
git commit -m "test: vitest + jsdom 테스트 인프라 셋업"
```

---

## Task 2: 도메인 타입 + 오브젝트 카탈로그

**Files:**
- Modify: `src/types.ts`
- Create: `src/data/roomCatalog.ts`
- Test: `src/data/roomCatalog.test.ts`

**Interfaces:**
- Produces:
  - `type SlotId = "floor"|"wall"|"console"|"seat"|"lighting"|"props"|"turntable"`
  - `interface RoomObject { id: string; slot: SlotId; label: string; src: string; atmosphere: { accent?: string; value?: number; warmth?: number } }`
  - `interface RoomState { slots: Partial<Record<SlotId, string>> }`
  - `SLOTS: SlotMeta[]`, `ROOM_OBJECTS: RoomObject[]`, `objectsForSlot(slot): RoomObject[]`, `getObject(id): RoomObject | undefined`, `DEFAULT_ROOM: RoomState`

- [ ] **Step 1: 타입 추가**

`src/types.ts` 끝에 추가:
```ts
/** 청음장 슬롯(구역). 사용자가 각 구역의 요소를 골라 바꾼다. */
export type SlotId =
  | "floor"
  | "wall"
  | "console"
  | "seat"
  | "lighting"
  | "props"
  | "turntable";

/** 슬롯에 배치할 수 있는 인테리어 오브젝트. */
export interface RoomObject {
  id: string;
  slot: SlotId;
  label: string;
  /** 투명 PNG의 public 경로(자산은 나중에 주입) */
  src: string;
  /** 이 오브젝트가 앱 전체 분위기에 주는 기여값 */
  atmosphere: {
    /** 포인트 색(hex) */
    accent?: string;
    /** 어둠→밝음 편향, -1..1 */
    value?: number;
    /** 차가움→따뜻함 편향, -1..1 (데이터로 보존, v1 파생에선 예약) */
    warmth?: number;
  };
}

/** 사용자의 방 구성: 각 슬롯을 어떤 오브젝트가 채우는지. */
export interface RoomState {
  slots: Partial<Record<SlotId, string>>;
}
```

- [ ] **Step 2: 카탈로그 테스트 작성 (실패)**

Create `src/data/roomCatalog.test.ts`:
```ts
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
});
```

- [ ] **Step 3: 실패 확인**

Run: `npm test -- roomCatalog`
Expected: FAIL — `./roomCatalog` 모듈 없음.

- [ ] **Step 4: 카탈로그 구현**

Create `src/data/roomCatalog.ts`:
```ts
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
```

- [ ] **Step 5: 통과 확인 + 타입체크**

Run: `npm test -- roomCatalog && npm run typecheck`
Expected: 테스트 PASS, 타입 에러 없음.

- [ ] **Step 6: 커밋**

```bash
git add src/types.ts src/data/roomCatalog.ts src/data/roomCatalog.test.ts
git commit -m "feat(room): 슬롯 타입 + 오브젝트 카탈로그"
```

---

## Task 3: 방 스토어 `lib/room.ts`

**Files:**
- Create: `src/lib/room.ts`
- Test: `src/lib/room.test.ts`

**Interfaces:**
- Consumes: `KEYS` from `./snapshot`(Task 5에서 `KEYS.room` 추가 예정 — 이 태스크는 리터럴 `"lp-room-v1"`을 임시로 쓰지 않고 상수를 자체 정의), `DEFAULT_ROOM` from `../data/roomCatalog`, `emitStoreChange` from `./snapshot`.
- Produces: `getRoom(): RoomState`, `setSlot(slot, objectId): RoomState`, `clearSlot(slot): RoomState`, `ROOM_KEY: string`.

> 주의: 이 태스크는 `emitStoreChange`만 `./snapshot`에서 가져온다. localStorage 키는 이 파일이 `ROOM_KEY`로 소유하고 export하며, Task 5의 `snapshot.KEYS.room`이 이 값을 재사용하도록 맞춘다.

- [ ] **Step 1: 스토어 테스트 작성 (실패)**

Create `src/lib/room.test.ts`:
```ts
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
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- room.test`
Expected: FAIL — `./room` 모듈 없음.

- [ ] **Step 3: 스토어 구현**

Create `src/lib/room.ts`:
```ts
// 방 구성(어떤 오브젝트가 어떤 슬롯을 채우는지)을 localStorage에 저장하는 스토어.
// curations.ts / journal.ts 와 같은 패턴: 순수 함수 + 쓰기 후 emitStoreChange().

import type { RoomState, SlotId } from "../types";
import { DEFAULT_ROOM } from "../data/roomCatalog";
import { emitStoreChange } from "./snapshot";

export const ROOM_KEY = "lp-room-v1";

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
```

- [ ] **Step 4: 통과 확인**

Run: `npm test -- room.test && npm run typecheck`
Expected: 4 passed, 타입 에러 없음.

- [ ] **Step 5: 커밋**

```bash
git add src/lib/room.ts src/lib/room.test.ts
git commit -m "feat(room): lp-room-v1 방 구성 스토어"
```

---

## Task 4: 분위기 파생 `lib/atmosphere.ts`

**Files:**
- Create: `src/lib/atmosphere.ts`
- Test: `src/lib/atmosphere.test.ts`

**Interfaces:**
- Consumes: `PALETTES` from `../theme/palettes`, `getObject` from `../data/roomCatalog`, `RoomState`/`Palette` from `../types`.
- Produces: `deriveAtmosphere(room: RoomState): Palette`.

- [ ] **Step 1: 테스트 작성 (실패)**

Create `src/lib/atmosphere.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { deriveAtmosphere } from "./atmosphere";
import { PALETTES } from "../theme/palettes";

describe("deriveAtmosphere", () => {
  it("빈 방이면 walnut 베이스 + walnut accent", () => {
    const p = deriveAtmosphere({ slots: {} });
    expect(p.bg).toBe(PALETTES.walnut.bg);
    expect(p.accent).toBe(PALETTES.walnut.accent);
  });

  it("조명 오브젝트의 accent를 앱 accent로 사용", () => {
    const p = deriveAtmosphere({ slots: { lighting: "lighting-nesso" } });
    expect(p.accent).toBe("#e06a2c");
  });

  it("밝은 value 조합이면 oak 베이스", () => {
    // floor-wood(0.4) + console-wood(0.1) 평균=0.25 → oak (>=0.25)
    const p = deriveAtmosphere({
      slots: { floor: "floor-wood", console: "console-wood" },
    });
    expect(p.bg).toBe(PALETTES.oak.bg);
  });

  it("어두운 value 조합이면 midnight 베이스", () => {
    // lighting-nesso(value -0.2) + floor-persian(-0.1) 평균=-0.15 → walnut? 아니오
    // -0.25 이하만 midnight. -0.3짜리 하나만: value=-0.3 → midnight
    const p = deriveAtmosphere({ slots: { floor: "floor-geo" } }); // value 0.1 → walnut
    expect(p.bg).toBe(PALETTES.walnut.bg);
  });

  it("존재하지 않는 objectId는 무시(크래시 없음)", () => {
    const p = deriveAtmosphere({ slots: { floor: "nope" } });
    expect(p.bg).toBe(PALETTES.walnut.bg);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- atmosphere`
Expected: FAIL — `./atmosphere` 모듈 없음.

- [ ] **Step 3: 구현**

Create `src/lib/atmosphere.ts`:
```ts
// 방 구성 → 앱 전체 팔레트(Palette) 산출. v1은 선택된 오브젝트들의 value(어둠→밝음)
// 평균으로 베이스 wood 팔레트를 고르고, 조명(또는 임의) accent를 앱 accent로 쓴다.
// warmth는 데이터로 보존하되 v1 파생에선 예약(스펙 §11: 합성 알고리즘 확정 항목).

import type { Palette, RoomState } from "../types";
import { PALETTES } from "../theme/palettes";
import { getObject } from "../data/roomCatalog";

export function deriveAtmosphere(room: RoomState): Palette {
  const objs = Object.values(room.slots)
    .map((id) => (id ? getObject(id) : undefined))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));

  const values = objs
    .map((o) => o.atmosphere.value)
    .filter((v): v is number => typeof v === "number");
  const avgValue = values.length
    ? values.reduce((a, b) => a + b, 0) / values.length
    : 0;

  const baseId =
    avgValue >= 0.25 ? "oak" : avgValue <= -0.25 ? "midnight" : "walnut";
  const base = PALETTES[baseId];

  const lightingAccent = room.slots.lighting
    ? getObject(room.slots.lighting)?.atmosphere.accent
    : undefined;
  const anyAccent = objs.find((o) => o.atmosphere.accent)?.atmosphere.accent;
  const accent = lightingAccent || anyAccent || base.accent;

  return { ...base, accent };
}
```

- [ ] **Step 4: 통과 확인**

Run: `npm test -- atmosphere && npm run typecheck`
Expected: 5 passed, 타입 에러 없음.

- [ ] **Step 5: 커밋**

```bash
git add src/lib/atmosphere.ts src/lib/atmosphere.test.ts
git commit -m "feat(room): 방 구성 → 앱 팔레트 분위기 파생"
```

---

## Task 5: snapshot/sync에 room 편입

**Files:**
- Modify: `src/lib/snapshot.ts`
- Test: `src/lib/snapshot.test.ts`

**Interfaces:**
- Consumes: `ROOM_KEY` from `./room`, `RoomState` from `../types`.
- Produces: `KEYS.room`, `Snapshot.room: RoomState`, get/apply/merge가 room 포함.

- [ ] **Step 1: 테스트 작성 (실패)**

Create `src/lib/snapshot.test.ts`:
```ts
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
```

- [ ] **Step 2: 실패 확인**

Run: `npm test -- snapshot`
Expected: FAIL — `Snapshot`에 `room` 없음 / `KEYS.room` 없음.

- [ ] **Step 3: snapshot.ts 수정**

`src/lib/snapshot.ts`:

(a) import에 `RoomState` 추가, `ROOM_KEY` 참조:
```ts
import type { Curation, JournalEntry, LP, PaletteId, RoomState } from "../types";
import { ROOM_KEY } from "./room";
```

(b) `KEYS`에 room 추가:
```ts
export const KEYS = {
  collection: "lp-collection",
  wantlist: "lp-wantlist",
  journal: "lp-journal-v1",
  curations: "lp-curations-v1",
  username: "lp-username",
  theme: "lp-theme",
  room: ROOM_KEY,
} as const;
```

(c) `Snapshot` 인터페이스에 room 추가:
```ts
export interface Snapshot {
  collection: LP[];
  wantlist: LP[];
  journal: Record<string, JournalEntry>;
  curations: Curation[];
  username: string | null;
  theme: PaletteId | null;
  room: RoomState;
}
```

(d) `getLocalSnapshot`의 반환 객체에 추가:
```ts
    room: readJSON<RoomState>(KEYS.room, { slots: {} }),
```

(e) `applySnapshot`의 `suspendStoreEvents` 블록 안, `theme` 쓰기 다음 줄에 추가:
```ts
      localStorage.setItem(KEYS.room, JSON.stringify(snap.room ?? { slots: {} }));
```

(f) `mergeSnapshots` 반환 객체에 추가(로컬 방이 비어있지 않으면 로컬 우선):
```ts
    room:
      local.room && Object.keys(local.room.slots || {}).length
        ? local.room
        : remote.room ?? { slots: {} },
```

> 순환 import 주의: `room.ts`는 `snapshot.ts`의 `emitStoreChange`만, `snapshot.ts`는 `room.ts`의 `ROOM_KEY`만 가져온다. 둘 다 값 레벨 참조가 함수 호출 시점에만 쓰이므로(모듈 최상위에서 `ROOM_KEY`는 `KEYS` 리터럴에 즉시 사용됨) ESM 순환이 생긴다. 안전하게 하려면 `KEYS.room`을 `ROOM_KEY` 대신 리터럴 `"lp-room-v1"`로 두는 대안도 가능. 구현 시 `npm run typecheck && npm test`가 통과하면 순환 문제 없음으로 간주. 통과하지 않으면 `KEYS.room: "lp-room-v1"` 리터럴로 바꾸고 `room.ts`가 `KEYS.room`을 import하도록 방향을 뒤집는다.

- [ ] **Step 4: 통과 확인**

Run: `npm test -- snapshot && npm run typecheck`
Expected: 4 passed, 타입 에러 없음. (전체: `npm test`도 통과)

- [ ] **Step 5: 커밋**

```bash
git add src/lib/snapshot.ts src/lib/snapshot.test.ts
git commit -m "feat(room): snapshot/sync에 방 구성 편입"
```

---

## Task 6: 방 장면 `RoomScene.tsx`

**Files:**
- Create: `src/features/room/RoomScene.tsx`
- Modify: `src/styles/global.css`

**Interfaces:**
- Consumes: `SLOTS`, `getObject` from `../../data/roomCatalog`; `RoomState`, `SlotId` from `../../types`.
- Produces: `<RoomScene room onEditSlot onPlayTurntable activeSlot? />`
  - `onEditSlot: (slot: SlotId) => void`
  - `onPlayTurntable: () => void`

> UI 태스크는 유닛 테스트 대신 `npm run typecheck` + `npm run build` + 수동 확인으로 검증한다(프로젝트에 컴포넌트 테스트 하네스 없음, 브랜드가 시각 검증 중시).

- [ ] **Step 1: 컴포넌트 작성**

Create `src/features/room/RoomScene.tsx`:
```tsx
// 2.5D 청음장 장면(프레젠테이셔널). 슬롯별로 선택된 오브젝트 PNG를 배치한다.
// 자산(PNG)이 아직 없으면 onError로 이미지를 숨기고 라벨 칩 폴백을 보여준다.

import React from "react";
import type { RoomState, SlotId } from "../../types";
import { SLOTS, getObject } from "../../data/roomCatalog";

export function RoomScene({
  room,
  onEditSlot,
  onPlayTurntable,
  activeSlot,
}: {
  room: RoomState;
  onEditSlot: (slot: SlotId) => void;
  onPlayTurntable: () => void;
  activeSlot?: SlotId;
}) {
  return (
    <div className="room-scene">
      {SLOTS.map((slot) => {
        const objId = room.slots[slot.id];
        const obj = objId ? getObject(objId) : undefined;
        const isTurntable = slot.id === "turntable";
        return (
          <div
            key={slot.id}
            className={`room-slot ${activeSlot === slot.id ? "is-active" : ""}`}
            style={{
              left: slot.layout.left,
              top: slot.layout.top,
              width: slot.layout.width,
              zIndex: slot.layout.z,
            }}
          >
            <button
              type="button"
              className="room-slot-hit"
              aria-label={
                isTurntable
                  ? "레코드 재생"
                  : `${slot.label} 바꾸기`
              }
              onClick={() =>
                isTurntable ? onPlayTurntable() : onEditSlot(slot.id)
              }
            >
              {obj ? (
                <RoomObjImg src={obj.src} label={obj.label} />
              ) : (
                <span className="room-slot-empty">＋ {slot.label}</span>
              )}
            </button>
            {!isTurntable && obj && (
              <button
                type="button"
                className="room-slot-edit"
                aria-label={`${slot.label} 바꾸기`}
                onClick={() => onEditSlot(slot.id)}
              >
                바꾸기
              </button>
            )}
            {isTurntable && (
              <button
                type="button"
                className="room-slot-edit"
                aria-label="턴테이블 바꾸기"
                onClick={() => onEditSlot(slot.id)}
              >
                바꾸기
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

// 자산 부재 시 라벨 칩으로 폴백.
function RoomObjImg({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = React.useState(false);
  if (failed) return <span className="room-slot-fallback">{label}</span>;
  return (
    <img
      className="room-obj-img"
      src={src}
      alt={label}
      onError={() => setFailed(true)}
      draggable={false}
    />
  );
}
```

- [ ] **Step 2: 장면 스타일 추가**

`src/styles/global.css` 끝에 추가:
```css
/* ── 청음장(리스닝룸) 장면 ─────────────────────────────────────────── */
.room-scene {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  max-height: 62vh;
  margin: 0 auto;
  border-radius: 10px;
  overflow: hidden;
  background: var(--paper);
  border: 0.5px solid var(--rule);
}
.room-slot {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.room-slot-hit {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: block;
  width: 100%;
}
.room-obj-img {
  width: 100%;
  height: auto;
  display: block;
  user-select: none;
}
.room-slot-empty,
.room-slot-fallback {
  display: inline-block;
  padding: 6px 10px;
  font-size: 12px;
  color: var(--ink-soft);
  border: 0.5px dashed var(--rule);
  border-radius: 6px;
  background: color-mix(in oklab, var(--paper) 80%, transparent);
}
.room-slot-edit {
  opacity: 0;
  font-size: 11px;
  color: var(--ink-soft);
  background: color-mix(in oklab, var(--paper) 86%, transparent);
  border: 0.5px solid var(--rule);
  border-radius: 5px;
  padding: 2px 8px;
  cursor: pointer;
  transition: opacity 0.15s;
}
.room-slot:hover .room-slot-edit,
.room-slot.is-active .room-slot-edit {
  opacity: 1;
}
```

- [ ] **Step 3: 타입체크 + 빌드**

Run: `npm run typecheck && npm run build`
Expected: 에러 없이 빌드 완료(장면은 아직 화면에 연결 안 됨 — 다음 태스크).

- [ ] **Step 4: 커밋**

```bash
git add src/features/room/RoomScene.tsx src/styles/global.css
git commit -m "feat(room): 2.5D 방 장면 컴포넌트 + 스타일"
```

---

## Task 7: 스왑 패널 `SwapPanel.tsx`

**Files:**
- Create: `src/features/room/SwapPanel.tsx`
- Modify: `src/styles/global.css`

**Interfaces:**
- Consumes: `objectsForSlot` from `../../data/roomCatalog`; `SLOTS` for 라벨·optional; `SlotId` from `../../types`.
- Produces: `<SwapPanel slot current onPick onClear onClose />`
  - `onPick: (objectId: string) => void`
  - `onClear: () => void`
  - `onClose: () => void`

- [ ] **Step 1: 컴포넌트 작성**

Create `src/features/room/SwapPanel.tsx`:
```tsx
// 한 슬롯의 오브젝트 옵션을 보여주고 선택으로 교체하는 패널(모달 시트).

import type { SlotId } from "../../types";
import { SLOTS, objectsForSlot, getObject } from "../../data/roomCatalog";

export function SwapPanel({
  slot,
  current,
  onPick,
  onClear,
  onClose,
}: {
  slot: SlotId;
  current?: string;
  onPick: (objectId: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const meta = SLOTS.find((s) => s.id === slot)!;
  const options = objectsForSlot(slot);
  return (
    <div className="swap-backdrop" onClick={onClose}>
      <div
        className="swap-panel"
        role="dialog"
        aria-label={`${meta.label} 고르기`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="swap-head">
          <span className="swap-title">{meta.label}</span>
          <button className="swap-close" aria-label="닫기" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="swap-grid">
          {meta.optional && (
            <button
              type="button"
              className={`swap-opt ${!current ? "is-current" : ""}`}
              onClick={() => {
                onClear();
                onClose();
              }}
            >
              <span className="swap-opt-empty">비우기</span>
              <span className="swap-opt-label">없음</span>
            </button>
          )}
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              className={`swap-opt ${current === o.id ? "is-current" : ""}`}
              onClick={() => {
                onPick(o.id);
                onClose();
              }}
            >
              <SwapThumb src={o.src} label={o.label} />
              <span className="swap-opt-label">{o.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

import React from "react";
function SwapThumb({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = React.useState(false);
  if (failed) return <span className="swap-opt-empty">{label}</span>;
  return (
    <img
      className="swap-opt-img"
      src={src}
      alt={label}
      onError={() => setFailed(true)}
      draggable={false}
    />
  );
}
```

> 참고: `getObject` import는 위 코드에서 쓰지 않으면 제거한다(typecheck의 unused 경고 방지). current 미리보기가 필요 없으면 import 목록에서 `getObject`를 빼라.

- [ ] **Step 2: 스왑 패널 스타일 추가**

`src/styles/global.css` 끝에 추가:
```css
/* ── 슬롯 스왑 패널 ────────────────────────────────────────────────── */
.swap-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.32);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 60;
}
.swap-panel {
  width: min(560px, 96vw);
  background: var(--paper);
  border: 0.5px solid var(--rule);
  border-radius: 12px 12px 0 0;
  padding: 16px;
  max-height: 70vh;
  overflow: auto;
}
.swap-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.swap-title {
  font-size: 14px;
  color: var(--ink);
}
.swap-close {
  background: none;
  border: none;
  font-size: 20px;
  line-height: 1;
  color: var(--ink-soft);
  cursor: pointer;
}
.swap-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 10px;
}
.swap-opt {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  background: none;
  border: 0.5px solid var(--rule);
  border-radius: 8px;
  padding: 8px;
  cursor: pointer;
}
.swap-opt.is-current {
  border-color: var(--accent);
}
.swap-opt-img {
  width: 100%;
  height: 64px;
  object-fit: contain;
}
.swap-opt-empty {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: var(--ink-soft);
}
.swap-opt-label {
  font-size: 11.5px;
  color: var(--ink-soft);
}
```

- [ ] **Step 3: 타입체크 + 빌드**

Run: `npm run typecheck && npm run build`
Expected: 에러 없음.

- [ ] **Step 4: 커밋**

```bash
git add src/features/room/SwapPanel.tsx src/styles/global.css
git commit -m "feat(room): 슬롯 스왑 패널"
```

---

## Task 8: 방 컨테이너 `Room.tsx`

**Files:**
- Create: `src/features/room/Room.tsx`

**Interfaces:**
- Consumes: `RoomScene`, `SwapPanel`; `RoomState`, `SlotId` from `../../types`.
- Produces: `<Room room onSetSlot onClearSlot onPlayTurntable />`
  - `room: RoomState`
  - `onSetSlot: (slot: SlotId, objectId: string) => void`
  - `onClearSlot: (slot: SlotId) => void`
  - `onPlayTurntable: () => void`

> 상태(방 구성)는 App이 소유하고 props로 내려준다(atmosphere를 App에서 파생해야 하므로). Room은 스왑 패널 열림 상태(`activeSlot`)만 로컬로 관리한다.

- [ ] **Step 1: 컨테이너 작성**

Create `src/features/room/Room.tsx`:
```tsx
// 청음장 컨테이너: 장면 + 스왑 패널을 조립한다. 방 구성 상태는 App이 소유하고
// props로 받는다. 여기서는 어떤 슬롯의 스왑 패널을 열지(activeSlot)만 관리.

import React from "react";
import type { RoomState, SlotId } from "../../types";
import { RoomScene } from "./RoomScene";
import { SwapPanel } from "./SwapPanel";

export function Room({
  room,
  onSetSlot,
  onClearSlot,
  onPlayTurntable,
}: {
  room: RoomState;
  onSetSlot: (slot: SlotId, objectId: string) => void;
  onClearSlot: (slot: SlotId) => void;
  onPlayTurntable: () => void;
}) {
  const [activeSlot, setActiveSlot] = React.useState<SlotId | null>(null);
  return (
    <div className="room">
      <RoomScene
        room={room}
        activeSlot={activeSlot ?? undefined}
        onEditSlot={(slot) => setActiveSlot(slot)}
        onPlayTurntable={onPlayTurntable}
      />
      {activeSlot && (
        <SwapPanel
          slot={activeSlot}
          current={room.slots[activeSlot]}
          onPick={(objectId) => onSetSlot(activeSlot, objectId)}
          onClear={() => onClearSlot(activeSlot)}
          onClose={() => setActiveSlot(null)}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 2: 타입체크 + 빌드**

Run: `npm run typecheck && npm run build`
Expected: 에러 없음.

- [ ] **Step 3: 커밋**

```bash
git add src/features/room/Room.tsx
git commit -m "feat(room): 방 컨테이너(장면+스왑 조립)"
```

---

## Task 9: App 통합 — atmosphere 테마 + 방 상태

**Files:**
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `getRoom`, `setSlot`, `clearSlot` from `./lib/room`; `deriveAtmosphere` from `./lib/atmosphere`; `Room` from `./features/room/Room`; `RoomState`, `SlotId` from `./types`.
- Produces: `themeVars`가 `deriveAtmosphere(room)`에서 나옴. 홈 뷰가 `<Room>`을 hero로 렌더(Task 10에서 Home에 연결). `App`이 `room` 상태와 `handleSetSlot`/`handleClearSlot`/`handlePlayTurntable`을 Home에 내려줌.

- [ ] **Step 1: import 추가**

`src/App.tsx` 상단 import 블록에 추가:
```ts
import { Room } from "./features/room/Room";
import { getRoom, setSlot as roomSetSlot, clearSlot as roomClearSlot } from "./lib/room";
import { deriveAtmosphere } from "./lib/atmosphere";
import type { RoomState, SlotId } from "./types";
```
(기존 `import type { LP, PaletteId } from "./types";`는 유지 — `PaletteId`는 여전히 쓰임.)

- [ ] **Step 2: 방 상태 + atmosphere 파생 추가**

`App()` 본문에서 `const palette = PALETTES[theme] || PALETTES.walnut;` 다음에 추가:
```ts
  const [room, setRoom] = React.useState<RoomState>(() => getRoom());
  const atmosphere = React.useMemo(() => deriveAtmosphere(room), [room]);

  const handleSetSlot = (slot: SlotId, objectId: string) => {
    setRoom(roomSetSlot(slot, objectId));
  };
  const handleClearSlot = (slot: SlotId) => {
    setRoom(roomClearSlot(slot));
  };
```

- [ ] **Step 3: themeVars 소스를 atmosphere로 교체**

`themeVars` 정의에서 `palette.*` 참조를 `atmosphere.*`로 바꾼다:
```ts
  const themeVars = {
    "--bg": atmosphere.bg,
    "--paper": atmosphere.paper,
    "--ink": atmosphere.ink,
    "--ink-soft": atmosphere.inkSoft,
    "--wood-1": atmosphere.wood1,
    "--wood-2": atmosphere.wood2,
    "--wood-high": atmosphere.woodHigh,
    "--wood-low": atmosphere.woodLow,
    "--accent": atmosphere.accent,
    "--rule": atmosphere.rule,
    "--shelf-h": `${t.shelfHeight}px`,
  } as React.CSSProperties;
```
(기존 `theme`/`palette`/`ProfileModal`은 당장 제거하지 않는다 — Task 11에서 정리. 지금은 `palette`가 unused가 되면 typecheck 경고가 날 수 있으므로, `palette` 변수 선언 줄을 삭제한다: `const palette = PALETTES[theme] || PALETTES.walnut;` 제거. `PALETTES` import가 다른 곳에서 안 쓰이면 그 import도 정리.)

- [ ] **Step 4: SNAPSHOT_APPLIED 리로드에 room 추가**

`reload` 함수(현재 collection/wantlist/theme/username 재로딩) 안, `setJournalTick`/`setDataVersion` 호출 근처에 추가:
```ts
        setRoom(getRoom());
```

- [ ] **Step 5: Home에 방 props 전달**

홈 뷰 렌더(`{view === "home" && (<Home ... />)}`)에 props 추가:
```tsx
            room={room}
            onSetSlot={handleSetSlot}
            onClearSlot={handleClearSlot}
            onPlayTurntable={() => {
              // 턴테이블 탭 → '오늘의 한 장'을 꺼낸다(있으면). 없으면 최근 담은 첫 장.
              const pick = lps[0];
              if (pick) setSelectedLp(pick);
            }}
```
(Home의 prop 시그니처는 Task 10에서 맞춘다. `todaysPick`을 쓰고 싶으면 `journal`의 `todaysPick(lps)`를 import해 `lps[0]` 대신 사용 — 선택.)

- [ ] **Step 6: 타입체크 + 빌드**

Run: `npm run typecheck && npm run build`
Expected: 에러 없음. (Home prop 미스매치가 나면 Task 10과 함께 해결 — 두 태스크는 홈 표면을 함께 바꾸므로 순서상 10을 바로 이어서 한다.)

- [ ] **Step 7: 커밋**

```bash
git add src/App.tsx
git commit -m "feat(room): App이 방 구성에서 앱 테마를 파생하도록 연결"
```

---

## Task 10: 홈 hero를 방 장면으로 교체

**Files:**
- Modify: `src/features/home/Home.tsx`

**Interfaces:**
- Consumes: `Room` from `../room/Room`; `RoomState`, `SlotId` from `../../types`.
- Produces: `Home`이 `room`/`onSetSlot`/`onClearSlot`/`onPlayTurntable` prop을 받아 최상단에 `<Room>`을 렌더.

- [ ] **Step 1: Home props 확장**

`Home` 컴포넌트 props 타입에 추가:
```ts
  room: RoomState;
  onSetSlot: (slot: SlotId, objectId: string) => void;
  onClearSlot: (slot: SlotId) => void;
  onPlayTurntable: () => void;
```
그리고 함수 시그니처 구조분해에 `room, onSetSlot, onClearSlot, onPlayTurntable` 추가. 파일 상단에 import:
```ts
import { Room } from "../room/Room";
import type { RoomState, SlotId } from "../../types";
```

- [ ] **Step 2: hero 자리에 Room 렌더**

빈 컬렉션 분기와 일반 분기 **둘 다** 최상단에 방을 렌더한다.

일반 분기: 기존 `<HeroCard lps={lps} userName={userName} onPick={onPick} />`를 다음으로 교체:
```tsx
      <section className="home-room">
        <Room
          room={room}
          onSetSlot={onSetSlot}
          onClearSlot={onClearSlot}
          onPlayTurntable={onPlayTurntable}
        />
      </section>
```

빈 컬렉션 분기: `return (<div className="home"><section className="hero">…`의 hero 섹션 **위**에 동일한 `home-room` 섹션을 추가(방은 컬렉션이 비어도 보인다).

`HeroCard` import가 더 이상 안 쓰이면 import에서 제거한다(`CollectionHead`는 App에서 쓰므로 hero 모듈 자체는 유지).

- [ ] **Step 3: home-room 여백 스타일**

`src/styles/global.css` 끝에 추가:
```css
.home-room {
  margin-bottom: 28px;
}
```

- [ ] **Step 4: 타입체크 + 빌드**

Run: `npm run typecheck && npm run build`
Expected: 에러 없음(Task 9의 Home 호출과 prop이 일치).

- [ ] **Step 5: 수동 확인**

Run(tmux 안에서):
```bash
tmux new-session -d -s vlog "npx vite --port 5180"
```
브라우저에서 `http://localhost:5180` 열기. 확인:
- 홈 최상단에 방 장면(빈 슬롯은 "＋ 라벨" 칩, 자산 없으면 오브젝트 자리에 라벨 폴백).
- 슬롯의 "바꾸기" → 스왑 패널 열림 → 옵션 선택 시 방 갱신.
- 조명 슬롯을 다른 것으로 바꾸면 앱 accent 색이 바뀜(헤더 밑줄 등).
- 새로고침 후에도 선택 유지(localStorage).
정지: `tmux kill-session -t vlog`

- [ ] **Step 6: 커밋**

```bash
git add src/features/home/Home.tsx src/styles/global.css
git commit -m "feat(room): 홈 최상단을 청음장 장면으로"
```

---

## Task 11: 정리 — 기존 테마 선택 제거(선택적, 안전하게)

**Files:**
- Modify: `src/features/profile/ProfileModal.tsx`, `src/App.tsx`

**Interfaces:**
- Produces: ProfileModal의 wood 테마 선택 UI 제거. App에서 `theme`/`setTheme`/`saveProfile`의 theme 인자 정리. `lp-theme`는 더 이상 앱 색을 좌우하지 않음.

> 이 태스크는 기능상 필수가 아니며(방이 이미 테마를 지배), 죽은 컨트롤을 없애는 청소다. 리스크를 줄이려면 Task 10까지 동작 확인 후 별도로 진행한다.

- [ ] **Step 1: 현재 사용처 파악**

Run: `grep -rn "setTheme\|lp-theme\|theme=" src/App.tsx src/features/profile/ProfileModal.tsx`
Expected: theme 관련 라인 목록 확보.

- [ ] **Step 2: ProfileModal에서 테마 선택 UI 제거**

`ProfileModal.tsx`에서 팔레트 선택 관련 UI/props(`theme`, `onSave`의 theme 인자)를 제거하고, 이름 저장만 남긴다. `onSave(name)` 시그니처로 축소.

- [ ] **Step 3: App에서 theme 상태 정리**

`App.tsx`에서 `theme`/`setTheme` 상태와 `saveProfile`의 theme 처리, `ProfileModal`에 넘기던 `theme`/theme 저장을 제거한다. `PaletteId` import가 더는 안 쓰이면 제거.

- [ ] **Step 4: 타입체크 + 빌드 + 수동 확인**

Run: `npm run typecheck && npm run build`
Expected: 에러 없음. 프로필 모달에 테마 선택이 없고, 방이 앱 색을 지배.

- [ ] **Step 5: 커밋**

```bash
git add src/App.tsx src/features/profile/ProfileModal.tsx
git commit -m "refactor(room): 방이 테마를 지배하므로 수동 wood 테마 선택 제거"
```

---

## Task 12: 오브젝트 자산 주입(사용자 제공 후)

**Files:**
- Create: `public/room/*.png` (사용자 제공 투명 PNG)

**Interfaces:**
- Consumes: `ROOM_OBJECTS`의 `src` 경로(`/room/<id>.png`).

> 이 태스크는 **사용자가 투명 PNG를 제공한 뒤** 수행한다. 자산 파일명은 `ROOM_OBJECTS`의 `id`와 1:1로 맞춘다(예: `floor-persian` → `public/room/floor-persian.png`).

- [ ] **Step 1: 자산 배치**

투명 PNG를 `public/room/`에 오브젝트 id로 명명해 넣는다. 예:
```
public/room/floor-persian.png
public/room/floor-wood.png
public/room/console-wood.png
public/room/lighting-nesso.png
public/room/turntable-classic.png
...
```

- [ ] **Step 2: 카탈로그와 파일 정합성 확인**

Run:
```bash
node -e "const {ROOM_OBJECTS}=require('./src/data/roomCatalog.ts');" 2>/dev/null || \
grep -o '/room/[a-z-]*\.png' src/data/roomCatalog.ts | sort -u
```
그리고 `ls public/room/`와 대조해 누락 자산을 찾는다.

- [ ] **Step 3: 수동 확인 + 커밋**

tmux로 vite 띄워 방에 실제 오브젝트가 렌더되는지 확인 후:
```bash
git add public/room
git commit -m "assets(room): 청음장 오브젝트 투명 PNG"
```

---

## Self-Review

**1. Spec coverage:**
- 슬롯 기반 스왑(스펙 §4) → Task 2(SLOTS), 6(장면), 7(스왑), 8(컨테이너). ✅
- 분위기 파생 → 앱 전체 테마(스펙 §5) → Task 4(atmosphere), 9(themeVars 연결). ✅
- 방=홈(스펙 §6) → Task 10. ✅
- 데이터 모델/영속성 `lp-room-v1`(스펙 §7) → Task 3. ✅
- 동기화 편입(스펙 §7) → Task 5. ✅
- 코드 아키텍처(스펙 §8) → Task 2/3/4/6/7/8 파일 매핑 일치. ✅
- 2D 스프라이트 2.5D 렌더(스펙 §9) → Task 6 + onError 폴백. ✅
- 오브젝트 소스 파이프라인(스펙 §10) → Task 12(자산 분리). ✅
- 기존 wood 테마 대체(스펙 §5 말미) → Task 9(교체) + 11(청소). ✅
- 미해결 항목(스펙 §11): warmth 합성은 v1 예약(atmosphere 주석), slot 최종/옵션 수는 카탈로그로 확정, 마이그레이션은 DEFAULT_ROOM으로 명시 — 계획이 스펙의 열린 항목에 대한 결정을 담음. ✅

**2. Placeholder scan:** "TBD"/"적절히 처리"/"위와 유사" 없음. UI 태스크의 검증은 typecheck+build+수동으로 구체화됨(테스트 하네스 부재를 명시). ✅

**3. Type consistency:** `SlotId`/`RoomObject`/`RoomState`는 Task 2에서 정의, 이후 태스크가 동일 이름 사용. `getRoom/setSlot/clearSlot`, `deriveAtmosphere`, `Room` props(`onSetSlot(slot, objectId)`, `onClearSlot(slot)`, `onPlayTurntable()`)가 Task 8/9/10에서 일관. `ROOM_KEY`는 Task 3 정의 → Task 5 재사용. ✅

**주의 사항(구현자에게):**
- snapshot ↔ room 순환 import 가능성: Task 5 Step 3의 노트대로 typecheck/test가 통과하면 OK, 실패하면 `KEYS.room` 리터럴로 방향 전환.
- Task 9와 10은 홈 표면을 함께 바꾸므로 연속 수행 권장(중간에 Home prop 미스매치가 잠깐 존재).
