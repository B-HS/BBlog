# 19 — bblog 셸 · 공용 위젯 사용 계약 (B1)

- 작성일: 2026-12-16
- 출처: 구현 Workflow B1 의 반환값. 실제 파일과 다르면 실제 파일이 기준이다.

아래 경로는 모두 루트(BB) 기준이고 alias 로 파일을 직접 import 한다. '시안과 바뀐 점' 표시가 없는 것은 시안 계약 그대로다(08 보고 '공용 트랙과 전역 수정' · '리뷰 지적 수정과 최종 통합', 10 보고).

## 1. 레이아웃 구조와 페이지가 지킬 규칙

**루트 레이아웃(app/layout.tsx)**

- html 요소: `lang='ko' data-scroll-behavior='smooth' data-palette='neutral' data-radius='micro' suppressHydrationWarning`, class 는 mono 글꼴 변수.
- body: `flex min-h-dvh flex-col`. 안의 순서는 AppProviders > SiteHeader > children 이다.
- AppProviders(lib/providers/app-providers.client.tsx) 의 중첩: ThemeProvider(class + data-theme, system) > QueryProvider(B2) > TooltipProvider(200ms) > children + VirtualScroll + GoToTop + Toaster. 페이지는 이것들을 다시 두지 않는다.
- 메타데이터는 최소값만 있다: `title { default: BLOG_NAME, template: '%s | Hyunseok Blog' }`, `description`. 실값은 B10 이 채운다.
- 분석 스크립트(GTM · GA · Vercel Analytics)는 Vercel 배포에서만 출력한다.

**(site) 레이아웃**

- `app/(site)/layout.tsx` 는 `<>{children}<GoToTopRail /></>` 이다. main 요소는 없다.
- (site) 의 모든 page · loading · 오류 분기 · 스켈레톤은 루트를 `SiteMain` 으로 감싼다.
    - `@lib/layout/site-main` 의 props 는 `ComponentProps<'main'>` 이고 className 은 안쪽 프레임에 붙는다.
    - `data-slot='site-main'` 은 고정이다. 페이지 식별은 `data-page` 로 한다.
- 홈만 `<><SiteMain>…</SiteMain><SiteFooter /></>` 순서다. 목록 · 상세 · 로그는 푸터와 GoToTopRail 을 다시 두지 않는다.
- (site) 밖(login, (editor))은 필요하면 GoToTopRail 을 직접 둔다(시안과 같다).

**선 규칙(08 의 6절 그대로)**

- SiteMain 이 마지막 1px 을 잘라 내므로 마지막 블록의 border-b 는 남겨도 된다.
- 열의 선을 화면 아래까지 이으려면 페이지 루트에서 열을 가진 띠까지 flex-1 을 잇는다.
- 마지막 행이 border-b 를 가진 목록은 `LineClipFrame`(`@lib/layout/line-clip-frame`, props `ComponentProps<'div'>`, data-slot 고정)으로 감싸고 안쪽 ul 에 `-mb-px` 를 준다. 시안의 R3-1 수정 방식이다.
- 트랙 상수 `@lib/layout/site-track.constant`
    - `SITE_TRACK`: RAIL 'w-36 md:w-rail', NAV_CELL, TEXT 'w-10 sm:w-20', ICON 'w-10 sm:w-11', LINK 'w-20'
    - `SITE_TRACK_SIZE`, `SITE_SPLIT`(MD_RAIL_GRID 255|1fr, XL_RAIL_CELL_GRID 487|1fr 등)
- 왼쪽 트랙 선은 '트랙 폭 - 1', 오른쪽 트랙 선은 'W - 트랙' 이다. gap-px 격자의 첫 열은 '트랙 - gutter' 다.
- 굵은 포인터 터치 영역은 `@lib/layout/touch-target.constant` 의 `COARSE_POINTER_TOUCH_TARGET` 이다. 그 요소에 relative 가 필요하다.

**헤더 선 x(실측, 시안 표와 같다)**

| 폭   | 왼쪽 선         | 오른쪽 선   | admin 만 있는 선 |
| ---- | --------------- | ----------- | ---------------- |
| 380  | 143 · 183 · 223 | 300 · 340   | 260              |
| 768  | 255 · 299 · 343 | 644 · 688   | 564              |
| 1280 | 255 · 487 · 719 | 1156 · 1200 | 1076             |
| 1440 | 255 · 487 · 719 | 1316 · 1360 | 1236             |
| 2560 | 255 · 487 · 719 | 2436 · 2480 | 2356             |

- 일반식: sm 이상 W-80 · W-124 · (admin) W-204, sm 미만 W-40 · W-80 · W-120.

**금지(계획 6.1)**

- 공개 라우트의 cookies() · headers()
- ISR 트리와 헤더의 useSearchParams
- cacheComponents
- 'use client' page
- 동적 공개 라우트의 loading.tsx
- getMockVariant · ?as · state · block prop 의 이식

## 2. 공용 위젯 (경로 · export · props)

**PageBar — `@widgets/page-bar/page-bar` 의 `PageBar`**

- props: `{ eyebrow: string; title?: string; titleTag?: 'h1'|'h2'; count?: ReactNode; countUnit?: string; endActions?: readonly [ReactNode, ReactNode?, ReactNode?]; endSlot?: ReactNode; className?: string; children?: ReactNode }`
- [신규] `endSlot`
    - 정적 endActions 칸 뒤(DOM 에서 오른쪽)에 그대로 붙는다.
    - 섬(클라이언트 컴포넌트)이 `PageBarEndCell` 로 칸을 직접 그린다.
    - endActions 와 endSlot 둘 중 하나라도 있으면 `div[data-slot=page-bar-end]` 가 생긴다. 섬이 null 을 그리면 폭 0 이라 선이 생기지 않는다.
- endActions 규칙은 그대로다.
    - 배열의 앞이 줄 끝이다: R80 TEXT, R124 ICON, R204 TEXT.
    - 넘기는 버튼에는 border-s · w-* · px 를 주지 않는다. `Button variant='ghost' size='bar-sm'|'bar-icon' className='text-muted-foreground hover:text-foreground'`, 문구는 `<span className='hidden sm:inline'>` + aria-label.

**PageBarEndCell — `@widgets/page-bar/page-bar-end-cell` [신규]**

- props: `{ position: 'last' | 'second-last' | 'third-last'; children: ReactNode }`
- 출력은 `div[data-slot=page-bar-end-cell][data-position]` + border-s + 트랙 폭이다(last TEXT, second-last ICON, third-last TEXT). PageBar 가 정적 칸에 쓰는 것과 같은 컴포넌트라 DOM 이 같다.
- 상수 `@widgets/page-bar/page-bar-end-cell.constant`: `PAGE_BAR_END_POSITIONS`, `PAGE_BAR_END_CELL_TRACK`, `type PageBarEndPosition`.
- 섬은 실제로 그리는 칸 수에 맞춰 position 을 고른다. 칸이 하나면 'last', 둘이면 왼쪽이 'second-last' 다. 그리는 순서는 왼쪽부터다.
- 예(상세 admin 칸, B5):

```tsx
'use client'
export const PostDetailAdminCells: FC<{ postId: number }> = ({ postId }) => {
    const { status } = useViewer()
    if (status !== 'admin') return null
    return (
        <>
            <PageBarEndCell position='second-last'>
                <PostAdminMenu postId={postId} />
            </PageBarEndCell>
            <PageBarEndCell position='last'>
                <Button asChild variant='ghost' size='bar-sm' className='text-muted-foreground hover:text-foreground'>
                    <Link href={`/edit/${postId}`} aria-label='글 수정'>
                        <PenLine aria-hidden='true' />
                        <span className='hidden sm:inline'>수정</span>
                    </Link>
                </Button>
            </PageBarEndCell>
        </>
    )
}
// 서버 페이지: <PageBar eyebrow='ARTICLE' endSlot={<PostDetailAdminCells postId={id} />}>…</PageBar>
```

**PageBarTrail — `@widgets/page-bar/page-bar-trail`**

- props: `{ items: readonly { label: string; href?: string }[]; back: { label: string; href: string } }` (그대로)

**SectionBar — `@widgets/section-bar/section-bar`**

- props: `{ title; titleId?; headingTag?: 'h2'|'h3'; eyebrow?; count?: ReactNode; countUnit?; action?: { href; label?; ariaLabel? }; end?: ReactNode; className? }` (그대로)
- 링크 칸은 80 이고 end 는 링크 칸 왼쪽에 붙는다.

**LinkRow · LinkRowList — `@widgets/link-row/link-row`, `@widgets/link-row/link-row-list`**

- LinkRow props: `{ href; title: ReactNode; description?; leading?; trailing?; isTitleMultiline?; isDescriptionMultiline?; isExternal?; isCurrent?; className? }`
- 시안 최신본이다. LinkRowList 가 LineClipFrame + `-mb-px` 로 마지막 아랫선을 자르고, LinkRow 에는 last:border-b-0 이 없다.

**PostCard 계열 — `@widgets/post-card/*`**

- PostCard props: `{ post: PostListItem; titleTag?: 'h2'|'h3'; className? }`. `PostListItem` 은 `@entities/post.schema` 다.
- [바뀜] 날짜는 `post.publishedAt ?? post.updatedAt` 이고 `<time dateTime={formatKstIso(...)}>` 로 그린다.
- 배지 규칙은 그대로다: 초안은 `!isPublished`, 숨김은 `isHide`, 공지는 NOTICE.
- PostCardMatrix props: `{ columns: PostCardMatrixColumns; label?; isBusy?; className?; children }`. LineClipFrame 판이고, `post-card-matrix.type` 에 타입이 있다.
- PostCardSkeleton props: `{ hasTags?; className? }`.

**PostHead — `@widgets/post-head/post-head`**

- post 타입:

```ts
;(Pick<PostDetail, 'title' | 'categoryId' | 'categoryName' | 'publishedAt' | 'isNotice' | 'isPublished' | 'isHide'>) &
    (Partial<Pick<PostDetail, 'updatedAt' | 'excerpt' | 'readingMinutes' | 'commentCount'>>)
```

- 나머지 props 는 그대로다: titleTag?, hasFactsColumn?, isExcerptShown?, isPreview?, commentCountValue?: ReactNode, className?
- [바뀜] createdAt 대신 publishedAt 을 쓴다. publishedAt 이 null 이면(초안) updatedAt 을 쓴다.
- [바뀜] '수정' 날짜는 updatedAt > publishedAt 이고 KST 날짜가 다를 때만 보인다(= max(publishedAt, updatedAt) 규칙).

**PostHeadFacts — `@widgets/post-head/post-head-facts`**

- post 타입: `Pick<PostDetail,'publishedAt'|'tags'> & Partial<Pick<PostDetail,'updatedAt'|'readingMinutes'|'commentCount'>>`
- props: isPreview?, className?
- WRITTEN · UPDATED 규칙은 PostHead 와 같다.

**그 밖의 공용 위젯**

- PostTagList(`@widgets/post-head/post-tag-list`): `{ tags: readonly PostTagRef[]; isPreview?; className? }`
- `formatUpdatedDate(publishedAt: string | null, updatedAt?: string)`
- PostProse(`@widgets/post-prose/post-prose`): `{ children; className? }`. 'sp-prose min-w-0' 이다.
- OwnerCard(`@widgets/owner/owner-card`): `{ className? }` [바뀜] stats · adminPostCounts prop 은 지웠다(쓰는 곳 0, 개수 모양 변경).
- RouteErrorPanel(`@widgets/state/route-error-panel`): `{ title?; description?; headingTag?; retryAction?: ReactNode; isHardHomeNavigation?; className? }`
- RetryButton(`@features/state/retry-button.client`): `{ onRetry?: () => void; label? }`. [바뀜] onRetry 가 없으면 transition 안에서 `router.refresh()` 를 부른다. error.tsx 는 `<RetryButton onRetry={reset} />` 처럼 넘긴다.
- CountText(`@features/state/count-text`): `{ value: number; unit?; className? }`
- 날짜(`@lib/format/date`): `formatDate(iso)` → 'YYYY.MM.DD', `formatDateTime(iso)` → 'YYYY.MM.DD HH:mm', [신규] `formatKstIso(iso)` → 'YYYY-MM-DDTHH:mm:ss+09:00'. 모두 KST 다.
- `<time>` 은 늘 `dateTime={formatKstIso(publishedAt)}` 로 쓴다.
- `@lib/format/link-host`: `formatLinkHost(href)`

**owner.constant — `@entities/owner.constant`**

- BLOG_NAME, BLOG_TAGLINE, BLOG_DESCRIPTION, BRAND_LABEL, OWNER_EMAIL
- INFORMATION_LINKS, EMAIL_LINK
- BLOG_OWNER: `avatarSrc` 는 최적화된 44px 2x URL 문자열이다.
- LOG_FIRST_ENTRY_AT, LOG_INFO_ICON
- LOG_PROFILE: `{ name, avatarSrc(최적화 40px 2x URL), bio, bioLang, infoItems }`
- [바뀜] TOOL_LINKS 삭제(푸터는 getSiteTools()), FIXTURE_IMAGE 삭제, LOG_PROFILE.bannerSrc 삭제.
- 배너는 B6 이 `lib/images/log-banner-strip.jpeg` 를 직접 정적 import 해서 `<picture>` 로 그린다.
- 타입 파일
    - `@entities/owner.type`: ExternalLinkItem, BlogOwner
    - `@entities/log-profile.type`: LogInfoItem, LogProfile (bannerSrc 없음)
    - `@entities/toc.type`: TocItem
    - `@entities/github-icon`: GithubIcon

## 3. 헤더 섬과 세션을 화면에서 쓰는 법

**헤더가 그리는 것**

- 서버 HTML(손님 · 사용자 · admin 공통)
    - 브랜드 + 내비(글 · 로그 링크, 활성 표시는 usePathname)
    - 테마 자리 표시: 같은 ICON 폭 + border-s, `aria-label='테마 불러오는 중'`, `data-theme-mode='loading'`
    - 계정 자리 표시: TEXT 폭 + border-s, aria-hidden
    - 그래서 JS 없이도 헤더 · 내비 링크가 HTML 에 있다.
- 클라이언트에서
    - 테마 버튼은 next/dynamic ssr:false 로 바뀐다.
    - 계정 셀은 세션 결과에 따라 LoginCell(손님 또는 조회 실패) 또는 ViewerMenu(사용자 · admin)가 된다.
    - admin 이면 글쓰기 셀이 테마 셀 왼쪽에 생긴다.
- 페이지는 헤더에 아무것도 넘기지 않는다.

**보는 사람 판정 — `useViewer()` (`@features/state/use-viewer.client`) [신규]**

- 반환값:

```ts
{ status: 'pending'; user: null } | { status: 'guest'; user: null } | { status: 'user' | 'admin'; user: SessionUser }
```

- B2 의 `sessionQueryOptions()` 를 쓰고 retry 1 이다.
- 세션 조회가 한 번이라도 실패하면 바로 'guest' 다. API 가 내려가도 자리 표시에 멈추지 않는다.
- 'pending' 은 첫 응답 전이다. 서버 HTML 과 하이드레이션 직후가 늘 pending 이다.
- 보는 사람에 따라 달라지는 모든 섬(댓글 폼, 상세 · 목록 페이지 바 admin 칸, 로그 작성 폼 · 삭제, 홈 빈 상태 '첫 글 쓰기')은 `useSession()` 대신 이 훅을 쓴다.
    - TanStack 은 같은 키의 옵션을 마지막 observer 값으로 덮어쓴다. 같은 훅을 써야 재시도 동작이 한결같다.
- pending 동안에는 결과와 같은 크기의 자리 표시를 그린다. 댓글 폼은 로그인 안내와 폼이 같은 최소 높이다.

댓글 폼 예(B5):

```tsx
'use client'
const viewer = useViewer()
if (viewer.status === 'pending') return <CommentFormPlaceholder />
if (viewer.status === 'guest') return <CommentSignInPrompt />
return <CommentForm user={viewer.user} />
// 원문 댓글: useQuery({ ...viewerCommentsQueryOptions(postId), enabled: viewer.status !== 'pending' && viewer.status !== 'guest' })
```

- admin 개수: `useQuery({ ...adminPostCountsQueryOptions(), enabled: viewer.status === 'admin' })`. 헤더 ViewerMenu 가 이미 같은 키로 불러오므로 캐시를 함께 쓴다.
- 서버에서 세션이 필요한 동적 라우트(`/article?status`, `/login`, `(editor)`)는 B2 의 `getServerSession()` 을 쓴다. ISR 트리 · 헤더 · 루트 레이아웃에서는 부르지 않는다.

**로그인 · 로그아웃**

- 헤더의 로그인 링크
    - 누르는 순간 `window.location` 으로 `/login?next=<pathname+search>` 를 만든다. 홈에서는 `/login` 이다.
    - `/login` 에서 누르면 아무 일도 없다.
    - B8 은 `next` 를 같은 사이트 상대 경로로만 받아 `signInWithGithub(next)` 에 넘긴다.
- ViewerMenu
    - admin 항목: 초안 · 예약 · 작업본 · 숨김 글 n편. 링크는 `/article?status=draft|scheduled|revising|hidden` 이다.
    - 현재 상태 체크는 메뉴를 열 때 `window.location` 에서 읽는다.
    - 로그아웃은 `signOutAndRefresh` 를 부른다. /write · /edit · /preview 에서는 `/` 로 replace 한다. 실패하면 toast 를 띄운다.

**테마**

- 테마 버튼은 `@features/site-header/theme-cycle.client` 의 `ThemeCycle` 이다(dynamic).
- 버튼(`theme-cycle-button.client`)과 자리 표시(`theme-cycle-placeholder`)는 같은 폭이다.
- `data-theme-mode` 값은 system | light | dark | loading 이다.

## 4. 마크다운 렌더러

**시그니처**

```ts
renderMarkdown(markdown: string, options?: { imageMeta?: readonly PostImageMeta[] }): { content: ReactNode; toc: TocItem[] }
```

- 경로는 `@features/markdown/render-markdown` 이다.
- 동기 함수라 서버 · 클라이언트 컴포넌트 어디서나 렌더 중에 부른다.
- 파이프라인 단계와 sanitize 스키마는 시안 그대로다. 본문 `#` 은 h2 로 내린다.

상세 예(B5):

```tsx
const detail = await getPostDetail(postId)
if (!detail) notFound()
const { content, toc } = renderMarkdown(detail.post.description, { imageMeta: detail.post.images })
// <article …><PostProse>{content}</PostProse><PostTagList tags={detail.post.tags} className='mt-10' /></article>
```

**이미지 규칙(계획 2.6)**

- 크기 결정
    - alt 크기 문법 `{width:N height:N class:'...'}` 의 값이 우선한다.
    - 한쪽만 있으면 imageMeta 의 비율로 나머지를 채운다.
    - 문법이 없으면 imageMeta 의 원본 크기를 쓴다.
    - URL 은 그대로 맞추고, 안 맞으면 decodeURI 한 값으로 맞춘다.
- 허용 호스트(isOptimizableImageSrc 참): 서버에서 `getImageProps` 를 불러 `<img>` 에 `srcset` · `sizes` · `width` · `height` 를 단다.
    - `sizes` 는 크기를 알면 `createBodyImageSizes(표시 폭)`, 모르면 `BODY_IMAGE_SIZES_UNKNOWN` 이다.
- 허용 밖 호스트(http, 다른 호스트, 쿼리 있음, 상대 경로): 최적화 없는 `<img loading decoding='async'>` 다.
- 불러오기가 실패하면 '이미지를 불러올 수 없습니다' 대체 표시로 바뀐다. 하이드레이션 전에 실패한 것도 잡는다.
- 이미지는 처음부터 보인다. opacity 게이트가 없고, 스켈레톤은 이미지 뒤 배경이다.
- 첫 이미지만 `loading='eager'` 이다. preload · fetchPriority 는 없다.
- 틀 · 캡션 · 클래스는 시안과 같다(figure 틀 w-fit, figcaption).
- 실측: 1440 에서 틀 크기가 시안과 같다(864x498 · 864x462 · 482x359 · 대체 864x135).
- 본문 이미지 주소는 절대 주소여야 최적화된다. 목 API fixture 가 `/fixtures/...` 상대 경로면 최적화 없이 그려지고, 루트 출처에는 파일이 없어 대체 표시가 된다.

## 5. 이미지 헬퍼(lib/image)

**허용 판정 — `isOptimizableImageSrc(src)`**

- 경로: `@lib/image/is-optimizable-image-src`
- next.config 의 remotePatterns 와 같은 규칙이다: https + `REMOTE_IMAGE_HOSTS`(blogimg.gumyo.net) + 쿼리 없음.
- 서버에서는 `IMAGE_DEV_ORIGIN`(프로토콜 · 호스트 · 포트 일치)도 허용한다.
- next/image 나 getImageProps 를 부르기 전에 반드시 이것으로 거른다. 개발 모드에서 허용 밖 호스트는 렌더 오류(throw)가 난다.

**본문 sizes — `createBodyImageSizes(displayWidth)`**

- 경로: `@lib/image/create-body-image-sizes`
- 상세 레이아웃(lg W-344, sm W-48, 기본 W-32) 기준이다.
- 예: 800 → `(min-width: 1144px) 800px, (min-width: 1024px) calc(100vw - 344px), (min-width: 848px) 800px, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)`
- 예: 480 → `(min-width: 512px) 480px, calc(100vw - 32px)`

**sizes · 크기 상수 — `@lib/image/image-sizes.constant`**

- `BODY_IMAGE_LAYOUT`, `BODY_IMAGE_SIZES_UNKNOWN`
- `LOG_THUMBNAIL_IMAGE_SIZES` = '(min-width: 1920px) 128px, (min-width: 640px) 96px, calc((100vw - 52px) / 4)'
- `LOG_BANNER_IMAGE_SIZES` = '100vw'
- `AVATAR_IMAGE_SIZE` = { OWNER_CARD: 44, LOG_PROFILE: 40 }

**정적 아바타 — `createAvatarImageSrc(image: StaticImageData, displaySize: number): string`**

- 경로: `@lib/image/create-avatar-image-src`
- getImageProps 의 `props.src`(2x 후보) 하나를 돌려준다. Radix AvatarImage 에 그대로 넣는다.
- 주인 · 로그 아바타는 이미 owner.constant 에 계산돼 있다.
- 방문자(GitHub) 아바타 `user.image` 는 최적화하지 않은 원본을 그대로 AvatarImage 에 넣는다.

**로그 썸네일 예(B6)**

```tsx
const thumbnail = isOptimizableImageSrc(image.url)
    ? getImageProps({ src: image.url, alt: '', fill: true, sizes: LOG_THUMBNAIL_IMAGE_SIZES }).props
    : { src: image.url, loading: 'lazy' as const, decoding: 'async' as const }
// <span className='relative block aspect-square'><img {...thumbnail} alt='' className='object-cover' /></span>
```

- fill 이면 props.style 이 position absolute 다.
- MediaImage(opacity 게이트)와 AvatarImage 는 본문 · 썸네일에 쓰지 않는다.

**배너(B6)**

- 정적 import 한 strip 을 `getImageProps({ src: strip, alt: '', sizes: LOG_BANNER_IMAGE_SIZES })` 로 `<picture><source media='(min-width: 768px)' srcSet sizes/>` 를 만든다.
- md 미만은 1x1 투명 data URI img 다.

## 6. 상수 · 기타

- `@lib/constants`
    - `OWNER_USER_ID`(B2 값 그대로)
    - `SITE_URL` = `process.env.SITE_URL ?? 'https://blog.gumyo.net'`. 끝 슬래시는 뗀다. 서버 전용으로 읽힌다.
    - `GA_MEASUREMENT_ID`, `GTM_CONTAINER_ID`
- 헤더 셀 상태 클래스: `@features/site-header/header-cell-state-class.constant` 의 `HEADER_CELL_STATE_CLASS` { ACTIVE, IDLE }
- mono 글꼴
    - next/font/local 이 JetBrains Mono latin 400 · 500 · 600 woff2 를 preload 한다(adjustFontFallback false).
    - globals.css 가 `:root { --sp-font-mono: var(--font-jetbrains-mono), ui-monospace, … }` 로 덮는다.
    - Pretendard 는 동적 서브셋 CSS 그대로다. 화면 코드는 `font-mono` 만 쓰면 된다.

## 계획과 다르게 한 것

- 분석 스크립트(GTM · GA · Vercel Analytics)는 `process.env.VERCEL === '1'` 일 때만 출력한다(app/layout.tsx). 로컬 dev · next start 에서 외부 요청과 /_vercel/insights 404 콘솔 오류가 생겨 시안 검사 도구의 '외부 요청 · 콘솔' 검사가 모든 루트 화면에서 실패하기 때문이다. 옛 레이아웃은 늘 출력했다. Vercel 의 시스템 환경변수 노출을 끄면 운영에서도 사라지니 배포 뒤 확인이 필요하다(problems). 위치는 문서 예대로 GTM 은 body 앞, GA 는 body 뒤다.
- 계획에 없던 훅 `useViewer`(features/state/use-viewer.client.ts)를 더했다. B2 의 sessionQueryOptions 에 retry 1 을 덮어쓰고, 한 번이라도 실패하면 바로 손님으로 본다. 과제의 '실패하면 손님으로, 끝없이 다시 시도하지 않게, 콘솔 오류가 쌓이지 않게' 를 지키려는 것이다. B2 문서의 'data === undefined 면 자리 표시' 를 실패 시에는 손님 표시로 바꿨다. 헤더 섬 3개가 모두 이 훅을 쓴다.
- 테마 자리 표시에 `disabled:opacity-100` 과 아이콘 `opacity-40`, `data-theme-mode='loading'` 을 더했다. 계획은 Button disabled 만 적었는데, 그러면 버튼 전체(border-s 선 포함)가 40% 로 흐려져 섬이 바뀔 때 선 색이 깜빡인다.
- 계정 자리 표시는 `span[aria-hidden][data-slot=site-header-account-placeholder]`(SITE_TRACK.TEXT + h-full shrink-0 border-s)로 새로 만들었다(features/site-header/account-cell-placeholder.tsx).
- ViewerMenu: admin 항목을 시안의 2개(초안 · 숨김)에서 계획 2.1 대로 4개(초안 · 예약 · 작업본 · 숨김 글)로 늘렸다. 아이콘은 FilePenLine · CalendarClock · FileDiff · EyeOff 다. 개수를 불러오는 동안에는 CountText 자리를 비운다.
- ViewerMenu: 현재 상태 체크는 useSearchParams 대신 메뉴를 여는 순간 window.location 에서 읽는다. 로그아웃은 ?as=guest 링크 대신 signOutAndRefresh 를 부르고, /write · /edit · /preview 에서는 '/' 로 replace 한다(시안은 /write · /edit 만 홈으로 보냈다). props 는 `{ user, isAdmin }` 이다.
- LoginCell: next 쿼리를 클릭 순간 window.location 으로 만들어 router.push 한다. 수정 키 클릭은 기본 동작(경로만 담은 next)에 맡긴다. /login 에서 누르면 이동하지 않는다. 시안은 현재 주소로 링크해 같은 효과였다.
- OwnerCard 의 stats · adminPostCounts prop 을 지웠다. 쓰는 곳이 0 이고 AdminPostCounts 모양도 바뀌었다(시안 견본이 '통합 단계에서 지울 후보' 로 적은 것).
- owner.constant: 계획대로 TOOL_LINKS · FIXTURE_IMAGE 를 지웠고, 이미지는 lib/images 정적 import + createAvatarImageSrc 결과 URL 이다. LOG_PROFILE.bannerSrc 와 LogProfile.bannerSrc 도 지웠다. 계획 2.6 이 로그 배너를 B6 의 strip 자산 + <picture> 로 정했기 때문이다. B6 은 log-profile.tsx 를 옮길 때 이 필드를 쓰지 않는다.
- 마크다운 이미지의 바뀐 점
-   - next/image 컴포넌트 대신 서버 쪽 getImageProps 결과(src · srcSet · sizes)를 작은 클라이언트 조각(MarkdownImage)의 <img> 에 넘긴다.
-   - opacity 게이트를 없앴다. 스켈레톤은 isolate 틀 안의 -z-10 배경이다.
-   - 대체 표시는 불러오기 실패 때만 나온다. 시안은 허용 밖 호스트도 대체 표시였다.
-   - 루트 상대 경로(/x.png)도 최적화 없는 img 로 그린다. 시안은 next/image 로 넘겼고, 루트에는 public 폴더가 없다.
-   - fetchPriority='high' 는 뺐다. 계획 2.6 이 eager 만 정했다.
-   - 크기 메타는 rehypeProcessImages({ imageMeta }) 가 sanitize 전에 width · height 속성으로 합친다. 컴포넌트 맵은 정적으로 둔다. 호출마다 컴포넌트를 새로 만들면 에디터 미리보기에서 이미지가 다시 마운트된다.
-   - features/markdown/is-renderable-image-src.ts 는 옮기지 않고 lib/image/is-optimizable-image-src.ts 로 바꿨다.
- PostHead 의 메타 줄을 항목 배열 + 구분자 방식으로 다시 짰다. 출력 DOM 순서는 시안과 같다. publishedAt 이 null 인 초안에서 날짜가 빠질 때 구분자가 앞에 남지 않게 하려는 것이다. 날짜는 publishedAt ?? updatedAt 이고, 수정 날짜는 updatedAt > publishedAt 이면서 KST 날짜가 다를 때만 보인다(계획 2.2). 시안은 같은 날짜인지만 봤다.
- PageBar 는 칸 마크업을 공용 PageBarEndCell 로 뽑아 정적 칸에도 같이 쓴다(DOM · 클래스 같음). 상수는 page-bar-end-cell.constant.ts 로 옮겼다.
- RetryButton 의 기본 재시도는 시안의 mock 쿼리 제거 대신 transition 안의 router.refresh() 다. useSearchParams 를 없앴다.
- 루트 metadata 는 title 템플릿과 description 만 두었다. 실값(metadataBase, OG, viewport 등)은 계획대로 B10 몫이다.
- 프로젝트 규칙의 docs/PROCESS.md 체크리스트와 docs 기록은 하지 않았다. 소유 파일 밖이라서다. 메인 세션이 기록해야 한다.

## 남은 문제

- B2(entities/session.client.ts): sessionQueryOptions 는 기본 retry 3 + refetchOnWindowFocus 다. useViewer 는 같은 키에 retry 1 을 준다. TanStack v5 는 observer 가 setOptions 할 때마다 query 옵션을 덮어쓰므로, 누군가 useSession() 을 직접 쓰면 재시도 횟수가 섞인다. 권장: B2 가 sessionQueryOptions 에 retry 1 을 넣거나, 화면 묶음이 모두 useViewer 를 쓴다. API 가 내려간 동안에는 창에 포커스가 돌아올 때마다 오류 2건(요청 + 재시도 1회)이 다시 난다.
- 에디터 미리보기(B7)처럼 클라이언트 컴포넌트에서 renderMarkdown 을 부르면 IMAGE_DEV_ORIGIN(서버 전용 환경변수)을 읽지 못한다. 로컬 검증 빌드에서만 목 API 이미지가 서버 HTML(최적화)과 클라이언트(원본 img)에서 달라 하이드레이션 속성 불일치 경고가 날 수 있다. 운영(blogimg.gumyo.net)은 영향이 없다. 해결안: B7 이 미리보기를 마운트 뒤에만 그리거나, B0 이 같은 값을 NEXT_PUBLIC_ 변수로도 노출한다(next.config · .env.example 소유자 결정).
- createBodyImageSizes · BODY_IMAGE_SIZES_UNKNOWN 은 상세 레이아웃(lg W-344, sm W-48, 기본 W-32) 기준이다. 본문 칸 폭이 다른 에디터 미리보기에서는 sizes 가 실제와 조금 다르다(약간 큰 후보를 받음). 미리보기용 공식이 필요하면 B11 에서 lib/image 를 조정한다.
- 크기를 모르는 허용 호스트 이미지(API 메타 없음, alt 크기 없음)는 srcset 의 w 서술자 때문에 고유 폭이 sizes 칸 폭에 묶인다. 칸보다 작은 원본은 원래 크기보다 조금 작게 보일 수 있다. 계획 2.6 이 정한 방식 그대로이고, image_assets 의 크기 NULL 비율(미확인)이 낮으면 드물다.
- 분석 스크립트를 VERCEL=1 에서만 출력하므로, Vercel 프로젝트 설정에서 'Automatically expose System Environment Variables' 가 꺼져 있으면 운영에서도 GA · GTM · Analytics 가 빠진다. 배포 뒤 페이지 소스에서 gtag 와 /_vercel/insights 를 확인해야 한다.
- 목 API(B3) fixture 본문이 이미지를 /fixtures/... 상대 경로로 두면 루트 출처에는 파일이 없어 대체 표시가 된다. B3 이 본문 이미지 주소를 http://localhost:4100/fixtures/... 절대 주소로 바꾸고, post.images 에 같은 문자열의 url 과 크기를 넣어야 최적화 · srcset 검사(qa:images)가 의미를 가진다.
- API 가 없으면 Next 가 /api/auth/* rewrite 대상에 연결하지 못해 서버 로그에 ECONNREFUSED 가 찍히고, 브라우저 콘솔에는 세션 500 이 페이지마다 2건 남는다. 촬영 도구의 '콘솔 오류' 검사는 목 API 를 띄워야 0 이 된다.
- B1 전의 빌드 라우트 표 기록이 없어 직접 비교하지는 못했다. 루트 레이아웃 · 헤더에 동적 API 가 없고 정적 자리 표시 라우트가 모두 ○ 로 남은 것으로 판단했다.
- 시안의 R3-1 작업(다른 에이전트, 미커밋)이 아직 진행 중이다. 작업을 끝낼 때까지 시안 소스가 내 복사 뒤로 바뀌지 않았음을 확인했지만, 그 뒤에 바뀌면 lib/layout/line-clip-frame.tsx, widgets/link-row/*, widgets/post-card/post-card-matrix.tsx 를 다시 대조해야 한다.
- 시안 촬영 도구가 mockup/screenshots/b1/ 에 스크린샷을 남겼다(gitignore 대상). 과제가 지정한 출력 경로다.
