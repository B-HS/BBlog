# 17 — bblog 데이터 계층 사용 계약 (B2)

- 작성일: 2026-12-16
- 출처: 구현 Workflow B2 의 반환값. 실제 파일과 다르면 실제 파일이 기준이다.

## 0. 공통 규칙 (모든 화면 묶음)

**서버 전용 모듈**

- 다음 파일은 `import 'server-only'` 로 표시돼 있다.
    - `lib/api/server-fetch.ts`, `lib/api/viewer-fetch.ts`, `lib/api/run-viewer-action.ts`
    - `lib/auth/session.ts`
    - `entities/{post,post-admin,category,tag,comment,message,tool,home}.ts`
- 클라이언트 컴포넌트가 이 파일을 import 하면 빌드가 실패한다.
- 타입만 필요하면 `*.schema.ts` 에서 `import type` 으로 가져온다. `import type { getHomeStats } from '@entities/home'` 처럼 함수 타입만 가져오는 것도 된다.

**공개 조회와 보는 사람 조회**

- 공개 조회: `entities/post.ts`, `category.ts`, `tag.ts`, `comment.ts`, `message.ts`, `tool.ts`, `home.ts`.
    - 쿠키를 싣지 않고 fetch 에 `revalidate 300` 과 캐시 태그를 단다.
    - ISR 페이지(`dynamic = 'error'`)에서 그대로 쓴다.
- 보는 사람 조회: `entities/post-admin.ts`, `lib/auth/session.ts`.
    - 요청 쿠키를 전달하고 `cache: 'no-store'` 로 보내므로 라우트가 동적이 된다.
    - ISR 트리 · 헤더 · 루트 레이아웃에서 부르지 않는다. `dynamic = 'error'` 페이지에서 부르면 빌드 오류가 난다.
- 세그먼트 설정 `export const revalidate = 300` 은 숫자 리터럴로 쓴다. Next 가 정적으로 분석하므로 상수를 import 하면 안 된다.
- fetch 쪽 값은 `lib/cache/revalidate.constant.ts` 의 `PUBLIC_REVALIDATE_SECONDS = 300` 이다.

**실패 처리**

- 서버 조회 함수는 2xx 가 아니면 `ApiError` 를 던진다(`lib/api/api-error.ts`, 필드 `code`, `status`).
- `*OrNull` 계열과 `getCommentList` 는 404 를 null 이나 `[]` 로 돌려준다.
- 응답이 스키마와 다르면 경로와 원인을 `console.error` 로 남기고 `ApiError('INTERNAL_ERROR', 500)` 를 던진다.
- `getSiteTools` 만 어떤 실패든 `[]` 를 돌려준다.

**오류 코드**

- `ApiFailureCode` 는 다음 중 하나다: `'VALIDATION_ERROR' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'INTERNAL_ERROR' | 'BLOG_POST_NOT_FOUND' | 'BLOG_COMMENT_NOT_FOUND' | 'BLOG_CATEGORY_NOT_FOUND' | 'BLOG_IMAGE_TOO_LARGE' | 'BLOG_IMAGE_INVALID_TYPE' | 'BLOG_POST_CONFLICT' | 'NETWORK'`.
- 검증 실패 배열은 `VALIDATION_ERROR` 가 된다.
- 모르는 코드나 본문 없는 오류는 상태 코드로 정한다: 400 `VALIDATION_ERROR`, 401 `UNAUTHORIZED`, 403 `FORBIDDEN`, 404 `NOT_FOUND`, 409 `BLOG_POST_CONFLICT`, 그 밖은 `INTERNAL_ERROR`.
- 네트워크 실패는 `NETWORK`(status 0)다.

**환경변수 · 날짜**

- 환경변수는 `NEXT_PUBLIC_API_URL` 하나뿐이다. 없으면 `https://hub.gumyo.net` 을 쓴다. 새 환경변수는 없다.
- 응답 날짜는 모두 ISO UTC(`...Z`) 문자열이다. 화면 날짜는 `publishedAt` 으로 그린다.

## 1. 타입 · 스키마 (모두 z.infer 유도, `import type` 으로 어디서나 사용)

**`lib/api/api-response.schema.ts`**

- 타입: `ApiErrorCode`, `ApiFailureCode`, `IsoDateString`, `Paginated<Item> = { data: Item[]; pagination: { page; limit; total; totalPages } }`.
- 값: `API_ERROR_CODES`, `entityIdSchema`, `countSchema`, `isoDateStringSchema`, `offsetIsoDateStringSchema`, `paginationSchema`, `createApiDataSchema(dataSchema)`, `createApiPageSchema(itemSchema)`, `apiErrorBodySchema`.

**`lib/api/action-result.type.ts`**

- `ActionResult<Data> = { ok: true; data: Data } | { ok: false; code: ApiFailureCode; status: number }`.

**`lib/auth/session.schema.ts`**

- `SessionUser = { id; name; email; image: string | null; role: string | null }`.
- `Session = { user: SessionUser } | null`.
- `sessionSchema`, `sessionUserSchema`.
- `parseSessionOrNull(value: unknown): Session` — 형식 오류면 null 을 돌려주고 로그를 남긴다.

**`entities/post.schema.ts`**

- `PostStatus` (`'draft' | 'scheduled' | 'published'`), `POST_STATUSES`.
- `PostTagRef`, `PostFlags`, `PostImageMeta`.
- `PostListItem` — `categoryId: number | null`, `commentCount`, `publishedAt: string | null`, `status`, `hasDraft`, `excerpt`, `readingMinutes` 포함.
- `PostListItemFull`, `PostDetail` (= `PostListItem` + `description` + `images`).
- `AdjacentPost` (`postId`, `title`, `categoryId`, `categoryName`, `publishedAt`).
- `PostDetailResponse` = `{ post, prev, next }`, `prev` 는 더 오래된 글.
- `FeedPost`.
- `PostListStatus` (`'all' | 'published' | 'scheduled' | 'draft' | 'hidden' | 'revising'`), `POST_LIST_STATUSES`.
- `PostListQuery` — `isNotice` · `isPublished` · `isHide` 는 `'true' | 'false'` 문자열, `tagIds` 는 `'3,7'` 문자열, `tagMatch` 는 `'any' | 'all'`.
- 위 타입마다 같은 이름의 `*Schema`, 그리고 봉투를 포함한 `postListApiSchema` · `postDetailApiSchema` · `postFeedApiSchema`.

**`entities/post-admin.schema.ts`**

- 타입: `PostContentInput`, `PostCreateRequest`, `PostMutationResult`, `PostUpdateRequest`, `PostDraft`, `PostEditorResponse` (= `{ post, draft, revision }`), `PostDraftSaveRequest`, `PostDraftSaveResponse` (= `{ postId, target: 'post' | 'draft', revision, savedAt }`), `PostDraftDiscardResponse`, `PostPublishRequest`, `PostPublishResponse`, `PostUnpublishRequest`, `PostUnpublishResponse`, `AdminPostCounts` (= `{ published, scheduled, draft, hidden, revising }`), `PostDeleteResult`.
- 추가 타입: `PostFlagsUpdateRequest = Partial<PostFlags> & { revision?: string }`.
- 각 타입의 `*Schema` 와 봉투 포함 `*ApiSchema`.
- `postContentInputSchema` 는 형식만 검사한다(길이 · 필수 규칙 없음). 2.1 의 느슨 · 엄격 폼 규칙은 B7 이 이 스키마를 extend 해서 만든다.

**`entities/category.schema.ts`**

- `CategoryItem = { categoryId; category; isHide: false; postCount }`.
- `CategoryCreateRequest`, `CategoryCreateResult` (`postCount` 없음).

**`entities/tag.schema.ts`**

- `TagItem = { tagId; tag; postCount }`, `TagCreateRequest`, `TagCreateResult` (`postCount` 없음).

**`entities/comment.schema.ts`**

- `CommentRecord` — 비밀 댓글을 볼 수 없는 사람에게는 `comment` 가 `''`.
- `CommentCreateRequest = { postId; comment; isHide }`, `CommentUpdateRequest = { comment?; isHide? }`.
- `CommentCreateResult = { commentId }`, `CommentMutationResult = { success: true }`, `AdminCommentHideResult`, `AdminCommentDeleteResult`.

**`entities/message.schema.ts`**

- `MessageImage` (`width` · `height` 는 `number | null`), `MessageRecord`.
- `MessagePage = { content; totalElements; totalPages; prev; next }`.
- `MessageCreateRequest = { body; imageIds: uuid[] }`, `MessageCreateResult = { id }`, `MessageDeleteResult`.
- `messageIdSchema` (uuid).

**`entities/image.schema.ts`**

- `ImageAsset`, `ImagePrepareResult`.

**`entities/tool.schema.ts`**

- `SITE_TOOL_ICONS` (4.2 의 20개), `SiteToolIcon`.
- `SiteTool = { id; slug; label; href; icon; sortOrder }`. `href` 는 https 만 통과하고, 모르는 아이콘 이름은 `'link'` 로 바뀐다.

**`entities/tool-icon.constant.ts`**

- `SITE_TOOL_ICON_COMPONENT: Record<SiteToolIcon, LucideIcon>` — `'link'` 는 `Link2Icon`.
- 쓰는 법: `const Icon = SITE_TOOL_ICON_COMPONENT[tool.icon]`.

**`HomeStats`**

- 별도 타입 파일이 없다. `Awaited<ReturnType<typeof getHomeStats>>` 로 유도하며 모양은 `{ postCount; logCount; topicCount }`.

**시안 이름에서 바뀐 것**

- `PostRecord` 는 `PostListItem` · `PostDetail` 로 나뉜다.
- `PostListRequest` 는 `PostListQuery` 가 됐다. 불리언 필드는 `'true' | 'false'` 문자열이다.
- `AdjacentPost.createdAt` 은 `publishedAt` 이 됐다.
- 시안 `home.mock` 의 `getAdminPostCounts` 결과 `{ draftCount, hiddenCount }` 는 `AdminPostCounts` `{ published, scheduled, draft, hidden, revising }` 로 바뀌었다.
- `HomeStats` 는 위처럼 `ReturnType` 으로 유도한다.

## 2. 캐시 태그 · 쿼리 키 · Provider

**`lib/cache/cache-tag.ts`**

- `CACHE_TAG = { POSTS: 'posts', POST: (id) => 'post:{id}', COMMENTS: (postId) => 'comments:{postId}', CATEGORIES: 'categories', TAGS: 'tags', LOGS: 'logs', TOOLS: 'tools' }`.

**`lib/query/query-key.ts`**

- `QUERY_KEY = { SESSION: ['session'], VIEWER: { ALL: ['viewer'], ADMIN_POST_COUNTS: [...], IMAGES: [...], COMMENTS: (postId) => [...] }, MESSAGE: { PAGE: (page) => [...] } }`.
- 보는 사람에 따라 달라지는 쿼리는 모두 `VIEWER` 아래에 두었다. 로그아웃 때 한 번에 지운다.

**`lib/query/query-provider.client.tsx`**

- `QueryProvider: FC<PropsWithChildren>` — `useState` 로 `QueryClient` 를 만들고 staleTime 은 60초다.
- B1 이 `lib/providers/app-providers.client.tsx` 안에서 이것으로 감싼다.

**`lib/constants.ts`** (B1 소유)

- 지금은 `OWNER_USER_ID` 하나만 있다. B1 은 이 파일에 `SITE_URL` 등을 더하고, 이 이름과 값은 그대로 둔다.

**`entities/message.constant.ts`**

- `MESSAGE_PAGE_SIZE = 10`.
- `MESSAGE_PAGE_PATH = '/api/blog/messages/user/{OWNER_USER_ID}'`.

## 3. 서버 조회 함수

**`entities/post.ts`** (공개)

- `getPostList(request?: Omit<PostListQuery, 'status' | 'isPublished' | 'isHide' | 'view'>): Promise<Paginated<PostListItem>>`
    - 항상 `view=summary` 로 보낸다. `keyword` 는 trim 하고 빈 값은 보내지 않는다.
    - 태그 `posts`.
- `getPostDetail(postId: number): Promise<PostDetailResponse | null>`
    - 글이 없거나, 비공개이거나, 예약이면 404 가 와서 null 을 돌려준다.
    - 태그 `posts`, `post:{id}`.
- `getPostFeed(limit?: number): Promise<FeedPost[]>` — 태그 `posts`.

**`entities/category.ts`**

- `getCategoryList(): Promise<CategoryItem[]>` — 태그 `categories`.

**`entities/tag.ts`**

- `getTagList(): Promise<TagItem[]>` — 태그 `tags`.

**`entities/comment.ts`**

- `getCommentList(postId: number): Promise<CommentRecord[]>`
    - 비밀 댓글은 마스킹돼 온다. 404 면 `[]`.
    - 태그 `comments:{postId}`.

**`entities/message.ts`**

- `getMessagePage(page: number): Promise<MessagePage>`
    - 주인의 로그만, 쪽 크기 10. 태그 `logs`.
    - 홈의 로그 5개는 `(await getMessagePage(1)).content.slice(0, 5)` 로 만든다. `/log` 1쪽과 같은 URL 이라 캐시를 함께 쓴다.

**`entities/tool.ts`**

- `getSiteTools(): Promise<SiteTool[]>` — 실패하면 `[]`. 태그 `tools`.

**`entities/home.ts`**

- `getHomeStats()` 는 다음을 돌려준다.
    - `postCount`: 공지 total + 일반 total.
    - `logCount`: 로그 `totalElements`.
    - `topicCount`: `postCount > 0` 인 카테고리 수.

**`entities/post-admin.ts`** (쿠키 전달, no-store, 동적 라우트 전용)

- `getAdminPostList(query: PostListQuery & { status: PostListStatus }): Promise<Paginated<PostListItem>>`
    - `view` 는 항상 summary 로 보낸다.
    - URL 값을 API 값으로 바꾸는 일(`public` 을 `published` 로, 값 없음을 `all` 로)은 B4 가 한다.
- `getPostEditorState(postId: number): Promise<PostEditorResponse | null>` — 404 면 null, 401 · 403 은 `ApiError`.
- `getAdminPostCounts(): Promise<AdminPostCounts>` — 계획에 없던 추가. `/article` 서버 렌더에서 쓸 수 있다.

**`lib/auth/session.ts`**

- `getServerSession(): Promise<Session>`
    - React `cache` 로 요청당 한 번만 부른다.
    - 쿠키가 없으면 요청하지 않고 null 을 돌려준다. 실패나 형식 오류도 null.
    - admin 판정은 `session?.user.role === 'admin'`.

## 4. 클라이언트 모듈 (모두 `'use client'`)

**`entities/session.client.ts`**

- `sessionQueryOptions()`
    - 키 `SESSION`, staleTime 5분, `refetchOnWindowFocus`.
    - data 는 `Session`(손님은 null). 오류면 `ApiError` 를 던지고 재시도한다.
- `useSession()` = `useQuery(sessionQueryOptions())`.
    - `data === undefined` 는 아직 불러오는 중이거나 오류라는 뜻이고, 자리 표시를 그린다.
    - `null` 은 손님이다.
- `signInWithGithub(callbackURL: string): Promise<void>`
    - 상대 경로나 같은 출처의 절대 주소를 받는다. 내부에서 같은 출처의 절대 주소로 바꿔 better-auth 에 넘긴다.
    - 다른 출처이거나 잘못된 값이면 사이트 루트로 보낸다.
    - 성공하면 better-auth 가 브라우저를 이동시킨다. 실패하면 `ApiError` 를 던진다.
- `signOutAndRefresh(queryClient: QueryClient, router: Pick<ReturnType<typeof useRouter>, 'refresh'>): Promise<void>`
    - 순서: signOut → `VIEWER` 아래 쿼리 제거 → `SESSION` 무효화 → `router.refresh()`.
    - 실패하면 `ApiError` 를 던진다.

**`entities/post.client.ts`**

- `adminPostCountsQueryOptions()` — data 는 `AdminPostCounts`.
- 호출부에서 `useQuery({ ...adminPostCountsQueryOptions(), enabled: isAdmin })` 로 쓴다.

**`entities/comment.client.ts`**

- `viewerCommentsQueryOptions(postId)` — 쿠키를 실어 같은 댓글 목록을 다시 받는다. 본인 댓글과 admin 이 보는 댓글은 원문이 온다.
- 호출부에서 `enabled: Boolean(session)` 을 더한다.

**`entities/message.client.ts`**

- `messagePageQueryOptions(page)` — data 는 `MessagePage`. 서버 `getMessagePage` 와 URL 과 쪽 크기가 같다.

**`entities/image.client.ts`**

- `imageListQueryOptions()` — data 는 `ImageAsset[]`(메시지에 붙지 않은 것만).
- `uploadBlogImage(file: File): Promise<ImageAsset>`
    - prepare(`POST /images/prepare`, 쿠키 포함) → 업로드 서버로 multipart 전송(`file`, `assetId`, `s3Key`, `uploadToken`, 쿠키 없음) → `GET /images` 에서 `assetId` 로 찾아 돌려준다.
    - 형식과 10MB 검사는 호출부가 한다. 실패하면 `ApiError` 를 던진다.
    - 성공 뒤 호출부가 `invalidateQueries({ queryKey: QUERY_KEY.VIEWER.IMAGES })` 를 부른다.
- `deleteBlogImage(id: string): Promise<void>`.

**`lib/api/client-fetch.ts`**

- `clientFetch(path, schema, { method?, body?, query? })`, `sendBrowserRequest(url, init)`.
- 화면에서 직접 쓰지 말고 위 팩토리를 쓴다.

## 5. Server Action

모두 `'use server'` 파일에 있고, 던지지 않으며 `Promise<ActionResult<T>>` 를 돌려준다.

**공통 동작**

- 인자 형식이 틀리면 b-hub 를 부르지 않고 `{ ok: false, code: 'VALIDATION_ERROR', status: 400 }` 를 돌려준다.
- 요청 쿠키를 b-hub 로 전달하고, 2xx 일 때만 `updateTag` 를 부른다.
- 409 는 `'BLOG_POST_CONFLICT'`, 네트워크 실패는 `'NETWORK'` 다.
- `updateTag` 가 불린 액션은 같은 응답에 현재 라우트의 새 서버 렌더가 실려 온다. 그래서 서버가 그린 목록 · 댓글 수가 바로 바뀐다.
- 클라이언트 쿼리(`VIEWER.*`, `MESSAGE.*`)는 호출부가 `invalidateQueries` 로 무효화한다.
- Next 는 한 클라이언트의 액션을 하나씩 차례로 보낸다. `Promise.all` 로 병렬이 되지 않는다.

**`entities/post.action.ts`**

- `createPostAction(input: PostCreateRequest)` → `PostMutationResult`.
    - `isPublished: true` 면 `posts` · `categories` · `tags` 를 무효화하고, 아니면(초안, 새 글의 첫 자동 저장) 무효화하지 않는다.
- `savePostDraftAction(postId: number, input: PostDraftSaveRequest)` → `PostDraftSaveResponse`. 무효화 없음.
- `publishPostAction(postId: number, input: PostPublishRequest)` → `PostPublishResponse`.
    - `publishedAt` 은 `+09:00` 오프셋 ISO 문자열이다. null 이거나 생략하면 지금 발행한다.
- `unpublishPostAction(postId: number, input: PostUnpublishRequest)` → `PostUnpublishResponse`.
- `discardPostDraftAction(postId: number)` → `PostDraftDiscardResponse`. 무효화 없음.
- `updatePostFlagsAction(postId: number, input: PostFlagsUpdateRequest)` → `PostMutationResult`.
    - `PUT /posts/:id` 로 `{ isNotice?, isHide?, isComment?, revision? }` 를 보낸다.
- `deletePostAction(postId: number)` → `PostDeleteResult`. `DELETE /admin/posts/:id`.
- 무효화
    - 발행 · 발행 취소 · 플래그: `posts`, `post:{id}`, `categories`, `tags`.
    - 삭제: 위 네 가지와 `comments:{id}`.

**`entities/comment.action.ts`**

- `createCommentAction(input: CommentCreateRequest)` → `CommentCreateResult`.
- `updateCommentAction(commentId: number, postId: number, input: CommentUpdateRequest)` → `CommentMutationResult`.
- `deleteCommentAction(commentId: number, postId: number)` → `CommentMutationResult`.
- `adminHideCommentAction(commentId: number, postId: number, isHide: boolean)` → `AdminCommentHideResult`.
- `adminDeleteCommentAction(commentId: number, postId: number)` → `AdminCommentDeleteResult`.
- 모두 `comments:{postId}` 와 `post:{postId}` 를 무효화한다.
- 대표 오류
    - 비로그인: `UNAUTHORIZED`.
    - 남의 댓글 · 없는 댓글: `BLOG_COMMENT_NOT_FOUND`.
    - 댓글이 닫힌 글: `FORBIDDEN`.
    - 공개가 아닌 글: `BLOG_POST_NOT_FOUND`.

**`entities/message.action.ts`**

- `createMessageAction(input: MessageCreateRequest)` → `MessageCreateResult`.
- `deleteMessageAction(messageId: string /* uuid */)` → `MessageDeleteResult`.
- 둘 다 `logs` 를 무효화한다.

**`entities/category.action.ts`**

- `createCategoryAction(category: string)` → `CategoryCreateResult`. `categories` 를 무효화한다.

**`entities/tag.action.ts`**

- `createTagAction(tag: string)` → `TagCreateResult`. `tags` 를 무효화한다.
- 카테고리 · 태그 생성 결과에는 `postCount` 가 없다. 에디터 선택지에 넣을 때 `postCount: 0` 을 붙인다.

## 6. 쓰는 예

**(a) ISR 상세: 존재 확인은 레이아웃에서**

```tsx
import { notFound } from 'next/navigation'
import { getPostDetail } from '@entities/post'
import { getCommentList } from '@entities/comment'

export const revalidate = 300
export const dynamic = 'error'
export const generateStaticParams = () => []

const Layout = async ({ children, params }: LayoutProps<'/article/[id]'>) => {
    const postId = Number((await params).id)
    if (!Number.isInteger(postId) || postId <= 0) notFound()
    if (!(await getPostDetail(postId))) notFound()
    return children
}
```

page.tsx 에서는 같은 조회를 다시 부른다. 같은 fetch 라 메모이즈되어 요청이 두 번 나가지 않는다.

```tsx
const [detail, comments] = await Promise.all([getPostDetail(postId), getCommentList(postId)])
if (!detail) notFound()
```

**(b) `/article` (동적)**

```tsx
const session = status ? await getServerSession() : null
const page = session?.user.role === 'admin' && status ? await getAdminPostList({ ...query, status }) : await getPostList(query)
```

**(c) 클라이언트 섬에서 세션 읽기**

```tsx
'use client'

const { data: session } = useSession()
const isAdmin = session?.user.role === 'admin'
const { data: counts } = useQuery({ ...adminPostCountsQueryOptions(), enabled: isAdmin })
const { data: viewerComments } = useQuery({ ...viewerCommentsQueryOptions(postId), enabled: Boolean(session) })
const comments = viewerComments ?? serverComments
```

**(d) 폼에서 액션 호출과 결과 처리**

```tsx
const queryClient = useQueryClient()

const handleSubmit = form.handleSubmit(async (values) => {
    const result = await createCommentAction({ postId, comment: values.comment, isHide: values.isHide })
    if (!result.ok) {
        toast.error(COMMENT_ERROR_MESSAGE[result.code] ?? COMMENT_ERROR_MESSAGE.DEFAULT)
        return
    }
    form.reset()
    await queryClient.invalidateQueries({ queryKey: QUERY_KEY.VIEWER.COMMENTS(postId) })
})
```

**(e) 에디터 자동 저장과 충돌**

```tsx
const result = await savePostDraftAction(postId, { ...values, revision })
if (result.ok) {
    setRevision(result.data.revision)
    return
}
if (result.code === 'BLOG_POST_CONFLICT') {
    showConflictAlert()
    return
}
```

- '덮어쓰기' 는 같은 요청에 `force: true` 를 더해 다시 보낸다.
- 새 글은 `createPostAction({ ...values })` 의 `result.data.postId` 와 `result.data.revision` 을 받은 뒤 `history.replaceState` 로 주소를 바꾼다.

**(f) 로그아웃**

```tsx
const queryClient = useQueryClient()
const router = useRouter()

const handleSignOut = async () => {
    try {
        await signOutAndRefresh(queryClient, router)
    } catch {
        toast.error(SIGN_OUT_FAILED)
    }
}
```

## 계획과 다르게 한 것

- 계획 6.2 는 `fetchPublic` · `fetchPublicOrNull` · `fetchAsViewer` · `ApiError` 를 `lib/api/server-fetch.ts` 한 파일에 두었다. 그러나 6.4 의 '`fetchPublic` 은 `cookies()` 를 import 하지 않는 별도 파일' 조건과 충돌하므로 나눴다. `fetchAsViewer` · `fetchAsViewerOrNull` · `requestAsViewer` 는 `lib/api/viewer-fetch.ts` 로 옮겼다. `ApiError` 는 클라이언트도 써야 하므로 `server-only` 가 아닌 `lib/api/api-error.ts` 로 옮겼다.
- 6.2 에 없는 lib 보조 파일을 더했다: `api-response.schema.ts`, `http-status.constant.ts`, `parse-api-response.ts`, `create-search-params.ts`, `create-request-init.ts`, `action-result.type.ts`, `run-viewer-action.ts`, `api-error.ts`, `viewer-fetch.ts`. 서버 · 클라이언트 · 액션이 함께 쓰는 봉투 해석과 오류 코드 해석을 한곳에 두기 위해서다. 다른 묶음의 소유 파일과 겹치지 않는다.
- 4.2 의 공통 타입(`IsoDateString`, `Paginated`, `ApiErrorCode`)은 `lib/api/api-response.schema.ts` 에, 세션 타입(`Session`, `SessionUser`)은 `lib/auth/session.schema.ts` 에 두었다. 계획은 `entities/*.schema.ts` 를 말했지만 `lib/auth/session.ts` 와 `lib/api/*` 가 이 스키마를 써야 한다. FSD 에서 lib(shared)는 entities 를 import 할 수 없다.
- B1 소유인 `lib/constants.ts` 를 `OWNER_USER_ID` 한 줄로 만들었다. 계획상 B2(로그 조회 · 액션)가 B1 보다 먼저 이 상수를 써야 했기 때문이다. B1 은 이 파일에 `SITE_URL` 등을 더하고 이 이름과 값은 그대로 두면 된다.
- `entities/post-admin.ts` 에 `getAdminPostCounts()`(쿠키 전달, no-store)를 더했다. 과제 지시가 '상태별 개수' 를 서버의 보는 사람 조회로 들었고, 시안의 `/article` 화면도 서버에서 개수를 읽는다. 6.4 의 함수는 하나도 바꾸지 않았다.
- `signOutAndRefresh()` 를 `signOutAndRefresh(queryClient, router)` 로 바꿨다. 훅이 아닌 함수는 QueryClient 와 router 에 닿을 수 없어서다. 이 함수는 VIEWER 아래 쿼리 제거, 세션 무효화, `router.refresh()` 를 한다.
- `signInWithGithub(callbackURL)` 은 상대 경로를 같은 출처의 절대 주소로 바꿔 better-auth 에 넘긴다. 다른 출처나 잘못된 값이면 사이트 루트로 보낸다. 옛 코드가 `window.location.origin` 같은 절대 주소를 넘겼기 때문이다. better-auth 는 상대 경로를 인증 서버(hub) 기준으로 풀 수 있다.
- `uploadBlogImage` 는 기존 3단계(prepare, 업로드 서버, 서버 쪽 complete) 뒤에 `GET /images` 를 한 번 더 불러 계약대로 `ImageAsset` 전체를 돌려준다. 업로드 서버는 `url` 만 돌려준다. 목록에서 찾지 못하면 `ApiError('NOT_FOUND')` 를 던진다.
- 글 스키마를 `post.schema.ts`(읽기 모델 · 목록 쿼리)와 `post-admin.schema.ts`(편집 · 쓰기 · admin)로 나눴다. 액션 인자 타입으로 `PostFlagsUpdateRequest` 를 더했다. 4.3 에서 '변경 없음' 인 엔드포인트(댓글 · 로그 · 카테고리 · 태그 · 이미지 · 글 삭제)의 결과 스키마는 `02-hub-blog-api.md` 3절에 적힌 응답 모양으로 만들었다.
- 스키마 파일에 봉투를 포함한 엔드포인트 스키마(`*ApiSchema`)를 함께 두었다. 4.2 의 이름(`PostDetailResponse` 등)은 data 수준 그대로 지켰다.
- `entities/message.constant.ts`: 시안의 `MESSAGE_HOME_SIZE` 는 루트에서 쓰는 곳이 없어 넣지 않았다. fixture 상수 2개는 계획대로 뺐다. 로그 경로 상수 `MESSAGE_PAGE_PATH` 를 더했다.
- `getAdminPostList` 는 인자의 `view` 와 상관없이 항상 `view=summary` 로 보낸다(반환 타입이 `PostListItem` 이므로). 공개 `getPostList` 는 허용한 필드만 골라 보낸다. `status` 같은 키가 섞여도 공개 캐시 키에 들어가지 않게 하려는 것이다.
- 계획에 기본값이 정해진 '추가 필드' 가 없어서 모든 스키마를 엄격하게 두었다. 예외는 계획 2.7 이 정한 것뿐이다: `SiteTool.icon` 의 모르는 이름은 `'link'`(Link2)로 바꾸고, `href` 는 https 만 통과시킨다.
- 세션 응답의 형식이 틀리면 null(로그아웃 상태)로 처리하고 로그를 남긴다. `getCommentList` 는 404(공개가 아닌 글)를 `[]` 로 돌려준다.
- `lib/api/client-fetch.ts` 는 컴포넌트 모듈이 아니므로 `'use client'` 를 뺐다. `lib/auth/auth-client.ts` 는 지금 상태(`createAuthClient()`, 같은 출처 `/api/auth` 재작성)가 계획과 맞아 고치지 않았다.
- 프로젝트 규칙은 2개 이상 파일 작업에 `docs/PROCESS.md` 체크리스트를 요구하지만, 이번 지시가 `docs/` 수정을 금지해 기록하지 않았다. 메인 세션이 기록해야 한다.

## 남은 문제

- Server Action 요청 본문은 기본 1MB 로 제한된다(`ND/01-app/02-guides/server-actions.md`). 계획의 본문 상한 `DESCRIPTION_MAX_LENGTH` 300,000자는 한글이면 약 900KB 이고, JSON 으로 감싸면 최대 길이 글의 저장 · 발행이 1MB 를 넘을 수 있다. B0 소유 `next.config.ts` 의 `experimental.serverActions.bodySizeLimit` 을 '2mb' 정도로 올리는 것을 메인 세션이 정해야 한다. 이 묶음은 설정 파일을 고치지 않았다.
- B9 OG 라우트: 세그먼트를 `revalidate = 3600` 으로 두어도, 그 안에서 부르는 `getPostDetail` 의 fetch 가 revalidate 300 이다. fetch.md 규칙상 라우트 재검증 주기가 300 으로 줄어든다. 계획 2.5 의 3600 은 실제로 적용되지 않는다. 의도대로라면 문제없지만 계획 문구와 다르다.
- 댓글 수정 · 삭제 · admin 관리 액션의 무효화 태그는 클라이언트가 넘긴 `postId` 로 만든다. b-hub 의 PATCH · DELETE 응답에 `postId` 가 없기 때문이다. 로그인한 사용자가 다른 글의 `comments:{id}` · `post:{id}` 를 무효화시킬 수 있다. 피해는 그 글의 재생성 한 번뿐이다. 막으려면 b-hub 가 응답에 `postId` 를 돌려줘야 한다.
- 스키마가 엄격하므로 새 bblog 는 새 b-hub(H1 ~ H3 반영본) 없이는 공개 화면이 500 이 된다. 계획 8절의 배포 순서(b-hub 먼저)와 같은 전제이며, Vercel 프리뷰도 b-hub 운영 반영 전에는 실패한다.
- Next 는 한 클라이언트의 Server Action 을 하나씩 차례로 보낸다. B7 의 자동 저장 · 즉시 저장 · 발행이 같은 대기열을 탄다. 저장 중에 발행을 누르면 저장이 끝난 뒤 발행이 나간다. 2.1 의 '저장은 한 번에 하나' 와 맞지만, 발행 요청에 쓸 revision 은 직전 저장 결과로 갱신해야 한다.
- 어떤 화면도 아직 이 함수들을 부르지 않는다. 그래서 목 API(B3)를 띄운 런타임 검증(쿠키 전달, `updateTag`, ISR 404 캐시, better-auth 리다이렉트, 업로드 3단계)은 화면 묶음이 끝난 뒤의 `qa:*` 단계에 남아 있다.
