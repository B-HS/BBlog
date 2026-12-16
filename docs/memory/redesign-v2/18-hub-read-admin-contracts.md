# 18 — b-hub 읽기 경로 · 어드민 사용 계약 (H2a · H4)

- 작성일: 2026-12-16
- 출처: 구현 Workflow H2a · H4 의 반환값. 실제 파일과 다르면 실제 파일이 기준이다.

## H2a 글 읽기 경로

[H2b 가 이어 받을 서비스 · compose 구조]

1. service/domain/blog/post.ts

- 의존성: createPostService({ db, now: () => Date, imagePublicBaseUrl: string }).
    - compose 는 now = () => new Date() 를 넘기고, imagePublicBaseUrl 은 storageService.getUrl('') 입니다.
    - 테스트는 고정 Date 를 주입합니다.
    - 쓰기 메서드도 요청마다 deps.now() 를 한 번만 부르면 됩니다.
- 공개 메서드
    - list(query: PostListQuery, options: { publicOnly: boolean })
        - 반환: { data: PostListItemFull[] | PostListItem[], total, page, limit }
    - getById(id, options?: { publicOnly?: boolean })
        - 반환: { post: PostDetail, prev: AdjacentPost | null, next: AdjacentPost | null } | null
        - 조회수는 isPublicPost 일 때만 올립니다. 이웃도 공개 글일 때만 찾습니다.
    - getByIdWithoutView(id)
        - 가공하지 않은 PostDetailRow | null 을 돌려줍니다(includeDraftFlag false).
    - listFeed({ limit }): FeedPost[]
    - countByStatus(): AdminPostCounts
    - getEditorState(id)
        - 반환: { post: PostDetail, draft: PostDraft | null, revision: string } | null
        - 조회수는 올리지 않습니다.
    - create · update · delete 는 그대로 두었습니다(H2b 몫).
- 모듈 안 helper(export 안 함, 응답 조립에 재사용 가능)
    - toPostListItem(row, now): 기존 키 순서를 지키고 publishedAt, status, excerpt, readingMinutes, commentCount, hasDraft 를 뒤에 붙입니다. 내부 revision 숫자는 내보내지 않습니다.
    - toPostSummary, toAdjacentPost, toFeedPost
    - toPostDraft(draft, postRevision): tagIds 가 null 이면 [], isStale = baseRevision !== posts.revision
- 팩토리 안 helper: findBodyImages(description), toPostDetail(row, now)(list item 에 images 를 더함).
- revision 문자열: lib 의 formatRevision(posts.revision, draft?.revision ?? null).
- export 타입: PostListVisibility = { scope: 'public' } | { scope: 'status'; status } | { scope: 'flags'; isPublished?; isHide? }, PostListSort = 'publishedAt' | 'updatedAt' | 'draftSavedAt', PostService.
- PostServiceDb 의 새 메서드
    - getPostList({ offset, limit, now, visibility, sort, includeDraftFlag, keyword?, categoryId?, tagIds: number[], tagMatch, isNotice? })
    - getPostById(id, { includeDraftFlag })
        - 행에 revision, publishedAt, commentCount, hasDraft 가 들어 있습니다.
    - getAdjacentPosts({ postId, publishedAt, now })
    - getFeedPosts({ limit, now })
    - getPostDraft(postId)
        - 반환: { title, description, categoryId, tagIds: number[] | null, isNotice, isHide, isComment, revision, baseRevision, savedAt } | null
        - H2b 의 충돌 검사에서 그대로 쓸 수 있습니다.
    - getImageAssetDimensions(r2Keys)
    - countPostsByStatus(now)
- 손대지 않은 메서드: getPostIdById, insertPost(categoryId: number), updatePost, deletePost, incrementViews. 남겨 둔 자리는 다음과 같습니다.
    - insertPost · updatePost 타입 확장(categoryId null, publishedAt, revision += 1)
    - 트랜잭션 + .for('update') 메서드
    - 작업본 upsert · 삭제

2. compose/blog.ts

- 모듈 수준 helper: createPostListSelection(includeDraftFlag)(필드 16개, 상세는 revision 을 더함), createCommentCountExpression, createHasDraftExpression(isIncluded), createListVisibilityCondition, createKeywordCondition, createTagCondition, createListOrder, createStatusCountExpression, createDraftSavedAtExpression, toBooleanFlag.
- hasDraft: 비admin 은 SQL FALSE 상수이고, admin 은 EXISTS(post_drafts) 입니다.
- composeBlog 안에서 const now = () => new Date() 를 한 번 만들어 postService 와 adminDb.getAllPosts 가 함께 씁니다.
- 상수: FEED_DESCRIPTION_HEAD_LENGTH = 4000, ADJACENT_POST_LIMIT = 1.
- 함정: Drizzle 은 조인 없는 단일 테이블 select 목록 안의 raw sql 컬럼 참조에서 테이블명을 뺍니다(`postId` = `postId` 가 됨). 상관 서브쿼리는 drizzle-orm/mysql-core 의 new QueryBuilder() 로 중첩해 만들거나 조인이 있는 쿼리에서만 쓰십시오. WHERE 는 항상 테이블명이 붙습니다.

3. dto/blog/post.ts

- postListQuerySchema 에 view, tagIds, tagMatch, status 를 더했습니다.
    - view: 'full' | 'summary', 기본 'full'
    - tagIds: '3,7' 콤마 문자열 또는 반복 파라미터를 양의 정수 배열로 바꿈, 최대 10개
    - tagMatch: 'any' | 'all', 기본 'any'
    - status: z.enum(POST_LIST_STATUSES)
- keyword 는 trim 뒤 최대 100자입니다.
- 새 스키마 postFeedQuerySchema: { limit 1 ~ 5000, 기본 5000 }.
- export: POST_LIST_VIEWS, POST_TAG_MATCHES, PostFeedQuery.
- postCreateSchema · postUpdateSchema 는 그대로입니다(H2b 가 느슨한 · 엄격한 검증으로 바꿉니다).

4. route

- post.ts
    - GET '/' 는 비admin 이면 isPublished, isHide, status 를 undefined 로 지우고 publicOnly: true 로 넘깁니다.
    - GET '/feed' 는 '/:id' 보다 먼저 등록했고 세션을 읽지 않습니다.
    - GET '/:id' 응답은 successResponse({ post, prev, next }) 입니다.
    - POST '/' 와 PUT '/:id' 는 그대로입니다.
    - H2b 의 '/:id/draft', '/:id/publish', '/:id/unpublish' 는 경로 깊이가 달라 '/:id' 와 충돌하지 않습니다.
- admin.ts
    - GET '/posts/counts' 를 GET '/posts/:id' 보다 먼저 등록했습니다.
    - GET '/posts/:id' 는 requireAdmin 다음 postService.getEditorState(id) 를 부르고, 없으면 BLOG_POST_NOT_FOUND 입니다.
    - getAllPosts 행 타입에 publishedAt, hasDraft, status 를 더했습니다.

[H3]

- 썸네일 공개 조회는 deps.db.getPostById(id, { includeDraftFlag: false }) 와 isPublicPost(row, deps.now()) 로 만들면 됩니다.
- 카테고리 · 태그 글 수는 createPublicPostCondition 을 씁니다. 목록 COUNT 는 H2a 가 이미 같은 조건으로 막았습니다.
- 기존 thumbnail 테스트의 getByIdWithoutView(id) mock 은 그대로 통과합니다.

[H5 · bblog 응답 계약(4.2 와 같음)]

- PostListItem
    - 기존 키 뒤에 publishedAt, status, excerpt, readingMinutes, commentCount, hasDraft 가 붙습니다.
    - categoryId 는 null 일 수 있습니다(초안만).
- PostDetail = PostListItem + images: { url, width, height }[]
- AdjacentPost = { postId, title, categoryId, categoryName, publishedAt }
- FeedPost = { postId, title, excerpt, categoryId, categoryName, tags, updatedAt, publishedAt }
- AdminPostCounts = { published, scheduled, draft, hidden, revising }
- PostEditorResponse.revision = '{posts.revision}.{draft.revision ?? 0}'
- H2a 가 더한 엔드포인트는 3개입니다: GET /posts/feed, GET /admin/posts/counts, GET /admin/posts/:id.

[H5 가 문서에 적을 동작 변화]

- 목록 정렬이 published_at DESC, postId DESC 로 바뀌었습니다.
- 검색 범위가 제목 · 본문 · 태그 이름으로 넓어졌습니다.
- keyword 상한이 100자가 됐습니다.
- 조회수는 공개 글일 때만 오릅니다(admin 이 초안 · 예약 글을 미리 봐도 오르지 않습니다).
- 비admin 의 status 는 무시되고, 잘못된 enum 값은 400 입니다.

[새 환경변수] 없음.

### 계획과 다르게 한 것

- keyword: 계획은 'trim 뒤 1 ~ 100자' 입니다. 공백만 있는 keyword 를 400 으로 막지 않고 trim 뒤 빈 문자열로 받아 검색 조건 없이 처리합니다. 옛 bblog 가 공백만 있는 검색어를 보낼 때 400 으로 깨지지 않게 하려는 것입니다. 상한 100자는 계획대로 걸었습니다.
- tagIds: 계획의 콤마 문자열 외에 반복 파라미터(tagIds=3&tagIds=7)도 받습니다. 더 받기만 하므로 계약과 호환됩니다.
- adminDb.getAllPosts 의 status 는 compose 에서 lib 의 derivePostStatus 로 계산합니다. adminDb 에는 서비스 계층이 없고, 계획이 이 메서드를 adminDb 에 그대로 두라고 했기 때문입니다.
- imagePublicBaseUrl 은 storageService.getUrl('') 로 얻습니다(R2_CUSTOM_DOMAIN 기본값 로직을 한곳에 둠). service/shared/storage.ts 는 범위 밖이라 고치지 않았습니다.
- 누출 회귀 테스트를 실제 행을 거르는 방식이 아니라 두 층으로 나눴습니다. compose 는 SQL · 바인딩 캡처로 확인하고, 서비스는 mock DB 가 visibility · now 대로 행을 거르게 해 확인했습니다. 실제 MySQL 실행 검증은 없습니다.
- postResponseSchema(참고용, 라우트에서 안 씀)에 새 필드를 반영했습니다. status 값 목록은 dto 안의 비공개 상수입니다.

### 남은 문제

- 옛 bblog 를 통한 누출 가능성: 옛 bblog 는 서버 fetch 에 쿠키를 실어 isPublished=true&isHide=false 를 보냅니다. 계획 4.3 대로 admin 의 레거시 불리언은 컬럼 비교만 하므로, admin 쿠키가 실린 요청에서는 예약 글도 응답에 들어가 옛 bblog 의 ISR 캐시에 남을 수 있습니다. 예약 글은 H2b · 새 bblog 의 경로로만 생기므로, 옛 bblog 가 운영 중인 동안에는 예약 글을 만들지 않거나 메인 세션이 레거시 isPublished=true 를 시각 기준으로 바꿀지 정해야 합니다.
- SQL 과 JS 판정의 불일치(H1 헬퍼): isPublished=1, published_at IS NULL, isHide=0 인 행은 derivePostStatus 로는 scheduled 인데 SQL 상태 필터 published · scheduled 어디에도 걸리지 않습니다. 그래서 개수에서도 빠집니다. 백필 이후에는 없고, 옛 코드가 운영 반영 전에 발행한 글만 해당합니다. 운영 반영 직전 백필 재실행으로 막습니다.
- 피드 요약은 LEFT(description, 4000) 에서 만듭니다. 4000자 경계에서 코드 펜스가 닫히지 않으면 펜스 내용이 요약에 섞일 수 있습니다. 테스트하지 않은 테스트 부채입니다. 실제 글에서 보이면 경계 처리를 더할 시점입니다.
- docs/PROCESS.md 는 HEAD 에서 이미 prettier --check 에 실패합니다(다른 절의 중첩 목록 들여쓰기). 지시대로 H2a 한 줄만 고쳤고 다른 절은 다시 포맷하지 않았습니다.
- keyword 상한을 100자로 두어, 상한이 없던 옛 동작보다 좁아졌습니다(consumer-contracts 의 '상한을 내리지 않음' 과 맞지 않음). 정렬도 created_at 에서 published_at 으로 바뀌었습니다. 둘 다 계획이 정한 변경이고, consumer-contracts 1.2 반영은 H5 의 일입니다.
- admin 이 초안 · 예약 글 상세를 열어도 이제 조회수가 오르지 않습니다. 계획의 '공개 글이면 조회수 +1' 을 따른 것이고, 전에는 올랐습니다. 문서 반영은 H5 의 일입니다.
- 운영 MySQL 실행 확인은 하지 않았습니다(mysql-proxy SQL 캡처만). 실제 확인이 필요한 것: EXISTS · 상관 서브쿼리 · COUNT(CASE) 의 실행 계획, idx_posts_public_published 인덱스 사용, mysql2 가 EXISTS · FALSE 를 숫자 0/1 로 주는지(toBooleanFlag 가 이를 전제함).

## H4 SSR 어드민

H5 문서에 반영할 내용입니다.

새 어드민 경로는 모두 SSR + CSRF 이고, POST 는 303 으로 돌아갑니다. 파일은 page/admin/pages/tools.tsx 의 createToolsRoute 이고, index.ts 에서 /blog/tools 에 마운트합니다. nav 의 Blog 그룹에 Tools 를 더했습니다.

- GET /admin/blog/tools: 목록(Order, Slug, Label, URL, Icon, Hidden)과 상단 추가 폼.
- POST /admin/blog/tools: 추가. 새 행은 sort_order = max+10 으로 맨 뒤에 들어갑니다.
- GET /admin/blog/tools/:id/edit: 수정 폼.
- POST /admin/blog/tools/:id/update: 수정.
- POST /admin/blog/tools/:id/hide: 숨김 토글.
- POST /admin/blog/tools/:id/delete: 삭제.
- POST /admin/blog/tools/:id/up 과 /down: 위/아래 이동.
- 맨 위 행에는 up 버튼이, 맨 아래 행에는 down 버튼이 없습니다.
- 입력 검증은 slug ^[a-z0-9-]{1,50}$, label 1~100자(trim), href https 만(최대 500자, javascript:·http·상대경로 거부), icon 은 SITE_TOOL_ICONS 허용 목록입니다. 검증 실패는 ?flash=err&code=validation 으로 보냅니다(추가는 목록, 수정은 수정 화면).
- slug 가 겹치면 code=conflict 입니다. 없는 id 는 code=not_found 입니다.
- 이동은 (sort_order, id) 순서로 읽어 두 행을 맞바꾸고, 전체를 10 단위(10, 20, 30…)로 다시 매깁니다. 모두 sort_order 가 0 이어도 동작합니다.

글 목록(GET /admin/blog/posts)은 이렇게 바뀌었습니다.

- 쿼리 status=draft|scheduled|published|hidden|revising 필터를 더했습니다. all, 빈 값, 알 수 없는 값은 무시합니다. 기존 published=y|n 쿼리는 status 로 대체되어 사라졌습니다. hidden=y|n 과 notice=y|n 은 유지합니다.
- 필터 옵션 라벨은 초안 · 예약 · 공개 · 숨김 · 작업본 입니다.
- Status 열에 draft / scheduled / published 배지가 나옵니다. 상태는 저장값이 아니라 derivePostStatus 로 계산합니다. 작업본이 있으면 작업본 배지가 붙습니다.
- Published 열(published_at)과 Rev 열(formatRevision, 예: 3.2)을 더했습니다.
- 발행 버튼 라벨은 draft 면 publish, scheduled 면 cancel schedule, published 면 unpublish 입니다. 작업본이 있는 발행 글의 발행 취소에는 확인 문구가 붙습니다.
- 발행 토글이 실패하면 flash=err&code=validation 또는 code=not_found 로 돌아갑니다.

발행 토글(POST /admin/blog/posts/:id/publish)은 계획 2.1절을 따릅니다. FOR UPDATE 트랜잭션 안에서 처리하며, 공통으로 revision+1 과 updated_at=now 를 씁니다.

- 초안 → 발행: resolvePublishedAtOnPublish 를 입력 시각 없이 호출합니다. 기존 published_at 이 now 이하면 그대로 두고, 아니면 now 를 씁니다.
- 발행·예약 → 발행 취소: resolvePublishedAtOnUnpublish 를 씁니다. 미래 값(예약)이면 NULL 로 비우고, 아니면 첫 공개 시각을 그대로 둡니다.
- 작업본이 있으면 그 내용(제목·본문·카테고리·태그)을 본행에 합친 뒤 작업본을 지웁니다. 플래그(isHide·isNotice·isComment)는 합치지 않고 posts 값을 유지합니다. 태그는 존재하는 id 만 반영하고, 작업본 tagIds 가 null 이면 태그를 건드리지 않습니다.
- 발행으로 가는 경우 title(trim 후 1~255자), description(trim 후 1자 이상), categoryId 가 비어 있으면 거부합니다(reason 'validation').
- 숨김·공지·댓글 허용 토글은 기존처럼 SQL 한 번의 UPDATE 로 값을 뒤집고 updated_at 도 갱신합니다. 달라진 점은 revision+1 이 추가된 것 하나입니다.

page/admin/db.ts(AdminDb)에서 바뀌거나 추가된 메서드입니다.

- 변경 listPosts: 파라미터에서 published 가 빠지고 status?: PostListStatus 가 들어왔습니다. 조건은 createPostStatusCondition(status, now) 로 만듭니다. post_drafts 를 left join 하고, 행에 publishedAt · revision · draftRevision · status · hasDraft 를 더했습니다.
- 변경 togglePostFlag(postId, flag): 반환이 { success: true } | { success: false, reason: 'not_found' | 'validation' } 로 바뀌었습니다. isPublished 는 트랜잭션 경로를 탑니다.
- 추가: listSiteTools, getSiteTool(id), insertSiteTool(input), updateSiteTool(id, input), toggleSiteToolHide(id), deleteSiteTool(id), moveSiteTool(id, 'up' | 'down').
- insertSiteTool 과 updateSiteTool 은 { success: true } 또는 { success: false, reason: 'conflict' | 'not_found' } 를 돌려줍니다.
- createAdminDb 에 선택 인자 now: () => Date 를 더했습니다(기본은 new Date()).
- deletePost 는 그대로이고, post_drafts 는 FK cascade 로 지워집니다.

### 계획과 다르게 한 것

- 숨김·공지·댓글 토글에도 revision+1 을 더했습니다. 지시는 기존 동작 유지였지만, 계획 2.1절의 오래된 작업본 판정(baseRevision !== posts.revision, 예: 공지 고정 토글)을 성립시키려면 필요합니다. 기존 동작(단일 UPDATE, updated_at 갱신)은 그대로 두었습니다. 계획은 API 플래그 토글이 updated_at 을 바꾸지 않는다고 하는데, 어드민은 지시대로 기존처럼 updated_at 을 갱신합니다. 이 불일치는 메인 세션이 정해 주세요.
- 발행 토글에 엄격 검증(제목·본문·카테고리 필수)을 추가했습니다. 계획 H4 행에는 없지만, 느슨하게 저장된 초안이 어드민 토글 한 번으로 카테고리 NULL·빈 본문인 채 공개되는 것을 막으려는 것입니다. 실패하면 flash code=validation 입니다.
- listPosts 의 기존 published=y|n 필터를 status 로 대체해 제거했습니다. hidden 과 notice 필터는 유지합니다.
- togglePostFlag 반환 타입을 void 에서 결과 객체로 바꿨습니다. 그에 맞춰 기존 테스트도 고쳤습니다: db-toggle.test.ts(isPublished 단일 UPDATE 기대 제거, 나머지 setKeys 에 revision 추가), db-batching.test.ts(listPosts 가 행에 status·hasDraft 를 붙이므로 그대로-반환 목록에서 제외하고 db-posts.test.ts 에서 따로 검증), ui-enhancements.test.ts·blog.test.ts(samplePost 필드 추가).
- 계획 H4 행의 테스트 소유 목록에 없는 tests/page/admin/db-posts.test.ts 를 신규로 만들었습니다(발행 토글 트랜잭션, 상태 필터 SQL, TOOLS 이동·충돌).
- 처음 tests/page/admin 전체에 prettier --write 를 돌려 dashboard·mail·messages 테스트가 포맷만 바뀌었습니다. 곧바로 git checkout 으로 되돌렸으므로 최종 diff 에는 없습니다.
- 작업본 합치기는 내용 필드(title, description, categoryId, tags)만 합칩니다. 작업본의 isNotice·isHide·isComment 는 posts 값을 덮지 않습니다. 계획의 요청 content 로 본행을 쓰고 가 내용만을 뜻한다고 해석했습니다.
- TOOLS 수정 화면에서 slug 도 수정할 수 있습니다(unique 검사에서 자기 자신은 제외). 계획에 slug 불변 여부는 명시돼 있지 않습니다.

### 남은 문제

- H2a 가 고치는 중인 dto/blog/post.ts(21,11) 의 TS2345 와 route/blog/post.ts(31,51) 의 TS2554 가 tsc 에 남아 있습니다. H4 와 무관하며 H2a 완료 때 사라져야 합니다.
- toggle 의 FOR UPDATE · left join 은 가짜 DB 와 SQL 문자열로만 검증했습니다. 운영 DB 에서 첫 토글은 사용자가 직접 확인해야 합니다.
- H2a 가 admin JSON 의 hasDraft 정의를 정하면 어드민 SSR 의 hasDraft(post_drafts left join 결과의 draftRevision !== null)와 의미가 같은지 H5 문서화 때 확인이 필요합니다.
- docs/admin-features.md 와 docs/guidelines/admin-page.md 의 스윕 목록 서술(31개 경로)은 H5 소유라 손대지 않았습니다. 스윕은 /admin/blog/tools 를 더해 32개가 됐습니다.
