# Photo Stage v2 — 에디토리얼 히어로 리파인 플랜

> 실행: 컨트롤러 인라인(비주얼 스크린샷 반복). v1 코드 위 리파인 패스. 스펙: `docs/superpowers/specs/2026-07-26-photo-stage-v2-editorial-hero-design.md`.

**Goal:** v1 Photo Stage를 "테두리 박스 + 깨진 스크롤 + 정면 디스크 + 상시 편집칩"에서 → "풀블리드 통합 히어로 + 조용한 인사말 + 원근 회전 레코드 + 숨은 인터랙션 + 깔끔한 하위 섹션"으로. 브랜드 관통(공간>소프트웨어, 아트가 히어로, 커머스 문법 금지).

**Global Constraints:** 새 의존성 0. reduced-motion 전역 가드 유지. 브랜드: 마케팅 헤드라인/CTA/카테고리 카탈로그 금지, 이모지·발광 금지, 헤어라인. 에셋은 사용자 생성(임시배경 refe_1). test+typecheck+build 그린.

---

### T1: sticky 리빌 폐기 + 풀블리드 히어로
- `global.css`: `.stage-frame` 테두리·라운드·max-width·max-height 박스 제거 → 풀블리드(뷰포트 폭 끝까지, 톨 히어로 높이). `.home-room` sticky/`+section` overlap/`::after` 페이드 전부 제거. 콘텐츠 섹션 z-index/`--bg` blanket 제거(일반 흐름 적층).
- 스크린샷: 박스 없음·샌드위치 없음·콘텐츠가 히어로 아래로 깔끔.
- 커밋.

### T2: 원근 보정 스핀 레코드
- `StageDisc.tsx` + `.stage-disc` CSS 3D 재작성: 컨테이너 `perspective`, 디스크 `rotateX(≈57deg)`로 눕힘 + `@keyframes`로 `rotateZ` 회전. 라벨 커버도 같은 평면. 플래터 꽉 차는 크기. reduced-motion 정지.
- 스크린샷(시드): 타원으로 눌려 평면내 회전, 플래터에 자연스럽게 안착.
- 커밋.

### T3: 인터랙션 숨김 (편집칩 hover-only)
- `PhotoStage.tsx`/`global.css`: `.stage-slot-edit` 상시 노출 제거 → 슬롯 hover/focus 시에만. 평소 장면 깨끗.
- 스크린샷: 평소 편집칩 안 보임, 호버 시 노출. 스파인 클릭→Detail·재생 정상.
- 커밋.

### T4: 조용한 인사말 (negative space) + 히어로 텍스트
- `PhotoStage.tsx`/`Home.tsx`/`global.css`: 히어로 벽 빈 공간(상단)에 `journal.greeting()` 기반 **조용한 한 줄 인사 + 시간대**를 얹음. 큰 헤드라인/CTA 아님. 웜 스크림 최소. (실제 여백은 클린 플레이트 생성 후 완성 — 지금은 임시배경 기준 배치.)
- 스크린샷: 인사말이 조용히 통합, 마케팅 톤 아님, 아트가 여전히 주인공.
- 커밋.

### T5: 하위 섹션 에디토리얼 폴리시
- `global.css`(+`Home.tsx` 필요시): 최근 담은·오늘의 한 장·책장 미리보기·추천 섹션에 넉넉한 여백·헤어라인·타이포 위계. 커버 아트 크게(Priority 1). 빈 상태도 한 섹션으로. 구조 변경 없음.
- 스크린샷(시드+빈): 가구 사이트급 여백·흐름, 커머스 느낌 없음.
- 커밋.

### T6: 에셋 프롬프트 갱신 + 최종 검증 + 리뷰
- `docs/asset-prompts-photo-stage.md`: 클린 플레이트에 "벽 상단 여백 더 확보(인사말 자리)" 추가.
- build+test+typecheck 그린. 최종 헤드리스 스크린샷 체크리스트(스펙 §검증).
- 최종 whole-branch 리뷰(서브에이전트, opus) → 지적 반영. 메모리 갱신.
- 커밋 → finishing-a-development-branch.
