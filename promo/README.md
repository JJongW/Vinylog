# Vinylog Promo (Remotion)

Vinylog 홍보 영상 워크스페이스. **본 앱(`../`)과 분리된 별도 프로젝트**라 여기서만
`npm install`을 돌리며, 메인 앱 빌드에는 영향이 없습니다.

## ⚠️ 라이선스

Remotion은 완전한 오픈소스가 아닙니다. 개인·소규모는 무료지만 **일정 규모 이상
회사는 유료 라이선스**가 필요한 source-available 모델입니다. 회사 명의로 홍보에
사용하기 전 https://remotion.dev/license 확인.

## 설치 · 미리보기 · 렌더

```bash
cd promo
npm install
npm start              # Remotion Studio (브라우저 미리보기 + 타임라인 편집)
npm run render         # 16:9 + 9:16 둘 다 → out/*.mp4
npm run render:landscape   # 1920x1080 (유튜브/웹)
npm run render:portrait    # 1080x1920 (릴스/쇼츠)
```

> 첫 렌더 시 Remotion이 헤드리스 Chromium을 내려받습니다(수 분 소요 가능).

## 실제 사이트 쇼츠 (VinylogSiteShort, 16:9)

vinylog.kr의 **실제 화면을 캡처**해 브라우저 창 + 커서 + 켄번스로 합성한
"사용 장면" 영상.

```bash
# 1) 빌드본을 로컬에서 서빙 (별도 터미널)
cd .. && npx vite preview --port 4188
# 2) 화면 캡처 (샘플 책장 시드 → 홈/책장/상세 → promo/public/shots)
cd promo && npm run capture
# 3) 렌더
npm run render:short        # → out/vinylog-site-16x9.mp4
```

`public/shots/*.png`는 캡처 결과물(데모 시드 데이터)이며 커밋돼 있어 바로 렌더
가능. 데이터를 바꾸려면 `capture.mjs`의 `lps`를 고친 뒤 다시 capture.

## 구성

- `src/Root.tsx` — 실사 `VinylogSiteShort`(16:9) + 추상 가로/세로 `Promo`
- `src/SiteShort.tsx` — 브라우저 창·커서·자막·아웃트로
- `capture.mjs` — Playwright로 실제 화면 캡처
- `src/Promo.tsx` — 4개 씬: 포지셔닝 인트로 → 책장 → **시그니처 슬라이드아웃**
  (커버+바이닐이 슬리브에서 빠져나옴) → 태그라인 "사랑하는 음악과 더 오래
  머물게." + 워드마크
- `src/components.tsx` — 워드마크·커버·바이닐·스파인 (앱 룩을 영상용으로 재현)
- `src/theme.ts` — 앱 Warm Walnut 팔레트 미러 (수동 동기화)
- `src/fonts.ts` — Instrument Serif(워드마크) + Pretendard(본문) 로딩

## 브랜드 가드레일

자랑/flex 톤이 아니라 *조용하고 따뜻한* 제품 분위기. LP가 주인공, 모션은 절제.
폰트는 Pretendard + 워드마크에만 Instrument Serif. 이모지·그라데이션 크롬 금지.

## 다음 손볼 거리

- 실제 커버 아트(Discogs 이미지)나 앱 스크린 레코딩 합성
- 배경 음악/자막 트랙
- 1:1(피드)·자막 번인 변형
- 폰트 CDN 대신 로컬 번들(오프라인 렌더 안정화)
