# 21 — b-hub 쓰기 경로 사용 계약 (H2b)

- 작성일: 2026-12-16
- 출처: 구현 Workflow H2b 의 반환값. 실제 파일과 다르면 실제 파일이 기준이다.

[공통] 기본 경로는 {API}/api/blog 입니다. 쓰기는 전부 admin 전용입니다(세션 없음 401 UNAUTHORIZED, admin 아님 403 FORBIDDEN).

- 오류 응답의 모양은 두 가지입니다.
    - 요청 본문 검증 실패: hono-openapi 형식의 400 `{ success:false, data, error: issues[] }`
    - 서비스 오류: `{ success:false, error:{ code, message } }` (프로덕션에서는 details 가 빠짐)
- 오류 코드: 400 VALIDATION_ERROR, 401 UNAUTHORIZED, 403 FORBIDDEN, 404 BLOG_POST_NOT_FOUND(없는 글, 숫자가 아닌 id), 404 BLOG_CATEGORY_NOT_FOUND, 409 BLOG_POST_CONFLICT(message '다른 곳에서 글이 바뀌었습니다').
- 시각
    - 입력 publishedAt 은 오프셋이 있는 ISO 만 받습니다(`Z` 또는 `+09:00`). 오프셋이 없으면 400 입니다.
    - 허용 범위는 2000-01-01T00:00Z ~ now+366일이고, 밖이면 400 VALIDATION_ERROR 입니다. 과거 값은 소급 발행입니다.
    - 응답 시각은 UTC ISO(`…Z`)이고 초 단위로 내림합니다(publishedAt · savedAt · updated_at · created_at 모두).
- 검증 한도
    - 느슨함(초안 생성, 임시저장, 발행 취소): title 0~255자, description 0~300,000자(POST_DESCRIPTION_MAX_LENGTH, longtext 기준), categoryId 는 양의 정수 또는 null, tagIds 는 양의 정수 배열 최대 50개.
    - 엄격함(발행 · 예약, isPublished:true 로 만드는 생성, 결과가 발행 상태인 PUT /posts/:id): 위 한도에 더해 trim 뒤 제목 1자 이상, trim 뒤 본문 1자 이상, categoryId 필수. 어기면 400 VALIDATION_ERROR 입니다.
    - 두 모드 공통: null 이 아닌 categoryId 가 없는 카테고리면 404 BLOG_CATEGORY_NOT_FOUND 입니다. 없는 태그 id 와 중복 id 는 조용히 뺍니다(본행 태그와 작업본 tag_ids 모두).
- PostContentInput = `{ title, description, categoryId: number|null, tagIds: number[], isNotice, isHide, isComment }`. 임시저장 · 발행 · 발행 취소에서는 7개 필드가 모두 필수입니다.

[revision 규칙]

- 값은 불투명 문자열 `"{posts.revision}.{post_drafts.revision ?? 0}"` 입니다. 처음 값은 GET /admin/posts/:id 의 revision 에서 받고, 이후에는 쓰기 응답이 주는 새 revision 을 다음 요청에 그대로 싣습니다.
- 서버는 posts 행을 잠근 뒤 문자열을 그대로 비교합니다. 다르고 force 가 아니면 409 이고 아무것도 쓰지 않습니다. force:true 면 비교를 건너뛰고 지금 상태 기준으로 씁니다.
- 새 글은 "0.0" 입니다.
- 본행에 쓰는 전이(제자리 저장 · 발행 · 발행 취소 · 레거시 PUT · 플래그 변경 · 실제로 작업본을 버린 경우)는 posts.revision 을 +1 합니다. 작업본이 지워지면 뒤쪽은 0 이 됩니다.
- 작업본 저장은 작업본 번호만 +1 합니다(처음 만들면 1). 앞쪽은 그대로입니다.
- 작업본을 버려도 posts.revision 이 오르므로, 버린 뒤 다시 만든 작업본이 옛 문자열과 같아지는 일(ABA)이 없습니다.
- SSR 어드민의 토글도 posts.revision 을 올립니다. 그러면 열린 에디터는 다음 저장에서 409 를 받고, 작업본은 isStale 이 됩니다.

[POST /posts] 생성

- 요청(모두 선택): `{ title?, description?, categoryId?: number|null, tagIds?(기본 []), isNotice?(false), isHide?(false), isComment?(true), isPublished?(기본 false), publishedAt?: ISO|null }`. 옛 본문 `{title, description, categoryId, tagIds, isPublished}` 도 그대로 유효합니다.
- 응답 data: `{ postId, status: 'draft'|'scheduled'|'published', publishedAt: ISO|null, revision: '0.0' }`.
- isPublished 가 false 면 느슨하게 검증해 draft 로 만듭니다. publishedAt 은 무시하고 NULL 로 둡니다.
- isPublished 가 true 면 엄격하게 검증합니다. publishedAt 이 없거나 null 이면 now 이고, 미래면 scheduled, 과거면 소급 발행입니다.
- updated_at · created_at 은 now 입니다.
- 오류: 400 · 401 · 403 · 404 BLOG_CATEGORY_NOT_FOUND.

[PUT /posts/:id/draft] 임시저장

- 요청: `PostContentInput & { revision: string; force?: boolean(기본 false) }` (평평한 모양).
- 응답 data: `{ postId, target: 'post'|'draft', revision, savedAt }`.
- 갈래는 요청이 아니라 잠근 시점의 상태가 정합니다.
    - draft · scheduled 는 본행을 제자리에서 고칩니다(target 'post'). 내용과 플래그를 쓰고, post_tags 를 다시 걸고, updated_at = now, posts.revision +1 입니다. published_at · isPublished 는 그대로입니다.
    - published(숨김 포함)는 작업본에만 씁니다(target 'draft'). 공개본은 그대로입니다. 처음이면 baseRevision = posts.revision, revision 1 이고, 다음부터는 작업본 revision +1 입니다. saved_at = now 이고 updated_at 은 그대로입니다.
- 느슨하게 검증합니다.
- 오류: 400 · 401 · 403 · 404(글 없음 또는 카테고리 없음) · 409.

[DELETE /posts/:id/draft] 작업본 버리기

- 요청 본문은 없습니다. 응답 data: `{ postId, discarded: boolean, revision }`.
- 멱등입니다. 작업본이 없으면 discarded:false 이고 아무것도 바꾸지 않습니다.
- 작업본이 있으면 지우고 posts.revision +1 합니다. updated_at · published_at 은 그대로입니다.
- 오류: 401 · 403 · 404.

[POST /posts/:id/publish] 발행 · 예약 · 시각 변경 · 지금 발행 · 변경 발행

- 요청: `{ content: PostContentInput, publishedAt?: ISO|null, revision: string, force?: boolean }`.
- 응답 data: `{ postId, status: 'scheduled'|'published', publishedAt: ISO, revision }`.
- 검사 순서: 잠금 → revision(409) → 엄격 검증(400) → 발행 시각(400) → 카테고리 존재(404) → 쓰기.
- 상태별 동작
    - draft: 입력 시각을 씁니다. 없으면, 예전에 공개된 적이 있어 published_at <= now 면 그 값을 보존하고, 아니면 now 입니다.
    - scheduled: 입력 시각으로 바꿉니다(지난 시각이면 바로 published). 시각이 없거나 null 이면 now 입니다(지금 발행).
    - published: 시각을 보존합니다. now 이하 입력은 받고, 미래 입력은 400 입니다.
- 언제나 content 를 본행에 쓰고(플래그 포함), isPublished = true, updated_at = now, posts.revision +1, 태그를 다시 걸고, 작업본을 지웁니다.

[POST /posts/:id/unpublish] 발행 취소 · 예약 취소

- 요청: `{ content: PostContentInput, revision: string, force?: boolean }`.
- 응답 data: `{ postId, status: 'draft', revision }`.
- isPublished = false 로 만듭니다. 미래 published_at 은 NULL 로 지우고(예약 취소), 과거 값은 첫 공개 시각으로 보존합니다.
- content 를 본행에 쓰고(느슨한 검증), updated_at = now, posts.revision +1, 작업본을 지웁니다. 이미 draft 면 내용만 저장하는 셈입니다.
- 오류: 400 · 401 · 403 · 404 · 409.

[PUT /posts/:id] 레거시 경로 · 플래그 변경

- 요청(모두 선택): `{ title?(1~255), description?(1~300,000), categoryId?: 양의 정수(null 불가), tagIds?: 양의 정수 배열(개수 상한 없음), isPublished?, isHide?, isNotice?, isComment?, publishedAt?: ISO|null, revision?: string }`.
- 응답 data: PostMutationResult `{ postId, status, publishedAt, revision }`.
- revision 이 있을 때만 충돌을 검사하고, force 는 없습니다.
- 언제나 본행에 씁니다(옛 동작). 결과가 발행 상태이고 내용이 바뀌거나 새로 발행하면, 결과 행 전체를 엄격하게 검증합니다.
- isPublished 전환
    - false → true 는 publish 시각 규칙을 따릅니다.
    - true → false 는 unpublish 시각 규칙을 따릅니다. 작업본이 있으면 요청에 없는 내용(제목 · 본문 · 카테고리 · 태그, 플래그는 제외)을 작업본에서 합친 뒤 작업본을 지웁니다.
    - 그대로 발행 상태이고 publishedAt 을 주면 시각을 바꿉니다(공개 글에 미래 시각은 400). 주지 않으면 시각은 그대로입니다.
    - 결과가 초안이면 publishedAt 은 무시합니다.
- updated_at 은 내용 필드를 본행에 쓸 때만 now 로 바뀝니다. 플래그만 바꾸면 updated_at · published_at 이 그대로이고, revision +1 만 일어나며, 작업본은 isStale 이 됩니다.
- 옛 bblog 동작: 발행 글에서 '임시저장'(PUT isPublished:false + 전체 내용)을 누르면 계획 2.1대로 비공개 draft 로 내려가고, 첫 공개 시각은 보존됩니다. 새 bblog 는 이 요청을 보내지 않습니다.
- PATCH /admin/posts/:id `{ isHide }` 도 같은 서비스와 같은 규칙을 탑니다(응답에 필드만 추가됨).
- 오류: 400 · 401 · 403 · 404 · 409.

[DELETE /admin/posts/:id] 바뀌지 않았습니다(작업본은 FK cascade 로 함께 지워짐).

[계획 4절과 달라진 · 구체화한 점] 아래 '계획과 다르게 한 것' 항목을 보십시오. 요청 · 응답의 키와 오류 코드는 4.2 · 4.3 과 같습니다.

## 계획과 다르게 한 것

- 작업본 버리기가 posts.revision 을 +1 합니다. 계획 4.3 에는 명시가 없지만, 2.1 전이 표 머리의 '모든 전이는 posts.revision += 1' 을 적용했습니다. 이렇게 하지 않으면 버린 뒤 다시 만든 작업본 번호가 1부터 다시 세어져 옛 revision 문자열과 같아지는 일(ABA)이 생기고, 충돌을 놓칩니다. 작업본이 없을 때는 아무것도 바꾸지 않습니다.
- 느슨한 검증에서도 null 이 아닌 categoryId 가 없는 카테고리면 404 BLOG_CATEGORY_NOT_FOUND 를 줍니다. 계획의 느슨 행은 `number | null` 만 적었지만, 그대로 두면 posts · post_drafts 의 FK 오류가 500 으로 나갑니다. 404 는 4.3 오류 목록 안에 있는 코드입니다.
- 없는 태그 id 를 조용히 빼는 규칙을 엄격 경로만이 아니라 모든 쓰기(작업본 tag_ids 포함)에 적용하고 중복 id 도 없앴습니다. 옛 코드는 없는 태그나 중복이 오면 FK · unique 오류로 500 이었습니다.
- 레거시 PUT 의 updated_at 은 4.3 PUT 행대로 '내용 필드를 본행에 쓸 때만' now 로 바뀝니다(작업본 내용을 합칠 때도 포함). 그래서 내용 없이 `{ isPublished: true|false }` 만 보내면 updated_at 이 그대로입니다. 전이 표의 발행 · 발행 취소 행의 'now' 는 content 를 늘 쓰는 새 publish · unpublish 엔드포인트에서 지켜집니다.
- 레거시 PUT 의 엄격 검증은 결과가 발행 상태이면서 내용이 바뀌거나 새로 발행할 때만 합니다. 이미 공개된 글의 플래그만 바꿀 때는 하지 않습니다. 내용이 바뀌지 않아 검증할 대상이 없고, 오래된 행 때문에 숨김 토글이 막히는 일을 피하려는 것입니다.
- 레거시 PUT 의 tagIds 에는 50개 상한을 두지 않았습니다(4.3 '필드별 검증은 지금과 같다'). description 에는 300,000자 상한을 더했습니다. 예전 text 칼럼 한도(약 2만 1천 자)보다 넓어 옛 요청이 깨지지 않습니다.
- 쓰기 경로의 now 를 초 단위로 내립니다. 응답 savedAt 이 DB datetime(fsp 없음, 기본은 반올림)에 저장된 값과 같게 하려는 것이고, 상태 판정 결과는 달라지지 않습니다.
- 제자리 모드(초안 · 예약)의 저장 · 발행 · 발행 취소는 남아 있던 작업본 행이 있으면 함께 지웁니다. '작업본은 공개본이 있는 글에만 있다' 는 불변을 지키려는 것이고, 정상 흐름에서는 생기지 않는 경우입니다.
- DTO 의 force 는 기본값을 false 로 채웁니다(계획 타입은 `force?: boolean`). 요청 쪽에서는 그대로 선택 필드입니다.

## 남은 문제

- H4 SSR 어드민 발행 토글과 대조했습니다. 공통 규칙은 같습니다: revision +1, resolvePublishedAtOnPublish · resolvePublishedAtOnUnpublish 사용, 발행 취소 때 작업본의 내용(제목 · 본문 · 카테고리 · 태그)만 본행에 합치고 플래그는 합치지 않음, 작업본 tag_ids 가 null 이면 태그를 건드리지 않음, 발행 시 trim 제목 · 본문 · categoryId 엄격 검증. 다른 점은 두 가지이고 page/admin 은 고치지 않았습니다.
  (1) SSR 의 isPublished 토글은 내용이 바뀌지 않아도 updated_at = now 를 씁니다. API 레거시 PUT 의 `{ isPublished }` 만 보낸 요청은 updated_at 을 그대로 둡니다(2.2 의 updated_at 규칙).
  (2) SSR 의 숨김 · 공지 · 댓글 토글은 updated_at 을 바꿉니다. 이 점은 메인 세션이 이미 정리 단계에서 맞추기로 한 사항입니다.
- '아직 공개 전' 조건(isPublished = false OR published_at IS NULL OR published_at > now, derivePostStatus 의 published 가 아닌 경우와 같은 식)을 compose/blog.ts 의 createNotPublishedCondition 으로 두었습니다. 2.1 · 2.2 규칙의 유일한 구현은 lib/post-visibility.ts 여야 하는데, 그 파일은 H1 소유라 고치지 않았습니다. 나중에 그 파일로 옮길 후보입니다.
- 옛 bblog 가 운영 중인 동안의 하위 호환 결과 두 가지는 계획대로이지만, 사용자에게 알려야 합니다.
  (1) 옛 에디터에서 발행 글을 '임시저장' 하면 비공개로 내려가면서, 새 에디터에서 만든 작업본이 합쳐진 뒤 지워집니다.
  (2) 옛 에디터로 발행 글을 수정하면 공개본을 바로 고칩니다. 이때 작업본은 남지만 isStale 이 됩니다.
- H2b 로 예약 글을 실제로 만들 수 있게 되었습니다. H2a 가 남긴 누출 경로가 이제 살아 있습니다: admin 쿠키를 실은 옛 bblog 의 `isPublished=true&isHide=false` 목록 요청은 시각 조건 없이 걸러지므로 예약 글이 섞이고, 옛 bblog 의 ISR 캐시에 남을 수 있습니다. 옛 bblog 가 운영 중인 동안에는 예약 글을 만들지 않거나, 레거시 불리언을 시각 기준으로 바꿀지 메인 세션이 정해야 합니다.
- 실제 MySQL 에서는 확인하지 못했습니다. 확인할 것:
- posts 를 `FOR UPDATE` 로 잠근 다음 post_drafts 를 잠그지 않고 읽어도 최신 커밋을 보는지. drizzle 은 `begin` 으로 트랜잭션을 열고, 첫 문장이 잠금 읽기라 InnoDB 의 read view 가 그 뒤에 만들어진다는 동작에 기댑니다.
- 서비스가 던진 AppError 로 트랜잭션이 롤백되는지.
  작업본 읽기를 잠그지 않은 것은 다른 글 두 개에 동시에 첫 작업본을 만들 때 생길 수 있는 gap lock 교착을 피하려는 선택입니다.
- tests/compose/blog.test.ts 의 기존 가짜 DB 에 있는 `throw new Error` 때문에 사용자 lint 훅(lint-edit.sh)이 이 파일을 편집할 때마다 차단 메시지를 냅니다. 계획 5절이 '테스트의 fake DB 선례' 로 허용한 기존 코드라 고치지 않았습니다. 이번에 더한 코드에는 `throw new Error` 가 없습니다.
- 같은 훅이 세션의 작업 폴더(bblog)에 있는 prettier 로 b-hub 파일을 자동 포맷합니다. 그 뒤 b-hub 의 `bunx prettier --check` 가 5파일에서 실패해, b-hub prettier --write 로 다시 맞췄습니다. 다른 에이전트도 b-hub 파일을 편집했다면 같은 문제가 있을 수 있습니다.
- 문서 반영(api-endpoints 의 새 엔드포인트 4개, domains/blog 의 쓰기 흐름 · 함정 · BLOG_POST_CONFLICT, consumer-contracts 의 POST · PUT 응답 필드 추가와 updated_at 규칙 변화)은 H5 의 일이라 하지 않았습니다. 동작 변화 하나를 H5 가 적어야 합니다: PUT /posts/:id 는 예전에는 항상 updated_at 을 바꿨고, 이제는 내용을 쓸 때만 바꿉니다. 옛 bblog 는 전체 내용을 보내므로 영향이 없습니다.
