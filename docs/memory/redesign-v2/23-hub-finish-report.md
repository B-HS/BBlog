# 23 — b-hub 주변 API · 정리 · 문서 보고 (H3 · 정리 · H5)

- 작성일: 2026-12-16
- 출처: 구현 Workflow 의 반환값. 실제 파일과 다르면 실제 파일이 기준이다.

## H3 주변 API

H3 주변 API 를 b-hub 에 구현했습니다. tsc 0 · bun test 전체 3952 통과 0 실패(H2b 뒤 3886) · 바꾼 파일 prettier 통과. DB 명령, git commit · push, .env 접근은 하지 않았습니다.
(1) 댓글: 공개 판정과 비밀 댓글 마스킹을 compose 에서 서비스로 옮겼습니다. 비밀 댓글 원문은 작성자 본인과 admin 에게만, 그 밖에는 ''. 공개가 아닌 글(초안 · 예약 · 숨김)과 없는 글은 비admin 에게 목록 · 작성 모두 404 BLOG_POST_NOT_FOUND. admin 은 계획 2.2 #6 대로 막지 않습니다. 댓글 수정 · 삭제 · admin 삭제 · admin 숨김 응답 끝에 postId 를 더했습니다.
(2) 카테고리 · 태그 postCount: 공개 글만 세는 상관 서브쿼리.
(3) 메시지 이미지: 목록과 단건 조회 모두 작성 순서(messageId, order IS NULL, order, imageId)로 정렬.
(4) 썸네일: getByIdWithoutView(id, { publicOnly: true }) 로 예약 · 초안 · 숨김 글은 쿠키와 무관하게 404.
(5) TOOLS: dto · service · route 를 새로 만들고 GET /api/blog/tools 를 마운트. 숨김 제외, sort_order · id 오름차순, DTO 를 통과하지 못한 행(https 아닌 주소, 허용 목록 밖 아이콘)은 응답에서 뺍니다.
(6) 프로필 응답에서 email 을 뺐습니다(9-4 확정).
(7) 추가 지시: admin 이 status 없이 레거시 isPublished=true 를 보내면 isPublished=1 AND published_at <= now 로 걸러 예약 글이 빠집니다. isPublished=false 는 초안만, isHide 는 그대로입니다.
docs/PROCESS.md 는 H3 한 줄만 체크하고 결과를 덧붙였습니다.

### 사용 계약

[공통] 기본 경로는 {API}/api/blog 이고 봉투는 그대로입니다(성공 { success:true, data }, 오류 { success:false, error:{ code, message } }). 새 환경변수와 새 오류 코드는 없습니다.

[GET /comments?postId={양의 정수}] 공개 엔드포인트지만 세션을 읽습니다.

- 응답: data = { comments: CommentRecord[] }. 모양 · 키 순서 · 정렬(created_at DESC, commentId DESC)은 그대로입니다.
- 값 규칙(API-07): isHide=true 댓글의 comment 는 보는 사람이 작성자 본인(session.user.id === userId)이거나 admin 일 때만 원문이고, 그 밖(손님 · 다른 사용자)은 ''. isHide 값은 그대로 옵니다.
- 오류: 400(postId 없음 · 형식 오류). 404 BLOG_POST_NOT_FOUND 는 비admin(손님 포함)에게 글이 없거나 공개가 아닐 때(초안 · 예약 · 숨김, published_at 이 NULL 이거나 미래) 납니다.
- admin 은 글 상태를 확인하지 않고 항상 200 입니다(없는 글이면 []).
- 동작 변화: 비admin 이 없는 글을 조회하면 예전 200 [] 에서 이제 404 입니다.
- bblog 공개 렌더(ISR)는 쿠키 없이 불러야 합니다. 쿠키를 실으면 응답이 보는 사람마다 달라집니다.

[POST /comments] 로그인 필요.

- 요청 { postId, comment(1~5000자), isHide?=false } 와 응답 data { commentId } 는 그대로입니다.
- 검사 순서: 세션 없음 401 → 글이 없거나(비admin 이면) 공개가 아님 404 BLOG_POST_NOT_FOUND → isComment=false 403 FORBIDDEN.
- 공개가 아니면서 댓글이 닫힌 글은 존재를 알리지 않도록 비admin 에게 403 이 아니라 404 입니다.
- admin 은 공개가 아닌(존재하는) 글에도 쓸 수 있습니다.

[댓글 쓰기 응답에 postId 추가] 모두 필드 추가라 하위 호환입니다.

- PATCH /comments/:id: data = { success:true, postId }(예전 { success:true }).
- DELETE /comments/:id: data = { success:true, postId }.
- DELETE /admin/comments/:id: data = { commentId, postId }(예전 { commentId }).
- PATCH /admin/comments/:id: data = { commentId, isHide, postId }(예전 { commentId, isHide }).
- postId 는 서버가 그 댓글 행에서 읽은 값입니다. bblog 는 무효화 태그 comments:{postId} · post:{postId} 를 이 값으로 만들면 됩니다.
- 오류는 그대로입니다: 401, 404 BLOG_COMMENT_NOT_FOUND(없음 · 남의 댓글), admin 경로 403.

[GET /categories]

- data = { categories: { categoryId, category, isHide:false, postCount }[] }.
- postCount 는 isPublished=1 AND isHide=0 AND published_at <= 요청 시각인 글 수입니다.
- 숨긴 카테고리 제외는 그대로이고, 글 수 0 인 카테고리도 나옵니다.
- POST /categories 응답 { categoryId, category, isHide } 는 그대로입니다(postCount 없음).

[GET /tags]

- data = { tags: { tagId, tag, postCount }[] }. postCount 는 공개 조건 그대로이고 모든 태그가 나옵니다(0 포함).
- POST /tags 응답 { tagId, tag } 는 그대로입니다.

[GET /messages/user/:userId] 와 내부 단건 조회

- images 순서가 작성 순서(POST /messages 의 imageIds 순서)가 됐습니다. 정렬은 messageId, order IS NULL(NULL 은 뒤), order, imageId 입니다.
- 모양은 그대로입니다. 예전 imageId(UUID) 사전순 계약을 의도적으로 뒤집은 것이라 H5 문서 갱신이 필요합니다.

[GET /messages/user/:userId/profile]

- data = { id, name, image, followersCount, followingCount } 로, email 을 뺐습니다(9-4).
- 404 NOT_FOUND 는 그대로입니다. 새 bblog 는 이 엔드포인트를 쓰지 않습니다.

[GET /posts/:id/thumbnail]

- 공개 글만 PNG 를 줍니다. 쿠키를 보지 않으므로 admin 도 같습니다.
- 초안 · 예약 · 숨김 · 없는 글 · 숫자 아닌 id 는 404 JSON { success:false, error:{ code:'BLOG_POST_NOT_FOUND' } } 이고 렌더하지 않습니다.
- 디자인 · Content-Type · Cache-Control(public, max-age=2592000, immutable)은 그대로입니다.

[GET /tools] 신규, 공개(세션 안 읽음).

- data = { tools: SiteTool[] }, SiteTool = { id, slug, label, href, icon, sortOrder }.
- is_hide=false 만, sort_order ASC, id ASC 입니다.
- 행마다 DTO(siteToolResponseSchema: href 는 https URL, icon 은 SITE_TOOL_ICONS 20개 z.enum)를 통과한 것만 싣고, 통과 못 한 행은 빼서 응답 전체는 성공합니다. 없으면 [].
- DB 오류 500, 배선이 없으면 503 SERVICE_NOT_CONFIGURED.
- 마운트: route/index.ts 의 router.route('/blog/tools', createToolRoute({ toolService })). api-endpoints 에 1행 추가(route/blog/tool.ts 1개).

[GET /posts admin 레거시 필터] 계획 4.3 의 '레거시 불리언' 의미 변경, 메인 세션 결정.

- status 없이 isPublished=true 가 오면 admin 에게도 isPublished=1 AND published_at <= 요청 시각입니다. 예약 글과 published_at 이 NULL 인 행이 빠집니다.
- isPublished=false 는 isPublished=0(초안)만 그대로이고, isHide 도 그대로 eq 입니다.
- status 가 있으면 레거시 불리언은 무시합니다(변경 없음). 비admin 은 언제나 공개 조건(변경 없음).
- 결과: 옛 bblog 의 쿠키 실린 isPublished=true&isHide=false 목록과 사이트맵에 예약 글이 더 섞이지 않습니다. 예약 글은 status=scheduled 로만 봅니다.

[b-hub 내부 계약(H5 · 다음 작업용)]

- postService.getByIdWithoutView(id, options?: { publicOnly?: boolean }): publicOnly 면 isPublicPost(row, now()) 가 아닐 때 null 입니다. 옵션이 없으면 예전과 같고 조회수를 올리지 않습니다.
- createCommentService({ db, now }):
    - listByPostId(postId, viewer: { userId, isAdmin } | null): 비공개면 null.
    - create(viewer, input).
    - update · delete 의 성공 결과는 { success:true, postId }, adminDelete 는 { commentId, postId }, adminUpdateHide 는 { commentId, isHide, postId }.
    - CommentServiceDb.getPostCommentFlag 를 getCommentTargetPost(postId) → { isComment, isPublished, isHide, publishedAt } | null 로 바꿨습니다.
- createToolService({ db: { getVisibleSiteTools } }).listPublic(). compose 반환에 toolService 를 추가했습니다.
- compose 모듈 helper: createLegacyPublishedCondition, createCategoryPostCountExpression, createTagPostCountExpression, createMessageImageOrder.

[실행 명령]

- cd /Users/hyunseokbyun/development/b-hub && bunx tsc --noEmit
- bun test
- 묶음만: bun test tests/route/blog tests/service/domain/blog tests/compose/blog.test.ts tests/dto/blog

### 계획과 다르게 한 것

- 프로필 email 제거를 라우트에서 구조분해로 했습니다. compose 는 여전히 user.email 을 SELECT 하고 서비스 UserProfile 타입에도 email 이 남아 있습니다. service/domain/blog/message.ts 가 H3 소유 파일이 아니어서, 출처에서 지우지 않고 계획이 정한 route · dto 에서만 뺐습니다.
- 썸네일 공개 조회를 새 메서드로 만들지 않고 기존 getByIdWithoutView 에 선택 인자 { publicOnly } 를 더했습니다. 새 메서드를 만들면 getByIdWithoutView 가 소스에서 쓰이지 않게 되어 지워야 하고, 그러면 H2a 소유 테스트를 고쳐야 합니다. 옵션 없는 호출은 예전과 같습니다.
- CommentServiceDb.getPostCommentFlag 를 getCommentTargetPost 로 이름을 바꾸고 isPublished · isHide · publishedAt 을 함께 읽게 했습니다. 공개 판정은 lib/post-visibility.ts 의 isPublicPost 를 그대로 씁니다. 서비스 시그니처도 바뀌었습니다: listByPostId(postId, viewer|null), create(viewer, input).
- admin 은 공개가 아닌 글의 댓글 목록 · 작성이 허용됩니다(계획 2.2 #6 의 '비admin 에게' 문구를 목록과 작성 모두에 적용). 비admin 의 없는 글 목록은 예전 200 [] 에서 404 로 바뀌었습니다(4.3 '공개가 아니면 404').
- TOOLS 에서 DTO(https href · 허용 목록 아이콘)를 통과하지 못한 행은 응답에서 뺍니다. 모르는 아이콘을 'link' 로 바꾸지 않습니다. 계획에는 b-hub 쪽 처리가 정해져 있지 않았고, 쓰기 경로(시드 · SSR 어드민)가 이미 같은 규칙으로 검증하므로 실패 시 닫는 쪽을 택했습니다.
- 계획 H3 행의 테스트 목록에 없는 tests/dto/blog/tool.test.ts 를 새로 만들었습니다. 새 소스 dto/blog/tool.ts 를 미러링하는 파일로, 'DTO 아이콘 허용 목록 · https' 테스트를 담습니다.
- 댓글 작성(POST /comments) 응답에는 postId 를 더하지 않았습니다. 지시 범위(수정 · 삭제 · admin 관리)만 했고, 작성은 클라이언트가 보낸 postId 가 곧 대상 글입니다.
- OpenAPI 설명만 보강했습니다: 댓글 목록 · 썸네일에 404 선언, 카테고리 · 태그 200 설명에 postCount 문구. 동작 변화는 없습니다.
- 추가 지시의 레거시 필터 변경은 compose/blog.ts 의 createListVisibilityCondition 한 곳에서 끝나서 dto/blog/post.ts · service/domain/blog/post.ts 의 목록 코드는 고치지 않았습니다. H2a 서비스 테스트 'admin 이 status 없이 조회하면 레거시 불리언을 그대로 쓴다'(visibility 전달)는 그대로 통과합니다. compose 테스트의 예전 단언('시각 조건 없이 그대로 걸린다')은 새 규칙 단언 4개로 바꿨습니다.

### 남은 문제

- H5 문서 반영이 필요합니다(이번에 하지 않음).
- api-endpoints: GET /api/blog/tools 1행 추가.
- consumer-contracts:
    - 댓글 마스킹을 '비소유자 기준'으로, 비공개 글 댓글 404, 댓글 수정 · 삭제 · admin 응답의 postId.
    - 프로필 email 제거, 메시지 이미지 작성 순서, 썸네일 비공개 404.
    - 카테고리 · 태그 postCount, admin 레거시 isPublished=true 의 시각 조건.
- domains/blog.md: 165 · 214행의 '이미지 순서는 imageId 기준' 서술 갱신.
- 옛 bblog 의 남은 누출 경로(H3 범위 밖, 기존 구조): 옛 bblog 의 getPost(id) 는 쿠키를 실어 GET /posts/:id 를 부르고 revalidate 2592000 으로 캐시합니다. admin 이 옛 사이트에서 예약 · 초안 글 주소를 직접 열면 그 상세가 URL 기준 ISR 캐시에 남을 수 있습니다. 목록 · 사이트맵에서는 이번 수정으로 예약 글 링크가 사라져 일반 경로로는 닿지 않지만, 옛 bblog 가 운영 중인 동안 admin 이 예약 글 주소를 옛 사이트에서 열지 않아야 합니다.
- 실제 MySQL 에서는 확인하지 못했습니다.
- 카테고리 · 태그 상관 COUNT 서브쿼리의 실행 계획.
- `message_images.order IS NULL` 정렬과 기존 행의 order NULL 분포(insertMessage 는 index 를 넣어 왔지만 과거 행은 미확인).
- mysql2 가 COUNT 를 숫자로 주는지(mapWith(Number) 로 방어함).
- 편집 훅(lint-edit.sh)이 기존 코드 두 곳에 차단 메시지를 냈습니다.
- route/index.ts 의 `process.env.NODE_ENV` 직접 접근.
- tests/compose/blog.test.ts 가짜 DB 의 `throw new Error`.
  둘 다 이번 변경 전부터 있던 코드이고, 계획이 허용한 선례이거나 범위 밖이라 고치지 않았습니다.
- 프로필 응답에서 email 은 빠졌지만 compose 는 여전히 user.email 을 읽고 서비스 타입도 email 을 갖습니다. service/domain/blog/message.ts 와 compose 의 select 에서 함께 지우는 정리는 다음 작업으로 남깁니다.
- GET /comments 는 보는 사람에 따라 응답이 달라지지만 b-hub 는 캐시 헤더를 붙이지 않습니다(계획대로). 새 bblog 의 공개 렌더는 반드시 쿠키 없이 불러야 합니다.

## H5 문서

H5 문서 갱신을 끝냈습니다. 계획 H5 행의 8개 문서에 더해 deploy.md · index.md · guidelines 4개의 수치와 포인터를 고쳤고, docs/bug 에 새 기록 1건을 만들었습니다. 코드는 건드리지 않았습니다. 문서는 실제 코드를 열어 대조했습니다(라우트 등록 수, 스키마 52개 테이블, 에러 코드 110 · STATUS_MAP 107, lib 37개, 어드민 스윕 경로 33개, drizzle-kit 0.31.x 소스의 truncate 분기). 테스트 건수는 `bun test` 를 다시 돌려 3958 통과 0 실패 264 파일로 적었습니다(H3 보고 3952 + 정리 에이전트가 늘린 6건). 정리 에이전트의 변경은 파일에서 확인해 반영했습니다: `createLegacyPublishedCondition` · `createNotPublishedCondition` 가 lib/post-visibility.ts 로 이전됐고, 어드민 플래그 토글과 내용이 바뀌지 않는 발행 토글은 updated_at 을 바꾸지 않으며 작업본을 합칠 때만 갱신합니다. docs/utils 의 읽기 전용 점검 스크립트는 아직 만들어지지 않았습니다(기존 check-audit-*.ts 3개뿐).

### 사용 계약

코드와 API 는 바뀌지 않았고 문서만 바뀌었습니다. 뒤 묶음과 bblog 가 알아둘 점입니다.

1. 문서에서 찾을 곳
    - 공개 판정 규칙: docs/domains/blog.md 의 "글 상태 모델".
    - 쓰기 전이: 같은 문서의 "게시글 쓰기 경로" 와 "쓰기 전이 요약".
    - 운영 반영 절차: 같은 문서의 "운영 반영 절차".
    - 새 bblog 가 의존하는 표면: docs/reference/consumer-contracts.md 의 §1.10.

2. 수치(문서에 반영됨)
    - API 라우트 합계 183 → 191. 파일별: post.ts 9, admin.ts 10, tool.ts 1.
    - 테이블 50 → 52. blog 그룹 12 → 14.
    - 에러 코드 110, STATUS_MAP 107, BLOG_ prefix 6개.
    - lib 37개, tests/lib 33개.
    - bun test 3958 통과 0 실패 264 파일.

3. 문서에 적은 동작 변화
    - 목록 정렬: `published_at DESC, postId DESC`.
    - 검색 범위: 제목 · 본문 · 태그 이름, keyword 100자 상한.
    - 조회수: 공개 글에서만 증가.
    - 레거시 `isPublished=true`: admin 에게도 발행 시각이 지난 글만.
    - `PUT /posts/:id`: updated_at 은 내용을 쓸 때만 갱신. 플래그나 `isPublished` 만 보내면 revision +1 만 일어남.
    - 어드민 토글: 공지 · 숨김 · 댓글 허용 토글과 내용이 바뀌지 않는 발행 토글은 updated_at 을 바꾸지 않음. 작업본을 합칠 때만 갱신.
    - 썸네일: 공개 글만, 나머지는 404 JSON.
    - 댓글: 비admin 은 공개가 아닌 글 404. 비밀 댓글 원문은 작성자 · admin 만. 응답 보는 사람마다 달라지므로 ISR 은 쿠키 없이 호출.
    - 응답 필드 추가: 댓글 응답에 `postId`, 카테고리 · 태그에 `postCount`.
    - 메시지: 이미지 순서가 작성 순서로 바뀜. 프로필 응답에서 email 제거.
    - 공개 판정 조건의 구현은 lib/post-visibility.ts 한 곳.

4. 운영 반영 절차(blog.md 와 deploy.md 에 기록)
    - 스키마는 반영 완료.
    - 새 코드를 올리기 직전에 `bun --env-file=.env.production.local run scripts/backfill-post-published-at.ts --dry-run`, 대상이 있으면 실행.
    - 배포 직후 `--dry-run` 으로 대상 0건 재확인.
    - 무인증 스모크: /api/health, /api/blog/posts, /api/blog/posts/feed, /api/blog/tools.
    - 옛 bblog 와 함께 도는 동안은 공개 글을 옛 에디터로 "임시저장" 하지 않음(비공개 초안으로 내려가고 작업본이 합쳐져 사라짐). 예약 글은 만들지 않는 편이 안전.

5. 새 환경변수와 새 오류 코드는 없습니다. 오류 코드 `BLOG_POST_CONFLICT` 는 H2b 에서 이미 추가된 것을 문서에 적었습니다.

### 계획과 다르게 한 것

- 계획 H5 행에 없는 문서 6개를 함께 고쳤습니다. 모두 수치나 포인터이고 새 서술은 없습니다: deploy.md §3 포인터 1줄, index.md 의 blog 행, guidelines/db-schema-change.md 의 '타입 변경 push 는 --verbose --strict' 규칙 1줄, guidelines/folder-guide.md · add-domain.md 의 테이블 · lib 파일 · 에러 · API 수치, guidelines/admin-page.md 의 스윕 경로 수. 이 수치들은 기존에도 어긋나 있었습니다(add-domain 의 API 181, admin-page 의 스윕 31 등).
- 어드민 스윕 경로 수는 H4 보고의 32개가 아니라 실제 코드(tests/page/admin/index.test.ts 의 adminRoutes)의 33개로 적었습니다.
- 운영 반영 절차는 deploy.md 가 아니라 domains/blog.md 에 두고 deploy.md 에는 포인터만 넣었습니다(중복 금지 규칙).
- consumer-contracts.md 의 기존 소비자 표는 소비자 레포를 정독한 보고서 원문이라 줄번호가 작성 시점 기준입니다. 해당 행 끝에 '2026-12-16 반영' 문장을 덧붙이고 §1.10 절 · 요약 블록 · 불일치 항목 3 · 8 · 9 · 11 에 갱신 문장을 추가했습니다. 옛 서술은 지우지 않았습니다.
- bug 문서의 원인은 소스 분기를 직접 확인했습니다. 증상 중 '데이터 손실 경고 문구'는 drizzle-kit 소스의 메시지 형식으로 적었고, 당시 화면의 원문을 본 것은 아닙니다.

### 남은 문제

- docs/utils 아래 정리 에이전트의 읽기 전용 점검 스크립트 파일이 문서 작업이 끝난 시점에도 생기지 않았습니다(기존 check-audit-duplicates.ts · check-audit-indexes.ts · check-audit-recent-errors.ts 3개뿐). utils/index.md 에는 적지 않았습니다. 파일이 생기면 '문서 폴더 내 진단 스크립트' 표에 1행씩 추가해야 합니다.
- 정리 에이전트가 아직 파일을 고치는 중이라 문서에 적은 테스트 건수(3958 · 264)와 일부 변경 상태가 최종 커밋 시점과 다를 수 있습니다. 메인 세션이 마지막에 bun test 를 돌려 testing.md §3 의 수치와 PROCESS.md H5 줄의 건수를 확인해야 합니다.
- 바꾼 문서 16개가 기존부터 prettier --check 에 실패합니다(표 정렬, 중첩 목록). 통과시키려면 b-hub 에서 해당 파일을 bunx prettier --write 로 전체 재포맷해야 하며 diff 가 커집니다. 메인 세션이 재포맷 여부를 정해 주십시오.
- 실제 MySQL 에서 확인하지 못한 항목은 문서에 그대로 남겼습니다: 상태 필터의 SQL 과 JS 판정 불일치(isPublished=1 이고 published_at NULL 인 행), FOR UPDATE 후 작업본 읽기의 가시성, EXISTS · 상관 서브쿼리 실행 계획, 피드 4000자 경계의 코드 펜스 요약. 후자는 테스트 부채로만 적었고 docs/quality-assurance 에는 따로 기록하지 않았습니다.
- consumer-contracts.md 의 §1.10 은 mail 절의 '1.10 Error codes' 와 번호가 겹치지만 절 위치(bblog 장)가 달라 문서 구조상 문제는 없습니다.

## 정리와 읽기 전용 점검

정리 작업 세 가지와 운영 DB 읽기 전용 점검 스크립트를 b-hub 에 넣었습니다. tsc 오류 0, bun test 전체 3969 통과 0 실패(H3 뒤 3952, 265 파일), 브랜치에서 바뀐 TS 64파일 prettier 통과입니다. 점검 스크립트는 실제 MySQL 에서 아직 돌리지 않았습니다(메인 세션 몫). DB 명령, git commit · push, .env 접근은 하지 않았습니다.
(1) 어드민 수정일 규칙을 API 와 맞췄습니다(page/admin/db.ts 의 togglePostFlag). 공지 · 숨김 · 댓글 허용 토글은 updated_at 을 쓰지 않고 revision 만 +1 합니다. 발행 토글은 작업본 내용을 본행에 합칠 때만 updated_at = now 이고, 그 밖의 발행 · 발행 취소는 updated_at 을 그대로 둡니다. 테스트 db-toggle · db-posts 를 새 규칙으로 고쳤습니다.
(2) 공개 판정 조건식을 lib/post-visibility.ts 한 곳으로 모았습니다. compose/blog.ts 에 있던 createNotPublishedCondition 과, H3 가 compose 에 둔 createLegacyPublishedCondition 을 lib 로 옮겼습니다. draft 조건은 lib 안의 createDraftCondition 하나로 함께 씁니다. 생성되는 SQL 은 바뀌지 않았고(기존 compose 테스트가 그대로 통과) lib 테스트 4건을 더했습니다. grep 으로 다시 찾은 결과, 공개 판정을 직접 쓴 조건식은 더 없습니다. 남은 것은 판정이 아닌 단순 플래그 필터나 정렬 조건뿐입니다(deviations 참고).
(3) docs/utils/check-blog-read-paths.ts 를 만들었습니다. 실제 composeBlog 로 공개 목록(summary · full · 키워드 · 태그 any/all · 카테고리 · 공지), admin 상태별 목록 · 개수 · 레거시 불리언, 상세(이웃 · 본문 이미지 메타, 조회수 미증가), 편집 조회, 썸네일 조회, 공개 전 글 숨김, 피드, 카테고리 · 태그 글 수, 손님 댓글, 메시지 피드 이미지 순서, TOOLS 를 부릅니다. 결과는 JSON 으로 바꾼 뒤 dto 의 zod 스키마로 검증하고 의미 검사까지 합니다. 인덱스 정의와 공개 목록 · 개수 · 카테고리 · 태그 쿼리의 EXPLAIN 도 확인합니다.

- 쓰기 차단은 세 겹입니다: 풀의 모든 연결에 SET SESSION TRANSACTION READ ONLY(되읽어 확인), insert · update · delete · transaction · execute 접근을 막는 db Proxy, 실행된 SQL 전부가 SELECT 인지 마지막에 확인.
- 가짜 DB 로 스크립트 전체를 돌리는 테스트 11건을 tests/docs/utils 에 두었습니다.
- 상세를 조회수 없이 부르려고 postService.getById 에 shouldCountView 옵션(기본 true)을 더했습니다(deviations 참고).
  (4) docs/PROCESS.md 이번 절에 '정리' 한 줄을 더했습니다(다른 줄은 손대지 않음).

### 사용 계약

[점검 스크립트 실행 — 메인 세션]

- 명령: cd /Users/hyunseokbyun/development/b-hub && bun --env-file=.env.production.local run docs/utils/check-blog-read-paths.ts
- 선택 인자: --post-id <공개 글 id>(상세 대상을 정할 때), --user-id <id>(메시지 피드 대상), --keyword <단어>(검색어)
- 기본 대상
    - 상세: 본문에 R2 이미지가 있는 첫 공개 글, 없으면 최신 공개 글
    - 메시지: 삭제되지 않은 메시지가 가장 많은 사용자
    - 검색어: 공개 글 제목에서 뽑은 2자 이상 단어
- 필요한 환경변수: DATABASE_URL 하나. R2_CUSTOM_DOMAIN 이 없으면 이미지 기준 주소는 https://blogimg.gumyo.net 입니다(compose/shared 와 같은 기본값).
- 연결 풀은 1개 연결이고, 연결마다 SET SESSION TRANSACTION READ ONLY 를 먼저 실행합니다. 이 문장이 실패하거나 SELECT @@SESSION.transaction_read_only 가 1 이 아니면, 아무것도 조회하지 않고 stderr 에 이유를 쓰고 exit 1 로 끝납니다.
- docs/utils/index.md 에 넣을 한 줄(문서 담당이 추가할 것): `docs/utils/check-blog-read-paths.ts` | 블로그 읽기 경로를 운영 MySQL 에서 실제로 돌려 응답 모양 · 공개 판정 · 인덱스 사용을 확인(SELECT · EXPLAIN 만, 세션 READ ONLY) | `bun --env-file=.env.production.local run docs/utils/check-blog-read-paths.ts [--post-id N] [--user-id ID] [--keyword W]`

[출력 읽는 법]

- stdout 은 JSON 하나입니다: `{ checkedAt, summary: { ok, warn, fail, skip }, checks: [{ name, status, detail }] }`. fail 이 하나라도 있으면 exit code 1 입니다.
- 출력에는 이름 · 이메일 · 본문 · 사용자 id 가 없습니다. 글 · 카테고리 · 태그 · 댓글 id 와 개수, 그리고 공개 제목에서 뽑은 검색어만 나옵니다.
- 한 절에서 예외가 나면 그 절 이름으로 fail 과 detail.error 가 남고, 나머지 절은 계속 돕니다. 쓰기를 시도하면 Proxy 가 'db.update 호출을 막았습니다' 같은 메시지로 그 절을 fail 로 만듭니다.
- readOnly.session · readOnly.statements
    - statements.detail.total 은 실행한 SQL 수입니다.
    - nonSelect 는 비어 있어야 합니다.
- taxonomy.categories · taxonomy.tags
    - 개수, 공개 글이 있는 항목 수, postCount 합계를 보여 줍니다.
    - postCount 가 숫자로 오는지는 zod 로 확인합니다.
- publicList.* (summary · full · keyword · category · tagSingle · tagsAny · tagsAll · tagsAnyAll.counts · notice)
    - detail 키: total, returned, expectedTotal, isOrdered(published_at DESC, postId DESC), violatingPostIds(공개 판정이나 필터를 어긴 글).
    - category · tagSingle 은 목록 total 이 그 항목의 postCount 와 같아야 합니다.
    - tagsAnyAll.counts 는 any + all = 두 태그 postCount 합을 확인합니다.
- admin.counts: 상태별 5개 개수입니다. published 가 공개 목록 total 과 같아야 합니다.
- admin.status.<상태>: 목록 total 이 그 상태의 개수와 같고, 항목의 상태가 맞아야 합니다.
- admin.unclassifiedPosts 가 warn 이면 published_at 이 NULL 인 발행 글이 publishedWithoutPublishedAt 건 있다는 뜻입니다. 백필이 필요합니다.
- admin.legacyPublished: isPublished=true&isHide=false 의 total 이 published 와 같고 예약 글이 섞이지 않아야 합니다.
- detail
    - prev 는 더 오래된 글, next 는 더 새 글이어야 합니다.
    - imagesWithMeta 는 imageRefs 이하여야 합니다.
    - warn: 이미지 참조가 있는데 메타가 0개, 또는 공개 글이 2개 이상인데 이웃이 없음.
- detail.editorState · detail.thumbnailLookup: 편집 조회(revision 형식 'n.m')와 썸네일 공개 조회입니다.
- detail.nonPublicHidden: 초안 · 예약 · 숨김 글 하나가 공개 상세 · 썸네일 · 손님 댓글에서 모두 null 이어야 합니다. 그런 글이 없으면 skip 입니다.
- feed: 개수 = min(공개 total, 5000), 최신순, 미래 시각 없음.
- comments.guest
    - 손님 관점 목록입니다.
    - fail: 숨김 댓글 원문이 노출됨.
    - warn: 목록 수가 commentCount 와 다름.
- messages.imageOrderNulls 가 warn 이면 message_images.order 가 NULL 인 행이 nullOrder 건 있다는 뜻입니다. 그 행들은 imageId 순으로 뒤에 붙습니다.
- messages.feed: imageOrderMismatches 는 0 이어야 합니다(message_images 의 order 와 화면 순서 비교).
- tools
    - fail: 정렬이 틀림.
    - warn: DTO 를 통과하지 못해 빠진 행 droppedByValidation 건.
- explain.publicIndexDefinition: 인덱스 칼럼이 [isPublished, isHide, published_at] 이어야 합니다.
- explain.publicList · explain.publicListCount
    - ok: posts 행의 key 가 idx_posts_public_published.
    - warn: possible_keys 에는 있지만 옵티마이저가 다른 계획을 고름(행이 수십 건이면 풀스캔이 정상일 수 있음).
    - fail: 인덱스를 쓸 수 없음.
- explain.categoryPostCount · explain.tagPostCount: plan 행을 그대로 보여 줍니다. 상관 서브쿼리에 type ALL 이 있으면 warn 입니다.

[어드민(SSR) 동작 변화]

- POST /admin/blog/posts/:id 의 hide · notice · comment 토글: updated_at 을 바꾸지 않습니다(전에는 now). posts.revision +1 은 그대로이므로 열린 에디터는 다음 저장에서 409 를 받고, 작업본은 isStale 이 됩니다.
- 발행 토글(publish)
    - 작업본이 있는 글을 발행 취소하면 작업본의 제목 · 본문 · 카테고리 · 태그를 합치면서 updated_at = now 가 됩니다.
    - 작업본 없이 발행하거나 발행 취소하면 updated_at 이 그대로입니다(전에는 늘 now).
    - published_at 규칙과 revision +1 은 바뀌지 않았습니다.
- 결과: dateModified · sitemap lastmod 는 표시 토글로 움직이지 않습니다. admin status=draft 목록(updated_at DESC)에서도 토글만으로는 순서가 바뀌지 않습니다.

[서비스 · lib 변화(HTTP 계약 변화 없음)]

- postService.getById(id, { publicOnly?, shouldCountView? }): shouldCountView 는 기본 true 이고, false 면 공개 글이어도 incrementViews 를 부르지 않습니다. 라우트는 그대로라 GET /posts/:id 동작은 같습니다.
- lib/post-visibility.ts 에 export 2개를 더했습니다:
    - createLegacyPublishedCondition(isPublished, now): true 면 isPublished = 1 AND published_at <= now, false 면 draft 조건.
    - createNotPublishedCondition(now): isPublished = 0 OR published_at IS NULL OR published_at > now.

[문서 담당에 넘길 것]

- utils/index.md: 위 한 줄.
- lib-utilities: 새 export 2개.
- admin-features: 토글의 updated_at 규칙.
- testing.md: 3969 테스트 · 265 파일, 새 테스트 폴더 tests/docs/utils(docs/utils 를 미러).

### 계획과 다르게 한 것

- postService.getById 에 shouldCountView 옵션(기본 true)을 더했습니다. 할 일 목록에는 없지만, 이웃 글은 getById 안에서만 계산되고 그 경로는 공개 글이면 늘 조회수를 올립니다. 그래서 '이웃 · 이미지 메타 포함 + 조회수를 올리지 않는 경로' 요구를 이 옵션 없이는 compose 실구현으로 채울 수 없었습니다. 라우트와 기본 동작은 그대로입니다
- 공개 판정 헬퍼로 옮긴 것은 createNotPublishedCondition 하나가 아니라 H3 가 compose 에 둔 createLegacyPublishedCondition 까지 둘입니다. 같은 grep 범위에서 나온 직접 조건식이라 함께 옮겼습니다
- grep 에 걸렸지만 바꾸지 않은 곳이 있습니다. 공개 판정이 아니라 단순 플래그 필터나 정렬 조건이기 때문입니다.
- page/admin/db.ts 의 hidden=y/n(isHide 칼럼 필터)
- compose 의 레거시 isHide 필터
- 이웃 글 keyset 비교(published_at < · > 커서)
- scripts/backfill-post-published-at.ts 의 백필 대상 조건
- SSR 발행 토글은 작업본이 있으면 발행 방향에서도 작업본 내용을 합칩니다(H4 기존 동작). API 레거시 PUT 은 발행 취소 때만 합칩니다. 정상 상태에서는 초안에 작업본이 없어 차이가 드러나지 않으므로 그대로 두고, updated_at 만 '합칠 때만 now' 로 맞췄습니다
- 스크립트는 getDb() 대신 자체 mysql2 풀을 씁니다(연결 1개, 연결마다 세션 READ ONLY, drizzle 로거로 SQL 기록). 선례 스크립트들은 getDb() 를 씁니다
- 스크립트는 선례(scripts/widen-post-description.ts)처럼 함수를 export 하고 import.meta.main 일 때만 실행합니다. 요청의 '스크립트 안 검사'는 실행 끝의 SQL 전수 SELECT 확인으로 넣었고, 별도로 tests/docs/utils/check-blog-read-paths.test.ts 를 두어 bun test 에서 Proxy 차단 · SELECT 판정 · 전체 실행 · 메시지 순서 불일치 · 조회수 경로 차단을 검사합니다
- throw new Error 를 스크립트 2곳에 썼습니다(scripts 선례 허용 범위로 판단): 쓰기 메서드 접근 차단, SELECT 가 아닌 문장의 EXPLAIN 거부

### 남은 문제

- 점검 스크립트는 실제 MySQL 에서 아직 돌리지 않았습니다. 메인 세션이 contracts 의 명령으로 실행해야 합니다. 그 결과로 H2a · H3 가 남긴 미확인 항목을 판단할 수 있습니다: idx_posts_public_published 사용, 상관 COUNT 서브쿼리 계획, message_images.order NULL 분포, COUNT · EXISTS 의 숫자 변환
- 스크립트는 서버가 SET SESSION TRANSACTION READ ONLY 를 받아들인다고 전제합니다. 운영 DB 가 이 문장을 받지 않는 프록시 계열이면, 아무것도 조회하지 않고 exit 1 로 끝납니다(fail-closed)
- .env.production.local 에 R2_CUSTOM_DOMAIN 이 없고 운영 CDN 주소가 기본값 https://blogimg.gumyo.net 과 다르면, 이미지 참조를 0개로 셉니다. 그러면 detail 의 imageRefs · imagesWithMeta 가 실제와 다르게 나옵니다
- 글이 수십 건뿐인 테이블에서는 옵티마이저가 풀스캔을 고를 수 있어 explain.publicList 가 warn 일 수 있습니다. possible_keys 에 인덱스가 있으면 정의 문제는 아닙니다
- H3 가 남긴 email 정리(service/domain/blog/message.ts 의 UserProfile.email 과 compose getUserProfile 의 select)는 이번 할 일 목록에 없어 하지 않았습니다. 응답에서는 여전히 라우트가 email 을 뺍니다
- docs/testing.md 의 스위트 규모(문서 담당이 적은 3958 · 264)는 이번 변경으로 3969 · 265 가 됐습니다
- 기존 코드 두 곳은 손대지 않았습니다(범위 밖): route/index.ts 의 process.env.NODE_ENV 직접 접근, tests/compose/blog.test.ts 가짜 DB 의 throw new Error. 그 밖에 page/admin/db.ts 의 '// ──' 섹션 주석(H4 이전부터 있던 형식)도 그대로 두었습니다
- docs/PROCESS.md 는 HEAD 에서 이미 다른 절의 들여쓰기 때문에 prettier --check 에 실패한다는 기록이 있습니다. 한 줄만 더했고 파일 전체를 다시 포맷하지 않았습니다
