# 청음장 무드 라이브화 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 지금의 평평·서늘한 2.5D 청음장을, 오후 햇살 든 미드센추리 리스닝룸(레퍼런스 사진) 무드의 "살아있는" 홈으로 만든다.

**Architecture:** decorator(슬롯→오브젝트→`deriveAtmosphere`→앱 테마) 구조를 100% 재사용. 씬의 따뜻함/빛/깊이는 순수 CSS 오버레이(에셋 무관)로, 벽의 포스터 갤러리는 PNG가 아니라 코드로 렌더하는 미니 포스터로, 턴테이블 레코드 회전은 CSS 오버레이 디스크로 얹는다. 아키텍처·의존성 변경 0.

**Tech Stack:** Vite + React 18 + TypeScript, 단일 `global.css`(클래스 기반), vitest(로직 테스트), 헤드리스 Chrome 스크린샷(비주얼 확인).

## Global Constraints

- 새 npm 의존성 추가 금지. 기존 스택만.
- 브랜드 가드: 발광/글로우/펄스 금지(햇살은 "빛"이지 글로우 이펙트가 아니게 — 느리고 물리적으로), 이모지 금지, 우드 그라데이션은 씬 프레임 안에서만, 카드/박스 대신 헤어라인(`.5px solid`).
- 폰트: Pretendard 한 계열(포스터 볼드 포함), Instrument Serif는 워드마크 전용. 한글에 이탤릭 금지.
- 모든 모션은 `@media (prefers-reduced-motion: reduce)`에서 멈춰야 함(기존 전역 가드가 `*`에 `animation-duration:.001ms` 강제 — 새 키프레임은 이 가드로 자동 커버되지만, 씬 스크린샷 외 육안 확인 1회 포함).
- `deriveAtmosphere`의 `warmth`는 v1 미사용(예약). 앱 테마를 코드로 "웜하게" 밀지 않는다 — 기본 walnut 유지. 씬 온기는 CSS 오버레이가 담당.
- 검증: `npm run typecheck`, `npm run test`(vitest, 기존 그린 유지), 헤드리스 스크린샷으로 무드 육안 확인.

## 파일 구조 (생성/수정)

- **수정** `src/styles/global.css` — `.room-scene` 블록: 햇살 빔·웜 두 평면·비네트·접지 그림자·드리프트 키프레임(이미 임시 스파이크로 반영됨, Task 1에서 확정), `.room-gallery`/`.room-poster`(Task 2), `.room-disc`/`@keyframes room-spin`(Task 3).
- **수정** `src/types.ts` — `RoomObject`에 `posters?`(Task 2), `platter?`(Task 3) 추가.
- **수정** `src/data/roomCatalog.ts` — 벽 포스터 갤러리 variant + `DEFAULT_ROOM.wall`(Task 2), 턴테이블 `platter` 좌표(Task 3).
- **수정** `src/features/room/RoomScene.tsx` — 포스터 갤러리 분기 렌더(Task 2), 턴테이블 회전 디스크 오버레이(Task 3).
- **수정** `src/data/roomCatalog.test.ts` — 벽 갤러리/DEFAULT 검증(Task 2).

## 알려진 한계 / 이월(YAGNI)

- **티크 크레덴자 에셋 없음:** 소스 시트(`Vinylog_image_refe/object/object_per_*.png`, `table_1.png`)에 레퍼런스 같은 묵직한 티크 콘솔이 없음(있는 콘솔은 메탈프레임+우드상판). 이미지 생성은 값싼 길이 아니라 **이번 범위 밖**. 현 콘솔(햇살로 데워진 우드상판)로 두고, 나중에 티크 크레덴자 PNG를 `public/room/console-teak.png`로 추가하면 됨. `ponytail:` — 콘솔 에셋 미교체, teak PNG 확보 시 카탈로그에 variant 추가.
- 개별 포스터 슬롯화, 패럴랙스/마우스 트래킹, 방 상태 클라우드 동기화 — 범위 밖(선행 스펙 deferred 참조).

---

### Task 1: 대기(Atmosphere) CSS 레이어 확정

임시 스파이크로 `.room-scene`에 이미 들어간 햇살 빔·웜 두 평면·비네트·접지 그림자·드리프트를 확정하고 reduced-motion을 육안 확인한 뒤 커밋한다.

**Files:**
- Modify: `src/styles/global.css` (`.room-scene` 블록 — 이미 반영됨, 확인만)

**Interfaces:**
- Consumes: 없음(CSS만)
- Produces: `.room-scene::before`(햇살), `.room-scene::after`(비네트), `.room-slot::before`(접지 그림자), `@keyframes room-sun`. 뒤 Task는 이 위에 `.room-gallery`/`.room-disc`를 얹음.

- [ ] **Step 1: 현재 CSS 확인**

`src/styles/global.css`의 `.room-scene` 블록에 아래가 존재하는지 확인(이미 임시 스파이크로 반영됨):
```css
.room-scene {
  /* ... */
  isolation: isolate;
  background: linear-gradient(
    to bottom,
    color-mix(in oklab, var(--paper) 82%, #f6cf8a) 0 88%,
    color-mix(in oklab, var(--paper) 62%, #7a5326) 88% 100%
  );
}
.room-scene::before { /* 햇살: linear 빔 + radial 상단 워시, mix-blend-mode: screen, animation: room-sun 34s ... */ }
.room-scene::after  { /* 웜 비네트 radial-gradient, z-index:5, pointer-events:none */ }
@keyframes room-sun { 0%,100%{transform:translate(0,0);opacity:.9} 50%{transform:translate(2.5%,1.5%);opacity:1} }
.room-slot::before  { /* 접지 그림자 radial ellipse, blur(3px), z-index:-1 */ }
```
없거나 다르면 스펙(`docs/superpowers/specs/2026-07-25-listening-room-mood-design.md`)의 §1·§2·§5대로 채운다.

- [ ] **Step 2: 타입/빌드 확인**

Run: `npm run typecheck`
Expected: 에러 없음(CSS 변경이라 통과).

- [ ] **Step 3: reduced-motion 육안 확인**

헤드리스 스크린샷 두 장으로 씬이 렌더되는지 + 애니메이션이 reduced-motion에서 멈추는지 확인:
```bash
PORT=5183
(npx vite --port $PORT --strictPort >/tmp/vite.log 2>&1 &) ; sleep 4
SHOT=/tmp/room-task1.png
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1300,1000 --virtual-time-budget=4000 \
  --force-prefers-reduced-motion \
  --screenshot="$SHOT" http://localhost:$PORT/ >/dev/null 2>&1
pkill -f "vite --port $PORT"
```
`/tmp/room-task1.png`을 열어 씬이 따뜻하게 렌더되는지 확인(reduced-motion에선 빔이 정적이어도 정상).

- [ ] **Step 4: 커밋**

```bash
git add src/styles/global.css
git commit -m "feat(room): 청음장 대기 레이어 — 오후 햇살·웜 톤·접지 그림자"
```

---

### Task 2: 포스터 갤러리 월 (코드 렌더)

벽 슬롯을 PNG가 아니라 코드로 그리는 미니 포스터 3장 밴드로 만든다. variant 교체는 포스터 프리셋 교체.

**Files:**
- Modify: `src/types.ts` (`RoomObject`)
- Modify: `src/data/roomCatalog.ts` (벽 variant + `DEFAULT_ROOM.wall`)
- Modify: `src/features/room/RoomScene.tsx` (갤러리 분기 렌더)
- Modify: `src/styles/global.css` (`.room-gallery`, `.room-poster`)
- Test: `src/data/roomCatalog.test.ts`

**Interfaces:**
- Consumes: `RoomObject`(기존), `SLOTS`/`ROOM_OBJECTS`/`getObject`(기존).
- Produces:
  - `RoomObject.posters?: { title: string; bg: string; ink: string; sub?: string }[]`
  - 벽 오브젝트 id `wall-editorial`, `wall-mono`(둘 다 `posters` 보유, `src: ""`).
  - RoomScene: `obj.posters`가 있으면 `<RoomGallery>` 렌더(그 외 기존 `<img>`).

- [ ] **Step 1: 실패하는 테스트 작성**

`src/data/roomCatalog.test.ts`에 추가:
```ts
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
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npm run test -- roomCatalog`
Expected: FAIL — `objectsForSlot("wall").filter(o => o.posters)`가 비어 있음 / `DEFAULT_ROOM.slots.wall` undefined.

- [ ] **Step 3: 타입 확장**

`src/types.ts`의 `RoomObject`에 추가(`atmosphere` 위, `layout?` 아래):
```ts
  /** 벽 슬롯 전용: 렌더링되는 포스터 갤러리(있으면 <img> 대신 포스터 밴드로 그림) */
  posters?: { title: string; bg: string; ink: string; sub?: string }[];
```

- [ ] **Step 4: 카탈로그에 벽 갤러리 variant 추가 + 기본값**

`src/data/roomCatalog.ts`의 wall 섹션(기존 `wall-poster`/`wall-mirror` 옆)에 추가:
```ts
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
```
그리고 `DEFAULT_ROOM.slots`에 `wall: "wall-editorial",` 추가(예: `floor` 위 줄).

- [ ] **Step 5: 테스트 통과 확인**

Run: `npm run test -- roomCatalog`
Expected: PASS(새 2개 포함).

- [ ] **Step 6: RoomScene에 갤러리 분기 렌더**

`src/features/room/RoomScene.tsx`에서 오브젝트 렌더 부분을 수정. 기존:
```tsx
              {obj ? (
                <RoomObjImg src={obj.src} label={obj.label} />
              ) : (
                <span className="room-slot-empty">＋ {slot.label}</span>
              )}
```
를 아래로 교체:
```tsx
              {obj?.posters ? (
                <RoomGallery posters={obj.posters} />
              ) : obj ? (
                <RoomObjImg src={obj.src} label={obj.label} />
              ) : (
                <span className="room-slot-empty">＋ {slot.label}</span>
              )}
```
파일 하단(`RoomObjImg` 옆)에 컴포넌트 추가:
```tsx
// 코드 렌더 포스터 갤러리(벽 슬롯). 이미지 에셋 없이 미니 포스터 3장을 그린다.
function RoomGallery({
  posters,
}: {
  posters: NonNullable<import("../../types").RoomObject["posters"]>;
}) {
  return (
    <div className="room-gallery">
      {posters.map((p, i) => (
        <div
          key={i}
          className="room-poster"
          style={{ background: p.bg, color: p.ink }}
        >
          <span className="room-poster-title">{p.title}</span>
          {p.sub && <span className="room-poster-sub">{p.sub}</span>}
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 7: 포스터 CSS 추가**

`src/styles/global.css`의 `.room-obj-img` 규칙 아래에 추가:
```css
    /* 벽 포스터 갤러리(코드 렌더) */
    .room-gallery {
      display: flex;
      gap: 7%;
      width: 100%;
    }
    .room-poster {
      flex: 1;
      aspect-ratio: 3 / 4;
      border: 0.5px solid rgba(0, 0, 0, 0.28);
      border-radius: 2px;
      padding: 9% 8%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 3px 10px rgba(30, 20, 8, 0.18);
    }
    .room-poster-title {
      font-weight: 800;
      font-size: clamp(9px, 1.5vw, 18px);
      line-height: 1.03;
      letter-spacing: -0.01em;
      white-space: pre-line;
    }
    .room-poster-sub {
      margin-top: auto;
      font-size: clamp(6px, 0.7vw, 9px);
      letter-spacing: 0.06em;
      opacity: 0.85;
    }
```

- [ ] **Step 8: 타입/전체 테스트/스크린샷 확인**

```bash
npm run typecheck && npm run test
```
Expected: typecheck 통과, 모든 테스트 PASS.

스크린샷:
```bash
PORT=5183
(npx vite --port $PORT --strictPort >/tmp/vite.log 2>&1 &) ; sleep 4
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1300,1000 --virtual-time-budget=4000 \
  --screenshot=/tmp/room-task2.png http://localhost:$PORT/ >/dev/null 2>&1
pkill -f "vite --port $PORT"
```
`/tmp/room-task2.png`에서 벽에 포스터 3장 밴드가 보이고 폰트 크기/여백이 자연스러운지 확인. 어색하면 `.room-poster-title`의 `clamp()`만 조정(코드-스크린샷 루프).

- [ ] **Step 9: 커밋**

```bash
git add src/types.ts src/data/roomCatalog.ts src/data/roomCatalog.test.ts src/features/room/RoomScene.tsx src/styles/global.css
git commit -m "feat(room): 벽 포스터 갤러리(코드 렌더 3장 밴드) + 기본값"
```

---

### Task 3: 턴테이블 레코드 회전

턴테이블 슬롯 위에 회전하는 CSS 디스크를 얹어 "돌아가는 레코드"의 생동감을 준다. (항상 천천히 회전 — reduced-motion에서 정지. `ponytail:` 재생-게이팅 대신 상시 회전으로 단순화, 필요 시 play 상태 연동으로 업그레이드.)

**Files:**
- Modify: `src/types.ts` (`RoomObject`)
- Modify: `src/data/roomCatalog.ts` (턴테이블 `platter` 좌표)
- Modify: `src/features/room/RoomScene.tsx` (디스크 오버레이)
- Modify: `src/styles/global.css` (`.room-disc`, `@keyframes room-spin`)

**Interfaces:**
- Consumes: `RoomObject`, 턴테이블 슬롯 렌더(기존 `isTurntable` 분기).
- Produces: `RoomObject.platter?: { left: string; top: string; size: string }`; 턴테이블 오브젝트에 `platter` 부여; RoomScene이 `isTurntable && obj?.platter`일 때 `.room-disc` 렌더.

- [ ] **Step 1: 타입 확장**

`src/types.ts`의 `RoomObject`에 추가(`posters?` 아래):
```ts
  /** 턴테이블 전용: 회전 레코드 오버레이 위치(슬롯 박스 대비 %) */
  platter?: { left: string; top: string; size: string };
```

- [ ] **Step 2: 턴테이블에 platter 좌표 부여**

`src/data/roomCatalog.ts`의 turntable 섹션 수정:
```ts
  { id: "turntable-classic", slot: "turntable", label: "클래식 턴테이블", src: "/room/turntable-classic.png", platter: { left: "50%", top: "42%", size: "34%" }, atmosphere: { warmth: 0.2 } },
  { id: "turntable-white", slot: "turntable", label: "화이트 턴테이블", src: "/room/turntable-white.png", platter: { left: "50%", top: "42%", size: "34%" }, atmosphere: { value: 0.3 } },
```
(좌표는 초기값 — Step 5 스크린샷에서 플래터 중앙에 맞게 미세 조정.)

- [ ] **Step 3: RoomScene에 회전 디스크 오버레이**

`src/features/room/RoomScene.tsx`에서 슬롯 내부, `room-slot-hit` 버튼 **뒤**(형제로)에 추가. 기존 edit 버튼 렌더 근처에 삽입:
```tsx
            {isTurntable && obj?.platter && (
              <span
                className="room-disc"
                aria-hidden="true"
                style={{
                  left: obj.platter.left,
                  top: obj.platter.top,
                  width: obj.platter.size,
                }}
              />
            )}
```
(슬롯은 `position:absolute`라 이 span의 `position:absolute`가 슬롯 기준으로 잡힌다.)

- [ ] **Step 4: 디스크 CSS + 키프레임**

`src/styles/global.css`의 `.room-slot::before`(접지 그림자) 아래에 추가:
```css
    /* 턴테이블 회전 레코드 오버레이 */
    .room-disc {
      position: absolute;
      aspect-ratio: 1;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      background: radial-gradient(
        circle,
        #d8b25a 0 11%,
        #17140f 11% 46%,
        #cf9f4a 46% 50%,
        #17140f 50%
      );
      z-index: 1;
      pointer-events: none;
      animation: room-spin 2.6s linear infinite;
    }
    @keyframes room-spin {
      to {
        transform: translate(-50%, -50%) rotate(360deg);
      }
    }
```
(reduced-motion 전역 가드가 `animation-duration`을 0으로 강제 → 자동 정지.)

- [ ] **Step 5: 타입/테스트/스크린샷 확인 + 위치 튜닝**

```bash
npm run typecheck && npm run test
```
Expected: 통과(기존 테스트 그린 유지).

스크린샷:
```bash
PORT=5183
(npx vite --port $PORT --strictPort >/tmp/vite.log 2>&1 &) ; sleep 4
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1300,1000 --virtual-time-budget=4000 \
  --screenshot=/tmp/room-task3.png http://localhost:$PORT/ >/dev/null 2>&1
pkill -f "vite --port $PORT"
```
`/tmp/room-task3.png`에서 디스크가 턴테이블 플래터 위에 얹히는지 확인. 어긋나면 `platter`의 `left/top/size`만 조정(코드-스크린샷 루프). reduced-motion 확인은 `--force-prefers-reduced-motion` 추가한 한 번의 스크린샷으로.

- [ ] **Step 6: 커밋**

```bash
git add src/types.ts src/data/roomCatalog.ts src/features/room/RoomScene.tsx src/styles/global.css
git commit -m "feat(room): 턴테이블 회전 레코드 오버레이(상시, reduced-motion 정지)"
```

---

### Task 4: 최종 검증 + 메모리 갱신

전체 무드를 레퍼런스와 대조하고 빌드/테스트 그린을 확정한 뒤, in-flight 메모리를 갱신한다.

**Files:**
- Modify: (없음 — 검증) / `~/.claude/.../memory/listening-room-decorator-inflight.md`

- [ ] **Step 1: 전체 빌드/테스트 그린**

```bash
npm run build && npm run test
```
Expected: `tsc` + `vite build` 성공, 모든 vitest PASS.

- [ ] **Step 2: 최종 무드 스크린샷 대조**

```bash
PORT=5183
(npx vite --port $PORT --strictPort >/tmp/vite.log 2>&1 &) ; sleep 4
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1300,1000 --virtual-time-budget=4000 \
  --screenshot=/tmp/room-final.png http://localhost:$PORT/ >/dev/null 2>&1
pkill -f "vite --port $PORT"
```
체크리스트(레퍼런스 대비): ① 오후 햇살로 벽이 따뜻하게 빛남 ② 벽에 포스터 3장 밴드가 주인공으로 보임 ③ 오브젝트가 접지 그림자로 공간에 앉음 ④ 턴테이블에 레코드 디스크가 얹힘. 미흡한 축은 해당 Task의 튜닝 스텝으로 되돌아가 조정.

- [ ] **Step 3: 옵션 — 우드 콘솔 개선 여부 판단**

`Vinylog_image_refe/object/object_per_3.png`·`object_per_4.png`을 열어 묵직한 우드 크레덴자가 있으면 Pillow alpha-bbox 크롭(캡션 제외)해 `public/room/console-teak.png`로 저장 후 카탈로그에 variant 추가 + `DEFAULT_ROOM.console` 교체. 없으면 "알려진 한계"대로 현 콘솔 유지(추가 작업 없음).

- [ ] **Step 4: 메모리 갱신**

`~/.claude/projects/-Users-sinjong-won-ted-urssu-Vinylog/memory/listening-room-decorator-inflight.md`에 무드 라이브화 완료(햇살·포스터 갤러리·레코드 회전) + 티크 콘솔 미해결(이월) 한 줄 추가. `MEMORY.md` 인덱스 훅도 반영.

- [ ] **Step 5: 최종 커밋(메모리 외 변경이 있었다면)**

```bash
git add -A && git commit -m "chore(room): 무드 라이브화 최종 검증"
```
