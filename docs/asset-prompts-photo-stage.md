# Photo Stage — 에셋 생성 프롬프트

코드는 이미 완성돼 있고, 아래 에셋을 생성해 `public/room/stage/`에 드롭하면 **자동 반영**됩니다. 지금은 `plate.jpg`가 임시로 원본 `refe_1.jpg`라 사진 속 원래 물체가 그대로 보이지만, 클린 플레이트로 교체하면 내 LP·모형만 깔끔하게 남습니다.

기존 워크플로(`Vinylog_image_refe/refe_prompt.md`, `object_prompt.md`)와 동일하게 AI 이미지 툴에 원본 사진 + 아래 프롬프트를 넣어 생성하세요.

## 1. 클린 플레이트 (배경) → `public/room/stage/plate.jpg` 교체

입력: `Vinylog_image_refe/back_1.png` (현재 배경. 가로 룸 씬 — 벽 상단 여백/인사말 자리는 이미 확보돼 있어 "extend wall"은 불필요, **상판 물체 제거만** 하면 됨)

> From this interior photograph, remove every object resting on the sideboard top — the standing vinyl records, the briefcase turntable, the potted plant, and the propped album — and cleanly reconstruct the empty wooden sideboard surface and the wall directly behind them. Keep everything else exactly as-is: the wall, the three framed posters, the sideboard furniture itself, the herringbone floor, and the natural sunlight. **Extend the empty cream wall upward to add generous clear headroom above the posters** (open wall space for a quiet greeting line, editorial-hero style). Photorealistic, identical camera angle, same framing style. Do not add any new objects, text, or watermarks.

- **v2 여백 요구:** 인사말(`.stage-greeting`)이 벽 빈 공간에 조용히 얹히려면 포스터 위에 **깔끔한 벽 여백**이 있어야 합니다("extend the empty wall upward"가 그 여백을 만듦). 여백이 생기면 `global.css`의 `.stage-greeting` 위치를 그 빈 벽으로 미세조정하세요(현재는 임시배경 기준 상단-좌측).

- 결과를 `plate.jpg`로 저장해 기존 임시 파일을 덮어씁니다. 프레임/해상도가 원본과 같아야 오버레이 좌표가 그대로 맞습니다.

## 2. 오브젝트 컷아웃 (투명 PNG) → `public/room/stage/`

`object_prompt.md` 방식(단일 오브젝트, 투명 배경, 그림자 없음, 중앙 정렬, 원본 재질·색·조명 보존, 텍스트/라벨/테두리 없음). 각 파일명은 코드(`src/data/stageCatalog.ts`)가 기대하는 정확한 이름이어야 합니다:

| 파일명 | 무엇 | 소스 |
|---|---|---|
| `turntable-classic.png` | 브리프케이스 턴테이블(refe_1의 그것) | refe_1 |
| `turntable-white.png` | 화이트/밝은 톤 턴테이블 변형 | 임의 레퍼런스 |
| `plant-monstera.png` | 몬스테라 화분(refe_1의 그것) | refe_1 |
| `plant-fern.png` | 고사리 등 다른 화분 변형 | 임의 레퍼런스 |
| `album-green.png` | 세워둔 그린/크림 앨범(refe_1의 그것) | refe_1 |
| `album-mono.png` | 모노톤 앨범 스탠드 변형 | 임의 레퍼런스 |

- 없는 파일은 코드가 `<img onError>`로 조용히 숨깁니다(깨지지 않음). 최소 `turntable-classic` / `plant-monstera` / `album-green`(기본값)만 있어도 무대가 채워집니다.

## 3. 에셋 반영 후 미세 조정 (선택)

실제 컷아웃이 들어오면 오브젝트가 크기를 가지므로:
- `stageCatalog.ts`의 각 슬롯 `layout`(left/top/width)과 턴테이블 `platter`(left/top/size)를 스크린샷 보며 미세 조정.
- `global.css`의 `.stage-shelf-slot`(LP 책장)은 이미 refe_1 기준으로 보정됨 — 클린 플레이트도 동일 프레임이라 그대로 맞습니다.

## 4. 물품 슬롯 컷아웃 (v3) → `public/room/stage/`

크레덴자 위/옆에 얹는 교체 물품. 투명 PNG(그림자 없음, 중앙 정렬). 파일명이 슬롯에 매핑됨:

| 슬롯 | 파일명 | 무엇 | 방향 |
|---|---|---|---|
| 상판 소형(좌) | `obj-top-left.png` | 촛대·작은 화분 등 (턴테이블 왼쪽) | 정면/자유 |
| 상판 소형(우) | `obj-top-right.png` | 컵·작은 소품 (턴테이블 오른쪽) | 정면/자유 |
| 바닥 대형(좌) | `obj-floor-left.png` | 플로어 화분·의자 등 (크레덴자 왼쪽 바닥) | **안쪽(오른쪽) 바라봄** |
| 바닥 대형(우) | `obj-floor-right.png` | 플로어 램프 등 (크레덴자 오른쪽 바닥) | **안쪽(왼쪽) 바라봄** |

- 바닥 물품은 **안쪽을 바라보게** — 좌측은 오른쪽을 향한 컷(파일명 …left), 우측은 왼쪽을 향한 컷(…right).
- 파일이 없으면 슬롯은 조용히 비어 있고(hover 시 "바꾸기"), 넣으면 자동 반영. 한 슬롯에 여러 후보를 넣고 싶으면 알려줘 — 카탈로그에 variant로 등록.
- 슬롯 위치/크기는 물품 컷아웃이 들어오면 스크린샷으로 미세조정.
