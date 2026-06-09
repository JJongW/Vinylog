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

## 구성

- `src/Root.tsx` — 두 컴포지션(가로 `VinylogPromoLandscape` / 세로
  `VinylogPromoPortrait`)이 같은 `Promo`를 방향만 바꿔 구동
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
