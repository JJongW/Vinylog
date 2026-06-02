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

## 6. 비범위 / 후속
- 바코드 스캔 저장(카메라+디코딩) — 보류.
- 진짜 인기 차트/정렬 — Discogs API 미지원.
- Discogs 계정 Collection/Wantlist 동기화 — OAuth 3-legged 필요(후속).
- 실제 DB/백엔드 이전(다중 사용자·공유 URL) — 위 ERD가 타깃.
- 되돌아보기 전용 화면(계절/1년 전 오늘) — 후속.
