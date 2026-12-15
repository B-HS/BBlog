# 05 — 시안 앱 공용 부품 사용 계약

- 작성일: 2026-12-16
- 출처: 공용 부품 Workflow 의 각 에이전트 반환값을 그대로 모았다. 서로 다르면 1절(통합 뒤 최종 상태)이 기준이고, 그래도 다르면 실제 파일이 기준이다.
- 대상: 페이지 시안을 만드는 에이전트와 구현 단계. 경로는 `mockup/` 기준이다.

## 1. 통합 뒤 최종 상태 (가장 먼저 읽는다)

통합 뒤의 최종 상태입니다.

공통 사실

- typecheck 오류 0, next build 성공(라우트는 모두 동적 ƒ), 콘솔 오류 0, 외부 요청 0 입니다.
- 이전에 임시 라우트 app/zz-entities-check 가 있었지만 지금은 없습니다.
- 시안 목차 /mockup 은 이미 /mockup/parts(67번), /mockup/prose(68번) 를 표에 갖고 있어서 링크를 따로 추가하지 않았습니다.

데이터 (entities)

- 데이터 함수 8개와 보조 함수 2개는 시그니처가 그대로입니다.
    - 데이터 함수: getPostList, getPost, getCategoryList, getTagList, getCommentList, getMessagesByUserId(userId, page, size?), getImageList, getSession
    - 보조 함수: getHomeStats, getAdminPostCounts (@entities/home.mock)
- mock 데이터 함수는 next/headers 를 쓰므로 서버 컴포넌트에서만 부릅니다. 클라이언트 컴포넌트는 서버 페이지가 props 로 넘겨 준 값만 받습니다.
- 홈 · 상세 · 로그인의 '최근 글' 은 반드시 isPublished: true, isHide: false 를 명시합니다. admin 은 요청 필터를 그대로 통과시켜서, 명시하지 않으면 초안 44 가 맨 앞에 나옵니다.
- GithubIcon(@entities/github-icon)에 key 를 넣어 경고가 없어졌습니다.

공용 위젯

- PageBar(@widgets/page-bar/page-bar)에 선택 prop titleTag?: 'h1' | 'h2' 가 새로 생겼습니다(기본 'h1').
    - 한 화면에 PageBar 를 여러 개 두는 견본에서만 'h2' 를 쓰고, 실제 화면은 기본값을 씁니다.
- 위젯 목록
    - PageBar(@widgets/page-bar/page-bar), PageBarTrail(@widgets/page-bar/page-bar-trail)
    - SectionBar(@widgets/section-bar/section-bar)
    - LinkRow · LinkRowList(@widgets/link-row/link-row)
    - PostCard(@widgets/post-card/post-card), PostCardSkeleton(@widgets/post-card/post-card-skeleton), PostCardMatrix(@widgets/post-card/post-card-matrix)
    - OwnerCard(@widgets/owner/owner-card), 선택 prop adminPostCounts
    - RouteErrorPanel(@widgets/state/route-error-panel)
    - RetryButton(@features/state/retry-button.client), CountText(@features/state/count-text)
    - RoutePlaceholder(@widgets/route-placeholder/route-placeholder)
    - PostHead, PostHeadFacts, PostTagList, PostProse(widgets 아래)
    - renderMarkdown(@features/markdown/render-markdown, 동기 함수)
- 상세 화면을 만드는 쪽이 지켜야 할 점
    - 본문 칸은 `<article className='min-w-0 bg-card p-4 sm:p-6'>` 로 감쌉니다.
    - PostHeadFacts 는 `hidden xl:flex` 로 숨깁니다.
    - 접이식 목차는 renderMarkdown 의 toc 를 쓰고 href 는 `#${id}` 그대로 씁니다.
- 에디터 쪽 주의
    - PostHead · PostProse · PostTagList 는 widgets 레이어라서 features/editor/*.client.tsx 가 import 하면 의존 방향(app -> widgets -> features)을 거스릅니다.
    - 미리보기 클라이언트 컴포넌트를 widgets/editor 아래에 두거나 이 세 위젯을 features 로 옮겨야 합니다. 이 결정은 오케스트레이터 몫입니다.

상세 렌더러에 대한 확인

- render-markdown.ts 파이프라인은 이미 content 에이전트가 요청한 것을 모두 지원합니다.
    - alt 의 {height:N} 크기 문법을 읽고 alt 에서 지웁니다.
    - 마크다운 h1 을 h2 로 내립니다.
- 다만 41번 본문 전체를 실제로 렌더해 본 것은 /mockup/prose 견본뿐입니다. 중첩 목록 · 5열 표의 파싱은 /article/41 이 만들어진 뒤 다시 확인해야 합니다.

시안 스크립트

- bun run shots --no-shots 로 전체 숫자 검사를 돌립니다. 옵션은 --ids, --widths, --concurrency 입니다.
- 화면 담당이 INTERACTION_STEPS(scripts/screenshot.ts)에 상호작용 단계를 채우려면 오케스트레이터 중개가 필요합니다.

남은 주의점

- 자리 표시 라우트(홈, 목록, 상세, 로그, 에디터, 로그인)는 아직 RoutePlaceholder 입니다. 그래서 404 기대 URL(33, 39, 55, 60, 61번)이 200 을 돌려주고 FAIL 로 보입니다. 실제 화면이 404 를 내면 사라집니다.
- 헤더와 RetryButton 은 useSearchParams 를 Suspense 없이 씁니다. 루트 레이아웃이 headers() 를 읽어 모든 라우트가 동적이라 시안에서는 문제가 없습니다. 실제 구현에서 정적 · ISR 로 옮길 때는 Suspense 경계가 필요합니다.
- 앵커 이동 시 헤딩 윗선이 고정 헤더 바로 밑에 붙습니다. 가려지지는 않고, 여유를 두려면 Sharpening reset 쪽 결정이 필요합니다.
- JetBrains Mono 합자로 코드 블록의 => 가 화살표 하나로 보입니다. 디자인 시스템 글꼴 설정 문제입니다.

### 기획안과 다르게 한 것

- PageBar 에 titleTag prop 을 추가했습니다(chrome 이 만든 위젯의 시그니처 변경). 견본 한 페이지에 PageBar 데모가 여러 개라 h1 이 3개가 됐고, 이를 바로잡기 위해서입니다.
- chrome 의 'RoutePlaceholder 는 foundation 소유' 에 해당하는 파일을 통합 단계라서 최소한으로 고쳤습니다(dd 에 break-all, grid 열을 minmax(0,1fr) 로).
- prose 에이전트가 '목차 링크 추가' 를 요청했지만, 목차에 이미 67 · 68번 URL 이 있어서 따로 하지 않았습니다.

### 남은 문제

- entities 의 post-body 일반 글은 본문이 짧아 readingMinutes 가 거의 모두 1분이고, 카드의 읽는 시간이 한 가지로 보입니다. 일반 글을 더 늘릴지는 사용자 판단 몫입니다.
- PostListItem 타입에 description 이 없는데 getPostList 가 view='full' 일 때 런타임에만 덧붙입니다. 시안은 summary 만 써서 문제는 없습니다.
- PostCard 태그 링크는 9px mono 에 44px 터치 영역을 두지 않았습니다. 이웃 태그 간격이 좁아 확장하면 겹칩니다. 디자인 시스템 반영 후보로 남은 위험입니다.
- excerpt 는 첫 문단이 약 140자 미만이면 이어지는 h2 제목이 붙어 보일 수 있습니다.
- 화면을 직접 열어 본 것은 8장입니다. 나머지 380px · 2560px · 라이트 변형 22장은 숫자 검사(가로 넘침 · 콘솔 · 외부 요청 · 헤더 높이)로만 확인했습니다.
- 코드 블록의 => 합자(JetBrains Mono), 헤딩 앵커 이동 시 윗선이 헤더에 붙는 것, 본문 이미지의 CLS 는 이전 에이전트 보고 그대로 남았습니다.

## 2. 데이터 함수와 fixture (entities)

모든 경로는 /Users/hyunseokbyun/development/bblog/mockup 기준이고 import 는 `@entities/<파일>` 입니다. 데이터 함수는 전부 async 이고 서버 컴포넌트에서만 부릅니다. 내부에서 getMockVariant() 로 viewer 와 state 를 읽습니다. 클라이언트 블록은 서버 페이지가 props 로 넘긴 데이터를 씁니다.

[함수 시그니처와 반환]

post.mock.ts

- getPostList(request: PostListRequest = {}) => Promise<Paginated<PostListItem>>. PostListRequest 는 post.type.ts 의 것입니다.
    - 필터: page(기본 1), limit(기본 20, 최대 100), keyword(제목+본문+태그 이름, 대소문자 무시), categoryId, tagId, tagIds + tagMatch('any' 기본 | 'all'), isNotice, isPublished, isHide, view.
    - 정렬은 (createdAt, postId) 내림차순입니다.
    - pagination 은 { page, limit, total, totalPages } 이고, 0건이면 totalPages 0 입니다.
    - 항목은 excerpt(앞 200자, 넘으면 …), readingMinutes(최소 1, 글자 수 / 500 올림), commentCount(비밀 댓글 포함 전체 수)를 계산해서 줍니다.
    - view 를 생략하거나 'full' 이면 런타임에 description 이 들어 있지만 타입에는 없습니다.
    - view='summary' 면 description 이 없습니다. 모든 화면은 view:'summary' 를 넘기세요.
- getPost(id: number | string) => Promise<PostDetailResponse | null>. { post: PostDetail, prev, next } 모양입니다.
    - 숫자가 아닌 id, 없는 글, 비admin 이 요청한 초안/숨김 글은 null 입니다. null 이면 notFound() 로 처리하세요.
    - prev 는 공개 글 중 더 오래된 글이고, next 는 더 새로운 글입니다. 경계에서는 null 입니다.
    - prev/next 는 보는 사람과 무관하게 공개 글 안에서만 계산합니다. admin 이 초안 43 을 열면 prev=42, next=null 입니다.
    - 상세 요청에는 state 가 영향을 주지 않습니다.
- 두 함수 모두 viewer 규칙을 흉내 냅니다. 비admin 은 isPublished=true, isHide=false 로 강제 덮어쓰고 isNotice 는 그대로 통과시킵니다. admin 은 요청한 필터를 그대로 적용하고, 필터가 없으면 45편 전부(초안 · 숨김 포함)를 줍니다.
- state=empty 이면 getPostList 가 빈 결과를 줍니다(totalPages 0).

category.mock.ts

- getCategoryList() => Promise<CategoryItem[]>. postCount 는 공개 글만 셉니다(viewer 와 무관). categoryId 순이고 정렬은 지정되지 않습니다. 화면에서 정렬하세요.
- state=empty 이면 [] 입니다.

tag.mock.ts

- getTagList() => Promise<TagItem[]>. postCount 는 공개 글 기준이고, state=empty 이면 [] 입니다. 24개 전부 글이 1편 이상입니다.
- 홈의 '상위 20' 은 postCount 내림차순 + tagId 오름차순으로 소비 쪽에서 정렬하세요.

comment.mock.ts

- getCommentList(postId: number | string) => Promise<CommentRecord[]>. 최신순(createdAt, commentId 내림차순)입니다.
- 비밀 댓글(isHide)은 작성자 본인이거나 admin 이면 원문을 주고, 아니면 comment 가 ''입니다. 이때 isHide 는 true 로 유지됩니다.
- block 과 state 는 보지 않습니다. block 변형은 페이지가 처리하세요.
- 닫힌 글(38)의 댓글도 그대로 줍니다.

message.mock.ts

- getMessagesByUserId(userId: string, page = 1, size = MESSAGE_PAGE_SIZE) => Promise<MessagePage>. 세 번째 인자 size 는 기획안 6.1절 시그니처에 덧붙인 선택 인자입니다(홈은 MESSAGE_HOME_SIZE=3).
- userId 가 OWNER_USER_ID 가 아니면 빈 페이지를 줍니다. state=empty 이면 빈 페이지입니다.
- prev/next 는 쪽 번호 또는 null 입니다.
- 현재 12개이므로 1쪽 10개, 2쪽 2개입니다.

image.mock.ts

- getImageList() => Promise<ImageAsset[]>. admin 은 9개를 최신순으로 받고, 그 외 보는 사람은 []를 받습니다.

session.mock.ts

- getSession() => Promise<Session>. guest 는 null, user 는 { user: VISITOR_USER }, admin 은 { user: ADMIN_USER } 입니다.

home.mock.ts

- getHomeStats() => Promise<HomeStats>. postCount 는 공개 글 중 isNotice=false 의 total 과 isNotice=true 의 total 을 더한 값(42)입니다. logCount 는 메시지 totalElements, topicCount 는 postCount>0 인 카테고리 수입니다. state=empty 이면 전부 0 입니다.
- getAdminPostCounts() => Promise<{ draftCount; hiddenCount }>. admin 이 아니면 {0, 0} 입니다. admin 이면 {2, 1} 이고, state=empty 이면 0 입니다.

[기획안 4.3절 조합 예]

- 홈 최근 글: getPostList({ limit: HOME_RECENT_LIMIT, isNotice: false, isPublished: true, isHide: false, view: 'summary' })
    - admin 이 홈에서 초안이나 숨김 글을 보지 않도록 isPublished/isHide 를 명시하세요. 안 그러면 admin 에게 44 가 맨 앞에 나옵니다.
- 홈 공지: getPostList({ limit: 3, isNotice: true, isPublished: true, isHide: false, view: 'summary' }) 는 [40, 35, 12] 입니다.
- 목록 status 매핑 (admin 전용)
    - status=draft 는 { isPublished: false } 이고 결과는 [44, 43] 입니다.
    - status=hidden 은 { isHide: true } 이고 결과는 [45] 입니다.
    - 공개 토글은 { isPublished: true, isHide: false } 입니다.
    - 목록 화면은 비admin 이 status 를 넘겨도 무시되므로 따로 막을 필요가 없습니다.
- 같은 카테고리 글: getPostList({ categoryId, limit: 5, view: 'summary', isPublished: true, isHide: false }) 에서 현재 글을 제외합니다.
- 다중 태그: getPostList({ tagIds: [3, 7], tagMatch: 'all' }) 는 [41, 14]. 'any' 로 limit 50 을 주면 [41, 39, 27, 14, 8, 7] 입니다.
- 주인 카드 통계는 getHomeStats(), admin 관리 줄은 getAdminPostCounts() 를 쓰세요.

[fixture 특수 id: post-special.constant.ts 의 SPECIAL_POST_ID]

- FIRST=1: 첫 글입니다. prev=null, next=2, 댓글 1개입니다.
- NOTICE_LOGIN=12: 공지 '로그인 방식 안내(GitHub 전용)'.
- NOTICE_COMMENT_POLICY=35: 공지 '댓글 정책 안내'. 태그가 없습니다.
- SHORT_NOTE=36: 헤딩 없는 짧은 글 'Server Action 은 공개 엔드포인트다'.
- COMMENT_CLOSED=38: isComment=false 이고 댓글 3개(박서준, 이도윤, 주인)가 있습니다.
- NOTICE_REDESIGN=40: 공지 '블로그를 새 디자인으로 옮겼습니다'.
- LONG=41: 긴 글 'Next.js 16 에서 cookies() 를 부르는 fetch 와 ISR'. 카테고리 Next.js, 태그 cache, app-router, vercel, 작성 2026-11-18, 수정 2026-12-01, 댓글 7개입니다.
- LATEST=42: 최신 공개 글. next=null, prev=41 입니다.
- DRAFT=43, DRAFT_SECOND=44: 초안(isPublished=false)입니다.
- HIDDEN=45: 숨김(isPublished=true, isHide=true)입니다.
- 같은 파일의 NOTICE_POST_IDS=[12,35,40], DRAFT_POST_IDS=[43,44], HIDDEN_POST_IDS=[45], PUBLIC_POST_COUNT=42 도 쓸 수 있습니다.

[그 밖의 fixture 사실]

- 글 postId 1~42 는 createdAt 이 단조 증가합니다(2023-05-07 ~ 2026-12-12). 43=2026-12-13, 44=2026-12-14, 45=2026-10-05 입니다.
- 카테고리 id (CATEGORY_ID 상수, category.fixture.ts)
    - 1 React(8편), 2 Next.js(7편), 3 TypeScript(4편), 4 'CSS · 디자인 시스템'(7편), 5 백엔드(6편), 6 '도구 · 인프라'(6편), 7 회고(4편). 합이 42 입니다.
- 태그 id (tag.fixture.ts)
    - 1 app-router, 2 rsc, 3 cache, 4 react-query, 5 zod, 6 bun, 7 vercel, 8 drizzle, 9 hono, 10 better-auth, 11 tailwind, 12 a11y, 13 performance, 14 ime, 15 testing, 16 react-compiler, 17 design-system, 18 css-grid, 19 markdown, 20 r2, 21 generics, 22 hydration, 23 retrospective, 24 playwright.
    - 글 수는 3, 5, 4, 2, 2, 2, 4, 2, 2, 3, 2, 3, 4, 1, 2, 1, 5, 2, 2, 1, 4, 1, 3, 1 입니다.
- 검색 예
    - keyword=캐시 는 [41,27,26,14,10,7] 입니다.
    - keyword=revalidate 는 [41,36,27,14,7] 입니다.
    - categoryId=2 + tagIds=[3] + keyword=revalidate 는 [41,27,14,7] 입니다.
    - keyword=양자컴퓨터 는 0건입니다.
    - 공개 글 기준 12개씩 4쪽이고 마지막 쪽은 6편(6..1)입니다. 공지를 뺀 공개 글(isNotice=false)은 39편입니다.
- 댓글: 41 번 글은 7개입니다. 김하늘(u-visitor-1) 2개(비밀 1, 수정됨 1: 2026-11-30 작성, 12-02 수정), 박서준(u-visitor-2) 1개, 이도윤(u-visitor-3) 비밀 1개, 최유진(u-visitor-4) 1개, 주인 2개입니다.
    - guest 는 비밀 댓글 2개가 모두 ''로 마스킹된 것을 받고, user 는 본인 것만 원문을 받고, admin 은 둘 다 원문을 받습니다.
    - 다른 글의 댓글은 1, 3, 11(2개), 14(김하늘 비밀), 22, 27, 39, 40, 42 에 있습니다.
- 글 본문 위치
    - post-body.fixture.ts 의 POST_BODY_BY_ID: Record<number,string> 이 두 파일을 합칩니다.
    - 일반 글(2~35 중 특수 제외, 37, 39, 44)은 post-body-general.fixture.ts 에 id 키 항목으로 있습니다.
    - 특수 글 1, 36, 38, 40, 41, 42, 43, 45 는 post-body-special.fixture.ts 에 있습니다. 한 편만 바꾸려면 해당 키의 createPostBody(...) 를 교체하세요.
    - post-body.util.ts 에 createPostBody(...blocks) 와 createCodeBlock(language, source) 가 있습니다.
    - 지금은 특수 글도 2~3개 구역 분량이고, 41 번의 긴 본문(h2·h3 8개, 코드 4개, 표, 이미지 2, 인용, 체크리스트, 중첩 목록)은 다음 에이전트가 이 자리에서 확장합니다.
    - 36 번은 설계대로 헤딩이 없고, 43 번은 초안 메모 분량입니다.
- 본문 이미지: 본문 이미지는 마크다운 `![alt](/fixtures/...)` 로 넣습니다. 41 번용 이미지는 파일을 만들어야 합니다.
- 로그 fixture 확장 지점
    - message.fixture.ts 의 RECENT_MESSAGE_SEEDS 는 sequence 24~35, 2026-11-10 ~ 2026-12-14T12:07Z(KST 21:07)의 12개입니다.
    - message-older.fixture.ts 의 OLDER_MESSAGE_SEEDS 는 지금 비어 있고, 다음 에이전트가 sequence 1~23 을 채웁니다.
        - 가장 오래된 것은 2023-04-01T03:00:00.000Z 이고(LOG_FIRST_ENTRY_AT), 총 35개가 되게 하며(MESSAGE_FIXTURE_TARGET_COUNT), 이미지 붙은 것은 8개로 맞춥니다.
        - 이미지는 imageNames 로 넣습니다. 형식은 MessageSeed = { sequence, body, createdAt, imageNames?: string[] } 입니다.
        - 현재 이미지 있는 로그는 4개(35, 33, 30, 27)이고 이미지 10장 log-01..log-10 을 씁니다. 나머지 4개는 log-11 부터 이어 쓰세요.
    - message-all.fixture.ts 가 두 목록을 합쳐 최신순으로 정렬한 MESSAGE_FIXTURES 를 만듭니다.
    - 상수: MESSAGE_PAGE_SIZE=10, MESSAGE_HOME_SIZE=3, LOG_FIXTURE_IMAGE_DIR='/fixtures/log'.

[아직 없는 이미지 파일 (다음 에이전트가 SVG 로 만들어야 함)]

- /public/fixtures/log/log-01.svg ~ log-10.svg 입니다.
- /public/fixtures/gallery/ 아래 isr-flow, cookie-dynamic-route, build-route-table, hairline-grid, double-border, token-map, upload-sequence, layer-diagram, toc-rail 의 .svg 9개입니다. 경로 목록은 image.fixture.ts 의 GALLERY_IMAGE_PATHS 입니다.
- 41 번 본문용 이미지 2개입니다(경로는 본문에서 새로 정함).
- 이미 있는 파일: /fixtures/profile.jpeg, /fixtures/seyanaprofile.png, /fixtures/banner.jpeg.

[owner.constant.ts export]

- 문자열
    - BLOG_NAME='Hyunseok Blog', BLOG_TAGLINE='잡식성 개발자', BLOG_DESCRIPTION='Frontend Engineer Blog - Next.js, React, TypeScript'.
    - BRAND_LABEL='HYUNSEOK', OWNER_EMAIL='hs@gumyo.net'.
- FIXTURE_IMAGE
    - { OWNER_AVATAR:'/fixtures/profile.jpeg', LOG_AVATAR:'/fixtures/seyanaprofile.png', LOG_BANNER:'/fixtures/banner.jpeg' }.
- 링크
    - INFORMATION_LINKS 3개(깃허브, 이력서, 포트폴리오)입니다.
    - EMAIL_LINK 는 mailto 링크이고 isExternal=false 입니다.
    - TOOL_LINKS 7개입니다.
    - 모두 ExternalLinkItem 모양 { id, label, href, icon(LucideIcon), isExternal } 이고 readonly 배열입니다.
    - 아이콘은 컴포넌트 참조이므로 `<link.icon />` 로 렌더하고, UserCard/LinkGroup 에 줄 때는 `icon: <link.icon className='size-4' />` 로 변환하세요.
- BLOG_OWNER: BlogOwner 모양입니다. userId=OWNER_USER_ID, name='Hyunseok Byun', handle='@B-HS', roleLabel='Frontend Developer', bio='잡식성 개발자', avatarSrc, links=[깃허브, 이력서, 포트폴리오, 이메일]입니다.
- LOG_PROFILE: LogProfile 모양입니다. name='Hyunseok Byun', avatarSrc=seyanaprofile, bannerSrc=banner, bio='テッテレー', bioLang='ja'입니다.
    - infoItems: role '직함'/Frontend Developer, started '시작'/2023.04.01(isMono), github 'GitHub'/https://github.com/B-HS(href), location '위치'/South Korea @ Seoul.
- LOG_INFO_ICON: id 별 아이콘 { role, started, github, location } 입니다.
- LOG_FIRST_ENTRY_AT='2023-04-01T03:00:00.000Z'.
- GithubIcon 은 entities/github-icon.ts 입니다. lucide-react 1.x 에 브랜드 아이콘이 없어서 createLucideIcon 으로 만든 LucideIcon 입니다.

[session.fixture.ts]

- VISITOR_USER={id:'u-visitor-1', name:'김하늘', email:'haneul.kim@example.com', image:null, role:'user'}.
- ADMIN_USER={id:OWNER_USER_ID, name:'Hyunseok Byun', email:'hs@gumyo.net', image:'/fixtures/profile.jpeg', role:'admin'}.
- SESSION_BY_VIEWER 는 viewer 로 인덱싱하면 Session 이 나옵니다. 클라이언트 블록에 userId 를 줄 때 씁니다.

[기타]

- comment.fixture.ts 의 COMMENTER 에 작성자 5명이 있습니다.
- 순수 함수(*.logic.ts)
    - queryPostList(request, viewer, state), queryPostDetail(id, viewer), queryCategoryList(state), queryTagList(state), queryCommentList(postId, viewer), queryMessagePage(userId, page, size, state).
    - 요청 컨텍스트 밖(스크립트, 테스트)에서는 이쪽을 쓰세요.
    - post.logic.ts 의 isPublicPost, PUBLIC_POST_FIXTURES 도 쓸 수 있습니다.
- 클라이언트 컴포넌트는 entities/*.mock.ts 와 *.logic.ts 를 import 하지 마세요. mock 은 next/headers 를 쓰고, logic 은 전체 fixture 를 번들에 끌어옵니다.

### 기획안과 다르게 한 것

- 기획안 6.1절 시그니처에 선택 인자를 덧붙였습니다. getMessagesByUserId(userId, page, size?) 의 size 는 홈이 3개만 읽기 위한 것입니다. getPost 와 getCommentList 는 id 를 number 또는 string 으로 받습니다. 호출하는 쪽은 params 문자열을 그대로 넘길 수 있습니다.
- getCategoryList 와 getTagList 는 state=empty 에서 postCount 0 인 목록이 아니라 빈 배열 []을 줍니다. 홈의 주제 · 태그 구역이 저절로 사라지게 하기 위해서입니다. 이 경우 목록 화면의 카테고리 셀에는 '전체' 만 남습니다.
- 36번 글은 기획안 6.2절 URL 28(헤딩 없는 짧은 글)에 맞춰 이 단계에서도 h2 를 두지 않았습니다. '45편 모두 h2 2~3개' 지시의 예외입니다.
- 글 본문은 post-body.fixture.ts 한 파일 대신 일반 글(post-body-general)과 특수 글(post-body-special)로 나눴습니다. 글마다 맵 항목이고 한 편만 고치기 쉽습니다.
- getHomeStats 와 getAdminPostCounts 를 담은 entities/home.mock.ts 를 추가했습니다. 기획안 4.3절 조합 예를 함수로 만든 것입니다.
- entities/github-icon.ts 를 추가했습니다. lucide-react 1.x 에 Github 아이콘이 없어서 createLucideIcon 으로 만들었고, BlogOwner 타입의 icon: LucideIcon 계약을 지켜 줍니다.
- BLOG_OWNER 와 LOG_PROFILE 은 as const 가 아니라 satisfies 로 선언했습니다. 타입 파일의 links 배열이 mutable 이라서 readonly 와 맞지 않습니다.
- constant 와 fixture 파일은 여러 export 를 둡니다(1파일 1export 의 데이터 파일 예외, 기존 variant.constant.ts 와 같은 관례). 로직 함수는 파일당 하나만 export 하되 post.logic.ts, post-body.util.ts, post-summary.util.ts 는 관련 함수 묶음입니다.

### 남은 문제

- 일반 글 본문이 짧습니다(코드 제외 약 200~500자). 그래서 readingMinutes 가 거의 모든 글에서 1 이고 몇 편만 2 입니다(41번은 현재 1분이고, 기획안 예시 7분은 긴 본문 확장 뒤에 맞춰집니다). 카드의 읽는 시간이 1분 한 가지로 보입니다. 다음 에이전트가 특수 글(41, 40, 1, 42)을 확장하면 변화가 생깁니다. 일반 글을 더 늘릴지는 사용자 판단 몫입니다.
- excerpt 는 API-01 규칙대로 마크다운 기호만 지웁니다. 첫 문단이 200자보다 짧으면 이어지는 h2 제목 텍스트가 공백으로 붙어 나옵니다(예: 42번). 카드는 2~3줄만 보여 대부분 문제가 없지만, 첫 문단이 약 140자 미만인 글은 제목이 이어 보일 수 있습니다.
- 로그 fixture 는 12개뿐입니다. 35개 확장과 가장 오래된 2023-04-01 항목은 다음 에이전트의 몫입니다. 확장 전에는 '처음 로그까지 모두 봤습니다' 표식의 날짜(LOG_FIRST_ENTRY_AT)와 실제 마지막 항목(2026-11-10)이 어긋납니다.
- 37번 글의 목차 확인과 이미지 파일 제작, 41번 글의 긴 본문 작성은 이 단계의 범위가 아니라서 하지 않았습니다.
- mockup/ 에 package.json(M)과 app/mockup/page.tsx(M) 변경이 보였지만 다른 에이전트의 것이라 건드리지 않았습니다.

## 3. fixture 내용 (content)

경로는 모두 /Users/hyunseokbyun/development/bblog/mockup 기준입니다. 데이터는 기존 함수(getPost, getMessagesByUserId, getImageList 등)로 받고, 이번 작업에서 새로 export 한 것은 LONG_POST_BODY 하나입니다.

[글 본문]

- 41번(Next.js 16 에서 cookies() 를 부르는 fetch 와 ISR)
    - 파일: entities/post-body-long.fixture.ts 의 LONG_POST_BODY. POST_BODY_BY_ID[41] 이 이것을 가리킵니다.
    - 측정값: 비공백 3060자(코드와 URL 제외), countReadingMinutes 7분, 전체 6224자.
    - 구성: 헤딩 13개(# 1, ## 7, ### 5), 코드 블록 4개, 표 1개, 이미지 2개, 인용 1개, 체크리스트, 중첩 목록, 링크, 굵게 · 기울임 · 취소선, 인라인 코드.
        - # 는 '# 요약' 하나뿐입니다. 파이프라인이 h1 을 한 단계 내리는 동작을 시험하는 용도입니다. 첫 문단 뒤에 있어서 excerpt 에는 섞이지 않습니다.
        - 코드: ts, json, tsx(약 45줄), bash(300자 가까운 긴 줄 포함). bash 블록은 # 로 시작하는 출력 예시 줄도 포함합니다.
        - 표: 5열(기호, 이름, 렌더 시점, 캐시, 이 블로그의 예).
        - 3단 중첩 목록: 들여쓰기 4칸 단위(0 / 4 / 8칸)입니다.
        - 체크리스트: 5개(체크 3, 미체크 2).
        - 링크: 내부 링크 /article/27 과 /article/14, 외부 링크 https://nextjs.org/docs/app/guides/incremental-static-regeneration. 각주는 없습니다.
    - 이미지 두 개:
        - 증상 절: ![… {height:360}](/fixtures/post/build-output-diff.svg), 1200x640. alt 에 {height:N} 크기 문법이 들어 있습니다.
        - 해결 절: ![…](/fixtures/post/cookies-isr-lanes.svg), 1200x640. alt 에 크기 문법이 없습니다. 크기 문법이 있을 때와 없을 때를 각각 시험할 수 있습니다.
        - 렌더러는 alt 의 {height:N} 을 읽고 alt 에서 제거해야 합니다.
    - excerpt 는 첫 문단 안에서 200자로 잘리고 …로 끝납니다. '요약' 같은 헤딩 글자는 섞이지 않습니다.
- 그 밖의 글 (entities/post-body-special.fixture.ts)
    - 1번: 2023-05 첫 글. 구역 4개, 목록 1개.
    - 36번: 헤딩 없음, 문단 3개와 목록 1개. 변경하지 않았습니다.
    - 38번: 댓글 닫힘 글. 표 1개(3열), 구역 3개.
    - 40번: 공지. 구역 4개.
    - 42번: 최신 글. 이미지 1개(/fixtures/gallery/double-border.svg, 1000x600), css 코드 블록 1개, 구역 4개.
    - 43번: 초안. 끝이 미완성입니다. 마지막 문장이 '…먼저 보여 주는 쪽이 오히려' 에서 끊깁니다. 체크리스트, ts 코드 블록, 빈 구역 없이 문장이 중간에 끊긴 상태입니다.
    - 45번: 숨김 글. json 코드 블록 1개, 체크리스트 1개.
    - 구조 변경 없음: 이 파일의 SPECIAL_POST_BODIES: Record<number, string> 은 그대로입니다.

[로그 메시지]

- 35개, 가장 오래된 것은 2023-04-01T03:00:00.000Z. 최신순 정렬과 페이지 구성은 앞 에이전트 계약 그대로입니다.
    - 1쪽: sequence 35~26
    - 2쪽: 25~16
    - 3쪽: 15~6
    - 4쪽: 5~1
- 이미지가 붙은 메시지는 8개이고 이미지 수는 1, 2, 3, 4장을 모두 포함합니다.
    - 35(2장), 33(1장), 30(4장), 27(3장), 20(3장), 14(1장), 8(2장), 3(1장).
- 이미지 파일: log-01 ~ log-17, 메시지의 images[].url 은 /fixtures/log/log-NN.svg 입니다. MessageSeed 의 imageNames 에는 'log-11' 처럼 확장자 없이 씁니다.
- 이미지 비율: 가로, 세로, 정사각을 섞었습니다. 세로는 log-03 · 07(900x1000) · 12(900x1200), 정사각은 log-05 · 10 · 17(1000x1000), 가로는 나머지입니다. 값은 message.fixture.ts 의 LOG_IMAGE_SIZE 에 있습니다.
- 본문 특성:
    - 줄바꿈이 있는 글: 여러 개.
    - 한 줄짜리 글: 여러 개.
    - 8줄 이상인 글: sequence 5(10줄), 18(9줄).
    - URL 이 든 글: sequence 11, 15.
- 본문은 평문입니다. 마크다운이나 링크 변환은 없고, 줄바꿈은 \n 입니다. 피드에서 whitespace-pre-wrap 으로 그리고, URL 을 링크로 만들지는 화면이 정합니다.

[이미지 파일]

- 모든 SVG 는 viewBox 가 width/height 와 같고, 외부 URL 이 없습니다. 무채색이고 라이트 계열 또는 어두운 터미널 계열입니다. 다크 · 라이트 테마와 무관하게 자체 배경을 칠합니다.
- 갤러리 9개 (image.fixture.ts 의 GALLERY_IMAGE_PATHS, 크기는 seed 값과 일치)
    - isr-flow 1200x675
    - cookie-dynamic-route 1200x675
    - build-route-table 1280x720
    - hairline-grid 1200x800
    - double-border 1000x600
    - token-map 1200x900
    - upload-sequence 1400x700
    - layer-diagram 1100x800
    - toc-rail 900x900
    - sizeBytes 는 실제 파일 크기(1475 ~ 6537)로 바꿨습니다.
- /fixtures/post/ 는 글 본문 전용 폴더입니다.

[주의점]

- next/image 에 SVG 를 줄 때 next.config 에 dangerouslyAllowSVG 가 없으면 Next 가 자동으로 unoptimized 처리합니다. 그래도 오류가 나면 unoptimized 를 명시하세요. 일반 img 요소는 문제없습니다.
- SVG 안의 한글은 시스템 글꼴(Apple SD Gothic Neo, Noto Sans KR 순)로 그려지고, 영문 라벨은 monospace 입니다.

### 기획안과 다르게 한 것

- MessageSeed 타입과 createMessageRecord 시그니처는 그대로 두고, 내부의 이미지 크기를 고정 1200x800 에서 LOG_IMAGE_SIZE 이름별 맵으로 바꿨습니다(이미지마다 가로, 세로, 정사각 비율을 쓰기 위해). 맵에 없는 이미지 이름은 width/height 가 null 이 됩니다.
- 41번 본문은 post-body-special.fixture.ts 안이 아니라 새 파일 post-body-long.fixture.ts 에 두고 import 했습니다(파일이 길어서). POST_BODY_BY_ID 의 모양은 그대로입니다.
- 41번 첫 문단이 h1 이 아니라 본문 문단이고, h1(# 요약)은 그 뒤에 둡니다. 맨 앞에 h1 을 두면 excerpt 에 '요약' 같은 헤딩 글자가 섞이기 때문입니다. 다른 글은 파이프라인이 h1 을 내려도 영향이 없습니다.
- log-14 는 정사각이 아니라 1000x880 입니다(ER 다이어그램 내용에 맞춤).
- 댓글(comment.fixture.ts)은 이미 실제 독자 질문과 답변 같아서 고치지 않았습니다(임무 4번은 '빈약하면'이 조건).
- 42번 본문 이미지는 갤러리의 double-border.svg 를 재사용했습니다(별도 파일을 만들지 않음). 41번 이미지 2개만 /fixtures/post/ 에 새로 만들었습니다.

### 남은 문제

- 41번 읽기 시간 7분은 비공백 3060자 기준이라 경계(3000자 초과 시 7분)에서 약간 넘은 정도입니다. 본문을 줄이면 6분으로 바뀝니다.
- SVG 이미지의 한글은 실행 환경의 시스템 글꼴을 쓰므로, 한글 글꼴이 없는 환경에서는 글자 모양이 달라질 수 있습니다. 실제 화면 통합 단계(로그 피드, 상세, 갤러리)에서의 정렬과 대비는 확인하지 못했습니다. 이 작업은 데이터와 이미지 파일까지입니다.
- 마크다운 파이프라인 전체(remark, rehype)로 41번 본문을 실제 렌더해 보지는 않았습니다. 중첩 목록(4칸 들여쓰기), 5열 표, alt 크기 문법의 파싱 결과는 렌더 화면이 생긴 뒤에 확인이 필요합니다.

## 4. 전역 크롬과 공용 위젯 (chrome)

모든 경로는 /Users/hyunseokbyun/development/bblog/mockup 기준이고, import 는 alias 로 파일을 직접 가리킵니다. 특별히 적지 않은 위젯은 모두 Server Component 이고 named export 입니다.

[레이아웃 구조와 선 규칙]

0-1. 루트(app/layout.tsx, 이미 있음)

- body 는 `flex min-h-dvh flex-col` 이고 그 안에 SiteHeader + children 이 놓입니다.
- (site) 레이아웃(app/(site)/layout.tsx)은 `<main className='flex flex-1 flex-col'>{children}</main><SiteFooter/><GoToTopRail/>` 입니다.
- (site) 페이지는 자기 루트를 main 으로 만들지 않습니다(main 은 레이아웃에 있음).
- GoToTopRail 도 다시 두지 않습니다.
- (site) 밖 페이지(/mockup/parts 처럼)는 직접 `<main className='flex flex-1 flex-col'>` 와 `<GoToTopRail />` 를 둡니다.

0-2. 세로선 정렬

- 헤더 브랜드 셀, PageBar 첫 셀(eyebrow 셀), 푸터 첫 열은 모두 380~767px 에서 144px(w-36), 768px 이상에서 256px(w-rail)입니다.
- 위 값으로 측정했습니다.
- 페이지 본문에서 이 선을 잇고 싶으면 왼쪽 열 폭을 `w-36 md:w-rail`, 또는 grid 의 `[var(--sp-dim-sidebar-width)_…]` 로 맞춥니다.
- 헤더 내비 셀은 xl 이상에서 각각 232px(w-bar-cell)이므로 선은 256 · 488 · 720 에 있습니다.

0-3. 가로선 소유

- 푸터는 border-t 를 가집니다. 그래서 main 의 마지막 블록은 border-b 를 두지 않습니다(두면 2px 이 됩니다).
- PageBar · SectionBar 는 자기 border-b 를 가집니다. 바로 아래 요소는 border-t 를 두지 않습니다.
- PageBar 바로 위(주 헤더)도 border-b 를 가지므로 PageBar 는 border-t 가 없습니다. 그대로 쌓으면 됩니다.

0-4. 격자 구역

- `grid gap-px bg-border` + 칸 `bg-card`(또는 bg-sidebar)를 씁니다.
- 열 분할을 공유하는 띠는 같은 grid-cols 클래스를 씁니다(예: 홈 `xl:grid-cols-12` + `xl:col-span-8/4`, `4xl:col-span-9/3`).

0-5. 숫자

- 숫자는 CountText 를 씁니다(값 mono tabular-nums, 0 이면 muted, 단위는 본문 글꼴 muted).

[1. SiteHeader — @widgets/site-header/site-header]

- export SiteHeader: FC (async, props 없음). 루트 레이아웃에만 둡니다.
- 하는 일: getSession() 으로 보는 사람을 읽고, admin 이면 getAdminPostCounts() 를 부릅니다.
- data-slot:
    - site-header (`sticky top-0 z-30 h-header-mobile md:h-header border-b bg-sidebar`, data-sticky-chrome='header')
    - site-header-scroll
    - site-header-brand
    - site-header-actions
- 내비: `nav[aria-label='사이트 메뉴']` 입니다.
- 접근성 이름(스크린샷 --click 셀렉터):
    - 테마 버튼 `[aria-label^='테마:']`. 문구는 '테마: 시스템, 누르면 라이트' 형식이고 data-theme-mode=system|light|dark 입니다.
    - 아바타 `[aria-label^='계정 메뉴']`
    - 로그인 `[aria-label='로그인']`
    - 글쓰기 `[aria-label='글쓰기']`
- 주의:
    - 루트 레이아웃은 소프트 내비게이션에서 다시 렌더되지 않습니다. 그래서 활성 표시 · login next · 메뉴 체크는 클라이언트 리프가 usePathname · useSearchParams 로 계산합니다.
    - 보는 사람을 바꾸는 링크는 반드시 a 요소 하드 내비게이션이어야 합니다.
    - state=empty 이면 admin 메뉴 수치가 0 으로 보입니다(getAdminPostCounts 계약대로).

[2. 헤더 클라이언트 리프 — @features/site-header/*]
SiteNav, ThemeCycle, ViewerMenu({ user: SessionUser; adminPostCounts?: { draftCount; hiddenCount } }), LoginCell, WriteCell 입니다. 페이지에서 직접 쓸 일은 없습니다.

함께 쓸 수 있는 것:

- HEADER_CELL_STATE_CLASS = { ACTIVE, IDLE } (@features/site-header/header-cell-state-class.constant). 바 셀의 반전 활성 · 유휴 클래스입니다.
- removeMockQuery(searchParams) (@features/site-header/remove-mock-query). as · state · block 을 뺀 URLSearchParams 를 돌려줍니다.

[3. SiteFooter — @widgets/site-footer/site-footer]

- export SiteFooter: FC (props 없음). (site) 레이아웃에만 둡니다.
- data-slot='site-footer' 입니다.
- 380 은 1열입니다(BLOG → ABOUT 1열 → TOOLS 2열).
- md 이상 열 폭: md 는 256 · 1fr · 1fr, xl 은 256 · 1fr · 2fr, 2xl 은 256 · 1fr · 3fr 입니다.
- 링크는 외부 링크라 a target=_blank 입니다.

[4. PageBar — @widgets/page-bar/page-bar]
props:

- `{ eyebrow: string; title?: string; count?: number; countUnit?: string; actions?: ReactNode; className?: string; children?: ReactNode }`
- title 을 주면 h1(`text-xs font-semibold truncate`)이 됩니다. 상세처럼 h1 이 본문에 있으면 생략합니다.
- children 은 둘째 셀 안에서 title · count 뒤에 붙습니다(Breadcrumb 등).
- actions 는 줄 끝 `flex shrink-0 items-stretch` 에 그대로 놓입니다. 각 셀이 자기 `border-s border-border` 를 가져야 합니다.
    - 권장 셀: `<Button asChild variant='ghost' size='bar-sm' className='border-s border-border px-3.5'><Link …>…</Link></Button>`
    - ToggleGroup 이면 그 루트에 border-s 를 줍니다.
- 구조: `h-sub-bar border-b bg-card`, data-slot='page-bar', 첫 셀 data-slot='page-bar-eyebrow'(w-36 md:w-rail border-e px-3.5, mono eyebrow).

쓰는 예:

```tsx
<PageBar eyebrow='ARCHIVE' title='글' count={42} countUnit='편' actions={<…bar 셀…/>} />
```

[5. PageBarTrail — @widgets/page-bar/page-bar-trail]

- props: `{ items: readonly { label: string; href?: string }[]; back: { label: string; href: string } }`
- PageBar children 으로 넣습니다.
- md 이상은 Breadcrumb(href 있으면 Link, 없으면 현재 페이지)을, md 미만은 '‹ {back.label}' 링크 하나를 보입니다.

쓰는 예:

```tsx
<PageBar eyebrow='ARTICLE' actions={…}>
  <PageBarTrail items={[{label:'글',href:'/article'},{label:'Next.js',href:'/article?categoryId=2'}]} back={{label:'글 목록',href:'/article'}} />
</PageBar>
```

[6. SectionBar — @widgets/section-bar/section-bar]

- props: `{ title: string; titleId?: string; headingTag?: 'h2'|'h3' (기본 h2); eyebrow?: string; count?: number; countUnit?: string; action?: { label: string; href: string }; end?: ReactNode; className?: string }`
- 구조: `h-9 border-b bg-card`, data-slot='section-bar' 입니다. 왼쪽 px-3.5 에 mono eyebrow + 제목 + CountText 가 옵니다.
- action 은 줄 끝 bar-sm Link(→ 아이콘, border-s)로 그려집니다.
- end 는 action 뒤에 붙습니다. 스스로 border-s 를 가져야 합니다.
- 구역을 section aria-labelledby 로 감쌀 때 titleId 를 씁니다.
- 바탕을 바꾸려면 className 을 씁니다(푸터는 'bg-sidebar').

쓰는 예:

```tsx
<SectionBar eyebrow='NOTICE' title='공지' count={3} action={{ label: '공지 전체', href: '/article?notice=true' }} />
```

[7. LinkRow / LinkRowList — @widgets/link-row/link-row, @widgets/link-row/link-row-list]
LinkRowList:

- props: ComponentProps<'ul'> 입니다(flex-col bg-card).
- 반드시 LinkRow 의 부모로 씁니다.

LinkRow:

- props: `{ href: string; title: ReactNode; description?: ReactNode; leading?: ReactNode; trailing?: ReactNode; isDescriptionMultiline?: boolean (line-clamp-2, 기본 truncate); isExternal?: boolean (a target=_blank); isCurrent?: boolean (aria-current='page' + 배경); className?: string (li 에 적용) }`
- 루트는 `li.border-b.last:border-b-0` 이고 그 안에 행 전체 Link 가 있습니다.
- Link 클래스는 Item 과 같고 padding 만 px-3.5 py-2 입니다.
- 제목은 text-xs font-medium truncate 입니다. mono 값이 필요하면 title 에 `<time className='font-mono tabular-nums'>` 를 넘깁니다.
- trailing 은 text-2xs muted 컨테이너 안에 들어갑니다.

쓰는 예:

```tsx
<LinkRowList>
    <LinkRow href='/article/40' leading={<Marker label='NOTICE' />} title='…' trailing={<time className='font-mono tabular-nums'>2026.11.02</time>} />
</LinkRowList>
```

[8. PostCard — @widgets/post-card/post-card]

- props: `{ post: PostListItem; titleTag?: 'h2'|'h3' (기본 h3, 목록처럼 페이지 h1 바로 아래면 'h2'); className?: string }`
- 루트는 `li.flex.min-w-0` 이고 그 안에 `article[data-slot=post-card]` 가 있습니다. 반드시 PostCardMatrix 안에 둡니다.
- className 은 li(셀)에 붙습니다. 예: 홈 7~12번째 카드에 `className='max-md:hidden'`.
- 본문 링크: next/link → /article/{postId}.
- 머리:
    - categoryName 이 null 이면 배지를 숨깁니다.
    - 공지는 signal 배지 + Marker NOTICE + 틴트입니다.
    - 초안(!isPublished)은 Badge warning '초안' 입니다.
    - 숨김(isHide)은 Badge outline '숨김' + `*:opacity-50` 입니다.
- 날짜는 작성일 formatDate(createdAt) 입니다. 읽는 시간은 '{n}분'(숫자만 mono)입니다.
- 발췌는 line-clamp-2 입니다.
- 태그는 카드 링크 밖 바닥 띠의 개별 Link → `/article?tagIds={tagId}` 이고, 태그가 없으면 띠를 그리지 않습니다.
- 상태 배지는 데이터로만 결정됩니다. 비admin 은 초안 · 숨김 글을 받지 않으므로 viewer prop 이 필요 없습니다.
- data-notice · data-draft · data-hidden 속성이 있습니다.

[9. PostCardSkeleton — @widgets/post-card/post-card-skeleton]

- props: `{ hasTags?: boolean (기본 true); className?: string }`
- li 로 렌더되고 aria-hidden 입니다. 머리 · 제목 2줄 · 발췌 2줄 · 태그 띠의 줄 높이를 실제 카드와 맞췄습니다(h-lh).

쓰는 예:

```tsx
<PostCardMatrix columns={POST_CARD_MATRIX_COLUMNS.LIST} isBusy>
    {Array.from({ length: PAGE_SIZE }, (_, i) => (
        <PostCardSkeleton key={i} />
    ))}
</PostCardMatrix>
```

[10. PostCardMatrix — @widgets/post-card/post-card-matrix]

- props: `{ columns: PostCardMatrixColumns; label?: string (ul aria-label); isBusy?: boolean (aria-busy); className?: string; children: ReactNode (PostCard 또는 PostCardSkeleton) }`
- 타입(@widgets/post-card/post-card-matrix.type): PostCardMatrixColumns = Partial<Record<'base'|'sm'|'md'|'lg'|'xl'|'2xl'|'3xl'|'4xl'|'5xl', 1|2|3|4|5|6>> 입니다.
- 프리셋(@widgets/post-card/post-card-matrix-columns.constant):
    - POST_CARD_MATRIX_COLUMNS.HOME = { base:1, md:2, '3xl':3, '4xl':4, '5xl':6 }. 기획안 3.1 대로이고 왼쪽 열 8/12 · 9/12 기준입니다.
    - POST_CARD_MATRIX_COLUMNS.LIST = { base:1, md:2, xl:3, '3xl':4, '5xl':6 }. 기획안 3.2 대로입니다.

선 규칙:

- 구조는 컨테이너 `overflow-hidden bg-background` + `ul.-me-px.-mb-px.grid` 이고, 칸(li)마다 `border-e border-b` 를 줍니다. 마지막 열의 끝 선과 마지막 줄의 아랫선은 잘려 보이지 않습니다.
- 그래서 매트릭스 바깥 네 변에는 선이 없고, 빈 칸 위 · 옆에만 선이 남습니다(빈 칸 바탕은 bg-background).
- 위에는 SectionBar · PageBar(border-b)를 바로 붙입니다.
- 아래에 다른 블록이 이어지면 그 블록이 border-t 를 갖거나, 매트릭스에 `className='border-b border-border'` 를 줍니다. 단 매트릭스가 main 의 마지막이면 푸터 border-t 와 겹치므로 주지 않습니다.
- 격자를 flex-1 로 늘리지 않습니다(카드 행 늘림 금지).

[11. OwnerCard — @widgets/owner/owner-card]

- props: `{ stats?: HomeStats; adminPostCounts?: Awaited<ReturnType<typeof getAdminPostCounts>>; className?: string }`
- 정적 BLOG_OWNER 를 UserCard 로 그립니다(border-0, 이름 h2).
- stats 를 넘길 때만 POSTS · LOGS · TOPICS 띠가 생깁니다.
- adminPostCounts 를 넘기면 아래에 관리 줄(초안 n편 → /article?status=draft, 숨김 n편 → /article?status=hidden, 0 은 muted)이 붙습니다.
- 루트는 `div[data-slot=owner-card].flex.flex-col.bg-card` 이고 외곽선이 없습니다. 격자 칸 안에 그대로 둡니다.
- 홈: `<OwnerCard stats={await getHomeStats()} adminPostCounts={viewer==='admin' ? await getAdminPostCounts() : undefined} />`
- 상세: `<OwnerCard />`

[12. RouteErrorPanel — @widgets/state/route-error-panel]

- props: `{ title?: string (기본 '페이지를 불러오지 못했습니다'); description?: string; headingTag?: 'h1'|'h2'|'h3' (기본 h2. 페이지 바가 없는 홈은 'h1'); retryAction?: ReactNode (기본 <RetryButton />); className?: string }`
- 구조: `section.flex.min-h-72.flex-1.items-center.justify-center` 안의 Alert destructive(max-w-md)에 제목(아이콘) · 설명 · [다시 시도][홈으로]가 들어갑니다. 버튼은 sm 미만 세로, sm 이상 가로입니다.
- state=error 페이지는 PageBar 뒤(있다면)에 `<RouteErrorPanel />` 만 둡니다. 이 패널이 main 을 채웁니다.
- 제목 id 가 고정('route-error-title')이라 한 페이지에 하나만 둡니다.

[13. RetryButton — @features/state/retry-button.client]

- props: `{ onRetry?: () => void; label?: string }`
- onRetry 가 없으면 현재 URL 에서 state 쿼리만 빼고 router.replace 합니다(시안 동작). 진행 중에는 Spinner + disabled 입니다.
- error.tsx · global-error.tsx 에서는 다음처럼 씁니다(Next 16.3+ 는 retry prop).

```tsx
<RouteErrorPanel retryAction={<RetryButton onRetry={retry} />} />
```

- 블록 오류(댓글 · 로그 다음 쪽)에도 onRetry 로 재사용할 수 있습니다.

[14. CountText — @features/state/count-text]

- props: `{ value: number; unit?: string; className?: string }`
- 렌더: `<span>` 안에서 값은 mono tabular-nums(0 이면 muted), 단위는 본문 글꼴 muted 입니다. 기본 크기는 text-2xs 이고 className 으로 덮어씁니다.

쓰는 예:

```tsx
<CountText value={category.postCount} unit='편' />
```

[견본]

- /mockup/parts(app/mockup/parts/page.tsx) 에 위 부품이 모두 실제 fixture 로 나열돼 있습니다.
- 초안 · 숨김 견본을 위해 post.logic 의 queryPostList 를 viewer 'admin' 으로 직접 부릅니다.
- 시안 목차(/mockup)에서 이 경로로 링크하면 됩니다.

### 기획안과 다르게 한 것

- PostCardMatrix 의 빈 칸 처리를 바꿨습니다. 기획안 2.5 · RULES:54 의 '컨테이너 border-t border-s + 칸 border-e border-b' 대신, 쇼케이스 component-doc-category-section.tsx 의 매트릭스 방식을 썼습니다(컨테이너 overflow-hidden + ul -me-px -mb-px + 칸 border-e border-b). 이유: 풀블리드 페이지에서는 컨테이너의 border-t 가 바로 위 바의 border-b 와 겹쳐 2px 이 되고, border-s 가 뷰포트 왼쪽 끝에 선을 그립니다. 마지막 줄에 빈 칸이 생겨도 선이 깨지지 않는 것은 같습니다.
- PostCard 를 Sharpening 원본과 조금 다르게 조립했습니다.
-   - 루트를 li(셀)로 감쌌습니다. 매트릭스가 칸 선을 소유하게 해 원본의 외곽 border 를 없애기 위해서입니다.
-   - 읽는 시간은 '{n}분' 형식으로 숫자만 mono 입니다(한글 단위가 mono 로 벌어지지 않게).
-   - 태그 간격을 gap-1.5 에서 gap-x-2.5 로 넓혔습니다. 태그가 개별 링크라 서로 떨어져야 해서입니다.
-   - 숨김을 제목 앞 '[숨김]' 문구 대신 outline 배지로 표시했습니다(기획안 지시).
- LinkRow 패딩을 Item 의 px-3 대신 px-3.5 로 했습니다. 바로 위 SectionBar · PageBar 글자 시작선과 맞추기 위해서입니다.
- OwnerCard 통계 라벨을 기획안의 '글 · 로그 · 주제' 대신 영문 대문자 'POSTS · LOGS · TOPICS' 로 했습니다. UserCard 의 dt 가 sp-eyebrow(9px, 자간 0.16em, uppercase)라 한글은 벌어집니다. 기획안 3.3 의 사실 칸(WRITTEN · UPDATED …)과 같은 형식 라벨 규칙을 따랐습니다.
- admin 관리 줄(초안 n편 · 숨김 n편)을 OwnerCard 의 선택 prop(adminPostCounts)으로 넣었습니다. 기획안 3.1 의 '카드 아래 관리 줄'을 홈 묶음이 따로 만들지 않게 하기 위해서입니다.
- admin 아바타 메뉴에도 이메일을 표시했습니다(기획안은 admin 에 이름 + ADMIN 배지만 적음). user 와 계정 머리 모양을 같게 하기 위해서입니다.
- 푸터 열 분할을 기획안 2.1 의 md:grid-cols-3 대신 첫 열 256px 고정 + 나머지 1fr · 1fr(xl 1fr · 2fr, 2xl 1fr · 3fr)로 했습니다. md:grid-cols-3 이면 1280 에서 첫 선이 426px 에 생겨 헤더 브랜드 선(256px)과 어긋납니다.
- 푸터 각 열 머리를 SectionBar(bg-sidebar)로 통일했습니다(BLOG Hyunseok Blog / ABOUT 소개 3 / TOOLS 도구 7). md 이상에서 세 열의 머리 높이선이 한 줄로 이어지게 하기 위해서입니다.
- 헤더 내비 셀을 xl 미만에서 w-13 고정폭 가운데 정렬로 했습니다(쇼케이스는 글자 폭 + px-2.5). 한 글자 셀이 31px 로 좁아지는 것과 소수점 폭을 피하기 위해서입니다. 380 admin 합계는 371px 입니다.
- 헤더 줄 끝 셀(글쓰기 · 로그인 · 테마 · 아바타)은 bar-sm(11px)과 유휴 muted 색으로 내비 셀과 맞췄습니다. 쇼케이스의 outline · text-foreground 아이콘과 다릅니다.
- CountText(@features/state/count-text)와 HEADER_CELL_STATE_CLASS · removeMockQuery 를 추가했습니다. 같은 표시와 로직이 2곳 이상에서 쓰여 공통으로 뺐습니다.
- app/layout.tsx, app/(site)/layout.tsx, lib/providers/app-providers.client.tsx 는 이미 기획안 구성과 같아서 바꾸지 않았습니다.

### 남은 문제

- GithubIcon key 경고 때문에 콘솔 오류 0 을 확인하지 못했습니다. 나머지 콘솔 메시지는 없었습니다. 남의 소유 파일이라 고치지 않았습니다(needsFromOthers).
- PostCard 태그 링크(9px mono)는 굵은 포인터용 44px 터치 확장을 두지 않았습니다. 이웃 태그 중심 간격이 44px 보다 좁아 확장하면 겹칩니다. 기획안 7.2 의 '태그 링크 터치 영역' 디자인 시스템 반영 후보로 남은 위험입니다.
- next build 는 통합 단계가 아니라 실행하지 않았습니다. 헤더 · RetryButton 의 useSearchParams 는 Suspense 로 감싸지 않았습니다. 루트 레이아웃이 headers() 를 읽어 모든 라우트가 동적이라 시안에서는 문제가 없지만, 실제 구현에서 정적 · ISR 라우트로 옮기면 Suspense 경계가 필요합니다.

## 5. 마크다운 본문과 글 머리 (prose)

## 1. 렌더 함수: `@features/markdown/render-markdown`

`export const renderMarkdown = (markdown: string) => { content, toc }`

- **반환**
    - `content`: ReactNode(rehype-react 결과).
    - `toc`: `TocItem[]`(`@entities/toc.type`: `{ id: string; text: string; depth: number }`).
- **서버 · 클라이언트 공용**: 서버용과 클라이언트용 시그니처는 같은 하나입니다. 동기 함수(processSync)라서 서버 컴포넌트와 클라이언트 컴포넌트(`'use client'`) 모두 렌더 중에 바로 부릅니다. await · useEffect 가 필요 없습니다.
- **에디터 미리보기 권장**: `const deferred = useDeferredValue(value); const { content } = renderMarkdown(deferred)`. 키 입력마다 전체 파이프라인이 돌기 때문입니다.

**toc 값**

- `id` 는 sanitize 접두가 붙은 최종 DOM id 입니다(예: `user-content-증상-캐시-적중이-0-이-되었다`). 링크는 `href={'#' + id}` 로 그대로 만듭니다.
- `depth` 는 그려진 태그 단계(2~6)입니다. `#` 는 2, `##` 는 3 이므로 접이식 목차의 들여쓰기는 depth 2 · 3 기준으로 합니다.
- 각주 라벨은 p 라서 toc 에 없습니다.

**파이프라인 순서**
remark-parse → remark-gfm → remark-breaks → remark-rehype(allowDangerousHtml false, clobberPrefix '', 각주 라벨 '각주' p) → rehype-slug → rehype-external-links(_blank, nofollow noopener noreferrer) → rehypeProcessImages → rehype-sanitize(원본 스키마) → rehypeResolveHashLinks → rehypeDemoteHeadings → rehype-autolink-headings(append, 아이콘 앵커, aria-label '{헤딩} 섹션 링크') → rehypeCollectToc → rehypeWrapTables → rehypeUnwrapImages → rehype-react(passNode, tableCellAlignToStyle false)

**렌더 결과**

- 헤딩: h2~h6, `data-level` 에 원래 단계. 원래 단계 1 · 2 는 아래 구분선이 붙습니다.
- 코드 블록: `pre` 는 Sharpening `CodeBlock`(언어 표시, 복사, 줄 번호, 긴 줄 가로 스크롤).
    - 언어가 없거나 text 면 TEXT 로 표시하고 색을 입히지 않습니다.
    - 펜스 메타 `title=` · `file=` · `filename=` 가 파일명이 됩니다.
- 표: 테두리 래퍼 + Sharpening Table(가로 스크롤, td 는 줄바꿈 허용).
- 링크: 내부 경로 `/...` 는 next/link, 외부는 새 탭.
- 이미지
    - 클라이언트 리프 `MarkdownImage` 가 next/image 로 그립니다. 첫 이미지만 loading eager + fetchPriority high.
    - 이미지만 든 문단은 figure 가 되고, 캡션은 마크다운 title: `![alt](src "캡션")`.
    - alt 크기 문법 `{width:N height:N class:'w-fit mx-auto border-0'}`:
        - 둘 다 있으면 고유 크기로 그립니다.
        - width 만 있으면 표시 폭입니다.
        - height 만 있으면 최대 높이입니다.
        - 없으면 자연 크기로 그리되 최대 높이 512px 입니다.
    - class 허용 목록은 `w-fit`, `mx-auto`, `border-0` 이고, 나머지 값은 버립니다.
    - 로드 실패 시 MediaImage 와 같은 대체 표시가 나옵니다.
- 체크리스트, 중첩 목록, 인용, 구분선, 각주(양방향 이동)를 지원합니다.

## 2. 본문: `@widgets/post-prose/post-prose`

`PostProse: FC<{ children: ReactNode; className?: string }>`

- 루트: `div data-slot='post-prose'`, 클래스 `sp-prose min-w-0 max-w-4xl`(text-sm, 줄 높이 1.7, 시작 정렬). 패딩 · 배경 · article 은 없습니다.
- 상세에서는 `<article className='min-w-0 bg-card p-4 sm:p-6 xl:col-span-8'><PostProse>{content}</PostProse></article>` 로 감쌉니다. ScrollbarToc 기본 containerSelector 가 `article` 입니다.

## 3. 글 머리: `@widgets/post-head/post-head`

`PostHead: FC<{ post; titleTag?: 'h1' | 'h2' | 'h3'; hasFactsColumn?: boolean; isPreview?: boolean; className?: string }>`

- `post` 타입: `Pick<PostDetail, 'title' | 'categoryId' | 'categoryName' | 'createdAt' | 'isNotice' | 'isPublished' | 'isHide'> & Partial<Pick<PostDetail, 'updatedAt' | 'excerpt' | 'readingMinutes' | 'commentCount'>>`
- 루트 `header` 가 격자 칸 자체입니다(`bg-card p-4 sm:p-6`). 열 지정은 className 으로 넘깁니다(예: `xl:col-span-8 4xl:col-span-6 5xl:col-span-4`).
- 그리는 것
    - 배지 줄: 카테고리 Badge outline(`/article?categoryId=` 링크), NOTICE Marker, 초안 warning, 숨김 outline
    - 제목: Typography display, 줄 수 제한 없음. 빈 제목은 muted '제목을 입력하세요'
    - 요약 문단
    - 메타 줄: mono 값 + 한글 라벨, `작성일 · 수정 날짜 · n분 · 댓글 n`. 수정일은 날짜가 다를 때만, 0 은 muted
- `hasFactsColumn` 이 true 면 메타 줄이 `xl:hidden` 입니다. 상세는 true, 에디터는 false 로 둡니다.
- `isPreview` 가 true 면 링크 없이 그립니다(에디터 이탈 방지).
- `titleTag` 기본값은 h1 입니다. 에디터 미리보기는 h2 로 둡니다. 이때 본문 `#` 도 h2 라서 같은 단계가 됩니다.

## 4. 사실 칸: `@widgets/post-head/post-head-facts`

`PostHeadFacts: FC<{ post: Pick<PostDetail, 'createdAt' | 'tags'> & Partial<Pick<PostDetail, 'updatedAt' | 'readingMinutes' | 'commentCount'>>; isPreview?: boolean; className?: string }>`

- 루트: `dl flex flex-wrap content-stretch gap-px bg-border`. 칸 WRITTEN · UPDATED(다를 때만) · READING · COMMENTS(값 있을 때만)는 `grow basis-36` 이고, TAGS 는 한 줄 전체입니다.
- 열 폭에 따라 2~4개씩 줄을 채워 빈 칸이 생기지 않습니다.
- 상세 사용: `className='hidden xl:flex xl:col-span-4 4xl:col-span-6 5xl:col-span-8'`. 루트가 flex 라서 숨길 때 반드시 `xl:flex` 와 함께 씁니다.

## 5. 태그 묶음: `@widgets/post-head/post-tag-list`

`PostTagList: FC<{ tags: readonly PostTagRef[]; isPreview?: boolean; className?: string }>`

- `ul aria-label='태그'`, 항목은 Badge outline mono `#tag`, 링크는 `/article?tagIds={tagId}` 입니다.
- 본문 끝 태그(3.3-6)와 에디터 미리보기 태그에 씁니다. 예: `className='mt-10 max-w-4xl'`.

## 6. 날짜 보조 함수: `@widgets/post-head/format-updated-date`

`formatUpdatedDate(createdAt: string, updatedAt?: string) => string | undefined`

- 작성일과 날짜가 다를 때만 `YYYY.MM.DD` 를 돌려줍니다.

## 7. 상세 페이지 조립 예

```tsx
const { content, toc } = renderMarkdown(post.description)
<div className='flex'>
  <div className='grid min-w-0 flex-1 gap-px bg-border xl:grid-cols-12'>
    <PostHead post={post} hasFactsColumn className='xl:col-span-8' />
    <PostHeadFacts post={post} className='hidden xl:flex xl:col-span-4' />
    {/* lg 미만 접이식 목차: toc 사용 */}
    <article className='min-w-0 bg-card p-4 sm:p-6 xl:col-span-8'>
      <PostProse>{content}</PostProse>
      <PostTagList tags={post.tags} className='mt-10' />
    </article>
  </div>
  <div aria-hidden data-slot='scrollbar-toc-rail' className='hidden w-10 shrink-0 border-s border-border bg-sidebar lg:block' />
</div>
<ScrollbarToc />
```

ScrollbarToc 에는 scrollOffset 을 넘기지 않습니다.

## 8. 주의점

- 한 화면에 renderMarkdown 결과를 두 번 그리면 id 가 중복됩니다. 상세 본문은 한 번만 그립니다.
- 이미지를 크기 없이 쓰면 로드 전에는 최소 높이 96px 자리 표시를 둡니다. 로드 뒤 높이가 바뀝니다.
- 지연 로딩 이미지는 Playwright 전체 페이지 촬영에서 스켈레톤으로 찍힙니다. 이미지를 확인하려면 `--click` 으로 해당 앵커에 이동한 뒤 찍습니다.

### 기획안과 다르게 한 것

- 렌더 함수 파일을 render-markdown.tsx 가 아닌 render-markdown.ts 로 만들었습니다. JSX 가 없고 컴포넌트 매핑은 markdown-components.tsx 로 나눴기 때문입니다.
- 헤딩 앵커를 원본의 behavior 'wrap'(헤딩 전체가 링크)에서 'append'(헤딩 끝 # 아이콘, hover 또는 focus 때 표시)로 바꿨습니다. Sharpening Markdown 과 같은 모양이고, 헤딩 안 링크의 a 중첩을 근본적으로 없앱니다.
- 각주 라벨을 h2 'Footnotes' 에서 p '각주' 로 바꿨습니다. 첫 시도 QA 가 지적한 '각주 h2 가 목차에 잡힘'을 막기 위해서입니다. 되돌아가기 링크는 ↩ 문자 대신 CornerLeftUp 아이콘으로 그리고 aria-label 을 한국어로 바꿨습니다. ↩ 는 일부 OS 에서 이모지로 그려질 수 있습니다.
- 헤딩 모양은 그려진 태그가 아니라 원래 마크다운 단계(data-level)로 정했습니다. 같은 원문이 Sharpening Markdown 과 같은 크기와 구분선으로 보입니다. 위 여백은 Sharpening 값(mt-6/6/5/4/3/3) 대신 mt-8/8/6/5/4/4 를 썼습니다. Sharpening 은 flex gap 14px 이 더해져 실제 간격이 더 넓은데, 이 파이프라인은 gap 을 쓰지 않아 그 간격을 여백으로 맞춘 것입니다.
- 본문 이미지의 alt 크기 문법은 원본과 같은 형식으로 읽지만 의미를 고쳤습니다. 원본은 높이 300px 고정 틀에 object-contain 이었고 width 는 무시했습니다. 이번에는 width 와 height 가 모두 있으면 고유 크기, width 만 있으면 표시 폭, height 만 있으면 최대 높이, 둘 다 없으면 자연 크기에 최대 높이 512px 입니다. 300px 고정 틀은 넓은 다이어그램을 좌우 여백 띠가 있는 작은 그림으로 만들었습니다. Sharpening Markdown 의 최대 높이 384px 도 896px 폭에서 16:9 그림에 양옆 띠를 남겨 512px 로 정했습니다.
- 이미지 캡션은 alt 가 아니라 마크다운 title(`![alt](src "캡션")`)에서 가져옵니다. 화면 읽기에서 alt 와 캡션이 두 번 읽히는 것을 피하고, 기존 글 화면이 갑자기 바뀌지 않게 하려는 것입니다.
- alt 의 class 허용 목록은 w-fit, mx-auto, border-0 세 개입니다. 원본은 임의 클래스를 그대로 붙였고, rounded 계열은 Sharpening 금지입니다.
- 표 셀은 Sharpening Table 의 줄바꿈 금지 대신 줄바꿈을 허용하고, 셀 안 inline code 만 줄바꿈하지 않게 했습니다. 380px 에서 문장형 셀이 잘린 채 가로 스크롤만 되던 것을 고쳤습니다.
- 인용 블록의 문단 간격을 Sharpening 의 gap-1 대신 gap-2 로 넓혔습니다. 12px 문단 사이가 4px 이면 문단이 구분되지 않았습니다.
- 기획안에 없던 위젯 두 개(PostHeadFacts, PostTagList)와 보조 함수 formatUpdatedDate 를 더했습니다. 사실 칸을 제목 칸과 따로 배치할 수 있어야 하고, 태그 묶음이 사실 칸 · 본문 끝 · 에디터 미리보기 세 곳에서 쓰이기 때문입니다. PostHead 의 titleTag 에는 'h3' 도 허용했습니다.
- 견본 페이지 /mockup/prose 는 상세의 폭별 열 비율(xl 8/4, 4xl 6/6, 5xl 4/8)을 흉내 내고 ScrollbarToc 와 목차 레일을 함께 두었습니다. 2560 에서 본문 칸 오른쪽에 큰 빈 영역이 생기지 않게 하고, 헤딩이 ScrollbarToc 에 잡히는지 확인하려는 것입니다.

### 남은 문제

- 앵커로 이동하면 헤딩 윗선이 고정 헤더 아래 경계(40/44px)에 숨 쉴 틈 없이 붙습니다. 가려지지는 않습니다. RULES 가 scroll-mt 를 금지하고 scroll-padding 은 reset 한 곳에서만 정하므로 손대지 않았습니다. 여유를 두려면 Sharpening reset 쪽 결정이 필요합니다.
- 크기 문법 없이 쓴 본문 이미지는 로드 전 96px 자리 표시에서 실제 높이로 바뀌어 레이아웃 이동(CLS)이 생깁니다. 구현 단계에서는 업로드 시 저장한 width/height 를 마크다운에 넣거나 b-hub 이미지 메타를 써야 없어집니다.
- 실제 블로그 글이 alt 의 class: 값으로 무엇을 쓰는지, 이미지 title 을 쓰는지는 확인하지 못했습니다. 실제 API 주소가 로컬에서 해석되지 않습니다. 허용 목록(w-fit, mx-auto, border-0)이 기존 글의 의도를 덮지 못할 수 있습니다.
- Playwright 전체 페이지 촬영은 스크롤하지 않아서 지연 로딩 이미지가 스켈레톤으로 찍힙니다. 이미지 확인은 --click 으로 앵커 이동 뒤 찍은 화면으로만 했습니다.
- JetBrains Mono 의 기본 합자 때문에 코드 블록의 `=>` 가 화살표 하나로 보입니다. 디자인 시스템 글꼴 설정 문제라 이 범위에서 바꾸지 않았습니다.
- docs/ 기록(PROCESS · memory)은 소유 범위 밖(mockup 밖은 읽기만)이라 남기지 않았습니다. 이 결과의 결정 사항(캡션 = title, 크기 문법 의미 변경, 각주 라벨 p, 헤딩 앵커 append)은 오케스트레이터가 기록해 주세요.

## 6. 시안 목차와 스크린샷 도구 (index)

## 1. lib/mock/mock-screens.constant.ts (named exports, 타입은 `@lib/mock/variant.constant` 의 MockViewer 만 type import)

- `MOCK_SCREEN_KEYS`: 'mockup' | 'home' | 'article-list' | 'article-detail' | 'log' | 'write' | 'edit' | 'login' | 'not-found'. `MockScreenKey`. 스크린샷 하위 폴더 이름이자 `--screens` 값이다.
- `MOCK_API_IDS` ('API-01'..'API-10', `MockApiId`), `MOCK_API_PRIORITIES` ('필수' | '권장' | '선택', `MockApiPriority`), `MockExpectedStatus` = 200 | 404.
- `MockScreenEntry` = { id: number(1..68, 기획안 6.2절 번호. 67 = /mockup/parts?as=guest, 68 = /mockup/prose?as=guest), screen: MockScreenKey, variant: string(파일 이름용 짧은 슬러그. 화면 안에서 id 와 함께 유일), url: string(경로+쿼리. /mockup 만 as 가 없다), description: string, viewer: MockViewer(url 의 as 와 같음), apiIds: readonly MockApiId[], expectedStatus: 200 | 404 }.
- `MOCK_SCREENS`: MockScreenEntry 68개를 id 순으로 둔 배열(as const satisfies). 404 기대는 33, 39, 55, 60, 61, 66. 요구 API id 는 화면 라우트 기준이며 loading · error · 블록 상태 URL 은 대부분 빈 배열이다(07, 08, 21, 22, 35, 36, 37, 38 등). 편집(56~61)은 기획안의 "수정은 기존" 에 따라 빈 배열이다.
- `MockScreenGroup` = { key, eyebrow, label, files, bundle }, `MOCK_SCREEN_GROUPS`(9개, 목차 구역 순서. 'mockup' 구역에는 1, 67, 68 이 들어간다).
- `MockApiProposal` = { id, title, target, priority, difficulty, screens }, `MOCK_API_PROPOSALS`(10건), `MOCK_API_PRIORITY_DEFINITIONS`(우선순위별 정의 문구).
- `MockDecision` = { id, topic, value }, `MOCK_DECISIONS`(8.1절 질문 11개와 시안 기본값), `MOCK_ASSUMPTIONS`(8.2절 가정 9개).
- 화면을 추가하거나 URL 을 고치려면 이 배열만 고치면 목차와 screenshot.ts 가 함께 따라온다. id 는 1부터 빈틈없이 이어져야 하고, (screen, id, variant) 는 유일해야 한다.

## 2. 목차 페이지

- `app/mockup/page.tsx` 는 `MockupIndex`(widgets/mockup-index/mockup-index.tsx, `main[data-slot=mockup-index]`)와 `GoToTopRail` 을 렌더한다. `metadata.title` 은 '시안 목차'.
- 페이지 바는 이 위젯 안에서 직접 조립했고 `data-slot='page-bar'`, `h-sub-bar`(40px), h1 1개다. 구역 바는 `h-9` 이다. 공용 PageBar · SectionBar 가 완성되면 교체해도 되지만 필수는 아니다.
- 화면 링크는 모두 `<a href>` 하드 내비게이션이다. 표는 `table-fixed min-w-280`(md 이상)이고 Table 래퍼만 가로 스크롤한다. 380 에서는 보이는 것 열이 URL 셀 아래 줄로 내려온다.
- 2xl(1536px) 이상에서는 화면 표가 2열로 나뉜다(왼쪽: 목차 · 홈 · 목록 · 상세, 오른쪽: 로그 · 새 글 · 편집 · 로그인 · 404 · API 제안). 결정 표와 가정 표는 맨 아래에서 2열이다. 2xl 미만에서는 모두 1열이다.

## 3. scripts/screenshot.ts (`bun run shots [옵션]`, cwd 는 mockup)

개발 서버(기본 http://localhost:3100)가 떠 있어야 한다. 서버를 띄우지 않는다.

| 인자                          | 뜻                                                                                                             |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `--ids 2,9,23`                | 번호 선택. 범위도 가능(`--ids 40-49`)                                                                          |
| `--screens home,article-list` | MOCK_SCREEN_KEYS 값. ids 와 함께 쓰면 교집합                                                                   |
| `--widths 380,1280`           | 기본 380,1280,2560. 높이는 380:800, 768:1024, 1024:768, 1280:900, 1920:1080, 2560:1440, 3840:2160, 그 밖은 900 |
| `--themes dark,light`         | 기본 둘 다                                                                                                     |
| `--out <디렉터리>`            | 기본 `screenshots`. 이 아래 `<화면>/` 에 저장하고 report.json 도 여기에 쓴다                                   |
| `--concurrency <n>`           | 기본 4, 1~16                                                                                                   |
| `--no-shots`                  | PNG 를 저장하지 않고 숫자 검사만 한다                                                                          |
| `--no-steps`                  | 상호작용 단계 촬영을 건너뛴다                                                                                  |
| `--base <url>`                | 기본 http://localhost:3100                                                                                     |

- 출력 파일은 `<out>/<screen>/<NN>-<variant>--<width>--<theme>.png` 이고 NN 은 2자리 번호다. 일반 촬영은 fullPage 이고 단계 촬영은 `<NN>-<variant>-<step>--...` 이며 기본이 뷰포트 촬영이다(`isFullPage: true` 로 바꿀 수 있다).
- 검사 항목: HTTP 상태 = expectedStatus, 문서 가로 넘침 0, 주 헤더(`[data-slot=site-header]` 또는 `header[data-sticky-chrome=header]`) 높이 768 미만 40 · 이상 44, `[data-slot=page-bar]` 가 있으면 모두 40, 콘솔 오류 0(기대 404 문서 자체의 "Failed to load resource" 로그는 제외), 외부 요청 0(origin 이 base 가 아니면 차단하고 셈), h1 정확히 1개, 이동 오류 없음. 헤더가 없어도 실패다.
- 브라우저 설정은 shot.ts 와 같다(deviceScaleFactor 1, colorScheme = 테마, reducedMotion reduce, document.fonts.ready 대기). 여기에 networkidle 대기(최대 4초)와 150ms 안정화를 더했다.
- 출력: 표(#, variant, width, theme, status, overflowX, header, page-bar, console, external, h1, result), 실패 사유 줄(콘솔 · 외부 요청 샘플 포함), 요약 줄. `<out>/report.json` = { generatedAt, base, options, totals, results[] }(result 마다 id, screen, variant, step, url, width, theme, expectedStatus, status, overflowX, headerHeight, expectedHeaderHeight, pageBarHeights, consoleErrors, blockedRequests, h1Count, file, error, failures). 실패가 하나라도 있으면 종료 코드 1 이다. 부분 실행은 report.json 을 그 실행분으로 덮어쓴다.

### 상호작용 단계 추가

screenshot.ts 맨 위의 `INTERACTION_STEPS: Record<number /* 목차 번호 */, readonly InteractionStep[]>` 에 넣는다. 지금은 `{}` 다.

```ts
const INTERACTION_STEPS: Record<number, readonly InteractionStep[]> = {
    41: [{ name: 'lightbox-open', actions: [{ type: 'click', selector: "[data-slot='image-lightbox-trigger']" }], widths: [1280], themes: ['dark'] }],
}
```

- `InteractionStep` = { name: 파일 이름에 쓰이는 단계 이름, actions: StepAction[], widths?: 이 단계를 찍을 폭(생략하면 선택된 모든 폭), themes?: 이 단계를 찍을 테마, isFullPage?: boolean }.
- `StepAction` = { type: 'click' | 'hover'; selector } | { type: 'press'; key } | { type: 'fill'; selector; value } | { type: 'wait'; ms }. 선택자는 `locator(...).first()` 로 찾고 타임아웃은 5초다. 선택자를 못 찾으면 그 촬영이 `error` 로 FAIL 이 난다.
- 단계마다 새 브라우저 컨텍스트에서 URL 을 처음부터 열고, 액션을 순서대로 실행한 뒤 촬영한다. 단계 촬영도 같은 숫자 검사를 하고, 결과 행의 variant 는 `<variant>/<step>` 으로 표시된다.
- 선택자는 각 페이지가 완성된 뒤 채운다.

## 4. 주의

- package.json 에 `"shots": "bun scripts/screenshot.ts"` 한 줄만 더했다.
- mockup/screenshots 는 .gitignore 대상이다(기반 단계의 설정).
- screenshot.ts 는 상대 경로(`../lib/mock/mock-screens.constant`)로 import 한다. 상수 파일이 alias 로 type import 만 하므로 bun 에서 그대로 돈다.

### 기획안과 다르게 한 것

- 기획안 6.6절의 폭 7종(380 · 768 · 1024 · 1280 · 1920 · 2560 · 3840) 대신, 임무에 따라 기본 폭은 380 · 1280 · 2560 이다. 나머지 폭은 --widths 로 지정하면 된다.
- 스크린샷 파일 이름은 임무 지시대로 `<번호>-<변형>--<폭>--<테마>.png` 이다. 기획안 6.6절의 `<변형>--<폭>--<테마>` 에 번호가 붙었다.
- 견본 페이지 2개(/mockup/parts, /mockup/prose)는 번호 67, 68 로 '시안 목차 · 견본' 구역(screen 키 mockup)에 1번과 함께 둔다. 그래서 그 구역의 번호는 01, 67, 68 순이다.
- 목차 페이지에 기획안이 요구하지 않은 '시안이 가정한 설계 기본값'(8.2절) 표를 더했다. 컨펌 때 화면으로 확인하는 항목이기 때문이다.
- API 표에는 요구된 5개 필드 외에 대상 엔드포인트(target)와 '시안 URL 수'(해당 API 를 요구하는 URL 개수) 열을 더했다. API-10 은 목차 URL 에 묶인 것이 없어 0 으로 보인다.
- 스크린샷 도구에 --base 와 --no-steps 인자를 더했다.
- 페이지 바 · 구역 바는 지시대로 공용 위젯을 쓰지 않고 목차 안에서 조립했다. 페이지 바에는 data-slot='page-bar' 를 달아 screenshot.ts 의 높이 40 검사가 이 페이지에도 적용된다.

### 남은 문제

- 전체 68 URL 실행은 하지 않았다. 33, 39 등 404 기대 URL 은 해당 화면이 구현되기 전까지 200 을 반환해 FAIL 로 보이는 것이 정상이다.
- 개발 서버가 다른 에이전트의 컴파일 중에 느려질 수 있어, 전체 실행 때 NAVIGATION_TIMEOUT_MS(60초)와 동시 실행 수 4 를 서버 부하에 맞게 --concurrency 로 조절해야 할 수 있다.
- screenshot.ts 의 콘솔 오류 필터는 'Failed to load resource' 로 시작하고 위치 URL 이 문서 URL 과 같은 로그만 제외한다. 404 기대 URL 에서 다른 리소스의 404 는 오류로 센다.
- 주 헤더 검사는 [data-slot='site-header'] 또는 header[data-sticky-chrome='header'] 를 찾는다. global-error 처럼 헤더가 없는 화면은 'header missing' 으로 FAIL 이 나므로, 그런 화면이 생기면 예외 처리가 필요하다.
