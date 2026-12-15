# bblog 현재 화면 · 기능 전수 조사 (redesign-v2 / 01)

> 목적: Sharpening 재디자인에서 기능이 하나도 빠지지 않도록 현재 구현을 페이지별 · 기능별로 고정한다. 이 문서는 현황 기록이며 디자인 제안은 포함하지 않는다.
> 조사 기준: 브랜치 `style/sharpening` (= `vercel` 의 끝, 커밋 `f1bb162`, 2026-11-18). 설치된 Next 는 `node_modules/next/package.json:3` 기준 16.5.1.
> 표기: `파일:줄` 은 확인한 근거, `[추정]` 은 코드 읽기로 추론했으나 실행하지 않은 것, `[미확인]` 은 확인하지 못한 것. b-hub 쪽 근거는 `/Users/hyunseokbyun/development/b-hub` 의 `docs/domains/blog.md`, `dto/blog/*`, `route/blog/*`, `compose/blog.ts` 다.
> 참고 맥락: `docs/PROCESS.md` (작업 1~6 완료, 미결 BBLOG-3/4/6 과 revalidate 인가 강화), `docs/acknowledge/2026-07-10-hub-sync-decisions.md`, `docs/acknowledge/2026-09-06-bun-migration.md` 를 읽었다. 이 문서의 모든 주장은 현행 코드 기준이다.

---

## 0. 요약 (재디자인 전에 알아야 할 것)

| 구분                     | 내용                                                                                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 라우트 수                | 사용자 화면 7개 (`/`, `/article`, `/article/[id]`, `/log`, `/write`, `/edit/[id]`, `/login`) + `not-found` + API 2개 + `robots` · `sitemap`. `loading.tsx` · `error.tsx` 는 하나도 없다 (`git ls-files` 확인) |
| 레이아웃 그룹            | `(blog)`: 헤더 + `max-w-5xl` 본문. `(editor)`: 레이아웃에 헤더 없음, admin 게이트만. `/login` 은 그룹 밖                                                                                                      |
| 데이터 소스              | 전부 b-hub `/api/blog/*` 와 `/api/auth/*` (Next rewrites 로 프록시). bblog 자체 DB 없음                                                                                                                       |
| 화면에 안 쓰는 응답 필드 | `views`, `description`(목록에서 전문이 내려오는데 카드는 버림), `isComment`, 프로필의 `followersCount`/`followingCount`, 메시지의 `replyTo`/`retweetOf`/카운트                                                |
| 에디터에서 못 하는 것    | `isHide` · `isNotice` · `isComment` 설정 UI 없음, 글 삭제 없음, 초안 목록 없음, `/edit/[id]` 로 가는 링크 없음                                                                                                |
| 로그인                   | GitHub 소셜만. `/login` 페이지로 가는 링크는 코드 어디에도 없다 (`rg "/login"` 결과 없음). 비admin 로그인 사용자에게는 로그아웃 UI 가 없다                                                                    |
| 하드코딩                 | 이름 · 소개 · 링크 · 프로필 이미지 · 로그 페이지 소개문 · 위치 · 시작일이 코드 곳곳에 박혀 있다 (5절)                                                                                                         |
| 로컬 환경 한계           | `node_modules` 에 `scrollbar-toc` 가 설치돼 있지 않아 (`ls node_modules/scrollbar-toc` 실패, `bun.lock:620` 에는 있음) 목차 라이브러리 내부 동작은 확인하지 못했다                                            |

---

## 1. 라우트 일람

`.next/app-path-routes-manifest.json` (2026-12-09 빌드 산출물) 로 라우트 집합이 아래와 같음을 확인했다. `/_global-error`, `/_not-found` 는 Next 기본이다.

| URL                    | 파일                               | 렌더                                             | 접근                                     |
| ---------------------- | ---------------------------------- | ------------------------------------------------ | ---------------------------------------- |
| `/`                    | `app/(blog)/page.tsx`              | RSC (async), 별도 `revalidate` export 없음       | 누구나                                   |
| `/article`             | `app/(blog)/article/page.tsx`      | RSC, `searchParams` 사용 → 요청마다 렌더         | 누구나                                   |
| `/article/[id]`        | `app/(blog)/article/[id]/page.tsx` | RSC, `export const revalidate = 2592000` (`:12`) | 누구나 (미발행 · 숨김 글은 b-hub 가 404) |
| `/log`                 | `app/(blog)/log/page.tsx`          | RSC 껍데기 + client 컴포넌트                     | 누구나 (작성 폼 · 삭제는 admin)          |
| `/write`               | `app/(editor)/write/page.tsx`      | client (`'use client'`)                          | admin 만 (`(editor)/layout.tsx:8`)       |
| `/edit/[id]`           | `app/(editor)/edit/[id]/page.tsx`  | client                                           | admin 만                                 |
| `/login`               | `app/login/page.tsx`               | client                                           | 누구나                                   |
| not-found              | `app/not-found.tsx`                | RSC                                              | 전역 404                                 |
| `/api/revalidate`      | `app/api/revalidate/route.ts`      | POST                                             | 로그인 세션 필요 (admin 한정 아님)       |
| `/api/revalidate/path` | `app/api/revalidate/path/route.ts` | POST                                             | 로그인 세션 필요                         |
| `/robots.txt`          | `app/robots.ts`                    | 메타데이터 라우트                                | 공개                                     |
| `/sitemap.xml`         | `app/sitemap.ts`                   | 메타데이터 라우트                                | 공개                                     |

### 1.1 레이아웃 계층

| 계층       | 파일                           | 내용                                                                                                                                                                                                                                                                 |
| ---------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 루트       | `app/layout.tsx:30-46`         | `<html lang='ko' data-scroll-behavior='smooth' suppressHydrationWarning>`, GA · GTM, `ThemeProvider(attribute='class', defaultTheme='system', enableSystem, disableTransitionOnChange)`, `TanstackQueryProvider`, `VirtualScroll`, `Toaster`, `GoToTop`, `Analytics` |
| `(blog)`   | `app/(blog)/layout.tsx:4-11`   | `LayoutHeader` (`max-w-5xl mx-auto`) + `<main className='antialiased relative max-w-5xl mx-auto pb-10'>`                                                                                                                                                             |
| `(editor)` | `app/(editor)/layout.tsx:5-10` | 서버에서 `getServerSession()` 후 `role !== 'admin'` 이면 `notFound()`. 헤더 · 푸터 없음                                                                                                                                                                              |
| `/login`   | (루트 레이아웃만)              | 헤더 없음                                                                                                                                                                                                                                                            |

주의: `/log` 페이지가 자체 `<main>` 을 렌더하는데 (`app/(blog)/log/page.tsx:6`) `(blog)` 레이아웃도 `<main>` 이라 `<main>` 이 중첩된다. `/write` · `/edit` 도 각 페이지가 `<main className='flex h-dvh'>` 를 쓴다 (`write/page.tsx:38`).

---

## 2. 전역 요소

### 2.1 헤더 · 내비게이션 — `widgets/layout/header.tsx`

| 항목             | 내용                                                                                                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 위치 / 스타일    | `sticky top-0 z-50 h-12`, `backdrop-blur-xs bg-background/50`, `max-w-5xl` 안에서 좌우 정렬 (`:18`)                                                                                                                                         |
| 좌측             | 텍스트 로고 `Hyunseok` (`h1.font-extrabold.text-xl`, 하드코딩) → `/` (`:19-21`). 모든 페이지에서 `h1` 이 헤더 로고라 페이지 본문 `h1` 과 충돌 (예: `/article/[id]` 의 `PostHeader` 도 `h1`)                                                 |
| 우측 (왼쪽부터)  | `AuthenticatedNavs`(admin 만) → `ThemeChanger` → GitHub 아이콘 링크(`https://github.com/B-HS`, `dark:invert`) → `/log` (MessageCircleMore 아이콘, aria-label `로그 페이지`) → `/article` (Book 아이콘, aria-label `아티클 목록`) (`:22-37`) |
| 텍스트 라벨      | 없음. 전부 아이콘 전용 버튼 (aria-label 만 있음)                                                                                                                                                                                            |
| 홈/아티클 구분   | 현재 위치 표시(active) 없음                                                                                                                                                                                                                 |
| 반응형           | 별도 분기 없음. 폭이 좁아도 같은 한 줄 (`px-2 lg:px-1`)                                                                                                                                                                                     |
| 검색             | 헤더에 검색 없음. 검색은 `/article` 안에만 있다                                                                                                                                                                                             |
| 헤더가 없는 화면 | `/write`, `/edit/[id]`, `/login` (글쓰기 중에는 사이트로 돌아가는 링크가 없다)                                                                                                                                                              |

### 2.2 인증 내비 — `widgets/layout/auth-nav.tsx`

| 대상               | 보이는 것                                                                                    | 근거                                    |
| ------------------ | -------------------------------------------------------------------------------------------- | --------------------------------------- |
| 비로그인           | 아무것도 없음 (로그인 버튼 없음)                                                             | `:18` `user?.role === 'admin' && (...)` |
| 일반 로그인 사용자 | 아무것도 없음 (아바타 · 이름 · 로그아웃 없음)                                                | 위와 동일                               |
| admin              | 로그아웃 아이콘(`authClient.signOut()`, 리다이렉트 지정 없음) + 글쓰기 연필 아이콘(`/write`) | `:20-25`                                |

- 세션은 클라이언트에서 `useSession()` (`entities/auth.client.ts:20`) 으로 읽는다. 첫 렌더에서는 세션이 없으므로 admin 아이콘은 hydration 후 나중에 나타난다 (서버에서 세션을 헤더에 주입하지 않음).
- 결과: 일반 로그인 사용자 (댓글 작성자) 는 자기가 로그인 상태인지 UI 로 알 수 없고 로그아웃할 방법이 없다. (확인된 사실; 로그아웃은 `/api/auth/sign-out` 을 직접 호출해야 함 `[추정]`)

### 2.3 테마 전환 — `features/theme/theme-changer.tsx`, `lib/providers/theme-provider.tsx`

| 항목       | 내용                                                                                                                          |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 라이브러리 | `next-themes` `attribute='class'`, `defaultTheme='system'`, `enableSystem`, `disableTransitionOnChange` (`app/layout.tsx:36`) |
| 동작       | 단일 버튼. `resolvedTheme === 'dark'` 면 라이트로, 아니면 다크로 토글 (`:16`). `system` 선택지로 되돌아가는 UI 없음           |
| 아이콘     | 다크면 `Moon`, 아니면 `Sun`. aria-label `테마 변경 (현재: 다크모드/라이트모드)`                                               |
| 로딩       | `dynamic(..., { ssr: false })`, 로딩 중에는 회전하는 `Loader2` 버튼 (`:23-30`)                                                |
| 다크 변수  | `.dark` 클래스 + `@custom-variant dark (&:is(.dark *))` (`app/globals.css:5`)                                                 |
| 코드 블록  | 테마와 무관하게 항상 어두운 배경 (`code-block.tsx:33` `bg-neutral-800`, `globals.css:3` `stackoverflow-dark` 하이라이트 CSS)  |

### 2.4 GoToTop — `widgets/layout/go-to-top.tsx`

- `window.onscroll` 을 직접 대입해 `scrollY === 0` 여부만 추적 (`:12`). 다른 곳에서 `onscroll` 을 쓰면 덮어쓰이는 구조다. `useEffect` 에 deps 배열이 없어 매 렌더마다 재등록된다.
- 스크롤이 0 이 아니면 우하단 고정(`fixed bottom-9 right-9 z-50 size-9`) `secondary` 아이콘 버튼. 클릭 시 `scrollTo({top:0, behavior:'smooth'})`. aria-label 없음.
- 모든 페이지 (`/write` · `/edit` · `/login` 포함) 에 렌더된다 (루트 레이아웃).

### 2.5 VirtualScroll — `features/theme/virtual-scroll.tsx`

- 이유: `globals.css:300-308` 이 `scrollbar-width: none` + `::-webkit-scrollbar {display:none}` 로 기본 스크롤바를 지운다. 그 대신 이 컴포넌트가 가짜 스크롤 썸을 그린다.
- 동작: `scroll`/`resize` 시 `requestAnimationFrame` 으로 `thumbHeight`/`thumbTop` 계산 → 우측 `0.75`(3px) 폭 고정 막대. 스크롤 후 1초가 지나면 투명 (`opacity` 전환 200ms). 경로(`usePathname`) 변경 시 다시 계산.
- `dynamic(..., { ssr: false })`. 문서가 스크롤 불가능이면 렌더하지 않음. 드래그 · 클릭 상호작용은 없다 (표시 전용). `z-[60]`.

### 2.6 스크롤바 목차 — `widgets/layout/scrollbar-toc.tsx` (+ `globals.css:248-290`)

| 항목      | 내용                                                                                                                                                                                                                                                |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 쓰이는 곳 | `/article/[id]` 한 곳 (`page.tsx:83`)                                                                                                                                                                                                               |
| 동작      | 마운트 시 `document.querySelector('article')` 를 대상으로 `setScrollToc(article, { scrollOffset: -60, rightOffset: 10, exceptLevel: [1], className: 'cursor-pointer' })` 호출, 반환값을 cleanup 으로 사용 (`:9-19`). h1 은 제외, 나머지 헤딩이 대상 |
| 컨테이너  | `<aside role='complementary' aria-label='목차' class='peer fixed right-0 top-0 h-dvh w-[5dvw] z-10 hidden lg:block'>` (`:22`) → 데스크톱(lg 이상)만                                                                                                 |
| 시각 동작 | 평소엔 우측 가장자리에 점('·', `font-size:3rem`) 형태. `.peer` 나 `[data-bscroll-toc]` 에 hover 하면 `max-width:15dvh` 로 펼쳐지며 헤딩 텍스트 노출 (`globals.css:271-282`). `prefers-reduced-motion` 에서는 전환 제거                              |
| 모바일    | 목차 없음 (`hidden lg:block`)                                                                                                                                                                                                                       |
| 제약      | `toHTMLWithTOC` 가 `toc` 배열을 만들어 반환하지만 (`markdown.tsx:175`) 어디서도 쓰지 않는다. 목차는 DOM 헤딩을 라이브러리가 직접 읽는다. 라이브러리 내부는 `[미확인]` (미설치)                                                                      |
| 의존성    | `article` 이라는 DOM 태그에 묶여 있다. 에디터 미리보기도 `<article>` 을 쓰지만 `ScrollbarToc` 는 마운트하지 않는다                                                                                                                                  |

### 2.7 Toaster — `ui/sonner.tsx`

- `sonner` 래퍼, `next-themes` 의 `theme` 를 읽고, 기본 위치 · 지속 시간(sonner 기본). 아이콘은 lucide(`CircleCheck/Info/TriangleAlert/OctagonX/Loader2`). CSS 변수로 popover 색을 맞춤.
- 사용처 (토스트 문구 전수):

| 문구                                                                                                                 | 위치                                   |
| -------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `포스트가 생성되었습니다` / `포스트 생성에 실패했습니다`                                                             | `entities/post.client.ts:38, 42`       |
| `포스트가 수정되었습니다` / `포스트 수정에 실패했습니다`                                                             | `post.client.ts:72, 77`                |
| `댓글이 작성되었습니다` / `댓글 작성에 실패했습니다`                                                                 | `comment.client.ts:51, 55`             |
| `댓글이 수정되었습니다` / `댓글 수정에 실패했습니다`                                                                 | `comment.client.ts:72, 76`             |
| `댓글이 삭제되었습니다` / `댓글 삭제에 실패했습니다`                                                                 | `comment.client.ts:91, 95`             |
| `메시지가 생성되었습니다` / `메시지 생성에 실패했습니다`                                                             | `message.client.ts:31, 35`             |
| `메시지가 삭제되었습니다` / `메시지 삭제에 실패했습니다`                                                             | `message.client.ts:49, 53`             |
| `${file.name} 업로드 완료`                                                                                           | `post-images.tsx:21`                   |
| `이미지를 삭제했습니다` / `이미지 삭제에 실패했습니다`                                                               | `post-images.tsx:32-33`                |
| `이미지 마크다운이 복사되었습니다`                                                                                   | `post-images.tsx:40`                   |
| `이미지 파일만 업로드 가능합니다` / `N개의 이미지가 업로드되었습니다` / `이미지 업로드에 실패했습니다`               | `log-message-form.tsx:36, 50, 53`      |
| `이미지가 업로드되었습니다` / `이미지 파일만…` / `파일 크기는 10MB 이하여야 합니다` / `이미지 업로드에 실패했습니다` | `use-image-upload.ts:48, 55, 114, 117` |
| `Copied to clipboard` (2초)                                                                                          | `code-block.tsx:27`                    |

- 카테고리 · 태그 생성 성공/실패에는 토스트가 없다 (`category.client.ts`, `tag.client.ts`). 업로드 실패 (`post-images.tsx`) 는 `useUploadImage` 에 `onError` 가 없어 토스트도 없다.

### 2.8 분석 스크립트 · 루트 메타데이터

| 항목               | 내용                                                                                                              | 근거                |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- | ------------------- |
| Google Analytics   | `<GoogleAnalytics gaId='G-ZPL25Q1YDG' />` 하드코딩                                                                | `app/layout.tsx:33` |
| Google Tag Manager | `<GoogleTagManager gtmId='GTM-TNCMGPK8' />` 하드코딩. 둘 다 `<html>` 직계 자식 (`<body>` 밖)                      | `:34`               |
| Vercel Analytics   | `<Analytics />` body 끝                                                                                           | `:42`               |
| `metadataBase`     | `new URL(SITE_URL \|\| 'https://blog.gumyo.net')`                                                                 | `:13`               |
| title              | default `SITE_NAME \|\| 'Hyunseok Blog'`, template `%s \| …`                                                      | `:14-17`            |
| description        | `Frontend Engineer Blog - Next.js, React, TypeScript` (하드코딩, 영어)                                            | `:18`               |
| openGraph          | `type:'website'`, `locale:'ko_KR'`, `siteName` (이미지 없음)                                                      | `:19-23`            |
| robots 메타        | `index:true, follow:true`                                                                                         | `:24-27`            |
| 폰트               | `next/font` 미사용. `--font-sans` 는 시스템 폰트 스택 (`globals.css:38`). 웹폰트 로딩 없음                        |                     |
| favicon            | `app/favicon.ico` 한 개. `public/` 디렉터리는 존재하지 않는다 (`git ls-files public` 0건)                         |                     |
| 페이지별 metadata  | `/` 없음(루트 기본값), `/article` 있음, `/article/[id]` 있음, `/log` 없음, `/login` 없음, `/write` · `/edit` 없음 |                     |

### 2.9 sitemap · robots

| 파일             | 내용                                                                                                                                                                                                                                                                             | 근거              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `app/robots.ts`  | `User-Agent: *` 전체 허용 + sitemap URL. `/write` · `/edit` · `/login` · `/api` 에 대한 disallow 없음                                                                                                                                                                            | `robots.ts:5-11`  |
| `app/sitemap.ts` | 홈(priority 1, daily) + 글 상세 (priority 0.8, weekly, `lastModified: updatedAt`, `images: [썸네일 URL]`)                                                                                                                                                                        | `sitemap.ts:8-24` |
| 한계             | 글 목록은 `getAllPosts()` = `limit=100` 한 번 (`entities/post.ts:33`). 100 개를 넘으면 잘린다. `/article`, `/log` URL 은 sitemap 에 없다                                                                                                                                         |                   |
| 썸네일 URL       | `${process.env.NEXT_PUBLIC_API_URL}/api/blog/posts/${postId}/thumbnail` — 환경변수 폴백이 없어 미설정 시 `undefined/api/...` 문자열이 된다 (`sitemap.ts:13`, `article/[id]/page.tsx:20`). 다른 파일 (`lib/api/client.ts:4`) 은 `https://hub.gumyo.net` 폴백이 있어 일관성이 없다 |                   |

---

## 3. 페이지별 현황

### 3.1 `/` 홈 — `app/(blog)/page.tsx`

| 항목             | 내용                                                                                                                 |
| ---------------- | -------------------------------------------------------------------------------------------------------------------- |
| 목적             | 링크 모음 + 공지 + 최근 글                                                                                           |
| 렌더             | async RSC. `Promise.all([getPostList({limit:3, offset:0, isNotice:true}), getPostList({limit:6, offset:0})])` (`:8`) |
| generateMetadata | 없음 (루트 메타 상속)                                                                                                |
| 캐시             | `getPostList` 는 `revalidate: 60`, tag `mainPostLists` (`entities/post.ts:61-64`)                                    |

화면 구성 (위 → 아래, 전부 `px-2 lg:px-0 flex flex-col gap-7 py-7`):

| #   | 섹션            | 컴포넌트                                       | 내용                                                                                                                                                                      |
| --- | --------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Informations    | `features/common/link-group.tsx`               | `h2 Informations` + 아이콘 버튼 3개 (깃허브 · 이력서 · 포트폴리오). 라벨은 Tooltip 으로만 노출 (`size-10` 아이콘 버튼 `icon-lg`). 링크는 `next/link` 외부 URL, 새 탭 아님 |
| 2   | Tools           | 동일                                           | `h2 Tools` + 아이콘 버튼 7개 (스토리지 · 개인 메일함 · 핫딜 모음 · CalDAV 캘린더 · 로또 번호 확인기 · 뱃지 생성기 · 일본어 이력서/경력기술서 생성기)                      |
| 3   | Notice          | `widgets/post/post-list.tsx` → `post-card.tsx` | `h2 Notice` + 공지 글 최대 3개 카드. 공지가 0개여도 제목만 남고 안내문 없음                                                                                               |
| 4   | Recent Articles | 동일                                           | `h2 Recent Articles` + 최신 6개 카드 (`isNotice=false` 조건 포함). "더 보기" · `/article` 로 가는 링크가 이 섹션에 없다 (헤더 아이콘으로만 이동)                          |

- 히어로 · 소개 · 프로필 · 통계 영역 없음. 사이트 소개 문구는 홈에 존재하지 않는다 (소개는 글 상세 하단 `UserCard` 에만 있음).
- 링크 데이터는 `lib/constants.ts:58-113` 의 하드코딩 배열.
- 보는 사람 차이: 없음 (서버 fetch 에 쿠키가 실려 admin 이어도 `isPublished=true`/`isHide=false` 기본값이 고정이라 같은 목록). 아래 `3.2` 의 약점 참고.
- 상태: 로딩 UI 없음(서버 렌더 대기), 빈 결과 UI 없음, 오류 시 Next 기본 오류 화면 (`error.tsx` 없음).
- 반응형: 카드 격자 `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3` (`post-list.tsx:12`). 링크 그룹은 `flex-wrap`.

### 3.2 `/article` 글 목록 — `app/(blog)/article/page.tsx`

| 항목             | 내용                                                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 목적             | 글 목록 + 카테고리 필터 + 제목 검색 + 페이지네이션                                                                                                         |
| 렌더             | async RSC, `searchParams: Promise<GetPostListParams>` 로 쿼리스트링을 그대로 받는다 (`:13`)                                                                |
| 병렬 fetch       | `getCategoryList()`, `getTagList()`, `searchParams` 를 `Promise.all` 로 받고 (`:31`), 이어서 `getPostList({...params, limit: params.limit ?? 12})` (`:32`) |
| generateMetadata | `Articles - {카테고리명 & 태그명 & 키워드}` 또는 `Articles - All`. 카테고리 · 태그 목록을 다시 fetch (`:18-28`)                                            |
| 캐시             | 카테고리/태그: `revalidate: 2592000`(30일) + 각 tag. 목록: `revalidate: 60`                                                                                |

화면 구성:

| #   | 섹션         | 컴포넌트                                | 내용                                                                                                                                                                                                                                              |
| --- | ------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 제목         | `app/(blog)/article/page.tsx:36-52, 56` | 필터 없으면 `Articles`. 필터가 있으면 `카테고리 & 태그 & 키워드` + `X 검색조건 초기화` 링크 (→ `/article`). `getArticleListTitle` 이 `async` 함수인데 JSX 에서 `await` 없이 호출 (`:56`) — Promise 를 child 로 렌더                               |
| 2   | 필터 줄      | `widgets/post/article-filter.tsx`       | 좌: 카테고리 `Badge` 칩 (선택하면 `default` 변형, 다시 누르면 해제, `overflow-x-auto min-w-fit`). 우: 검색 input (`SearchIcon` + aria-label `게시글 검색`) + `검색` 버튼 (Enter 도 가능). 둘 다 `router.push('/article?...')` 로 `offset` 을 지움 |
| 3   | 글 카드 격자 | `post-list.tsx`                         | 3.1 과 동일 격자                                                                                                                                                                                                                                  |
| 4   | 페이지네이션 | `widgets/post/article-paginator.tsx`    | 이전 / 1 / (현재±1) / 마지막 / 다음. 생략 부호(…) 없이 숫자만 건너뛴다 (`:44-60`). 총 1 페이지 이하면 렌더하지 않음. 페이지 크기 `12` 가 `page.tsx:16` 과 `article-paginator.tsx:19` 에 각각 하드코딩                                             |

데이터 (entities → b-hub):

| 호출              | 엔드포인트 · 파라미터                                                                                  | 비고                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `getPostList`     | `GET /api/blog/posts?page&limit&keyword&categoryId&tagId&isPublished=true&isHide=false&isNotice=false` | 페이지 번호는 `offset/limit` 로 환산 (`post.ts:50`). `keyword` 는 b-hub 에서 `title LIKE %kw%` 만 (`compose/blog.ts:43`) |
| `getCategoryList` | `GET /api/blog/categories`                                                                             | b-hub 가 `isHide=false` 만 반환 (`compose/blog.ts:516`)                                                                  |
| `getTagList`      | `GET /api/blog/tags`                                                                                   | 필터 UI 에서는 태그 목록이 쓰이지 않고 제목 계산에만 쓰임                                                                |

쓰는 / 안 쓰는 응답 필드 (`PostDetail`, `entities/post.ts:5-19`):

| 필드                                                                           | 목록 카드 | 비고                                                                      |
| ------------------------------------------------------------------------------ | --------- | ------------------------------------------------------------------------- |
| `postId`, `title`, `categoryName`, `tags[]`, `updatedAt`, `isNotice`, `isHide` | 사용      | 날짜는 `createdAt` 이 아니라 `updatedAt` 을 보여준다 (`post-card.tsx:31`) |
| `description`                                                                  | 미사용    | 목록 응답에 글 본문 전체가 실려 오지만 카드는 발췌를 만들지 않는다        |
| `createdAt`, `views`, `isPublished`, `isComment`, `categoryId`                 | 미사용    |                                                                           |

보는 사람 차이:

- 모든 사용자에게 같은 목록. 서버 fetch 는 쿠키를 전달하지만 (`lib/api/client.ts:29-36`) 요청 파라미터가 `isPublished=true&isHide=false` 로 고정이라 admin 도 초안 · 숨김 글을 보지 못한다. `[추정]` 쿼리스트링의 값이 `GetPostListParams` 에 그대로 spread 되므로 admin 이 `/article?isPublished=false` 를 직접 입력하면 초안을 볼 수 있다 (`page.tsx:32`, `post.ts:46-48`) — 링크는 없다.
- `isNotice=false` 가 기본값이라 공지 글은 `/article` 에도, 홈의 Recent Articles 에도 나오지 않는다. 공지는 홈의 Notice 3개에서만 보인다 (`post.ts:48, 59`). 공지가 4개 이상이면 4번째부터는 어디서도 목록으로 볼 수 없다 `[추정: b-hub 정렬 created_at desc, limit 3]`.
- 카드의 `isHide` 스타일(`opacity-25`, `[Deleted] ` 접두, `post-card.tsx:20, 37`)은 목록이 항상 `isHide=false` 로 요청하므로 실제로는 보이지 않는 코드다.

상호작용:

| 동작                     | 결과                                                                                                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 카테고리 칩 클릭         | 같은 카테고리 재클릭 시 해제, 다른 카테고리는 교체 (단일 선택)                                                                                                     |
| 검색어 Enter / 검색 버튼 | `keyword` 갱신, 빈 문자열이면 제거                                                                                                                                 |
| 카드 클릭                | `/article/{id}` (`prefetch={false}`)                                                                                                                               |
| 카드 안의 태그 클릭      | `e.preventDefault()` 후 `router.push('/article?tagId=N')` (`post-tag-list.tsx:22-25`). 카드 전체가 `<Link>` 인데 안에 클릭 가능한 `span` 이 있음 (중첩 인터랙티브) |
| 페이지 번호              | `offset` 쿼리 갱신 후 `router.push`                                                                                                                                |

- 다중 태그 선택 · 태그 칩 필터 UI 없음. `tagId` 는 카드나 상세의 태그를 눌러야만 설정되고 필터 줄에는 표시되지 않는다 (제목 줄에 이름으로만 표시).
- 정렬 옵션 없음 (b-hub 가 `created_at desc, postId desc` 고정 `[docs/domains/blog.md 핵심 흐름]`).
- 상태: 로딩 UI 없음 (RSC 네비게이션 중 이전 화면 유지), 빈 결과 시 메시지 없이 빈 영역, 오류 시 Next 기본 오류.
- 반응형: 필터 줄은 `flex justify-between` 한 줄이라 좁은 폭에서는 칩 영역이 `min-w-fit` 이라 가로로 밀린다 `[추정]`. 격자는 1 → 2 → 3 열.
- `[추정]` URL 쿼리 값은 문자열인데 타입은 `number`/`boolean` 으로 선언돼 있다. `limit` 을 쿼리로 주면 페이지 계산이 `DEFAULT_LIMIT` 와 어긋난다 (`page.tsx:33-34`).

### 3.3 `/article/[id]` 글 상세 — `app/(blog)/article/[id]/page.tsx`

| 항목     | 내용                                                                                                                              |
| -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 목적     | 글 읽기 + 태그 이동 + 저자 카드 + 댓글                                                                                            |
| 렌더     | async RSC, `export const revalidate = 2592000` (`:12`). `getPost(id)` 를 `generateMetadata` 와 페이지 본문에서 각각 호출          |
| 데이터   | `GET /api/blog/posts/{id}` (`entities/post.ts:69-75`), fetch 옵션 `revalidate: 2592000`, tag `mainPostLists`. 없으면 `notFound()` |
| 마크다운 | `toHTMLWithTOC(post.description)` 를 서버에서 실행해 React 노드로 변환 (`:70`)                                                    |

generateMetadata (`:14-62`):

| 항목                       | 값                                                                                                                                            |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| title                      | 글 제목                                                                                                                                       |
| description                | `description` 앞 250자에서 HTML 태그 정규식 제거. 마크다운 문법 기호(`#`, `**`, 이미지 마크다운 등)는 그대로 남는다                           |
| keywords                   | 태그 이름 콤마 연결                                                                                                                           |
| openGraph / twitter 이미지 | `${NEXT_PUBLIC_API_URL}/api/blog/posts/{id}/thumbnail` (b-hub 가 1200×630 PNG 생성, `Cache-Control: public, max-age=2592000, immutable`)      |
| authors                    | `[{name: AUTHOR \|\| 'Author Name', url: SITE_URL \|\| 'https://gumyo.net'}]`                                                                 |
| 기타                       | `twitter.creatorId` 에 `params.id`(글 ID) 를 넣는다 (의미상 오류), `publisher`/`creator`/`generator` 전부 `AUTHOR \|\| SITE_NAME`, `category` |
| 누락                       | `openGraph.type: 'article'`, `publishedTime`, canonical, JSON-LD 없음                                                                         |

화면 구성 (`<article>` 안, `:73-82`):

| #   | 섹션          | 컴포넌트                              | 내용                                                                                                                                                                                                     |
| --- | ------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 헤더          | `widgets/post/post-header.tsx`        | `backdrop-blur-sm bg-background/80` 고정되지 않은(sticky 아님) 바. 카테고리 `Badge`(outline) + `h1` 제목(`line-clamp-2`) + 캘린더 아이콘 + `YYYY.MM.DD` (**`createdAt`** 사용 — 목록 카드는 `updatedAt`) |
| 2   | 본문          | `div.prose.p-3.5`                     | 마크다운 렌더 결과. `.prose` 는 `@tailwindcss/typography` 가 아닌 `globals.css:167-246` 의 자체 정의                                                                                                     |
| 3   | 태그          | `post-tag-list.tsx`                   | 태그 칩들 (`outline` 버튼 스타일), 클릭 시 `/article?tagId=N`                                                                                                                                            |
| 4   | 구분선        | `hr`                                  |                                                                                                                                                                                                          |
| 5   | 저자 카드     | `features/common/user-card.tsx`       | 아바타 + 이름 + (인증 체크 아이콘) + `@이름` + 이메일 + 소개 한 줄(`BLOG_DESCRIPTION`) + 정보 링크 3개 (깃허브 · 이력서 · 포트폴리오, `target=_blank`, `rel` 없음)                                       |
| 6   | 댓글          | `widgets/comment/comment-section.tsx` | 3.3.1 에서 상세                                                                                                                                                                                          |
| 7   | 스크롤바 목차 | `scrollbar-toc.tsx`                   | lg 이상 우측 가장자리                                                                                                                                                                                    |

- 이전/다음 글 · 관련 글 · 읽기 시간 · 조회수 · 공유 · 수정/삭제 버튼 · 시리즈 · 글 내 목차 블록 없음.
- 헤더 `PostHeader` 에서 `isNotice` 표시 없음, 태그는 헤더가 아니라 본문 아래에 위치.
- 조회수: b-hub 는 `getById` 호출마다 `views +1` (`docs/domains/blog.md` 주의사항). 그러나 `getPost` 가 30일 캐시이므로 실제 증가는 캐시 미스 때만이다 `[추정]` (서버 fetch 헤더에 `Cookie` 를 넣어 캐시가 쿠키별로 갈릴 수 있는지는 `[미확인]`, Next 캐시 키 동작 미검증). 화면에는 조회수를 표시하지 않는다.
- 보는 사람 차이: 본문은 모두 동일. admin 에게 보이는 별도 버튼 없음 (수정 링크 없음). 댓글 영역은 로그인 상태에 따라 달라진다 (3.3.1).
- 에러: 존재하지 않거나 비공개 글은 `notFound()` → 전역 `not-found.tsx`.
- 반응형: 목차는 lg 이상. `PostHeader` 는 모바일에서 날짜가 별도 줄(`w-full sm:w-fit justify-end`). 본문은 `max-w-5xl` 한 컬럼.
- `generateMetadata` 안에서 `notFound()` 호출 (`:18`).

#### 3.3.1 댓글 영역 (`widgets/comment/*`)

| 항목                         | 내용                                                                                                                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 로딩 시점                    | `IntersectionObserver` (threshold 0.1) 로 섹션이 보이면 `enabled=true` 로 클라이언트 fetch (`comment-section.tsx:14-33`). SSR 에는 댓글이 없다                                                 |
| 헤더                         | 말풍선 아이콘 + `댓글 (N)` (`isLoading` 중에는 숫자 없음)                                                                                                                                      |
| 폼 (비로그인)                | `댓글을 작성하려면 로그인이 필요합니다.` + `GitHub 로그인` 버튼 (`authClient.signIn.social({provider:'github', callbackURL: window.location.href})`)                                           |
| 폼 (로그인)                  | `Textarea`(placeholder `댓글을 입력하세요`, `min-h-20`) + `비밀글` 체크박스 + `댓글 작성` 버튼(`작성 중...`). 빈 문자열이면 버튼 비활성                                                        |
| 목록                         | `CommentItem` 반복. 빈 경우 `댓글이 없습니다.`, 로딩 중 `댓글을 불러오는 중...`                                                                                                                |
| 항목                         | 아바타(`userImage`, 폴백 이니셜) + 이름 + 상대시간 (`dayjs.fromNow()`, 한국어) + 본문(`whitespace-pre-wrap`). 비밀글 본문이 비어 오면 `비밀글입니다.` (회색)                                   |
| 수정/삭제                    | 작성자 본인(`session.user.id === comment.userId`)에게만 연필 · 휴지통 아이콘. 수정은 인라인 `Textarea` + 비밀글 체크 + `취소`/`수정` 버튼. 삭제는 `window.confirm('댓글을 삭제하시겠습니까?')` |
| admin                        | 타인 댓글을 숨기거나 삭제하는 UI 없음 (b-hub 에는 `/api/blog/admin/comments` 가 있음)                                                                                                          |
| 답글 · 좋아요 · 페이지네이션 | 없음                                                                                                                                                                                           |

데이터: `GET /api/blog/comments?postId=` (클라이언트 `clientFetch`, `credentials:'include'`). 변이는 `POST /api/blog/comments`, `PATCH /api/blog/comments/{id}` (body `{comment, isHide}`), `DELETE /api/blog/comments/{id}`. 성공 시 `/api/revalidate/path` 에 `/article/{postId}` 를 보내고 댓글 목록 쿼리를 무효화하며 토스트 (`comment.client.ts`).

b-hub 동작과의 관계:

- 비밀글은 b-hub 가 `isHide` 댓글의 본문을 빈 문자열로 내려준다 (`compose/blog.ts:198`). 작성자 본인에게도 빈 문자열이므로 수정 모드를 열면 입력창이 비어 있다.
- 글의 `isComment=false` 이면 b-hub 가 댓글 작성을 403 으로 거절한다 (`docs/domains/blog.md:81`). bblog 는 `isComment` 를 읽지 않아 (`rg isComment` 는 타입 선언 `post.ts:17` 하나뿐) 댓글이 닫힌 글에서도 폼을 보여주고 제출하면 일반 오류 토스트 `댓글 작성에 실패했습니다` 만 뜬다.
- 댓글 revalidate (`revalidateArticlePath`) 는 댓글이 클라이언트에서만 fetch 되므로 필요성이 불분명하다 `[추정]`.

### 3.4 `/log` — `app/(blog)/log/page.tsx`

| 항목             | 내용                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------ |
| 목적             | 소유자의 짧은 메시지 피드 (트위터형 타임라인)                                        |
| 렌더             | RSC 껍데기, 내용은 client (`LogPageHeader`, `LogMessageList`). 서버 데이터 없음      |
| 대상 사용자      | `LOG_USER_ID = 'qvYQiIyr480ya9GMqUhuxENjnfLBrvxS'` 하드코딩 (`lib/constants.ts:116`) |
| generateMetadata | 없음 (제목은 루트 기본값)                                                            |

화면 구성 (`LogPageHeader` → 목록):

| #   | 섹션      | 컴포넌트                                | 내용                                                                                                                                                                                                                                    |
| --- | --------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 배너      | `widgets/log/log-page-header.tsx:18-21` | `lib/images/banner.jpeg` 를 `h-64`(hover 시 `h-72`, 전환) 로. 위에 반투명 그라디언트                                                                                                                                                    |
| 2   | 프로필    | `:23-33`                                | `size-32` 아바타(`lib/images/seyanaprofile.png`, 하드코딩) + `h1` 이름 + 이메일. **이름 · 이메일은 현재 로그인한 세션 사용자(`useSession`)의 값이다** (`:30-31`). 비로그인 방문자에게는 빈 이름 · 빈 이메일 · 폴백 없는 아바타가 보인다 |
| 3   | 소개문    | `:34`                                   | `テッテレー` 하드코딩                                                                                                                                                                                                                   |
| 4   | 정보 목록 | `features/log/log-info-list.tsx`        | `Frontend Developer`, `Log started from 2023. 04. 01` (고정 날짜), `https://github.com/B-HS` 링크, `South Korea @ Seoul` — 전부 하드코딩                                                                                                |
| 5   | 작성 폼   | `widgets/log/log-message-form.tsx`      | **admin 만** (`:38`)                                                                                                                                                                                                                    |
| 6   | 피드      | `widgets/log/log-message-list.tsx`      | 무한 스크롤                                                                                                                                                                                                                             |

피드 항목 (`log-message-list.tsx:69-117`): 아바타(고정 이미지) + 이름 + `YYYY. MM. DD HH:mm:ss A` + (admin 에게만) 휴지통 아이콘 / 이미지 묶음(각 200×200, `bg-muted`, 클릭 시 모달) / 본문 `<p>`. 항목 사이에 구분선.

데이터:

| 호출                             | 엔드포인트                                          | 비고                                                                                        |
| -------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `useInfiniteGetMessagesByUserId` | `GET /api/blog/messages/user/{userId}?page&size=10` | `getNextPageParam: lastPage.next`. 클라이언트 fetch 라 SSR 되지 않고 SEO 에 노출되지 않는다 |
| `useCreateMessage`               | `POST /api/blog/messages` `{body, imageIds}`        | `replyToId`/`retweetOfId` 는 타입에는 있으나 UI 에서 안 보냄                                |
| `useDeleteMessage`               | `DELETE /api/blog/messages/{id}`                    | b-hub 에서 soft delete                                                                      |
| (미사용) `getUserProfile`        | `GET /api/blog/messages/user/{id}/profile`          | `LogPageInfo` 가 쓰지만 그 컴포넌트가 라우트에 연결돼 있지 않다 (6절)                       |

응답 필드 사용 여부 (`MessageWithImages`): 사용 — `id`, `createdAt`, `body`, `images[].id/url`, `user.name`. 미사용 — `userId`, `updatedAt`, `replyToId`, `retweetOfId`, `deletedAt`, `replyTo`, `retweetOf`, `replyCount`, `retweetCount`, `isRetweeted`, `user.image`(피드 아바타는 고정 이미지), `user.email`, `images[].r2Key/width/height/mimeType`.

작성 폼 (admin):

- 아바타 + `Textarea`(`메시지 작성`, `min-h-[60px] max-h-[300px]`) + 이미지 미리보기 2열 격자(hover 시 제거 버튼) + 이미지 첨부 아이콘 버튼 + `게시` 버튼.
- 이미지 첨부는 다중 선택, `image/*` 가 아니면 전체 거부(`이미지 파일만 업로드 가능합니다`). 선택 즉시 업로드(`Promise.all` 병렬)하고 완료 시 `previewUrls` 에 업로드된 URL 을 그대로 사용.
- `게시` 는 본문이 비었고 이미지도 없을 때만 비활성 (`:146`). 즉 이미지만 첨부해도 활성화된다. 그러나 b-hub 의 `messageCreateSchema.body` 는 `min(1)` (`dto/blog/message.ts:13`) 이라 본문이 빈 채로 보내면 400 이 되고 `메시지 생성에 실패했습니다` 토스트만 뜬다 `[추정: 실제 호출 미실행]`.
- 키보드 단축키(Cmd+Enter 등) 없음. 글자 수 제한 표시 없음 (b-hub 10000자).

이미지 모달 (`widgets/log/image-modal.tsx`): 전체 화면 `Dialog` + `Carousel`(embla). 좌우 화살표, 상단 중앙 닫기 버튼, 이미지 클릭으로도 닫힘, 2장 이상이면 하단 `n / N`. `url.replaceAll('/thumbnail.webp', '/pc.webp')` 로 원본 크기 URL 을 만든다 (`:41-43`). 현재 b-hub 가 새 이미지에 부여하는 키는 `<assetId>.webp` 라 (`service/domain/blog/blog-image.ts:102`) 치환될 문자열이 없다. 과거 업로드 URL 규칙을 위한 코드로 `[추정]`.

삭제: `AlertDialog` (`메시지 삭제` / `정말로 이 메시지를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.` / 취소 · 삭제).

상태 처리:

| 상태    | 표시                                                                     |
| ------- | ------------------------------------------------------------------------ |
| 로딩    | 목록 하단 센티넬에 `Loader2Icon` (`isPending \|\| isFetchingNextPage`)   |
| 빈 결과 | 표시 없음                                                                |
| 오류    | 처리 없음. 스피너가 사라지고 아무것도 표시되지 않는다 (`isError` 미사용) |
| 끝      | 표시 없음                                                                |

보는 사람 차이: 비로그인 = 읽기만, 이름/이메일 비어 있음 / 일반 로그인 = 본인 이름 · 이메일이 프로필처럼 표시됨 (소유자가 아닌데도) / admin = 폼 + 삭제 + 본인 이름 · 이메일.
반응형: 프로필 영역이 모바일에서 세로 중앙정렬, `sm` 이상에서 가로(`flex-col sm:flex-row`). 배너 높이는 고정.

### 3.5 `/write` — `app/(editor)/write/page.tsx`

| 항목      | 내용                                                                                                                  |
| --------- | --------------------------------------------------------------------------------------------------------------------- |
| 목적      | 새 글 작성                                                                                                            |
| 렌더      | client. 상태 `title`, `content`, `categoryId`, `tagIds`, `previewContent` 를 페이지가 소유하고 `PostForm` 에 내려준다 |
| 접근 제어 | `(editor)/layout.tsx` 가 서버에서 `role==='admin'` 확인, 아니면 404                                                   |
| 미리보기  | `useDebounce(content, 100)` → `toHTMLWithTOC` (클라이언트 실행, 같은 파이프라인) → `previewContent`                   |
| 저장      | `handleSave(isPublished)`; `categoryId` 가 없으면 아무 반응 없이 return (`:19`)                                       |
| 서버 호출 | `POST /api/blog/posts` `{title, description, categoryId, tagIds, isPublished}` (`post.client.ts:24-29`)               |
| 성공 후   | `/api/revalidate` (`mainPostLists`) fire-and-forget → 토스트 `포스트가 생성되었습니다` → `router.push('/article')`    |

상세 레이아웃은 `PostForm` (`widgets/post/post-form.tsx`), 에디터 내부는 4.2 절. 구성:

| 영역                        | 내용                                                                                                                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 좌 (`w-full md:w-1/2`)      | 제목 `<input>` (placeholder `제목을 입력해주세요`) → `CategorySelect` → `TagSelect` → 구분선 → `ScrollArea` 안의 `Editor` → 구분선 → `PostImages` → `임시저장`(outline) / `발행` 버튼 |
| 구분선                      | `w-px` 세로선                                                                                                                                                                         |
| 우 (`w-0 md:w-1/2`, 스크롤) | 미리보기: `PostHeader`(제목 · 카테고리 · 날짜) + `.prose` 본문 + 태그 목록. 날짜는 **`dayjs('2025-01-01')` 로 고정** (`post-form.tsx:81`), 하단에 UserCard · 댓글 없음                |

- 모바일(md 미만)에서는 미리보기 컬럼이 `w-0` 이라 사라지고 에디터만 보인다. 미리보기를 켜는 방법이 없다.
- 로딩/오류: 저장 중 상태 표시 없음 (버튼은 비활성화되지 않아 더블 클릭 시 중복 생성 가능 `[추정]`), 실패는 일반 토스트. 필수 값 (제목 · 카테고리 · 본문) 검증 메시지 없음. 서버는 `title`/`description` 최소 1자, `categoryId` 필수 (`dto/blog/post.ts:27-33`).
- 이탈 경고 · 임시 자동저장 · 취소 버튼 · 사이트로 돌아가기 링크 없음.
- b-hub `postCreateSchema` 에는 `isHide`/`isNotice`/`isComment` 가 없다 (`dto/blog/post.ts:27-33`). 따라서 생성 시점에 이 플래그를 줄 수 없다.

### 3.6 `/edit/[id]` — `app/(editor)/edit/[id]/page.tsx`

| 항목        | 내용                                                                                                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 진입 경로   | **코드 어디에도 `/edit/` 로 가는 링크가 없다** (`rg "/edit/"` 는 이 파일 외에 결과 없음). admin 이 주소창에 직접 입력해야 한다                                      |
| 데이터 로드 | `params` Promise 를 `useEffect` 로 풀어 `id` 상태에 넣고 (`:51-53`) `useGetPost(id)` 로 `GET /api/blog/posts/{id}` (클라이언트, 쿠키 포함 → admin 이면 초안도 응답) |
| 초기화      | `post` 도착 시 한 번만 `title`, `content`, `categoryId`, `tagIds` 를 상태에 복사 (`:41-49`), 그 전까지는 `로딩 중...` 전체 화면 (`:55-61`)                          |
| 저장        | `PUT /api/blog/posts/{id}` `{title, description, categoryId, tagIds, isPublished}` (`post.client.ts:50-55`)                                                         |
| 성공 후     | `/api/revalidate`(`mainPostLists`) + `/api/revalidate/path`(`/article/{id}`) 둘 다 기다린 뒤 토스트 `포스트가 수정되었습니다` → `/article/{id}`                     |
| 화면        | 3.5 와 동일한 `PostForm`. 미리보기 날짜도 `2025-01-01` 고정 (실제 `createdAt` 미반영)                                                                               |

- 발행된 글에서 `임시저장` 을 누르면 `isPublished:false` 로 PUT 되어 글이 비공개가 된다 (버튼 의미가 "저장" 이 아니라 "비공개로 저장").
- b-hub `postUpdateSchema` 는 `isHide`/`isNotice`/`isComment` 를 받지만 bblog 는 보내지 않는다 (`post.client.ts:50`). 이 세 플래그는 bblog 에서 바꿀 방법이 없다. b-hub 자체 SSR 어드민(`page/admin/pages/blog.tsx:113-117`)에는 hide / pin / comment lock 액션이 있다.
- `[추정]` 수정 후 `QUERY_KEY.POST.GET(id)` 를 무효화하지 않고 provider `staleTime` 이 60 초이므로 (`tanstack-query-provider.tsx:6`) 저장 직후 60 초 안에 같은 글의 편집 화면을 다시 열면 이전 내용이 초기값이 될 수 있다.
- 글 삭제 기능 없음 (b-hub 에는 `DELETE /api/blog/admin/posts/{id}` 가 있음).

### 3.7 `/login` — `app/login/page.tsx`

- 화면: 세로 중앙 정렬 (`h-screen`), `h1 Login`, `Login with GitHub` outline 버튼(`signIn.social({provider:'github', callbackURL: window.location.origin})`), `Back to Home` 버튼 (`router.push('/')`).
- 이 페이지로 이동하는 링크는 없다. 실제 로그인 진입은 댓글 폼의 `GitHub 로그인` 버튼과 수동 URL 뿐이다.
- 이미 로그인한 사용자가 접근해도 리다이렉트 없음. 로그인 후 돌아갈 곳은 홈(`origin`) 이다.
- Google 등 다른 수단 없음 (b-hub 는 Google 도 설정돼 있으나 Gmail scope 용 `service/shared/auth-provider.ts:31-38`).

### 3.8 `not-found` · error · loading

| 항목                              | 내용                                                                                                                                                                   |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/not-found.tsx`               | 중앙 정렬: 바운스하는 `BirdIcon`, `Not Found`, `Could not find requested page`, `Back to Home` 버튼. 헤더를 포함하지 않는다(루트 레이아웃 아래라 헤더 없음). 영어 문구 |
| 발생 조건                         | 알 수 없는 URL, 글 없음/비공개, 비admin 이 `/write` · `/edit/*` 접근                                                                                                   |
| `error.tsx` / `global-error`      | 사용자 정의 없음. Next 기본 오류 화면                                                                                                                                  |
| `loading.tsx` / Suspense fallback | 없음. 서버 데이터 페이지에서 로딩 스켈레톤이 없다. `ui/skeleton.tsx` 는 존재하지만 어디서도 import 되지 않는다                                                         |
| 클라이언트 로딩 표시              | 테마 버튼 스피너, 댓글 `댓글을 불러오는 중...`, `/edit` 의 `로딩 중...`, 로그 하단 스피너                                                                              |

### 3.9 API 라우트 (`app/api/*`)

| 경로                        | 동작                                                                                                                                                                 | 근거                 |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `POST /api/revalidate`      | 세션이 있어야 한다 (`getServerSession`, role 검사 없음). body `{tags: string[]}`, 값은 `Object.values(CACHE_TAG)` 화이트리스트, `revalidateTag(tag, {expire: 30일})` | `route.ts:9-37`      |
| `POST /api/revalidate/path` | 세션 필요, body `{path}`, `/article/` 로 시작해야 허용, `revalidatePath(path)`                                                                                       | `path/route.ts:5-27` |
| 오류 처리                   | 첫 번째는 try/catch 로 500, 두 번째는 `request.json()` 실패 시 처리 없음                                                                                             |                      |
| 인증 프록시                 | `next.config.ts:14-21` 에서 `/api/auth/:path*` → `${NEXT_PUBLIC_API_URL}/api/auth/:path*` rewrite. 로그인 · 세션 조회는 같은 오리진처럼 보이지만 b-hub 가 처리       |                      |

---

## 4. 기능 단위 정리

### 4.1 마크다운 렌더 파이프라인 — `features/editor/markdown.tsx`

단일 함수 `toHTMLWithTOC(markdown)` → `{ content: ReactNode, toc }`. 글 상세(서버)와 에디터 미리보기(클라이언트) 양쪽이 같은 함수를 쓴다.

플러그인 순서 (`:131-172`):

| 순서 | 플러그인                     | 설정 · 역할                                                                                                      |
| ---- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1    | `remark-parse`               |                                                                                                                  |
| 2    | `remark-gfm`                 | 표 · 취소선 · 작업 목록 · 자동 링크                                                                              |
| 3    | `remark-breaks`              | 단일 개행을 `<br>` 로                                                                                            |
| 4    | `remark-rehype`              | `allowDangerousHtml: false` — 원시 HTML 은 버려진다                                                              |
| 5    | `rehype-slug`                | 헤딩 `id` 생성                                                                                                   |
| 6    | `rehype-external-links`      | `target='_blank'`, `rel=nofollow noopener noreferrer`                                                            |
| 7    | `rehypeProcessImages` (자체) | alt 문자열에서 `width:N`, `height:N`, `class:'x'` 를 읽어 속성으로 옮기고 alt 의 `{...}` 블록을 제거 (`:89-129`) |
| 8    | `rehype-sanitize`            | `defaultSchema` 확장 (아래)                                                                                      |
| 9    | `rehype-autolink-headings`   | `behavior:'wrap'`, `className:['heading-link']`, `tabIndex:0` — 헤딩 전체가 앵커                                 |
| 10   | `rehypeCollectToc` (자체)    | h1~h6 의 `id`/텍스트/깊이를 `toc` 에 수집 (반환만 하고 사용처 없음)                                              |
| 11   | `rehypeWrapTables` (자체)    | `table` 을 `div.table-wrapper` 로 감쌈 (가로 스크롤은 `.prose div:has(> table)`, `globals.css:243`)              |
| 12   | `rehype-highlight`           | `detect: true` (언어 자동 감지), `highlight.js` 의 `stackoverflow-dark` 테마 CSS                                 |
| 13   | `rehype-react`               | 커스텀 컴포넌트 `img`, `pre`                                                                                     |

sanitize 스키마 (`:27-60`): 기본 + `picture`, `source` 태그, `code.className` 은 `language-*`, `span.className` 은 `hljs-*`, `a` 에 `rel`/`target`(여러 값)/`ariaHidden`/`tabIndex`/`className=heading-link`, `h1~h6` 에 `id`, `img` 에 `loading decoding style width height className`, `source` 에 `media srcSet type`. (보안 감사 BBLOG-5: `style` 허용은 info 등급, `docs/security-audit-2026-07-10.md:31`)

지원 문법과 한계:

| 항목                                                                                         | 상태                                                                                                                                                                                                                                                                 | 근거            |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| 제목 · 문단 · 목록 · 인용 · 표 · 취소선 · 작업목록 · 링크 · 이미지 · 코드 블록 · 인라인 코드 | 지원 (GFM)                                                                                                                                                                                                                                                           |                 |
| 줄바꿈                                                                                       | 단일 개행도 `<br>`                                                                                                                                                                                                                                                   | `remark-breaks` |
| 밑줄 `<u>`                                                                                   | **렌더되지 않는다.** 에디터가 `<u>…</u>` 를 삽입하는데 `allowDangerousHtml:false` 라 원시 HTML 이 제거되어 글자만 남는다. 동일 파이프라인 일부 (`remark-parse → gfm → breaks → remark-rehype`)를 직접 실행해 `hello <u>under</u>` → `<p>hello under</p>` 로 확인했다 | 실행 확인       |
| 각주 · 수식 · 다이어그램 · 임베드(유튜브 등) · 콜아웃                                        | 지원 안 함                                                                                                                                                                                                                                                           | 플러그인 없음   |
| 목차 블록                                                                                    | 글 내용에는 없음 (스크롤바 목차만)                                                                                                                                                                                                                                   |                 |
| 헤딩 앵커                                                                                    | 헤딩 전체가 `heading-link` 링크, 해시 이동. `scroll-mt-12` (`globals.css:181`)                                                                                                                                                                                       |                 |

코드 블록 (`features/common/code-block.tsx`, `markdown.tsx:166-170`):

- `pre` 를 `CodeBlock` 으로 치환. 상단 바에 언어명(`replaceAll('HLJS','')`, 대문자) + 복사 버튼(`navigator.clipboard`, 토스트 `Copied to clipboard`).
- 복사 텍스트는 React 노드를 `renderToStaticMarkup` 한 뒤 `textContent` 로 추출 (클라이언트 번들에 `react-dom/server` 포함).
- 줄 번호 · 파일명 · 줄 강조 · 접기 없음. 라이트 테마에서도 항상 어두운 블록. `whitespace-pre-wrap break-all` 로 가로 스크롤 대신 줄바꿈.
- `[추정]` `pre` 컴포넌트가 `props.children.props.className.replace(...)` 를 호출하므로 `className` 이 없는 코드 블록 구조에서는 예외가 날 수 있다. 언어 자동 감지가 항상 `hljs` 클래스를 붙이는지는 `[미확인]`.

이미지 (`:152-165`, `ui/image.tsx`):

- 마크다운 `![alt](url)` → `<span relative inline-block w:100% h: props.height || 300px>` 안에 `next/image` (`fill`, `object-contain`, `priority`, `sizes` 400/640/1024). **모든 이미지에 `priority`** 가 붙는다 (preload).
- 높이는 alt 의 `height:N`(px) 이 없으면 300px 고정. `width:N` 은 파싱되지만 컴포넌트는 폭을 쓰지 않는다 (`width` 는 사실상 무시). `class:'...'` 는 외곽 `span` 에 적용.
- alt 규칙: `![설명 {width:300 height:200 class:'rounded'}](url)` 형태 (중괄호 블록은 alt 에서 제거됨) `[추정: 의도된 문법]`.
- `ui/image.tsx` 의 `FallbackImage`: 로드 실패 시 `subSrc`, 그다음 `/favicon.ico` 로 대체. `next.config.ts:6-13` 의 `images.remotePatterns` 는 `*.gumyo.net` 만 허용하므로 다른 도메인 이미지 URL 은 `next/image` 에서 오류가 난다 `[추정]`.
- `rehype-unwrap-images` 가 package.json 에 있으나 파이프라인에 쓰이지 않는다. 이미지는 `<p>` 안의 `span` 이 됨.

### 4.2 에디터 — `features/editor/*`, `widgets/post/post-form.tsx`

구조: `contentEditable` `div` (`.prose`, `whitespace-pre-wrap`) 에 평문 마크다운을 직접 입력하는 방식. 에디터는 `innerText` 를 진실로 삼아 `content` 상태와 동기화 (`use-content-editable.ts`).

툴바 (`editor.tsx:157-167`, 9개, 라벨/툴팁 없음 · aria-label 없음, `EditorButton` 이 `ghost` 아이콘 버튼):

| #   | 아이콘        | 동작                                                                                          | 활성 표시                     |
| --- | ------------- | --------------------------------------------------------------------------------------------- | ----------------------------- |
| 1   | Undo          | 히스토리 되돌리기                                                                             |                               |
| 2   | Redo          | 다시 실행                                                                                     |                               |
| 3   | Bold          | `**…**` 토글                                                                                  | 커서 앞뒤 100자에서 패턴 감지 |
| 4   | Italic        | `*…*` 토글                                                                                    | 〃                            |
| 5   | Underline     | `<u>…</u>` 토글 (렌더되지 않음, 4.1)                                                          | 〃                            |
| 6   | Strikethrough | `~~…~~` 토글                                                                                  | 〃                            |
| 7   | Code          | ` `…` ` 토글 (펜스를 개행 없이 같은 줄에 삽입)                                                | `` ` `` 또는 ``` 감지         |
| 8   | Link          | 선택 텍스트를 `[텍스트](url)` 로, `url` 부분을 선택 상태로 둠. 선택 없으면 `[link text](url)` | `[..](..)` 안에 커서          |
| 9   | Image         | 파일 선택창 (단일 파일)                                                                       | 업로드 중 비활성              |

- 제목(H1~H6) · 목록 · 인용 · 표 · 구분선 · 인라인 코드(단일 백틱) 버튼은 없다. 직접 타이핑해야 한다.
- 선택 영역이 없을 때 서식 토글은 활성 상태에서만 구분자를 제거하고, 비활성이면 아무 일도 하지 않는다 (`use-wrap-selection.ts:47, 81`).

단축키 (`use-shortcuts.ts`, `use-history.ts`, `use-keyboard-handler.ts`):

| 키                                     | 동작                                                                                           |
| -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `Cmd/Ctrl + B`                         | 굵게                                                                                           |
| `Cmd/Ctrl + I`                         | 기울임                                                                                         |
| `Cmd/Ctrl + U`                         | 밑줄                                                                                           |
| `Cmd/Ctrl + D`                         | 취소선 (일반적 `Cmd+Shift+X` 와 다름). macOS 판정은 `navigator.platform` 사용                  |
| `Cmd/Ctrl + Z`                         | 되돌리기                                                                                       |
| `Cmd/Ctrl + Shift + Z`, `Cmd/Ctrl + Y` | 다시 실행                                                                                      |
| `Enter` (Shift 없음, 조합 중 아님)     | 기본 동작 취소 후 `<br>` + 제로폭 공백(`U+200B`) 텍스트 삽입 (`use-keyboard-handler.ts:30-66`) |
| `Tab`                                  | 공백 2칸 삽입 (포커스 이동 막힘)                                                               |
| `Shift + Enter`                        | 브라우저 기본 동작                                                                             |

- 한글 조합 중(`compositionstart/end`)에는 단축키와 Enter 가로채기를 무시. 조합 종료 시 내용을 동기화.
- 히스토리: `HISTORY_LIMIT = 500`, 디바운스 100ms 로 병합, 서식 · 붙여넣기 · 이미지 삽입 · blur · Enter 는 즉시 커밋. `{entries, index}` 단일 ref (undo "undefined" 버그 수정 이력: `docs/bug/2026-09-06-editor-undo-undefined.md`).
- `[미확인]` Enter 가 삽입하는 제로폭 공백 `U+200B` 가 저장 본문 (`innerText`) 에 남는지, 남는다면 그 뒤에 오는 `#` 제목 같은 블록 문법을 방해하는지는 브라우저에서 실행해 확인하지 못했다.

붙여넣기 (`use-content-editable.ts:33-70`): 항상 `text/plain` 만 받아 개행을 `<br>` 로 변환해 삽입. 서식 · 이미지 붙여넣기 무시. 이미지 파일 드래그 앤 드롭 · 클립보드 이미지 업로드 없음.

이미지 업로드 흐름:

1. 툴바 이미지 버튼: 커서 위치 저장 → 숨은 `input[type=file accept=image/*]` 열기. **파일 1개만** 처리 (`files?.[0]`).
2. 클라이언트 검사: `image/*` 가 아니면 토스트, `10MB` 초과면 토스트 (`use-image-upload.ts:47-56`). 서버 측 제한은 b-hub 업로드 서버가 담당 (`BLOG_IMAGE_TOO_LARGE` 코드는 정의만 있고 미사용, `docs/domains/blog.md` 에러 코드).
3. 플레이스홀더 `![Uploading...](uploading-{timestamp})` 를 커서에 삽입.
4. `useUploadImage` 3단계 (`entities/image.client.ts:37-67`): `POST {API}/api/blog/images/prepare` → `{assetId, s3Key, uploadToken, uploadUrl}` → `FormData(file, assetId, s3Key, uploadToken)` 를 `uploadUrl`(별도 업로드 서버)로 POST → 응답 `url`. 업로드 서버가 webp 변환 · R2 저장 후 b-hub `complete` 를 호출한다 (`docs/domains/blog.md` 이미지 업로드 3단계).
5. 성공: 플레이스홀더를 `![파일명](url)` 로 치환, 커서를 뒤로 이동, 토스트 `이미지가 업로드되었습니다`. 실패: 플레이스홀더 제거 + 토스트.

- 이미지 갤러리 (`widgets/post/post-images.tsx`): 에디터 아래에 `이미지` 제목 + `파일 선택` (여러 파일 가능). 업로드한 에셋 목록(`GET /api/blog/images`, b-hub 는 "메시지에 쓰이지 않은 에셋만" 반환) 을 `size-24` 썸네일로 나열. **썸네일 클릭 = `![](url)` 마크다운을 클립보드에 복사** (alt 비어 있음), `×` 버튼으로 삭제 (hover 시에만 보임 → 터치에서는 접근 불가 `[추정]`). `max-h-60 overflow-y-auto`.
- 업로드된 이미지는 글과 연결되지 않는다 (사용 여부 추적 · 대표 이미지 없음). 이미지 alt 편집 UI 없음.

카테고리 · 태그 선택 (`widgets/category/category-select.tsx`, `widgets/tag/tag-select.tsx`):

| 항목                    | 카테고리                                                                                                                              | 태그                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| UI                      | `Popover` + `Command` 콤보박스. 라벨 `카테고리`, 미선택 시 `카테고리를 선택하세요`                                                    | 같은 방식, 라벨 `태그`, 선택한 태그가 `Badge`(secondary) 로 트리거 안에 나열 |
| 선택                    | 단일. 선택하면 닫힘                                                                                                                   | 다중 토글, 열린 채 유지                                                      |
| 검색                    | `카테고리 검색...`, 결과 없음 `카테고리를 찾을 수 없습니다.`                                                                          | `태그 검색...`, `태그를 찾을 수 없습니다.`                                   |
| 새로 만들기             | 입력값이 기존과 대소문자 무시 일치하지 않으면 `"{입력}" 추가` 항목 → `POST /api/blog/categories {category}` → 생성된 항목을 자동 선택 | `POST /api/blog/tags {tag}` → 자동 선택                                      |
| 캐시                    | 생성 후 `/api/revalidate` (`categoryList` / `tagList` 태그) + 쿼리 무효화, 토스트 없음                                                | 〃                                                                           |
| 삭제 · 이름 변경 · 숨김 | UI 없음 (b-hub `categories.isHide` 는 존재)                                                                                           | UI 없음                                                                      |

- 새 카테고리는 선택이 필수이며 (미선택 시 저장 버튼이 조용히 무시, 3.5), 태그는 선택이 선택사항.

발행 플래그 UI 현황:

| 필드          | UI                                       | 서버에 보내는지 | b-hub 가 받는지           |
| ------------- | ---------------------------------------- | --------------- | ------------------------- |
| `isPublished` | `임시저장`(false) / `발행`(true) 두 버튼 | 보냄            | create · update 모두 받음 |
| `isHide`      | 없음                                     | 안 보냄         | update 만 받음            |
| `isNotice`    | 없음                                     | 안 보냄         | update 만 받음            |
| `isComment`   | 없음                                     | 안 보냄         | update 만 받음            |

- 따라서 `isNotice=true` 인 글은 bblog 로는 만들 수 없고 b-hub 어드민(`/admin/blog`)에서만 설정된다. 홈의 Notice 섹션과 카드의 공지 표시(`LightbulbIcon` 노란색, `bg-border/50`)는 이 값에 의존한다.

미리보기: 우측 컬럼에서 같은 파이프라인 + `PostHeader`(제목 · 카테고리 · 고정 날짜) + `PostTagList`. 동기화는 100ms 디바운스. 편집 중 미리보기 스크롤 동기화 없음. 모바일에서는 미리보기 없음.

### 4.3 댓글

3.3.1 에 화면 · 상호작용을 정리했다. 권한 조건 요약:

| 동작             | 비로그인                              | 일반 로그인  | 작성자 본인                                                                                             | admin                                                                     |
| ---------------- | ------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 목록 보기        | 가능                                  | 가능         | 가능                                                                                                    | 가능                                                                      |
| 비밀글 본문 보기 | 불가 (b-hub 가 빈 문자열)             | 불가         | 불가 `[추정: b-hub 마스킹이 `isHide`기준이며 작성자 예외 코드는`compose/blog.ts:198` 에서 보이지 않음]` | `[미확인]` (공개 댓글 목록 API 는 admin 도 마스킹하는지 코드로 확인 못함) |
| 작성             | 로그인 유도                           | 가능         |                                                                                                         | 가능                                                                      |
| 수정 · 삭제      | 불가                                  | 타인 글 불가 | 가능 (UI + b-hub 소유 검증)                                                                             | UI 없음 (b-hub 어드민 라우트에만 있음)                                    |
| 비밀글 표시      | `비밀글입니다.` (본문이 비어 있을 때) | 〃           | 〃                                                                                                      | 〃                                                                        |

- 댓글 본문은 `whitespace-pre-wrap` 평문 (마크다운 렌더 없음).
- 길이 제한: b-hub `comment` 1~5000자 (`dto/blog/comment.ts`), 프런트 표시 없음.

### 4.4 로그 (/log)

3.4 에 정리. 기능 단위 요약:

| 기능                            | 구현                                                                                                         | 비고                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| 메시지 피드                     | 무한 스크롤, 10개씩, `IntersectionObserver`                                                                  | 정렬은 b-hub 의 `created_at desc`            |
| 작성                            | admin 만, 본문 + 이미지(다중)                                                                                | 이미지만 보내기는 b-hub 검증과 충돌 `[추정]` |
| 삭제                            | admin 만, `AlertDialog` 확인                                                                                 | soft delete                                  |
| 이미지                          | 200×200 썸네일, 클릭 시 전체 화면 캐러셀 모달                                                                | `priority` 가 모든 이미지에 설정됨           |
| 프로필 영역                     | 배너 + 아바타 + 이름/이메일(세션) + 소개 + 정보 목록                                                         | 대부분 하드코딩                              |
| 답글 · 리트윗 · 좋아요 · 북마크 | 없음 (b-hub 에 컬럼은 있으나 배선 안 됨, `docs/domains/blog.md:57-60`)                                       |                                              |
| 링크 · 해시태그 · 마크다운 렌더 | 없음, 본문은 평문 `<p>`. 개행은 `whitespace` 지정이 없어 한 줄로 합쳐질 수 있음 `[추정: `<p className=''>`]` |                                              |

### 4.5 인증

| 항목                   | 내용                                                                                                                                         | 근거                                          |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 클라이언트             | `createAuthClient()` (baseURL 인수 없음 → 같은 오리진 `/api/auth/*`)                                                                         | `lib/auth/auth-client.ts:3`                   |
| 프록시                 | Next rewrites 로 `/api/auth/:path*` → b-hub                                                                                                  | `next.config.ts:14-21`                        |
| 로그인 수단            | GitHub 소셜만 (`signIn.social({provider:'github'})`). 이메일/비밀번호 · Google 없음                                                          | `login/page.tsx:15`, `comment-form.tsx:38-41` |
| 세션 조회 (클라이언트) | `useSession()` → `authClient.getSession()`, `staleTime` 5분, `refetchOnWindowFocus: true`, 쿼리 키 `['session']`                             | `entities/auth.client.ts:7-20`                |
| 세션 조회 (서버)       | `getServerSession()` — 쿠키 헤더를 b-hub `/api/auth/get-session` 에 전달, `cache:'no-store'`, 쿠키가 없으면 즉시 null                        | `lib/auth/session.ts:16-39`                   |
| 서버 세션 사용처       | `(editor)/layout.tsx` (admin 게이트), `/api/revalidate*` (로그인 여부)                                                                       |                                               |
| 클라이언트 세션 사용처 | `auth-nav`, `comment-form`, `comment-item`, `log-page-header`, `log-message-list`                                                            |                                               |
| 역할                   | `user.role === 'admin'` 문자열 비교. 타입은 `better-auth` 의 `User` 를 `as` 캐스팅 (`auth-nav.tsx:14`, `log-message-list.tsx:29`)            |                                               |
| 로그아웃               | admin 만 UI 보유, `authClient.signOut()`                                                                                                     |                                               |
| 세션 쿠키              | 도메인/속성은 `[미확인]` (b-hub 설정, `trustedOrigins` 는 `*.gumyo.net`, `*.hyns.dev`, `*.seok.dev`: `b-hub/docs/domains/auth.md:43`)        |
| 쿠키 전달              | 서버 fetch 는 `cookies()` 전체를 `Cookie` 헤더로 전달 (`client.ts:29-36`), 클라이언트 fetch 는 `credentials:'include'` + 절대 URL(`API_URL`) |                                               |

### 4.6 캐시 무효화

fetch 캐시 설정 (서버, `lib/api/client.ts` 가 `revalidate`/`tags`/`cache` 를 `next` 옵션으로 변환):

| 함수                              | revalidate | tag             | 사용처                        |
| --------------------------------- | ---------- | --------------- | ----------------------------- |
| `getPostList`                     | 60초       | `mainPostLists` | 홈, `/article`                |
| `getPost`                         | 30일       | `mainPostLists` | `/article/[id]`               |
| `getAllPosts`                     | 1일        | `mainPostLists` | sitemap                       |
| `getCategoryList`                 | 30일       | `categoryList`  | `/article`                    |
| `getTagList`                      | 30일       | `tagList`       | `/article`                    |
| `getCommentList` · `getImageList` | `no-store` | -               | **미사용 서버 함수**          |
| `getMessagesByUserId`             | `no-store` | -               | 미사용                        |
| `getUserProfile`                  | 1시간      | -               | `LogPageInfo` 에서만 (미연결) |

변경 → 무효화 매핑:

| 변경                       | 서버 무효화                                                                             | 클라이언트 쿼리 무효화         | 이후 이동       |
| -------------------------- | --------------------------------------------------------------------------------------- | ------------------------------ | --------------- |
| 글 생성                    | tag `mainPostLists` (fire-and-forget)                                                   | 없음                           | `/article`      |
| 글 수정                    | tag `mainPostLists` + path `/article/{id}` (둘 다 대기)                                 | 없음 (`['post', id]` 미무효화) | `/article/{id}` |
| 댓글 작성/수정/삭제        | path `/article/{postId}`                                                                | `['commentList', postId]`      |                 |
| 카테고리 생성              | tag `categoryList`                                                                      | `['categoryList']`             |                 |
| 태그 생성                  | tag `tagList`                                                                           | `['tagList']`                  |                 |
| 메시지 작성/삭제           | 없음 (서버 캐시 없음)                                                                   | `['logMessages', userId]`      |                 |
| 이미지 업로드/삭제         | 없음                                                                                    | `['imageList']`                |                 |
| 글 삭제 · 숨김 · 공지 지정 | 이 앱에서 발생하지 않음 (b-hub 어드민에서 처리하면 bblog 캐시는 TTL 까지 남음 `[추정]`) |                                |                 |

- 무효화 엔드포인트는 로그인 세션만 있으면 호출할 수 있다 (admin 한정 아님). `docs/PROCESS.md` 미결 목록에 "admin/author role 로 좁히는 강화" 로 남아 있다.
- `[미확인]` `lib/api/client.ts:29-36` 의 `buildFetchOptions` 가 모든 서버 fetch 에서 `cookies()` 를 호출하고 `Cookie` 헤더를 붙인다. 이로 인해 라우트가 동적 렌더가 되는지, `fetch` 데이터 캐시가 쿠키별로 분리되는지는 빌드 로그와 `next/dist/docs` 를 확인하지 못했다. `/article/[id]` 의 `revalidate = 2592000` 이 실제로 ISR 로 동작하는지도 같은 이유로 미확인이다.

---

## 5. 하드코딩된 내용

| 내용                      | 값                                                                                                                                  | 위치                                                                                         |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 사이트 로고 텍스트        | `Hyunseok`                                                                                                                          | `widgets/layout/header.tsx:20`                                                               |
| 사이트 이름 폴백          | `Hyunseok Blog`                                                                                                                     | `app/layout.tsx:15-16, 22`                                                                   |
| 사이트 설명               | `Frontend Engineer Blog - Next.js, React, TypeScript`                                                                               | `app/layout.tsx:18`                                                                          |
| 사이트 URL 폴백           | `https://blog.gumyo.net`                                                                                                            | `app/layout.tsx:13`, `app/robots.ts:4`, `app/sitemap.ts:6`                                   |
| 저자 폴백                 | `Author Name`, `https://gumyo.net`                                                                                                  | `app/(blog)/article/[id]/page.tsx:33`                                                        |
| GA / GTM ID               | `G-ZPL25Q1YDG`, `GTM-TNCMGPK8`                                                                                                      | `app/layout.tsx:33-34`                                                                       |
| 헤더 GitHub 링크          | `https://github.com/B-HS`                                                                                                           | `header.tsx:26`                                                                              |
| 저자 카드 정보            | 이름 `Hyunseok Byun`, 이메일 `hs@gumyo.net`, `emailVerified: true`, 이미지 `lib/images/profile.jpeg`                                | `lib/constants.ts:51-56`                                                                     |
| 한 줄 소개                | `잡식성 개발자`                                                                                                                     | `lib/constants.ts:115` (표시: `user-card.tsx:79`)                                            |
| 정보 링크 3개             | GitHub `https://github.com/B-HS`, 이력서 `https://resume.gumyo.net`, 포트폴리오 `https://pf.hyns.dev`                               | `lib/constants.ts:58-75`                                                                     |
| 도구 링크 7개             | storage / mail / deal / calendar / luck (`*.gumyo.net`), badge (`badge.hyns.dev`), rirekisyo (`rirekisyo.gumyo.net`) 와 한국어 라벨 | `lib/constants.ts:77-113`                                                                    |
| 로그 대상 사용자 ID       | `qvYQiIyr480ya9GMqUhuxENjnfLBrvxS`                                                                                                  | `lib/constants.ts:116`                                                                       |
| 로그 프로필 이미지 · 배너 | `lib/images/seyanaprofile.png`, `lib/images/banner.jpeg`                                                                            | `log-page-header.tsx:5-6`, `log-message-list.tsx:24`                                         |
| 로그 소개문               | `テッテレー`                                                                                                                        | `log-page-header.tsx:34`, `log-page-info.tsx:29`                                             |
| 로그 정보 목록            | `Frontend Developer`, `Log started from …` (시작일 `2023-04-01` 고정 `log-page-header.tsx:35`), GitHub 링크, `South Korea @ Seoul`  | `features/log/log-info-list.tsx:28-31`                                                       |
| API 기본 주소 폴백        | `https://hub.gumyo.net`                                                                                                             | `lib/api/client.ts:4`, `client-fetch.ts:3`, `session.ts:4`, `image.client.ts:8` (4곳에 중복) |
| 이미지 허용 호스트        | `*.gumyo.net`                                                                                                                       | `next.config.ts:9-10`                                                                        |
| 에디터 미리보기 날짜      | `2025-01-01` (`dayjs('2025-01-01')`), `PostHeader` 기본 `2025.01.01`                                                                | `post-form.tsx:81`, `post-header.tsx:35`                                                     |
| 페이지 크기               | `12` (두 곳)                                                                                                                        | `article/page.tsx:16`, `article-paginator.tsx:19`                                            |
| 이미지 업로드 상한        | `10MB`                                                                                                                              | `use-image-upload.ts:52`                                                                     |
| 로그 피드 크기            | `10`                                                                                                                                | `message.client.ts:9`                                                                        |
| 문구 언어                 | UI 문구가 한국어/영어 혼재 (`Notice`, `Recent Articles`, `Login`, `Not Found` 는 영어, 토스트 · 댓글은 한국어)                      | 전반                                                                                         |

---

## 6. 코드에 있지만 화면에서 닿지 않는 것 · 반쯤 연결된 것

| 항목                                                                                                                    | 상태                                                                                                                                                                         | 근거                          |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `widgets/log/log-page-info.tsx` (`LogPageInfo`)                                                                         | 어디서도 import 되지 않음. `getUserProfile`(서버 · 1시간 캐시) 로 실제 프로필을 읽도록 만든 서버 컴포넌트인데 `/log` 는 대신 `LogPageHeader`(세션 사용자 · 하드코딩) 를 쓴다 | `rg LogPageInfo` 는 정의 1건  |
| `entities/message.ts` `getUserProfile`                                                                                  | 위 컴포넌트에서만 사용. 프로필 응답의 `followersCount`/`followingCount`/`createdAt` 는 화면에 안 쓰임                                                                        |                               |
| `entities/message.ts` `getMessagesByUserId`, `entities/comment.ts` `getCommentList`, `entities/image.ts` `getImageList` | 서버용 함수가 정의만 있고 사용처 없음 (모두 클라이언트 `*.client.ts` 가 대신 fetch). 서버 타입 `CommentWithUser` 는 `comment-item/list` 가 타입으로 import                   | `rg` 확인                     |
| `features/common/paginator.tsx` (`Paginator`)                                                                           | 사용처 없음 (`article-paginator.tsx` 가 같은 로직을 중복 구현)                                                                                                               | `rg common/paginator` 없음    |
| `features/editor/utils/handle-line-break.ts`                                                                            | 사용처 없음                                                                                                                                                                  | `rg handleLineBreak` 정의 1건 |
| `Editor` 의 `postId` prop                                                                                               | 선언만 있고 쓰지 않음                                                                                                                                                        | `editor.tsx:21`               |
| `lib/hooks/use-mobile.ts` (`useIsMobile`)                                                                               | 사용처 없음                                                                                                                                                                  |                               |
| `lib/api/client-fetch.ts` `clientFetchRaw`                                                                              | 사용처 없음                                                                                                                                                                  |                               |
| `QUERY_KEY.LOG.USER_INFO`                                                                                               | 사용처 없음                                                                                                                                                                  | `constants.ts:33`             |
| `ui/sheet.tsx`, `ui/separator.tsx`, `ui/skeleton.tsx`                                                                   | import 하는 파일 없음 (shadcn 잔재). `@radix-ui/react-separator` 도 `ui/separator.tsx` 하나만 사용                                                                           | `rg` 확인                     |
| `rehype-stringify`, `rehype-unwrap-images`                                                                              | package.json 의존성이지만 소스에서 import 없음                                                                                                                               | `rg` 확인                     |
| `hast` 패키지 (`^1.0.0`)                                                                                                | `import type … from 'hast'` 는 `@types/hast` 가 해결. `hast` 런타임 패키지 자체가 필요한지 `[미확인]`                                                                        | `package.json:30`             |
| `toHTMLWithTOC` 가 반환하는 `toc`                                                                                       | 수집만 하고 쓰지 않음                                                                                                                                                        | `markdown.tsx:175`            |
| `PostDetail.views`, `description`(목록), `isComment`                                                                    | 타입에는 있으나 화면 사용 없음                                                                                                                                               |                               |
| `PostCard` 의 `isHide` 스타일 · `[Deleted]` 접두                                                                        | 목록이 항상 `isHide=false` 로 요청하므로 도달 불가                                                                                                                           | `post-card.tsx:20, 37`        |
| `Category.isHide`                                                                                                       | 타입에만 있음 (b-hub 가 이미 숨김 카테고리를 제외하고 반환)                                                                                                                  | `entities/category.ts:8`      |
| `app/login/page.tsx`                                                                                                    | 도달하는 링크 없음                                                                                                                                                           |                               |
| `GetPostListParams.isPublished/isHide/isNotice` (쿼리스트링 경유)                                                       | URL 에 직접 쓰면 동작할 수 있으나 UI 진입 없음                                                                                                                               |                               |
| `/edit/[id]`                                                                                                            | 도달하는 링크 없음                                                                                                                                                           |                               |
| 의존성 `embla-carousel-react`                                                                                           | `ui/carousel` → `image-modal` 에서만 사용 (연결됨)                                                                                                                           |                               |
| `lib/images/profile.jpeg`                                                                                               | `USER_INFO.image` 로 저자 카드에만 사용                                                                                                                                      |                               |

---

## 7. 현재 화면의 약점 (사실 기반)

### 7.1 정보가 비는 영역

| 영역                | 비어 있는 것                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 글 카드 (홈 · 목록) | 발췌 · 읽기 시간 · 조회수 · 대표 이미지(b-hub 가 OG 썸네일을 생성하는데 카드에는 안 씀) · 작성일(createdAt 대신 updatedAt) · 댓글 수                          |
| 홈                  | 사이트/저자 소개 · 통계 · "전체 글 보기" 동선 · Notice 가 비었을 때의 처리                                                                                    |
| 글 상세             | 이전/다음 글 · 관련 글 · 읽기 시간 · 조회수 · 수정일 표시(생성일만) · 글 내 인라인 목차(스크롤바 목차는 lg 이상 가장자리 점) · 공유 · 글 단위 `isNotice` 표시 |
| 글 목록             | 정렬 · 태그 필터 칩 · 다중 태그 · 결과 개수 · 빈 결과 안내 · 카테고리별 글 수 · 날짜 범위                                                                     |
| `/log`              | 비로그인에게 이름/이메일이 빈 프로필 (3.4), 피드에 `replyTo` 등 맥락 없음                                                                                     |
| 저자 카드           | 실제 프로필이 아니라 상수. "인증됨" 체크 아이콘이 `emailVerified: true` 상수                                                                                  |

### 7.2 흐름이 끊기는 곳

| 흐름                                            | 끊김                                                                                                                                                                                                                                      |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| admin 이 초안을 찾아 들어가기                   | 초안은 목록(`isPublished=true` 고정) · 홈 · 사이트맵 어디에도 안 나온다. 글 생성 후 `/article` 로 이동하지만 초안이면 방금 쓴 글이 안 보인다. `/edit/{id}` 는 링크가 없어 ID 를 알아야 한다. 가능한 우회는 URL 쿼리 직접 조작 `[추정]` 뿐 |
| admin 이 발행된 글을 수정하기                   | 글 상세에도 수정 버튼이 없다 (`rg "/edit/"` 결과 없음)                                                                                                                                                                                    |
| admin 이 플래그(숨김 · 공지 · 댓글 허용) 바꾸기 | bblog 안에서는 불가. b-hub SSR 어드민으로만 가능                                                                                                                                                                                          |
| admin 이 글 삭제 · 댓글 관리                    | 불가 (b-hub 어드민 라우트만)                                                                                                                                                                                                              |
| 일반 로그인 사용자                              | 로그인 상태 표시 없음, 로그아웃 불가, `/login` 도달 불가                                                                                                                                                                                  |
| 글 쓰기 → 나가기                                | `/write` · `/edit` 에는 헤더/뒤로가기가 없고 미저장 이탈 경고도 없다                                                                                                                                                                      |
| 글 쓰기 → 발행 후                               | `/article` 로 이동하지만 그 목록은 `revalidate: 60` 이라 즉시 반영은 태그 무효화에 의존 (무효화 요청은 await 되지 않음, `post.client.ts:32`)                                                                                              |
| 모바일에서 글쓰기                               | 미리보기 없음, 이미지 삭제 버튼 hover 전용, 툴바 라벨 없음                                                                                                                                                                                |
| 에디터 수정 후 재편집                           | 쿼리 캐시 때문에 오래된 초기값 가능 `[추정]` (3.6)                                                                                                                                                                                        |
| 로그 이미지만 게시                              | b-hub 가 빈 본문을 거절할 가능성 `[추정]`                                                                                                                                                                                                 |

### 7.3 타입에는 있는데 안 쓰는 필드 (요약)

- `PostDetail`: `views`, `isComment`, `isPublished`, `categoryId`, `createdAt`(목록), `description`(목록).
- `UserProfile`: 전부 (사용하는 컴포넌트가 연결되지 않음).
- `MessageWithImages`: `replyTo`, `retweetOf`, `replyToId`, `retweetOfId`, `replyCount`, `retweetCount`, `isRetweeted`, `updatedAt`, `deletedAt`, `userId`, `images[].width/height/mimeType`.
- `Image`(에셋): `r2Key`, `mimeType`, `sizeBytes`, `width`, `height`, `createdAt` (갤러리는 `id`, `url` 만).
- `CommentWithUser`: `updatedAt` (수정됨 표시 없음), `postId`.

### 7.4 기타 관찰 (사실)

- 접근성: 헤더 · 에디터 툴바가 아이콘 전용이라 `EditorButton` 에는 aria-label 이 없고, 헤더 아이콘은 aria-label 이 있다. `GoToTop` 버튼에는 aria-label 이 없다. 페이지마다 `h1` 이 둘이다 (헤더 로고 + 본문).
- 의미 구조: 카드 전체 `<Link>` 안의 클릭 `span`(태그), `<main>` 중첩, 글 카드가 `<article>` 인데 목록 `section` 에 헤딩 없음.
- 스크롤바를 전역에서 숨기고 가짜 썸을 그린다 (`globals.css:300-308`, `VirtualScroll`). 가짜 썸은 드래그 불가.
- 시각 언어: 무채색(oklch 회색 스케일) 토큰만 존재, 강조색 없음, `--radius: 0.375rem`. 폰트는 시스템 스택 (`globals.css:7-55`).
- `generateMetadata` 가 목록 · 상세 모두 서버 fetch 를 한 번 더 한다 (상세는 같은 URL 이라 요청 중복 제거 대상 `[추정]`).
- 소스에 `dayjs/locale/ko` 를 `comment-item.tsx:12` 에서 전역 설정 (`dayjs.locale('ko')`) 한다.
- 보안 미결 (이 조사 범위 밖, 기록용): CSP/보안 헤더 부재, `target=_blank` 링크의 `rel` 누락 (`user-card.tsx:38`), revalidate 인가 범위가 admin 이 아님 (`docs/PROCESS.md` 미결 항목).

---

## 8. 상수 · 환경변수

### 8.1 `lib/constants.ts` 의 `CACHE_TAG`

| 키              | 값              |
| --------------- | --------------- |
| `CATEGORY_LIST` | `categoryList`  |
| `TAG_LIST`      | `tagList`       |
| `POST_MAIN`     | `mainPostLists` |

### 8.2 `QUERY_KEY`

| 키                      | 형태                                                                                   |
| ----------------------- | -------------------------------------------------------------------------------------- |
| `AUTH.SESSION`          | `['session']`                                                                          |
| `IMAGE.LIST`            | `['imageList']`                                                                        |
| `CATEGORY.LIST`         | `['categoryList']`                                                                     |
| `TAG.LIST`              | `['tagList']`                                                                          |
| `LOG.USER_INFO(userId)` | `['logUserInfo', userId]` (미사용)                                                     |
| `LOG.MESSAGES(userId)`  | `['logMessages', userId]` (무한 쿼리는 뒤에 `'infinite'` 추가: `message.client.ts:11`) |
| `POST.GET(id)`          | `['post', id]`                                                                         |
| `POST.LIST(params)`     | `['postList', 파라미터를 키 정렬해 직렬화한 문자열]` (클라이언트에서 사용하는 곳 없음) |
| `COMMENT.LIST(postId)`  | `['commentList', postId]`                                                              |

### 8.3 환경변수 이름 (값은 읽지 않았다)

| 이름                  | 사용처                                                                                                                                                                                           | 폴백                                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | `lib/api/client.ts:4`, `client-fetch.ts:3`, `session.ts:4`, `image.client.ts:8` (폴백 `https://hub.gumyo.net`), `next.config.ts:18`, `app/sitemap.ts:13`, `article/[id]/page.tsx:20` (폴백 없음) | 일부만 있음                                    |
| `SITE_URL`            | `app/layout.tsx:13`, `robots.ts:4`, `sitemap.ts:6`, `article/[id]/page.tsx:33`                                                                                                                   | `https://blog.gumyo.net` / `https://gumyo.net` |
| `SITE_NAME`           | `app/layout.tsx:14-16, 22`, `article/[id]/page.tsx` 다수                                                                                                                                         | `Hyunseok Blog` / 빈 문자열                    |
| `AUTHOR`              | `article/[id]/page.tsx:33, 54, 57, 59, 60`                                                                                                                                                       | `Author Name` / `SITE_NAME`                    |

- `.env` 계열 파일은 읽지 않았다. 위 이름은 소스 grep 으로만 수집했다. 로컬 `.env` 존재 여부는 `[미확인]`.
- 의존성 · 도구: Next 16.x, React 19.2, React Compiler (`next.config.ts:4`), Tailwind 4, shadcn/ui(new-york, neutral), TanStack Query 5, better-auth 1.7, `output: 'standalone'`, 패키지매니저 bun (`bun.lock` lockfileVersion 1 유지).

---

## 9. b-hub API 와 현재 화면의 간극 (재디자인 입력용 사실)

| 필요할 수 있는 데이터/기능                 | b-hub 현황                                                                                                                | 근거                              |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| 글 발췌 · 읽기 시간                        | 응답에 별도 필드 없음. `description` 전문이 목록 응답에 포함됨 (페이지당 최대 100건 가능)                                 | `dto/blog/post.ts:46-60`          |
| 다중 태그 필터                             | 쿼리는 단일 `tagId`                                                                                                       | `dto/blog/post.ts:8`              |
| 정렬 옵션                                  | 없음 (`created_at desc, postId desc` 고정)                                                                                | `docs/domains/blog.md`            |
| 글 수 · 카테고리별 개수 · 통계             | 없음                                                                                                                      | 엔드포인트 목록                   |
| 글 생성 시 `isNotice`/`isHide`/`isComment` | create DTO 가 받지 않음                                                                                                   | `dto/blog/post.ts:27-33`          |
| 글 삭제                                    | `DELETE /api/blog/admin/posts/{id}` (admin) 존재, bblog 미사용                                                            | `docs/domains/blog.md:119`        |
| 댓글 관리(admin)                           | `/api/blog/admin/comments*` 존재, bblog 미사용                                                                            | `docs/domains/blog.md:121-123`    |
| 이전/다음 글                               | 전용 엔드포인트 없음                                                                                                      |                                   |
| 조회수                                     | 응답에 `views` 포함, `GET /posts/:id` 가 호출마다 +1                                                                      | `docs/domains/blog.md`            |
| 프로필 (이름 · 이미지 · 팔로워 수)         | `GET /api/blog/messages/user/{id}/profile` 존재, 소개문/위치/직함 필드 없음                                               | `dto/blog/message.ts:35-43`       |
| 메시지 좋아요/북마크/답글 수               | 테이블만 있고 미배선                                                                                                      | `docs/domains/blog.md:59-60`      |
| 썸네일                                     | `GET /api/blog/posts/{id}/thumbnail` (1200×630 PNG, 공개 필터 없음) 이미 존재, 카드/OG 에서 OG 만 사용                    | `docs/domains/blog.md:72`         |
| 비admin 의 비공개 접근                     | 서버가 `isPublished=true`·`isHide=false` 강제, 상세는 404                                                                 | `route/blog/post.ts:29-31, 56-58` |
| b-hub 디자인 시스템 문서                   | `b-hub/docs/DESIGN.md` 를 blog 문서가 "블로그 프론트 디자인 시스템(프론트 소비 측)" 으로 언급 (이 조사에서 열어보지 않음) | `docs/domains/blog.md:최하단`     |

---

## 10. 확인하지 못한 항목

| 항목                                                                                                     | 이유                                                                                                                 |
| -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `scrollbar-toc` 라이브러리 내부 동작 (헤딩 수집 · 스크롤 오프셋 · 활성 표시)                             | 로컬 `node_modules` 에 패키지가 설치돼 있지 않음                                                                     |
| 서버 fetch 에 `Cookie` 헤더를 붙이는 구조가 라우트 정적/동적 판정과 fetch 데이터 캐시 분리에 미치는 영향 | 빌드 로그 · Next 문서 대조 안 함                                                                                     |
| 에디터 Enter 의 `U+200B` 가 저장 본문에 남는지와 그 영향                                                 | 브라우저 실행 안 함                                                                                                  |
| 로그 이미지만 게시 시 b-hub 400 여부, 비밀글 작성자 본문 가시성, 편집 재진입 시 오래된 초기값            | 코드/DTO 비교만, 실제 호출 안 함                                                                                     |
| 코드 블록 `className` 부재 시 `pre` 컴포넌트 예외 가능성                                                 | 실행 안 함                                                                                                           |
| 세션 쿠키의 도메인 · 속성, 로컬 `.env` 값                                                                | 환경 파일 열람 금지                                                                                                  |
| 실제 렌더 화면의 시각 상태 (반응형 줄바꿈, 빈 상태, 에러 상태)                                           | 서버를 띄우지 않고 코드만 읽음 (로컬에는 b-hub 접속 환경이 없다는 메모가 있음: 세션 메모리 `bblog-local-verify-env`) |
| `hast` 런타임 패키지 필요성                                                                              | 의존성 트리 확인 안 함                                                                                               |
