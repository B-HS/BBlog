# b-hub 독립 리뷰 결과와 계약 변경 (2026-12-16)

b-hub `feat/blog-redesign-api` 의 `9514ecf` 를 opus 검토자 3명(계층 규칙, 보안과 누출, 상태 전이 정합성)이 읽고 지적 21건을 냈다. 고쳐야 할 것 4건은 모두 고쳤고, 참고 17건 중 13건은 고치거나 문서로 남겼다. 커밋은 `70ae805` · `cef02fe` · `43a5f3b`.

## 1. 메인 세션 검증

- `bunx tsc --noEmit` 오류 0, `bun test` 4,000 통과 0 실패.
- 운영 DB 읽기 전용 점검(`docs/utils/check-blog-read-paths.ts`): 37항목 중 36 통과, 1 경고. SQL 57개 모두 SELECT. 경고는 공개 글 개수 조회가 `idx_posts_public_published` 대신 `idx_posts_published_hide_created` 를 고른다는 것이고, 글이 28편이라 차이가 없어 그대로 둔다.

## 2. bblog 와 목 API 에 반영할 계약 변경

| 경로 | 예전 | 지금 | bblog | 목 API |
| --- | --- | --- | --- | --- |
| `GET /api/blog/tags` | 전부 | admin 이 아니면 공개 글이 붙은 태그만. 쿠키에 따라 응답이 다르다 | 에디터 · 미리보기는 admin 쿠키를 싣는 조회로 | 비admin 은 `postCount > 0` 만 |
| `PATCH · DELETE /api/blog/comments/:id` | 글 상태를 보지 않음 | 비admin 이고 글이 공개가 아니면 404 `BLOG_COMMENT_NOT_FOUND` | 기존 404 처리로 충분한지 확인 | 같은 규칙 |
| `PUT /api/blog/posts/:id/draft` | 느슨한 검증 | 잠근 시점 상태가 예약이면 발행과 같은 엄격 검증(400, 저장 안 함). 409 가 먼저 | 예약 글은 자동 저장 전에 엄격 스키마로 막고 로컬 백업에만 둔다 | 같은 분기 |
| `GET /api/blog/posts/:id/thumbnail` | 30일 immutable | `public, max-age=3600` | 없음(OG 는 bblog 가 만든다) | 헤더 |
| `PUT /api/blog/posts/:id` | `tagIds` 상한 없음 | 최대 50 | 없음 | 상한 |
| `status=scheduled` 와 개수 | `published_at > now` | `published_at` 이 NULL 인 발행 글 포함(숨김 제외) | 없음 | 상태 판정에 NULL 포함 |

## 3. 서버가 막지 않는 것: 오래된 작업본의 표시 설정

공개 글의 작업본에는 숨김 · 공지 · 댓글 설정도 들어 있다. 작업본을 만든 뒤 어드민에서 글을 숨겼는데 그 작업본을 발행하면 숨김이 풀린다.

- 결정(메인 세션): bblog 에디터가 `draft.isStale` 인 작업본을 열 때 세 설정은 작업본 값이 아니라 공개본(`post`)의 현재 값으로 채운다. `GET /api/blog/admin/posts/:id` 응답에 공개본과 작업본이 모두 있어 API 변경은 없다.
- 충돌(409) 뒤 최신 내용을 불러올 때도 같은 규칙을 쓴다.

## 4. 남긴 것

- 공개 글이 0편인 카테고리 이름은 손님 응답에 그대로 나온다(이름이 미리 정해져 있어 영향이 작다).
- 본문 검색과 피드에 요청 제한이 없다. IP 기준 제한은 bblog 서버의 ISR 요청까지 막을 수 있어 걸지 않았다.
- 운영 반영 절차에 배포 직후 백필 재실행이 추가됐다(b-hub `docs/domains/blog.md`, `docs/reference/db-schema.md`).
