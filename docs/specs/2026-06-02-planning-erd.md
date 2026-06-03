# Vinylog 기획문서 + 데이터 모델(ERD)

- 날짜: 2026-06-02
- 성격: 이미 구현된 서비스를 역으로 정리한 기획문서이자, 향후 방향(저장 온램프·wantlist·삭제·발견형 탐색)과 데이터 모델을 함께 잡는 문서
- 목표 범위: **현행 매핑 + 미래 타깃(실제 DB/다중 사용자)** 둘 다 (Q-ERD = C)

## 1. 개요 / 목표
LP 수집가와 입문자가 자신의 LP를 **저장하고**, "이런 게 있었지"라며 **다시 마주치는** 즐거움을 주는 조용하고 에디토리얼한 웹 서비스. 종류·수가 많아져도 부담 없이 모으고 돌아보게 한다. 데이터는 현재 전부 `localStorage`(클라이언트 전용) + Discogs/MusicBrainz/CAA 프록시.

## 2. 사용자 / 핵심 가치
- 대상: LP 수집가 + **입문자**(검색이 어려운 사람 포함).
- 가치 축: **유용성**(쉬운 저장·관리), **사용성**(낮은 진입장벽), **감성**(내 흔적의 재발견), **관계성**(나만의 큐레이션·곁의 따뜻한 목소리).

## 3. 핵심 기능 (현행)
- **책장(소유)** — 나무 책장에 책등으로 진열, 검색·장르·무드·레이블 필터, "오늘의 한 장".
- **탐색** — Discogs 검색 → 실제 표지·에디션·컬러반 → 저장.
- **큐레이션** — 내가 만든 플레이리스트(제목·설명·멤버·순서·표지 디자인).
- **컴패니언(곁)** — 내 흔적(왜 골랐는지·기억)을 따뜻하게 재발견 + 판단 없는 관찰.
- **프로필·테마** — 이름 + 나무 테마 6종.

## 4. 페인포인트 → 개선
관찰된 문제(사용자 피드백):
1. **저장이 어렵다 — 검색 자체가 입문자에겐 너무 어렵다.** 빈 Discogs 검색창이 장벽.
2. **저장 후 확인(피드백)이 약하다.** 저장됐는지/어디 갔는지 불분명.
3. **삭제 기능이 없다.** 저장한 LP를 뺄 방법이 없음(데이터 모델에 "소유" 개념이 없어서 걸 데가 없었음).
4. **갖고 싶은 목록이 없다.** 소유와 위시가 한 덩어리.

개선 방향:
- **A. 탐색 = "발견(Discovery)" 화면으로 재설계.** 빈 검색창 대신 *에디토리얼 추천 묶음*을 먼저: 훅 카피 + 표지 가로줄(Discogs 결과) → 바로 저장.
  - 예시 묶음: "오늘의 추천", "유명 재즈 음반", "인디밴드를 좋아하신다면", "이 달의 신보", "한국에서 많이 듣는"(국가 필터).
  - 각 묶음 = 정해진 Discogs 쿼리(genre·style·year·country).
  - **너그러운 검색**은 함께 유지(예시 힌트, 입력하는 대로 표지 미리보기).
  - 구분: 상단 nav "큐레이션" = *내 것* / 탐색의 묶음 = *시스템 추천*.
  - ⚠️ 제약: Discogs API엔 진짜 "인기 차트/정렬"이 없음 → "인기"는 테마·장르·연대 쿼리로 **근사**(커뮤니티 have/want 랭킹은 검색에 노출 안 됨).
- **B. 저장 피드백.** 저장 시 분명한 확인("책장에 담았어요 →" / "갖고 싶은 목록에 담았어요 →"), 카드/버튼은 담긴 상태로 또렷이 전환.
- **C. 삭제.** 상세(꺼냈을 때) 액션에 "컬렉션에서 빼기"(확인) = `LIBRARY_ITEM` 제거. LP 카탈로그/큐레이션 참조는 유지. 편집 폼에도 보조.
- **D. 갖고 싶은 목록(Wantlist).** 저장이 두 갈래: `＋ 책장`(소유) / `♡ 갖고 싶어요`(wanted). 책장 화면 상단 **세그먼트 토글**(`내 책장 | 갖고 싶은`)로 전환. "샀어요" 시 wanted → owned 이동(재입력 없이). 우리 로컬 목록이며 Discogs 계정 wantlist 동기화는 후속(OAuth 필요).

## 5. 데이터 모델 (ERD)
핵심: **카탈로그(LP)** 와 **보유(LIBRARY_ITEM)** 를 분리. 저장 = 보유 항목 생성(status 지정), 삭제 = 제거.

```mermaid
erDiagram
    USER ||--o{ LIBRARY_ITEM : has
    USER ||--o{ CURATION : creates
    LP   ||--o{ LIBRARY_ITEM : "listed in"
    LP   ||--o{ TRACK : has
    LP   }o--o{ GENRE : tagged
    CURATION ||--o{ CURATION_ITEM : contains
    LP   ||--o{ CURATION_ITEM : "appears in"

    USER {
        string id PK
        string name
        string theme  "wood palette"
    }
    LP {
        string id PK
        int    discogs_id  "nullable (manual)"
        string title
        string artist
        int    year
        string reissue
        string label
        string country
        string edition      "standard|limited|reissue|repress|promo"
        string vinyl_color  "hex, nullable"
        string cover_image  "URL, nullable (Discogs/CAA)"
        string cover_kind   "generated fallback (kind + a/b/accent)"
        string spine_color
        string spine_ink
        string note
    }
    TRACK {
        string id PK
        string lp_id FK
        string position  "A1, B2…"
        string title
        string length    "m:ss"
    }
    GENRE {
        string id PK
        string name
    }
    LIBRARY_ITEM {
        string id PK
        string user_id FK
        string lp_id FK
        string status     "owned | wanted"
        datetime added_at
        string reason       "왜 골랐는지 / 왜 갖고 싶은지"
        int    plays        "owned에서 의미"
        datetime last_played
        int    rating
        string memory
        string acquired_at
        string acquired_where
    }
    CURATION {
        string id PK
        string user_id FK
        string title
        string description
        datetime created_at
        string cover_kind  "designed sleeve, nullable"
    }
    CURATION_ITEM {
        string curation_id FK
        string lp_id FK
        int    position
    }
```

참고: **무드(mood)** 는 저장하지 않고 장르+제목에서 *파생*(엔티티 아님). 포맷 배열·표지 색 등은 LP에 임베드(또는 정규화 시 별도 테이블).

### 5.1 현행 localStorage ↔ ERD 매핑
| 현행 키 | 매핑 |
| --- | --- |
| `lp-collection` | **LP**(+TRACK·GENRE 배열 임베드) **+ LIBRARY_ITEM(status=owned)** 가 한 객체에 혼재 |
| `lp-journal-v1` | **LIBRARY_ITEM** 의 흔적 필드(현재 owned 전제, lpId 키) — `addedAt`·`reason` 이미 존재 |
| `lp-curations-v1` | **CURATION + CURATION_ITEM**(순서) + 디자인 표지 |
| `lp-username` | **USER.name** |
| `lp-theme` | **USER.theme** |
| (신규) `lp-wantlist` 또는 항목 `status` | **LIBRARY_ITEM(status=wanted)** |

### 5.2 현행 → 목표 갭
- **단일 사용자**(USER 암묵적) → 다중 사용자 시 `user_id` 도입.
- LP(카탈로그)와 소유가 한 객체 → **LIBRARY_ITEM 분리**(개념). 현행 구현은 `lp-collection`+`lp-journal-v1`이 그 역할을 겸함.
- **Wantlist 없음** → `status`(owned/wanted) 추가. MVP 구현은 별도 `lp-wantlist` 배열 또는 항목 status 중 택1.
- 정규화(TRACK/GENRE 별도 테이블)는 실제 DB 이전 시. 현행은 배열 임베드 유지.

## 6. 유저 플로우 / 시나리오
각 동선의 단계. 괄호는 데이터 효과.

### 6.1 저장 — 발견에서 한 번에 (주 동선)
1. **탐색** 열기 → 검색 없이 *에디토리얼 추천 묶음*이 먼저("유명 재즈 음반", "인디밴드를 좋아하신다면" 등).
2. 마음에 드는 표지 탭 → **상세**(실제 표지·트랙·에디션·컬러반).
3. **＋ 책장**(소유) 또는 **♡ 갖고 싶어요**(wanted) 탭. (→ LIBRARY_ITEM 생성, status 지정, added_at 기록)
4. **확인 피드백**: "책장에 담았어요 →" / "갖고 싶은 목록에 담았어요 →"(해당 목록으로 이동). 카드/버튼은 담긴 상태로 전환.
- 대안: 상단 **너그러운 검색**(예시 힌트·입력하는 대로 표지)으로 직접 찾기 → 동일 저장.

### 6.2 저장 — 직접 입력 (목록에 없을 때)
1. **＋ 추가** → 폼. (상단 "Discogs에서 가져오기"로 자동 채움 가능)
2. 최소 정보(제목·아티스트·연도) + 선택 "왜 골랐어요?" → 저장. (→ LP + LIBRARY_ITEM(owned))

### 6.3 삭제
1. 책장/목록에서 LP **꺼내기**(상세).
2. 액션의 **"컬렉션에서 빼기"** → 확인 모달.
3. 제거. (→ LIBRARY_ITEM 삭제; LP 카탈로그·큐레이션 참조·곁 흔적 정책은 6.7 참고)

### 6.4 갖고 싶음 → 소유 ("샀어요")
1. 책장 상단 토글 **"갖고 싶은"** → wanted 목록.
2. 산 음반 꺼내기 → **"샀어요 · 책장으로"** 탭.
3. 이동. (→ status wanted→owned, added_at 갱신; 재입력 없음) 책장에 등장 + 확인 피드백.

### 6.5 큐레이션 만들기
1. **큐레이션** → ＋ 새 큐레이션.
2. 제목·설명 → 멤버 고르기(내 책장에서) → (선택) **표지 디자인**(라이브 프리뷰).
3. 저장. (→ CURATION + CURATION_ITEM) 카드/상세에 표시, 순서 변경·추가/제외 가능.

### 6.6 첫 진입 (빈 책장)
1. 책장이 비어 있으면 **"탐색에서 LP 찾기"** CTA.
2. 발견 묶음에서 첫 저장 → 책장 채워짐 + **곁**의 흔적 시작.

### 6.7 열린 결정 (구현 시 확정)
- 삭제 시 해당 LP의 **곁 흔적(journal)** 도 같이 지울지, 보관할지("나중에 다시 담으면 기억 복원").
- 같은 LP가 **wanted+owned 동시 존재 불가**(단일 LIBRARY_ITEM, status만 전이)로 가정.
- 큐레이션에 담긴 LP를 컬렉션에서 빼면 큐레이션에서도 빠질지/유령 항목으로 남길지.

## 7. 화면 정의(IA) + 와이어프레임
와이어프레임의 *신규/재설계* 요소는 별표로 표기. (현행 구현 기준 + 기획 반영)

### 7.1 정보구조(IA)
```
App
├─ 책장 (owned)          ← 세그먼트 [내 책장 | 갖고 싶은] *
│   ├─ 오늘의 한 장(Hero)
│   └─ 책장 프레임 + 캡션
├─ 큐레이션 (내 것)
│   ├─ 목록(카드)
│   └─ 상세 / 편집기(표지 디자인)
├─ 탐색 (발견) *
│   ├─ 추천 묶음(hooks) *
│   └─ 검색 결과 + 더 보기
└─ (오버레이) 상세 · 추가/편집 · 프로필 · 큐레이션에 추가
```

### 7.2 책장 (+ 세그먼트 토글*)
```
┌───────────────────────────────────────────────┐
│  Vinylog     책장  큐레이션  탐색     ＋추가  (정) │  header
├───────────────────────────────────────────────┤
│  [ 내 책장 | 갖고 싶은 ]*                          │  segment toggle
│  오늘의 한 장 · 수요일 저녁                         │  Hero
│   제목 / 아티스트·레이블·연도 / 흔적 한 줄   [표지]  │
│  ───────────────────────────────────────────   │
│  검색…   [장르][무드][레이블][정렬]        N장      │  toolbar
│  ┌─ 나무 책장 ───────────────────────────┐       │
│  │ ││││││ ││││ │││││││ …  (책등)           │       │
│  └────────────────────────────────────┘       │
│  (포커스한 책등) 제목 · 아티스트 · 고른 이유…        │  caption
└───────────────────────────────────────────────┘
```

### 7.3 탐색 = 발견 (재설계*)
```
┌───────────────────────────────────────────────┐
│  탐색                                            │
│  🔎 아티스트·앨범 검색  (예: Bill Evans …)*        │  너그러운 검색
├───────────────────────────────────────────────┤
│  유명 재즈 음반*                                  │  hook + copy
│  [표지][표지][표지][표지][표지] →  (가로 스크롤)    │
│  인디밴드를 좋아하신다면*                           │
│  [표지][표지][표지][표지][표지] →                  │
│  이 달의 신보 · 한국에서 많이 듣는 …*               │
│  [표지][표지][표지][표지][표지] →                  │
└───────────────────────────────────────────────┘
검색 시 → 결과 그리드(현행) + "더 보기".  표지 탭 → 상세.
```

### 7.4 상세 (슬라이드아웃)
```
┌───────────── 상세 ─────────────┐
│ [슬리브][커버 ▶ 빠짐][바이닐 ▶ 회전] │  핵심 인터랙션
│ 장르칩 · 에디션뱃지                  │
│ 제목 (크게) / 아티스트              │
│ 고른 이유 · …        ← recall 라인  │
│ 마지막…  꺼낸 횟수…  [지금 꺼내기]   │  journal-strip
│ [정보][셋리스트][기억]              │  tabs
│ [편집][큐레이션 추가][컬렉션에서 빼기]*│  actions (삭제=신규)
└──────────────────────────────┘
※ 외부(미보유) LP: [＋ 책장]* / [♡ 갖고 싶어요]*
```

### 7.5 저장 확인(피드백*)
```
저장 직후:
┌──────────────────────────────┐
│ ✓ 책장에 담았어요 · 책장 보기 →   │  토스트(3s) → 클릭 시 책장
└──────────────────────────────┘
카드/버튼: [＋ 책장] → [책장에 있음 ✓]
```

### 7.6 프로필 모달
```
┌──── 프로필 ────┐
│   (아바타 · 정)  │
│  이름 [_______] │
│  나무 테마(6)    │
│  [오크][월넛][티크]│
│  [로즈][에보니][밤]│
│  ───────────── │
│  컬렉션 비우기 … │  danger (이전 위치*)
│       [취소][저장]│
└───────────────┘
```

## 8. 기능 명세 + 수용 기준
☑ = 현행 충족, ☐ = 기획(미구현/부분).

### 8.1 저장(Save)
- 발견·검색·직접입력·원클릭 어디서든 보유 목록에 추가.
- ☑ 탐색 결과/상세에서 한 번에 추가 · ☑ 직접 입력 폼(+Discogs 자동완성) · ☑ 중복 방지("있음") · ☑ added_at 기록
- ☑ 저장 시 **목록 선택**(＋책장/♡갖고싶음) · ☑ 저장 직후 **명시 확인**(토스트+목록 이동)

### 8.2 갖고 싶은 목록(Wantlist) + 책장 토글
- ☑ ♡로 wanted 추가 · ☑ 책장 상단 [내 책장 | 갖고 싶은] 전환 · ☑ owned/wanted 동시 불가(한쪽 추가 시 다른쪽 제거)

### 8.3 삭제
- ☑ 상세 "컬렉션에서 빼기" + 확인 · ☑ 보유 항목만 제거(LP 카탈로그·큐레이션 참조 유지) · ☑ 흔적 보관(soft, 재추가 복원, §9.3)

### 8.4 wanted → owned ("샀어요")
- ☑ wanted 상세 "샀어요 · 책장으로" · ☑ owned로 이동(재입력 없음), 책장 등장

### 8.5 탐색 = 발견
- ☑ 검색 + 페이지네이션("더 보기") · ☑ 검색 전 추천 묶음(테마 쿼리, 5종) · ☑ 묶음 가로 스크롤+저장 동선(표지 탭→상세, ＋/♡) · ☐ 너그러운 검색(부분: placeholder 예시 있음, 입력하는 대로 표지 프리뷰는 미구현)
- 비고: "인기 정렬"은 Discogs 미지원 → 테마·장르·연대·국가 쿼리로 근사(`features/explore/discovery.ts`). 묶음은 표지 있는 결과만 노출, 세션 캐시로 재진입 시 재요청 없음.
- 묶음: 유명 재즈 명반(Jazz/Hard Bop) · 인디밴드를 좋아하신다면(Rock/Indie Rock) · 올해 나온 음반(year) · 한국에서 눌러낸 음반(country) · 밤에 어울리는 소울·펑크(Funk/Soul). 검색 중엔 "발견으로" 버튼으로 복귀.

### 8.6 큐레이션
- ☑ 생성·편집·순서변경·추가/제외·삭제 · ☑ 표지 직접 디자인(라이브 프리뷰) · ☑ 상세에서 "큐레이션 추가"

### 8.7 컴패니언(곁)
- ☑ recall(내 흔적 우선순위) · ☑ observe(판단 없는 관찰, 확신 시) · ☑ 흔적 없으면 침묵 · ☑ recall 무드-폴백 제거(흔적 없으면 침묵, §10 #8)

### 8.8 프로필·테마
- ☑ 이름 편집(아바타·책장·인사) · ☑ 나무 테마 6종(저장) · ☑ 컬렉션 비우기(프로필, 확인)

### 8.9 저장 피드백
- ☑ 카드/버튼 "있음" 전환 · ☑ 어느 목록에 담겼는지 토스트(+이동 링크)

## 9. 데이터 사전 + 상태 전이

### 9.1 데이터 사전 (핵심 엔티티)
**LP**
| 필드 | 타입 | 제약/예시 |
| --- | --- | --- |
| id | string PK | `dg-<discogsId>` 또는 `lp-<ts>` |
| discogs_id | int? | Discogs 릴리스 id |
| title / artist | string | title 필수 |
| year | int | 0 = 미상 |
| label / country | string? | |
| edition | enum | standard·limited·reissue·repress·promo |
| vinyl_color | hex? | 컬러반(없으면 검정) |
| cover_image | url? | Discogs/CAA, 없으면 생성형 |
| cover(kind,a,b,accent) | CoverKind+hex | 생성형 표지 |
| spine_color/ink | hex | 책등 |
| genre | string[] | 장르+스타일 |
| tracks | Track[] | position·title·length |

**LIBRARY_ITEM** (보유 = 저장/삭제 대상)
| 필드 | 타입 | 제약 |
| --- | --- | --- |
| user_id / lp_id | FK | (user,lp) 유일 |
| status | enum | owned · wanted |
| added_at | ISO | 저장 시각 |
| reason | string? | 왜 골랐는지/갖고싶은지 |
| plays | int≥0 | owned에서 의미 |
| last_played | ISO? | |
| rating | int 1..5? | |
| memory / acquired_at / acquired_where | string? | 흔적 |

**CURATION**: id PK · user_id FK · title(필수) · description · created_at ISO · cover(Cover?).
**CURATION_ITEM**: curation_id FK · lp_id FK · position(int, 0-based 순서).
**USER**: id PK · name(기본 "나") · theme(enum: oak·walnut·teak·rosewood·ebony·midnight).
**TRACK**: position("A1") · title · length("m:ss"). **GENRE**: name. *무드는 파생(엔티티 아님).*

### 9.2 상태 전이 — LIBRARY_ITEM.status
```mermaid
stateDiagram-v2
    [*] --> wanted : ♡ 갖고 싶어요
    [*] --> owned  : ＋ 책장
    wanted --> owned : 샀어요
    owned --> [*] : 컬렉션에서 빼기
    wanted --> [*] : 목록에서 빼기
```
- `owned → wanted` 역전이는 비범위. 빼기 시 보유 항목은 사라지되 **흔적은 보관**(§9.3).

### 9.3 열린 결정(§6.7) — 확정
1. **삭제 시 흔적**: **보관(soft)**. 보유 상태만 제거, 기억·이유·별점은 LP 단위로 남김 → 재추가 시 복원. (감성/관계성 우선)
2. **owned/wanted 동시**: **불가.** 단일 LIBRARY_ITEM, status 전이만.
3. **큐레이션 속 LP를 컬렉션에서 빼면**: **큐레이션엔 유지**(큐레이션은 LP 카탈로그 참조). UI에 "미보유" 표시 가능(선택).

## 10. UX 점검 — 불편한 점 / 이상 동작
현재 구현을 frontend/UX 관점으로 훑은 결과. 코드 근거 포함, 심각도순.

### 높음 — 기능이 죽었거나 데이터가 오염됨
1. **개발용 Tweaks 패널이 실서비스에서 열리지 않음.** `TweaksPanel`은 호스트가 보내는 `__activate_edit_mode` 메시지로만 `open`이 되는데, 일반 브라우저엔 그 호스트가 없어 **영영 안 열림**. 결과: *컬럼 수 · 책장 높이 · 바이닐 회전속도 · "컬렉션 비우기"* 가 전부 **도달 불가**(기본값 고정).
   - ✅ **수정됨(2026-06-02)**: 죽은 Tweaks 패널을 제품 렌더에서 제거(컬럼·높이·속도는 기본값 적용). 실제 유저 액션 **"컬렉션 비우기"는 프로필 모달**(도달 가능)로 이전.
2. **상세를 열었다 닫기만 해도 저널이 쓰이고, Discogs 메모가 내 "기억"으로 오염.** 닫을 때 무조건 `saveJournal()` + 기억칸이 `e.memory || lp.note`로 선채움. 안 건드려도 Discogs 노트가 내 기억으로 저장, *컬렉션에 없는* LP도 유령 저널 생성.
   - ✅ **수정됨(2026-06-02)**: `dirtyRef`로 **사용자가 실제 편집했을 때만** 저장. 기억 선채움에서 `lp.note` 제거(기억 ≠ Discogs 노트). 열고 닫기/유령 항목 방지.
3. **"공유" 버튼이 동작 없음(dead).** 상세의 공유 버튼은 핸들러가 없어 무반응.
   - ✅ **수정됨(2026-06-02)**: 실 공유(공유 URL)는 OAuth/백엔드 필요(후속 참고)라, 가짜 버튼 **제거**.

### 중간 — 사용성 / 접근성
4. **"지금 꺼내기" 연타 시 재생수 부풀림.** `handlePlay`가 디바운스 없이 매 탭 `recordPlay`(`Detail.tsx:93`). 한 번의 청취가 여러 번 기록 가능.
   - ✅ **수정됨(2026-06-02)**: `lastPlayRef`로 2초 디바운스 — 연타해도 한 번만 기록.
5. **헤더 nav(책장/큐레이션/탐색)가 키보드 접근 불가.** `<a>`에 `href` 없이 `onClick`만(`App.tsx` `hdr-nav`) → Tab 포커스·Enter 안 됨, 스크린리더도 링크로 인식 못함. (아바타는 `button`이라 OK) → `button` 또는 `role/tabIndex` 부여.
   - ✅ **수정됨(2026-06-02)**: nav를 `<button type="button">`(+`aria-current`)로 교체, `:focus-visible` 아웃라인 추가.
6. **책장 책등 캡션이 모바일/터치에서 거의 안 보임.** hover/focus 기반인데, 탭하면 바로 상세가 열려 캡션을 볼 틈이 없음. 데스크톱 전용 인터랙션.
   - ✅ **수정됨(2026-06-02)**: `(hover: none)` 감지로 터치에선 **두 번 탭**(첫 탭=캡션 미리보기+책등 하이라이트, 같은 책등 재탭=상세 열기). "한 번 더 탭하면 열려요" 힌트 노출. 데스크톱 hover/focus는 그대로.
7. **저장 후 피드백이 약함**(§4 페인포인트와 동일). 원클릭 추가 시 카드 라벨만 바뀌고 어디 담겼는지 안내 없음.

### 낮음 — 다듬기
8. **컴패니언 `recall`이 흔적 없을 때 무드 태그로 대체.** "내 흔적"이 아닌 파생값이라 약함(`lib/companion.ts`). 흔적 없으면 침묵이 더 일관적일 수 있음.
   - ✅ **수정됨(2026-06-02)**: 무드 폴백 제거 — 실제 흔적(이유/기억/취득)이 없으면 `recall`은 `undefined`(침묵). 컴패니언 정체성과 일치.
9. **탐색 카드의 표지 탭(상세)과 ＋버튼이 각각 풀 릴리스를 fetch** → 같은 항목 중복 요청 가능(`ExploreView.tsx withFullRelease`). 캐시/공유 필요.
   - ✅ **수정됨(2026-06-02)**: `releaseCache`(discogsId 키, 세션) 추가 — 상세 열기→저장, 재탭 시 재요청 없음(MusicBrainz ~1req/s 단계 포함).
10. **데스크톱 우선 레이아웃.** 좁은 화면은 부분 대응만(toolbar/shelf 밀도). 모바일 정렬·터치 타깃 점검 필요.
   - ✅ **수정됨(2026-06-02)**: `@media (max-width:560px)` 추가 — 헤더 nav를 2행으로 재배치(워드마크 축소·정렬), `.main`/toolbar 패딩 16px, dg-grid 2열(140px), ＋책장/♡ 터치 타깃 ~40–44px.

### 빠른 수정 후보(Quick wins)
- ~~#1 설정을 프로필/설정으로 승격~~ → **완료**(컬렉션 비우기 프로필 이전, 죽은 패널 제거).
- ~~#2 변경 시에만 저장 + 기억/노트 분리~~ → **완료**.
- ~~#3 공유 버튼 정리~~ → **완료**(제거).
- ~~#4 "지금 꺼내기" 디바운스~~ → **완료**. ~~#5 nav를 `button`/`role`로(키보드)~~ → **완료**. ~~#6 캡션 모바일 대응(두 번 탭)~~ → **완료**. ~~#7 저장 피드백~~ → **완료**(토스트, §8.9). 중간 우선순위 quick win 전부 해소.

## 11. 비기능 요구사항(NFR) + 지표
### 11.1 비기능 요구사항
- **프라이버시**: 모든 사용자 데이터(컬렉션·흔적·큐레이션)는 **로컬(localStorage)** 에만. 외부 전송 없음 — Discogs/MB/CAA는 *검색·메타*만 가져오고, 개인 메모/흔적은 절대 외부로 안 감. 자격증명은 서버 프록시에서만 사용(클라 비노출).
- **오프라인**: 저장된 컬렉션·큐레이션·흔적은 오프라인 열람·편집 가능. 탐색/표지 fetch만 네트워크 필요.
- **성능**: 결정적 컴패니언(LLM 없음), 표지 lazy-load, Discogs 페이지네이션(30/페이지), MusicBrainz는 상세/추가 시 1건(≈1req/s 준수).
- **접근성**: 키보드 내비·포커스 가능 컨트롤·대비(테마별). nav `button`+`aria-current`+focus-visible로 키보드/스크린리더 동선 확보(§10 #5).
- **반응형**: 데스크톱 우선이나 모바일 대응 강화 — 헤더 2행 재배치·터치 타깃 확대(§10 #10), 터치 책장 두 번 탭 캡션(§10 #6). 추가 미세조정은 후속.
- **신뢰성**: localStorage 쓰기 실패(quota/프라이빗 모드)는 try/catch로 무시 — 데이터 유실은 있어도 크래시 없음.

### 11.2 지표 (로컬 앱이라 정성 + 간이)
- **저장 전환율**: 탐색 진입 → 저장 완료(온램프 개선 효과)
- **첫 저장까지 단계/시간**(입문자 장벽)
- 보유/위시 비율, 큐레이션 생성 수
- 재방문 시 "다시 마주침"(컴패니언 노출·상세 재열람)
- 정성: "저장이 쉬워졌다" 체감

## 12. 외부 연동 명세
| 연동 | 용도 | 엔드포인트(프록시 경유) | 인증 | 제한 | 비고 |
| --- | --- | --- | --- | --- | --- |
| Discogs | 검색·릴리스 | `/api/discogs/database/search`, `/releases/{id}` | 서버측 토큰 또는 key/secret | 60/분(인증) | CORS 없음 → 프록시 필수 |
| MusicBrainz | Discogs→MBID | `/api/musicbrainz/ws/2/url?resource=…&inc=release-rels` | UA 필수(서버측) | ≈1/초 | 상세/추가 시 1건 |
| Cover Art Archive | 폴백 표지 | `coverartarchive.org/release/{mbid}/front-500` | 없음 | 없음 | `<img>` 직접(프록시 불필요), 307→archive.org |

- 프록시: dev = `vite.config.ts`, prod = `api/{discogs,musicbrainz}/[...path].ts`(Vercel). 자격증명은 `.env.local`/Vercel env, 클라 비노출.
- 제약: Discogs 인기 정렬/차트 미지원; 사용자 Discogs Collection/Wantlist 동기화는 OAuth 3-legged 필요(후속).

## 13. 용어집(Glossary)
- **LP / 릴리스(Release)**: 한 장의 음반(카탈로그 단위), Discogs 릴리스에 대응.
- **에디션(Edition)**: 프레싱 종류 — 일반/한정/재발매/리프레스/프로모.
- **컬러반**: 색 있는 바이닐(보라·클리어 등). 검정이 기본.
- **보유 항목(LIBRARY_ITEM)**: 사용자가 *가진/갖고싶은* LP 링크. `status = owned | wanted`.
- **책장(Shelf)**: owned 목록의 시각화(나무 책장). **갖고 싶은 목록(Wantlist)**: wanted 목록.
- **큐레이션(Curation)**: 사용자가 만든 LP 묶음(플레이리스트) + 선택적 디자인 표지.
- **곁(Companion)**: 내 흔적을 따뜻하게 재발견시키는 결정적 목소리(`recall`/`observe`).
- **흔적(Trace)**: 사용자가 남긴 `reason·memory·rating·acquired_*` 등.
- **발견(Discovery)**: 검색 대신 추천 묶음으로 LP를 만나는 탐색 방식.

## 14. 비범위 / 후속
- 바코드 스캔 저장(카메라+디코딩) — 보류.
- 진짜 인기 차트/정렬 — Discogs API 미지원.
- Discogs 계정 Collection/Wantlist 동기화 — OAuth 3-legged 필요(후속).
- 실제 DB/백엔드 이전(다중 사용자·공유 URL) — 위 ERD가 타깃.
- 되돌아보기 전용 화면(계절/1년 전 오늘) — 후속.
