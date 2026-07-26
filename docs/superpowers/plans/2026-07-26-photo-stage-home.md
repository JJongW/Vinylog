# Photo Stage 홈 재설계 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 홈을 실사 사진(`refe_1.jpg`) 무대로 재설계 — 사진이 풀블리드 배경, 그 위에 내 LP 스파인 책장·교체 모형·도는 레코드를 사진 좌표에 정렬.

**Architecture:** 고정 비율 "스테이지" 컨테이너(사진과 동일 프레임)를 뷰포트에 맞춰 스케일하고, 모든 오버레이를 스테이지 대비 %좌표로 절대 배치. 클린 플레이트가 없어도 **개발 중엔 refe_1을 임시 배경**으로 써 좌표 캘리브레이션(동일 프레임 → 좌표 재사용). LP 책장은 기존 `Spine` 재사용, 클릭 → 기존 `Detail` 모달(시그니처 슬라이드아웃). 새 의존성 0.

**Tech Stack:** Vite + React 18 + TS, 단일 `global.css`, vitest, 헤드리스 Chrome 스크린샷.

## Global Constraints

- 새 npm 의존성 금지.
- 브랜드: 이모지 금지, 발광/펄스 금지, 헤어라인 `.5px`, 카드는 모달만. 폰트 Pretendard(워드마크만 Instrument Serif).
- 모든 모션은 `@media (prefers-reduced-motion: reduce)`에서 정지(기존 전역 `*` 가드가 `animation-duration`을 0으로 강제 — 새 키프레임은 자동 커버, 슬라이드 transition은 해당 가드가 `transition-duration`도 0으로 만듦).
- 에셋은 **사용자 AI 워크플로로 생성**(코드가 만들지 않음). 코드는 에셋 부재 시 폴백해야 함: 배경은 `refe_1.jpg`(임시), 오브젝트 PNG는 `<img onError>`로 숨김.
- 스테이지 좌표는 `refe_1.jpg`(1200×1500) 픽셀 기준 %환산. 클린 플레이트는 동일 프레임이라 좌표 불변.
- 테스트: `npm run test`(vitest) + `npm run typecheck` 그린 유지.

## 파일 구조

- **생성** `public/room/stage/plate.jpg` — 개발용 임시 배경 = refe_1 복사본(나중에 클린 플레이트로 교체).
- **생성** `src/data/stageCatalog.ts` — 스테이지 슬롯 메타(좌표 %) + 교체 모형 오브젝트 카탈로그 + 기본값. (기존 `roomCatalog.ts` 대체 역할.)
- **생성** `src/features/room/PhotoStage.tsx` — 스테이지 컨테이너: 배경 + 오버레이 슬롯 + LP 책장 + 도는 레코드 조립.
- **생성** `src/features/room/PhotoShelf.tsx` — 레코드 줄 영역의 바 스파인 책장(가로 스크롤).
- **생성** `src/features/room/StageDisc.tsx` — 턴테이블 플래터 회전 레코드.
- **수정** `src/features/shelf/Shelf.tsx` — `Spine` export(재사용).
- **수정** `src/features/home/Home.tsx` — `<Room>` → `<PhotoStage>` 교체, `onPick` 전달.
- **수정** `src/features/room/SwapPanel.tsx` — 교체 모형 컷아웃 썸네일(기존 재사용).
- **수정** `src/App.tsx` — 홈에 스테이지용 props(선택 LP, 컬렉션) 연결, 스크롤 그리드 상태. deriveAtmosphere 테마 구동 은퇴(Task 6).
- **수정** `src/styles/global.css` — 스테이지/책장/디스크/스크롤그리드 스타일.
- **생성** `docs/asset-prompts-photo-stage.md` — 사용자용 에셋 생성 프롬프트(클린 플레이트 + 컷아웃).
- **테스트** `src/data/stageCatalog.test.ts`, `src/features/room/photoShelf.test.ts`(용량 슬라이싱).

## 알려진 리스크 / 이월

- 클린 플레이트 생성은 사용자 몫(에셋 프롬프트 제공). 코드는 refe_1 임시 배경으로 완성·검증.
- 세로 사진 반응형: 스테이지는 고정 비율(4:5) 박스로, 뷰포트에 `contain`/`cover` 스케일. 좌표는 스테이지 내부 %라 스케일 무관.
- 모바일 스파인 터치 타깃은 Task 3 스크린샷에서 확인.

---

### Task 1: 스테이지 스캐폴드 + 배경 (홈에 마운트)

고정 비율 스테이지 컨테이너 + 풀블리드 배경(임시 refe_1)을 만들어 홈의 `<Room>`을 대체한다.

**Files:**
- Create: `public/room/stage/plate.jpg` (= refe_1 복사)
- Create: `src/features/room/PhotoStage.tsx`
- Modify: `src/features/home/Home.tsx`
- Modify: `src/styles/global.css`

**Interfaces:**
- Produces: `PhotoStage({ lps, room, onPick, onSetSlot, onClearSlot, onPlayTurntable })` — 이후 Task가 내부에 슬롯/책장/디스크를 채움. 이 Task에선 배경 + 빈 스테이지만.

- [ ] **Step 1: 임시 배경 에셋 배치**

```bash
mkdir -p public/room/stage
cp Vinylog_image_refe/refe/refe_1.jpg public/room/stage/plate.jpg
ls -la public/room/stage/plate.jpg
```

- [ ] **Step 2: PhotoStage 컴포넌트(배경 + 빈 스테이지)**

`src/features/room/PhotoStage.tsx`:
```tsx
// 실사 사진 무대. 고정 비율(4:5) 스테이지를 뷰포트에 맞춰 스케일하고,
// 내부 오버레이는 스테이지 대비 %좌표로 절대 배치한다(Task 2~4).
import React from "react";
import type { LP, RoomState, SlotId } from "../../types";

export function PhotoStage({
  lps,
  room,
  onPick,
  onSetSlot,
  onClearSlot,
  onPlayTurntable,
}: {
  lps: LP[];
  room: RoomState;
  onPick: (lp: LP) => void;
  onSetSlot: (slot: SlotId, objectId: string) => void;
  onClearSlot: (slot: SlotId) => void;
  onPlayTurntable: () => void;
}) {
  return (
    <div className="stage">
      <div className="stage-frame">
        <img
          className="stage-plate"
          src="/room/stage/plate.jpg"
          alt=""
          aria-hidden="true"
          draggable={false}
        />
        {/* Task 2: 교체 모형 슬롯 · Task 3: LP 책장 · Task 4: 도는 레코드 */}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 스테이지 CSS**

`src/styles/global.css`의 `.home-room` 규칙 근처에 추가:
```css
    /* ── Photo Stage ─────────────────────────────────────────── */
    .stage { width: 100%; display: flex; justify-content: center; }
    .stage-frame {
      position: relative;
      width: 100%;
      max-width: 1120px;
      aspect-ratio: 4 / 5;      /* refe_1 = 1200×1500 */
      max-height: 84vh;
      margin: 0 auto;
      border-radius: 10px;
      overflow: hidden;
    }
    .stage-plate {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      user-select: none;
    }
```

- [ ] **Step 4: 홈에 마운트**

`src/features/home/Home.tsx`에서 `import { Room } from "../room/Room";` → `import { PhotoStage } from "../room/PhotoStage";`. 두 곳의 `<section className="home-room"><Room .../></section>` 블록을 각각 아래로 교체:
```tsx
      <section className="home-room">
        <PhotoStage
          lps={lps}
          room={room}
          onPick={onPick}
          onSetSlot={onSetSlot}
          onClearSlot={onClearSlot}
          onPlayTurntable={onPlayTurntable}
        />
      </section>
```
(빈 책장 분기와 일반 분기 둘 다.)

- [ ] **Step 5: 타입·빌드·스크린샷**

```bash
npm run typecheck
```
Expected: 통과.

스크린샷(임시 배경이 스테이지로 렌더되는지):
```bash
PORT=5190
(npx vite --port $PORT --strictPort >/tmp/vite.log 2>&1 &) ; sleep 4
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --hide-scrollbars --window-size=1300,1000 --virtual-time-budget=4000 \
  --screenshot=/tmp/stage-task1.png http://localhost:$PORT/ >/dev/null 2>&1
pkill -f "vite --port $PORT"
```
`/tmp/stage-task1.png`에서 refe_1이 스테이지로 꽉 차게 렌더되는지 확인.

- [ ] **Step 6: 커밋**

```bash
git add public/room/stage/plate.jpg src/features/room/PhotoStage.tsx src/features/home/Home.tsx src/styles/global.css
git commit -m "feat(home): Photo Stage 스캐폴드 — 실사 배경 스테이지로 Room 대체"
```

---

### Task 2: 교체 모형 슬롯 (turntable · plant · album)

사진 좌표에 정렬된 교체 가능한 오브젝트 오버레이 + 카탈로그 + 스왑 패널.

**Files:**
- Create: `src/data/stageCatalog.ts`
- Create/Modify: `src/features/room/PhotoStage.tsx`
- Modify: `src/features/room/SwapPanel.tsx` (컷아웃 썸네일 — 이미 posters 분기 있음; src 있는 오브젝트는 기존 `<img>` 경로로 동작)
- Test: `src/data/stageCatalog.test.ts`

**Interfaces:**
- Produces:
  - `STAGE_SLOTS: { id: SlotId; label: string; layout: {left:string; top:string; width:string; z:number} }[]` — 좌표는 refe_1 기준 %.
  - `STAGE_OBJECTS: RoomObject[]` (기존 `RoomObject` 타입 재사용; `src` = 컷아웃 PNG 경로).
  - `objectsForSlot(slot)`, `getObject(id)`, `DEFAULT_STAGE: RoomState`.
- Consumes: 기존 `RoomState`, `SlotId`, `RoomObject` from `types.ts`. 기존 `lib/room.ts` 스토어(`getRoom/setSlot/clearSlot`) 그대로 사용(슬롯 id만 새 것).

- [ ] **Step 1: 실패 테스트**

`src/data/stageCatalog.test.ts`:
```ts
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
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npm run test -- stageCatalog`
Expected: FAIL(모듈 없음).

- [ ] **Step 3: stageCatalog 구현**

먼저 `SlotId`를 새 무대 슬롯으로 확장. `src/types.ts`의 `SlotId` 유니온에 `"plant" | "album"` 추가(기존 `turntable` 유지; `floor/wall/console/seat/lighting/props`는 남겨도 무방하나 무대에선 미사용).

`src/data/stageCatalog.ts`:
```ts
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
  { id: "turntable", label: "턴테이블", layout: { left: "50%", top: "70%", width: "26%", z: 3 } },
  { id: "plant", label: "화분", layout: { left: "14%", top: "70%", width: "16%", z: 3 } },
  { id: "album", label: "앨범", layout: { left: "82%", top: "70%", width: "16%", z: 3 } },
];

export const STAGE_OBJECTS: RoomObject[] = [
  { id: "tt-classic", slot: "turntable", label: "클래식 턴테이블", src: "/room/stage/turntable-classic.png", platter: { left: "50%", top: "38%", size: "40%" }, atmosphere: {} },
  { id: "tt-white", slot: "turntable", label: "화이트 턴테이블", src: "/room/stage/turntable-white.png", platter: { left: "50%", top: "38%", size: "40%" }, atmosphere: {} },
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
```

`RoomObject.platter?`는 선행 작업에서 이미 존재. `atmosphere`는 필수 필드라 빈 객체로 둔다(테마 파생 은퇴, Task 6에서 미사용화).

- [ ] **Step 4: 테스트 통과**

Run: `npm run test -- stageCatalog`
Expected: PASS.

- [ ] **Step 5: PhotoStage에 슬롯 렌더**

`PhotoStage.tsx`에 import + 상태 추가하고 배경 `<img>` 아래에 슬롯 오버레이 + 스왑 패널을 렌더:
```tsx
import { STAGE_SLOTS, getObject, objectsForSlot, DEFAULT_STAGE } from "../../data/stageCatalog";
import { SwapPanel } from "./SwapPanel";
```
컴포넌트 본문:
```tsx
  const [activeSlot, setActiveSlot] = React.useState<SlotId | null>(null);
```
배경 `<img>` 다음에. **마이그레이션:** 저장된 방(`room.slots`)엔 옛 슬롯만 있고 무대 슬롯(plant/album)은 없을 수 있으므로, 슬롯 미설정 시 `DEFAULT_STAGE`로 폴백한다:
```tsx
        {STAGE_SLOTS.map((slot) => {
          const objId = room.slots[slot.id] ?? DEFAULT_STAGE.slots[slot.id];
          const obj = objId ? getObject(objId) : undefined;
          const isTt = slot.id === "turntable";
          const layout = { ...slot.layout, ...obj?.layout };
          return (
            <div
              key={slot.id}
              className="stage-slot"
              style={{ left: layout.left, top: layout.top, width: layout.width, zIndex: layout.z }}
            >
              <button
                type="button"
                className="stage-slot-hit"
                aria-label={isTt ? "레코드 재생" : `${slot.label} 바꾸기`}
                onClick={() => (isTt ? onPlayTurntable() : setActiveSlot(slot.id))}
              >
                {obj && (
                  <img className="stage-obj-img" src={obj.src} alt={obj.label}
                       onError={(e) => ((e.target as HTMLImageElement).style.visibility = "hidden")}
                       draggable={false} />
                )}
              </button>
              {obj && (
                <button type="button" className="stage-slot-edit"
                        onClick={() => setActiveSlot(slot.id)}>바꾸기</button>
              )}
            </div>
          );
        })}
```
스왑 패널(스테이지 카탈로그를 쓰도록 `objectsForSlot` 주입). 기존 `SwapPanel`은 `objectsForSlot`을 `../../data/roomCatalog`에서 import한다 — 스테이지용으로 재사용하려면 `SwapPanel`에 `options?: RoomObject[]` prop을 받아 있으면 그걸 쓰도록 최소 수정하고, PhotoStage에서 `options={objectsForSlot(activeSlot)}` 전달. 렌더:
```tsx
      {activeSlot && (
        <SwapPanel
          slot={activeSlot}
          options={objectsForSlot(activeSlot)}
          current={room.slots[activeSlot]}
          onPick={(oid) => { onSetSlot(activeSlot, oid); setActiveSlot(null); }}
          onClear={() => { onClearSlot(activeSlot); setActiveSlot(null); }}
          onClose={() => setActiveSlot(null)}
        />
      )}
```
`SwapPanel` 수정: 시그니처에 `options?: RoomObject[]` 추가, `const opts = options ?? objectsForSlot(slot);` 로 기존 동작 보존. `meta.label`은 스테이지 슬롯엔 없을 수 있으니 `SLOTS.find(...)?.label ?? slot`로 폴백.

- [ ] **Step 6: 슬롯 CSS**

```css
    .stage-slot { position: absolute; transform: translate(-50%, -100%); }
    .stage-slot-hit { background: none; border: 0; padding: 0; cursor: pointer; display: block; width: 100%; }
    .stage-obj-img { width: 100%; height: auto; display: block; user-select: none; }
    .stage-slot-edit {
      position: absolute; top: 100%; left: 50%; transform: translateX(-50%);
      opacity: 0; font-size: 11px; color: var(--ink-soft);
      background: color-mix(in oklab, var(--paper) 86%, transparent);
      border: .5px solid var(--rule); border-radius: 5px; padding: 2px 8px;
      cursor: pointer; transition: opacity .15s;
    }
    .stage-slot:hover .stage-slot-edit { opacity: 1; }
```

- [ ] **Step 7: 타입·테스트·스크린샷·커밋**

```bash
npm run typecheck && npm run test
```
Expected: 통과(오브젝트 PNG는 아직 없어 onError로 숨겨짐 — 슬롯 히트영역만 존재, 정상).

스크린샷으로 슬롯 편집칩이 좌표에 뜨는지 확인(refe_1 위에). 그다음:
```bash
git add src/types.ts src/data/stageCatalog.ts src/data/stageCatalog.test.ts src/features/room/PhotoStage.tsx src/features/room/SwapPanel.tsx src/styles/global.css
git commit -m "feat(home): 무대 교체 모형 슬롯(turntable/plant/album) + 스왑 패널 재사용"
```

---

### Task 3: LP 책장 오버레이 (내 컬렉션 스파인)

레코드 줄 영역에 내 LP 스파인을 프레임 없이 렌더. 클릭 → 기존 `onPick` → Detail 슬라이드아웃. 넘치면 가로 스크롤.

**Files:**
- Modify: `src/features/shelf/Shelf.tsx` (`Spine` export)
- Create: `src/features/room/PhotoShelf.tsx`
- Create/Modify: `src/features/room/PhotoStage.tsx`
- Modify: `src/styles/global.css`
- Test: `src/features/room/photoShelf.test.ts` (용량 슬라이싱 순수 함수)

**Interfaces:**
- Consumes: `Spine`(Shelf에서 export), `LP`.
- Produces: `PhotoShelf({ lps, onPick })` + 순수 함수 `stageShelfLps(lps: LP[], max?: number): LP[]`(최근순 슬라이스; 정렬은 이미 App/Home에서 addedAt 순으로 넘어오나, 안전하게 앞에서 max개 취함).

- [ ] **Step 1: 실패 테스트(순수 함수)**

`src/features/room/photoShelf.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { stageShelfLps } from "./PhotoShelf";

const mk = (n: number) => Array.from({ length: n }, (_, i) => ({ id: "id" + i }) as any);

describe("stageShelfLps", () => {
  it("max개까지만, 순서 보존", () => {
    const out = stageShelfLps(mk(50), 30);
    expect(out.length).toBe(30);
    expect(out[0].id).toBe("id0");
  });
  it("적으면 그대로", () => {
    expect(stageShelfLps(mk(5), 30).length).toBe(5);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npm run test -- photoShelf`
Expected: FAIL(모듈/함수 없음).

- [ ] **Step 3: `Spine` export**

`src/features/shelf/Shelf.tsx`에서 `Spine` 컴포넌트 선언을 `export function Spine(...)`로(또는 `function Spine` 위에 `export`) 변경. `ShelfFiller`는 그대로 둠(무대에선 미사용).

- [ ] **Step 4: PhotoShelf 구현**

`src/features/room/PhotoShelf.tsx`:
```tsx
// 실사 무대의 레코드 줄 — 나무 프레임 없이 스파인만 가로로. 넘치면 가로 스크롤.
// 클릭 → onPick → 기존 Detail 슬라이드아웃(시그니처).
import React from "react";
import type { LP } from "../../types";
import { Spine } from "../shelf/Shelf";

export function stageShelfLps(lps: LP[], max = 30): LP[] {
  return lps.slice(0, max);
}

export function PhotoShelf({ lps, onPick }: { lps: LP[]; onPick: (lp: LP) => void }) {
  const [focused, setFocused] = React.useState<LP | null>(null);
  const shown = stageShelfLps(lps);
  return (
    <div className="stage-shelf" role="list">
      {shown.map((lp) => (
        <Spine
          key={lp.id}
          lp={lp}
          onClick={() => onPick(lp)}
          isSelected={focused?.id === lp.id}
          onHover={setFocused}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 5: 테스트 통과**

Run: `npm run test -- photoShelf`
Expected: PASS.

- [ ] **Step 6: PhotoStage에 책장 오버레이 삽입**

`PhotoStage.tsx` 슬롯 맵 앞(또는 뒤, z 낮게)에 레코드 줄 영역 오버레이 추가:
```tsx
import { PhotoShelf } from "./PhotoShelf";
```
배경 다음, 슬롯 앞:
```tsx
        <div className="stage-shelf-slot">
          <PhotoShelf lps={lps} onPick={onPick} />
        </div>
```

- [ ] **Step 7: 책장 CSS (좌표 = refe_1 레코드 줄 영역)**

```css
    /* 레코드 줄 영역 — refe_1의 서있는 LP 자리(초기 근사, 스크린샷 튜닝) */
    .stage-shelf-slot {
      position: absolute;
      left: 21%; right: 45%;
      top: 54%;                 /* 밑변이 상판 라인에 닿게 */
      bottom: 30%;
      z-index: 2;
      display: flex;
      align-items: flex-end;
    }
    .stage-shelf {
      display: flex;
      align-items: flex-end;
      gap: 2px;
      width: 100%;
      height: 100%;
      overflow-x: auto;
      overflow-y: hidden;
      scrollbar-width: none;
    }
    .stage-shelf::-webkit-scrollbar { display: none; }
```
(스파인 자체 크기는 기존 `.spine` 규칙을 따름; 무대 영역 높이에 맞도록 `.stage-shelf .spine { height: 100%; }`가 필요하면 추가.)

- [ ] **Step 8: 타입·테스트·스크린샷(중요: LP 있는 상태)**

기본 컬렉션이 비어 있으면 스파인이 안 보인다. 스크린샷 전 localStorage에 샘플을 넣거나, 임시로 `SAMPLE_LPS`를 채워 확인 후 되돌린다. 대신 헤드리스에서 `--user-data-dir` 프로필에 seed하기 번거로우므로: 브라우저에서 몇 장 추가 후 스크린샷, 또는 `stageShelfLps` 단위테스트로 로직 보장 + 스파인 렌더는 육안 1회.

```bash
npm run typecheck && npm run test
```
스크린샷으로 스파인이 레코드 줄 영역에 밑변 정렬로 꽂히는지 확인, `stage-shelf-slot` 좌표(`left/right/top/bottom`)를 refe_1에 맞게 미세 조정.

- [ ] **Step 9: 커밋**

```bash
git add src/features/shelf/Shelf.tsx src/features/room/PhotoShelf.tsx src/features/room/PhotoStage.tsx src/features/room/photoShelf.test.ts src/styles/global.css
git commit -m "feat(home): 레코드 줄에 내 LP 스파인 책장(가로 스크롤) + 클릭 시 Detail"
```

---

### Task 4: 턴테이블 도는 레코드 (커버 아트 원반)

턴테이블 플래터 위에 현재/최근 LP 커버를 라벨로 한 원반이 상시 느리게 회전.

**Files:**
- Create: `src/features/room/StageDisc.tsx`
- Modify: `src/features/room/PhotoStage.tsx`
- Modify: `src/styles/global.css`

**Interfaces:**
- Consumes: `LP`, 턴테이블 오브젝트의 `platter` 좌표, 커버 URL(`lp.coverImage` 또는 없으면 단색 라벨).
- Produces: `StageDisc({ lp, platter })` — `platter: {left,top,size}`(슬롯 대비 %).

- [ ] **Step 1: StageDisc 구현**

`src/features/room/StageDisc.tsx`:
```tsx
// 턴테이블 플래터 위 회전 레코드 — 라벨은 현재/최근 LP 커버, 상시 느린 회전.
import React from "react";
import type { LP } from "../../types";

export function StageDisc({
  lp,
  platter,
}: {
  lp?: LP;
  platter: { left: string; top: string; size: string };
}) {
  return (
    <span
      className="stage-disc"
      aria-hidden="true"
      style={{ left: platter.left, top: platter.top, width: platter.size }}
    >
      <span
        className="stage-disc-label"
        style={
          lp?.coverImage
            ? { backgroundImage: `url(${lp.coverImage})` }
            : { background: lp?.spineColor || "var(--wood-1)" }
        }
      />
    </span>
  );
}
```

- [ ] **Step 2: PhotoStage에서 턴테이블 슬롯에 디스크 얹기**

턴테이블 슬롯 렌더 내부(`isTt && obj?.platter`)에 추가:
```tsx
import { StageDisc } from "./StageDisc";
```
슬롯 div 안, `stage-slot-hit` 다음:
```tsx
              {isTt && obj?.platter && (
                <StageDisc lp={lps[0]} platter={obj.platter} />
              )}
```
(`lps[0]` = 최근 담은 첫 장; 향후 '재생 중' 상태로 교체 가능 — `ponytail:` 최근-장 기준, 재생 상태 연동은 후속.)

- [ ] **Step 3: 디스크 CSS**

```css
    .stage-disc {
      position: absolute; aspect-ratio: 1; border-radius: 50%;
      transform: translate(-50%, -50%);
      background: #17140f;
      box-shadow: 0 1px 6px rgba(0,0,0,.35);
      z-index: 1; pointer-events: none;
      animation: stage-spin 3.4s linear infinite;
      display: flex; align-items: center; justify-content: center;
    }
    .stage-disc-label {
      width: 34%; height: 34%; border-radius: 50%;
      background-size: cover; background-position: center;
      box-shadow: 0 0 0 .5px rgba(0,0,0,.4);
    }
    @keyframes stage-spin { to { transform: translate(-50%, -50%) rotate(360deg); } }
```
(reduced-motion 전역 가드가 회전 정지.)

- [ ] **Step 4: 타입·스크린샷·커밋**

```bash
npm run typecheck && npm run test
```
스크린샷으로 디스크가 턴테이블 플래터 위에 앉는지 확인, `platter` 좌표 미세 조정(턴테이블 컷아웃이 아직 없으면 슬롯 히트영역 기준 위치만 확인).

```bash
git add src/features/room/StageDisc.tsx src/features/room/PhotoStage.tsx src/styles/global.css
git commit -m "feat(home): 턴테이블 플래터 위 커버-라벨 회전 레코드"
```

---

### Task 5: 스크롤 리빌 컬렉션 그리드

아래로 스크롤하면 사진이 살짝 어두워지며 컬렉션 그리드가 위로 올라온다.

**Files:**
- Modify: `src/features/home/Home.tsx`
- Modify: `src/styles/global.css`

**Interfaces:**
- Consumes: 기존 Home의 `lps`, `onPick`, `onGoToShelf`. 기존 `최근 담은`/`책장 미리보기` 섹션이 곧 "스크롤 리빌 그리드" 역할 — 새 컴포넌트 없이 **CSS 스크롤 연출**만 입힌다(YAGNI: 이미 스테이지 아래에 콘텐츠가 흐르므로, 스테이지를 sticky/full-height로 두면 스크롤 시 아래 콘텐츠가 그 위로 자연히 올라옴).

- [ ] **Step 1: 스테이지를 뷰포트 높이로, 아래 콘텐츠가 겹쳐 올라오게**

`global.css`:
```css
    .home-room { position: sticky; top: 0; z-index: 0; }
    /* 스테이지 아래 콘텐츠 패널이 사진 위로 올라오며 종이 배경을 가짐 */
    .home > .home-section:first-of-type,
    .home > .hero { position: relative; z-index: 1; background: var(--bg); }
```
(정확한 셀렉터는 Home 구조에 맞춰 조정 — 스테이지 다음 첫 콘텐츠 블록이 `--bg` 배경을 얻어 사진을 덮으며 스크롤로 올라오면 됨.)

- [ ] **Step 2: 사진 딤(스크롤 위치와 무관한 상단 소프트 스크림 + 하단 페이드)**

`.stage-frame` 하단에 콘텐츠로의 전환 페이드:
```css
    .stage-frame::after {
      content: ""; position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(to bottom, transparent 78%, var(--bg) 100%);
    }
```

- [ ] **Step 3: 스크린샷(스크롤 상단/하단 2컷)·커밋**

헤드리스에서 스크롤은 어려우니 전체 페이지 캡처(window 높이 크게)로 스테이지→콘텐츠 전환이 자연스러운지 확인.
```bash
git add src/features/home/Home.tsx src/styles/global.css
git commit -m "feat(home): 스테이지 sticky + 아래 콘텐츠가 사진 위로 올라오는 스크롤 리빌"
```

---

### Task 6: 테마 파생 은퇴 (고정 웜 팔레트)

홈이 더 이상 오브젝트 조합으로 앱 테마를 파생하지 않게 하고, 고정 웜 팔레트로 고정.

**Files:**
- Modify: `src/App.tsx`
- (선택) `src/lib/atmosphere.ts` 미사용화

**Interfaces:**
- App은 현재 `room` → `deriveAtmosphere(room)` → CSS 변수 스프레드. 이걸 고정 팔레트(`PALETTES.walnut` 또는 `oak`)로 대체.

- [ ] **Step 1: App에서 테마 소스를 고정 팔레트로**

`src/App.tsx`에서 `deriveAtmosphere(room)`로 테마를 만들던 부분을 찾아 고정 팔레트로 교체:
```tsx
// (기존) const palette = deriveAtmosphere(room);
import { PALETTES } from "./theme/palettes";
const palette = PALETTES.walnut; // 사진이 미감을 지배 — 테마 파생 은퇴
```
`deriveAtmosphere` import가 더 이상 안 쓰이면 제거. `room` 상태 자체는 스테이지 슬롯 저장에 계속 사용되므로 유지.

- [ ] **Step 2: 타입·테스트·빌드**

```bash
npm run typecheck && npm run test && npm run build
```
Expected: 전부 그린. `atmosphere.test.ts`가 `deriveAtmosphere`를 직접 테스트하면 그 테스트는 유지(함수는 남겨두되 앱에서 미사용) — 삭제하지 않는다(불필요한 파괴 금지).

- [ ] **Step 3: 스크린샷·커밋**

앱 전체가 고정 웜 팔레트로 일관되게 보이는지 확인.
```bash
git add src/App.tsx
git commit -m "refactor(theme): 사진이 미감을 지배 — 앱 테마 파생 은퇴, 고정 웜 팔레트"
```

---

### Task 7: 에셋 프롬프트 핸드오프 + 최종 검증

사용자가 실제 에셋을 생성하도록 프롬프트를 문서화하고, 전체를 검증한다.

**Files:**
- Create: `docs/asset-prompts-photo-stage.md`
- Modify: 메모리 `photo-stage-home-redesign.md`

- [ ] **Step 1: 에셋 프롬프트 문서**

`docs/asset-prompts-photo-stage.md`에 사용자용 프롬프트 정리:
- **클린 플레이트**(→ `public/room/stage/plate.jpg` 교체): 스펙 §에셋의 프롬프트 그대로 — refe_1에서 상판 물체 제거, 벽·포스터·크레덴자·바닥·조명 유지, 동일 원근·해상도.
- **오브젝트 컷아웃**(투명 PNG, `object_prompt.md` 방식) → `public/room/stage/`:
  `turntable-classic.png`, `turntable-white.png`, `plant-monstera.png`, `plant-fern.png`, `album-green.png`, `album-mono.png`. 각: 단일 오브젝트, 투명 배경, 그림자 없음, 중앙 정렬, 원본 재질/색 보존.

- [ ] **Step 2: 전체 검증**

```bash
npm run build && npm run test
```
Expected: tsc+vite 성공, 모든 테스트 PASS.

헤드리스 스크린샷 체크리스트(refe_1 임시 배경 기준): ① 사진이 무대로 꽉 참 ② 스파인이 레코드 줄에 밑변 정렬 ③ 스파인 클릭 → Detail 슬라이드아웃 ④ 턴테이블 플래터에 회전 디스크 ⑤ 슬롯 편집칩이 화분/앨범 위치에 뜸 ⑥ 스크롤 시 콘텐츠가 사진 위로.

- [ ] **Step 3: 메모리 갱신 + 커밋**

`~/.claude/.../memory/photo-stage-home-redesign.md`에 구현 완료 + "실제 에셋 대기(클린 플레이트/컷아웃 생성 후 `public/room/stage/`에 드롭하면 자동 반영)" 기록.
```bash
git add docs/asset-prompts-photo-stage.md
git commit -m "docs: Photo Stage 에셋 생성 프롬프트 + 최종 검증"
```
