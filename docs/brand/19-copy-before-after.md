# Copy Before and After

## Purpose

Vinylog's copy should make the product feel like a warm LP shelf, not a database
or management tool.

Use this document to translate functional UI language into Vinylog language.

## Rule

Functional copy tells users what the software did.

Vinylog copy tells users what happened to their shelf.

## Navigation

| Functional | Vinylog |
| --- | --- |
| Home | 홈 |
| Search | 탐색 |
| Discover | 둘러보기 |
| Collection | 내 책장 |
| Wishlist | 꿈의 책장 |
| Profile | 책장 설정 |

Notes:

- `홈`, `탐색`, `내 책장` are acceptable because they are calm and simple.
- Use `꿈의 책장` when the surface is about records loved but not owned.

## Primary Actions

| Functional | Vinylog |
| --- | --- |
| Add | 책장에 꽂기 |
| Add to collection | 내 책장에 담기 |
| Save | 담기 |
| Save complete | 책장에 한 장이 더 꽂혔어요. |
| Register LP | 새 LP 꽂기 |
| Create item | 직접 입력하기 |
| Move to collection | 책장으로 옮기기 |
| Remove | 책장에서 빼기 |

Preferred short button labels:

- 담기
- 꽂기
- 꺼내기
- 책장으로
- 둘러보기

Avoid:

- 생성
- 항목
- 데이터
- 컬렉션 관리
- 등록 성공

## Discovery

| Functional | Vinylog |
| --- | --- |
| Search | 발견하기 |
| Search records | LP 둘러보기 |
| Search results | 발견한 LP |
| Recommended | 함께 꺼내기 좋은 |
| Popular records | 많이 사랑받은 한 장 |
| Trending | 요즘 눈길이 가는 음반 |
| Load more | 더 둘러보기 |

Section examples:

- 밤에 어울리는 소울과 펑크
- 재즈를 좋아하게 되는 시작
- 비 오는 날 꺼내고 싶은 한 장
- 재킷부터 눈길이 가는 음반
- 작은 무대에서 시작한 소리
- 한국에서 눌러낸 음반

Avoid:

- Top Records
- Trending LPs
- 인기 차트
- 알고리즘 추천

## Shelf

| Functional | Vinylog |
| --- | --- |
| Empty collection | 아직 꽂힌 LP가 없어요. |
| No records | 비어 있는 책장도 좋은 시작이에요. |
| Filters | 찾기와 정리 |
| Sort | 책장 정리 |
| Total records | 책장에 꽂힌 LP |
| Recently added | 새로 꽂은 LP |

Empty state examples:

- 아직 꽂힌 LP가 없어요.
- 비어 있는 책장도 좋은 시작이에요.
- 첫 번째 LP를 책장에 올려보세요.
- 마음이 가는 한 장부터 천천히 꽂아볼까요.

## Dream Shelf

| Functional | Vinylog |
| --- | --- |
| Wishlist | 꿈의 책장 |
| Wantlist | 마음에 담아둔 LP |
| Want | 갖고 싶은 한 장 |
| Add to wishlist | 꿈의 책장에 담기 |
| Owned | 책장에 꽂힘 |
| Mark owned | 책장으로 옮기기 |

Tone:

Dream Shelf should not feel like a shopping cart.

Good:

- 언젠가 꽂고 싶은 한 장
- 마음에 담아둔 LP
- 아직 없어도 사랑할 수 있는 음반

Bad:

- 구매 예정
- 장바구니
- 위시리스트 상품

## Album Detail

| Functional | Vinylog |
| --- | --- |
| Play count | 꺼낸 횟수 |
| Recently played | 마지막으로 꺼낸 날 |
| Play now | 지금 꺼내기 |
| Notes | 기억 |
| Tracklist | 수록곡 |
| Metadata | 정보 |
| Related records | 함께 꺼내기 좋은 |

Personal trace prompts:

- 이 한 장, 왜 끌렸어요?
- 이 LP를 책장에 들인 이유
- 나중에 다시 마주칠 한 줄
- 언제 어디서 만났나요?

Avoid:

- 최근 재생
- 플레이 횟수
- 사용자 메모
- 데이터 수정

## Add LP Flow

| Functional | Vinylog |
| --- | --- |
| Add new LP | 새 LP 꽂기 |
| Import from Discogs | Discogs에서 찾아오기 |
| Manual input | 직접 입력하기 |
| Submit | 책장에 꽂기 |
| Cancel | 내려놓기 |
| Validation error | 꼭 필요한 부분만 채워주세요. |

Form hierarchy:

1. Find the record.
2. Confirm the record.
3. Optionally leave a trace.
4. Place it on the shelf.

The form should not start by asking users to behave like data managers.

## Profile and Login

| Functional | Vinylog |
| --- | --- |
| Username | 책장 이름 |
| Theme | 책장 재질 |
| Login | 책장 보관하기 |
| Sign in with Google | 구글로 책장 보관하기 |
| Local only | 이 브라우저에만 놓여 있어요. |

Good:

- 로그인하면 책장을 다른 기기에서도 다시 만날 수 있어요.
- 지금은 이 브라우저에만 책장이 놓여 있어요.

Avoid:

- 인증 필요
- 계정 연동
- 동기화 실패

## Toasts

Good:

- 책장에 한 장이 더 꽂혔어요.
- 좋아하는 LP를 담아두었어요.
- 꿈의 책장에 살짝 올려두었어요.
- 책장으로 옮겼어요.
- 잠시 후 다시 시도해 주세요.

Bad:

- 저장 완료
- 등록 성공
- 항목이 추가되었습니다
- 요청 실패

## Error Messages

Tone:

Gentle, direct, never blaming.

Good:

- LP를 불러오지 못했어요. 잠시 후 다시 둘러봐 주세요.
- 찾는 음반이 보이지 않네요. 다른 이름으로 다시 찾아볼까요.
- 꼭 필요한 부분만 채워주세요.

Bad:

- 잘못된 요청입니다.
- 입력값 오류
- 서버 에러
- Invalid request

## The One Test

Before shipping copy, ask:

Would this sentence make people spend more time with music?

If not, rewrite it.
