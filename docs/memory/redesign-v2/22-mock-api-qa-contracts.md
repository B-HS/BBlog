# 22 — 목 API 서버와 루트 대상 검증 도구 사용 계약 (B3)

- 작성일: 2026-12-16
- 출처: 구현 Workflow B3 의 반환값. 실제 파일과 다르면 실제 파일이 기준이다.

## 1. 목 API 기동

- `cd /Users/hyunseokbyun/development/bblog/mockup && bun run mock-api` → http://localhost:4100. 기동 로그: `[mock-api] http://localhost:4100 에서 대기 중 (계약 스키마 32개, 시계 ...)`. 요청마다 `[mock-api] METHOD 경로 상태 ms viewer=` 한 줄이 찍힌다(/fixtures 는 오류일 때만).
- 계약 스모크(목 API 가 떠 있어야 함): `bun run mock-api:smoke [--api http://localhost:4100]`. 시작과 끝에 /__mock/reset 을 부른다. 출력 끝줄은 `contract smoke: 119 checks, 0 failed, root schemas 32`.
- 선택 환경변수: `MOCK_APP_ORIGIN`(기본 http://localhost:3000). /__mock/viewer 의 상대 경로 next 와 sign-in 의 callbackURL 기본값을 정한다.
- 루트 앱을 물리는 법
    - 빌드: `cd /Users/hyunseokbyun/development/bblog && NEXT_PUBLIC_API_URL=http://localhost:4100 SITE_URL=http://localhost:3000 IMAGE_DEV_ORIGIN=http://localhost:4100 bun run build`. 목 API 가 떠 있어야 한다.
    - 기동: `PORT=3000 node_modules/.bin/next start -p 3000` 또는 `next dev`. `output: standalone` 경고가 나지만 그대로 뜬다.
- 계약 위반이 나면: 목 API 가 그 응답을 500 `{success:false,error:{code:'INTERNAL_ERROR',message:'[mock contract] ...'}}` 로 바꾸고 헤더 `x-mock-contract-violation` 을 단다. 서버 로그에는 `[mock-api] 계약 위반 ...` 과 zod 오류가 남는다.

## 2. 보는 사람 전환

- 쿠키 `mock_viewer=guest|user|admin`(HttpOnly, Path=/, SameSite=Lax). localhost 쿠키는 포트를 가리지 않으므로 루트 앱(3000/3020) 서버 전달과 브라우저 직접 호출 모두에 실린다. 쿠키가 없으면 guest 다.
- 브라우저: `http://localhost:4100/__mock/viewer?as=admin&next=/article` 은 쿠키를 설정하고 앱으로 302 이동한다. next 가 없으면 JSON `{viewer}` 를 준다.
- better-auth 흉내
    - `/api/auth/sign-in/social` 은 `mock_viewer=user` 를 설정하고 `{url: callbackURL, redirect: true}` 를 돌려준다.
    - `/api/auth/sign-out` 은 쿠키를 지운다.
    - `/api/auth/get-session`: guest 면 `null`, 아니면 `{session, user:{id,name,email,image,role,...}}`.
    - user: u-visitor-1 김하늘, role 'user', image null.
    - admin: OWNER_USER_ID, Hyunseok Byun, role 'admin', image http://localhost:4100/fixtures/profile.jpeg.
- 촬영 도구: `--viewer guest|user|admin` 은 첫 이동 전에 쿠키를 넣는다. root 목록에서는 항목마다 viewer 가 있고 `--viewer` 가 이를 덮는다.
- curl 이나 스크립트: `-H 'Cookie: mock_viewer=admin'`.

## 3. 시계 (모든 공개 판정 · 상태 · savedAt 이 쓴다)

- `GET /__mock/clock` 은 `{now, realNow, offsetSeconds}` 를 돌려준다.
- `?now=2026-12-20T09:00:00+09:00` 은 그 시각으로 맞춘다. `?advance=700` 은 초 단위로 앞당긴다. `?reset` 은 실시간으로 되돌린다.
- 시계는 실시간에 오프셋을 더해 흐른다. 그래서 46 은 기동이나 reset 뒤 10분이 지나면 저절로 공개된다. 이때 30번 화면('다음 없음')이 달라진다.
- 46 을 다시 예약 상태로 만들려면 `/__mock/reset` 을 부른다.

## 4. 장애 주입 · 초기화

- `GET /__mock/fail?path=/api/blog/tools&status=500&times=1` 이 기본형이다.
    - path 가 `*` 로 끝나면 접두 일치다(예: `/api/blog/posts/*`).
    - `delay=ms` 는 느린 응답이다. status 없이 쓰면 지연 뒤 정상 응답한다.
    - `method=PUT` 으로 메서드를 거른다. `times=0` 이면 지울 때까지 계속된다. 기본값은 times=1, delay=0.
- 오류 본문은 상태 코드에 맞는 b-hub 봉투이고, 응답 헤더 `x-mock-fault` 가 붙는다.
- `/__mock/fail?clear` 는 모두 지운다. 쿼리 없이 부르면 목록을 준다. /__mock/* 와 /fixtures/* 에는 걸리지 않는다.
- `GET /__mock/reset[?dataset=empty]` 는 데이터 · 시계 · 장애를 모두 초기화한다.
    - empty 데이터셋: 글 · 댓글 · 로그 · 이미지 · 카테고리 · 태그가 0 이고 TOOLS 7 만 있다.
- `GET /__mock/state` 는 시계, 장애, 개수, 글마다 상태 · revision · 작업본을 보여 준다.

## 5. 초기 데이터 특수 id (`mockup/mock-api/seed/mock-seed.constant.ts` 의 MOCK_POST_ID)

- 1: 첫 글(이전 없음)
- 12 · 35 · 40: 공지. 40 은 공지 상세.
- 36: 짧은 글(헤딩 없음)
- 38: 댓글 닫힘(POST 댓글은 403)
- 39: 오래된 작업본(revision '3.2', draft.isStale true)
- 41: 긴 글 + 작업본
    - revision '2.1', draft 본문에 'QA-REVISING-41' 문장이 있다.
    - 본문 이미지 2장(webp 1200x640, images 메타 있음)
    - 댓글 7개. 비밀 댓글은 15(user 본인), 16(남의 것). user 의 일반 댓글은 17.
- 42: 최신 공개 글(46 공개 전에는 다음 없음, 갤러리 이미지 1장)
- 43 · 44: 초안
- 45: 숨김
- 46: 예약
    - 공개 시각 = 목 시계 + 10분
    - 카테고리 2(Next.js), 태그 3 · 7
    - 제목 '예약 발행 시험 글: ...', 댓글 1개
- 47: categoryId null 초안
- 9999: 없는 글
- 상태별 개수: published 42 · scheduled 1 · draft 3 · hidden 1 · revising 2
- 로그 35개(1쪽 10개, 4쪽까지). 이미지 라이브러리 11개(갤러리 9 + 본문 2).
- 카테고리 7개, 태그 24개, TOOLS 7개(아이콘 box · mail · flame · calendar · clover · image · file-text).

## 6. 이미지

- 모든 이미지는 목 API 출처의 절대 주소다: 본문 `http://localhost:4100/fixtures/post/*.webp` 와 `/fixtures/gallery/*.webp`, 로그 `/fixtures/log/log-NN.webp`, 아바타 `/fixtures/profile.jpeg`.
- `.webp` 는 같은 이름의 SVG 를 sharp 로 래스터화해 준다. Cache-Control 은 immutable 이다.
- 업로드 3단계
    1. `POST /api/blog/images/prepare` 가 uploadUrl 로 `http://localhost:4100/__mock/upload` 를 준다.
    2. multipart 업로드는 `{success:true,url}` 을 받는다. 파일은 `/fixtures/uploads/{assetId}.{ext}` 로 서빙되고, 크기는 sharp 로 읽는다.
    3. GET /images 에 나타난다.
- 로그에 붙인 이미지는 /images 목록에서 빠진다.
- CORS: Origin 이 http://localhost:* 또는 127.0.0.1:* 이면 반사하고 credentials 를 허용한다. preflight 는 204 다.

## 7. 루트 대상 촬영 · 검사 (cwd mockup)

- 한 화면
    - `bun run shot --base http://localhost:3000 --url /article/41 --viewer admin --width 1440 --height 900 --out screenshots/<라벨>/x.png --audit-lines`
    - `--api-origin`(기본 http://localhost:4100)은 외부 요청으로 세지 않는다.
- 전체 선 검사: `bun run shots --screens-file root --base http://localhost:3000 --no-shots --audit-lines [--ids 23-39] [--screens article-detail] --out screenshots/<라벨>`
    - `--screens-file root` 의 기본 base 는 3000 이다.
- 뷰포트 검사: `bun run shots --screens-file root --viewport-shots --audit-lines [--no-shots] --out ...`
- 상호작용 단계(INTERACTION_STEPS)는 시안 id 그대로 적용된다. 31 · 32 는 끈다. 화면이 아직 자리 표시이면 `--no-steps` 를 준다.
- 빈 · 오류 상태 화면
    - 기본 실행에서는 빠진다.
    - empty: `/__mock/reset?dataset=empty` 뒤 `--scenario empty`(5 · 6 · 20 · 43 · 44)
    - error: 항목 description 의 `/__mock/fail?...&times=0` 뒤 `--scenario error`(8 · 22 · 38 · 46 · 59). 기대 상태 500 은 미확인이다.
- root 목록(scripts/root-screens.constant.ts)
    - 시안 id 그대로: 2-6, 8-20, 22-33, 38-44, 46, 50, 55-57, 59-64, 66. 31 · 32 는 /preview/43 · /preview/45.
    - 루트 전용 69-81: status=scheduled · revising · public, /preview/46 · /preview/41, /article/46 손님 404, /preview/43 손님 404, /log/page/2, /log/page/99 404, /edit/46 · 47 · 39, /write 손님 404.
    - 각 항목: { id, screen, variant, url, viewer, expectedStatus, scenario, hasSteps, description }.

## 8. qa 스크립트 (cwd mockup, 앱과 목 API 가 떠 있어야 함)

- 공통 옵션: `--base http://localhost:3000`, `--api http://localhost:4100`, `--out screenshots/qa`.
- 출력 형식: 줄마다 `ok|FAIL|skip  [그룹] 항목 — 상세`, 끝줄 `<이름>: N checks, F failed, S skipped, report screenshots/qa/<이름>.json`. 실패가 있으면 종료 코드 1 이다. 시작할 때 /__mock/reset 을 부른다.
- `bun run qa:http [--skip-cache]`
    - 상태 코드(404 · 308 포함), content-type, 헤더(.md 의 X-Robots-Tag · Link)
    - `<head>` 의 title · canonical(SITE_URL 은 --base 출처로 가정) · robots · og · twitter · markdown alternate
    - JSON-LD 파싱과 필수 속성, 본문 · 댓글 텍스트, 비밀 댓글 원문 · 작업본 문장이 없는지
    - ISR: `<template id="B:` 없음, cache-control s-maxage=300 + stale-while-revalidate, 두 번째 요청 x-nextjs-cache HIT. 동적: no-store.
    - OG PNG 크기 4변형, GPTBot · Twitterbot UA 메타
    - dev 서버에서는 `--skip-cache` 를 준다.
- `bun run qa:leak [--appear-timeout 360] [--skip-appear]`
    - 공개 전 API: 목록 · 검색 · 피드 · 이웃 · 상세 · 댓글 · 썸네일
    - 공개 전 앱: 홈 · 목록 · 검색 · 카테고리 · 태그 · 공지 · 2쪽 · 상세 42/41/39 · 로그인 · 로그 · sitemap · feed · llms · .md 에 46 · 43 · 44 · 45 · 47 · 작업본 문장이 없는지. 각 페이지에는 공개 내용 대조군이 있다. 46 · 43 · 44 · 45 · 47 의 /article · .md · OG · /preview · /edit 은 404.
    - 그 뒤 시계를 +700초 옮기고 API 즉시 반영(카테고리 · 태그 글 수 +1 포함)을 본다.
    - 앱은 15초 간격으로 두 번씩 요청하며 나타남을 기다린다(기본 360초).
    - 끝에 reset 한다. 앱 ISR 캐시에는 46 이 최대 300초 남는다.
- `bun run qa:images`
    - /article/41 · /article/42 · /log 를 380(dpr2) · 768 · 1440 · 2560 에서 본다.
    - 모든 img 의 src, 본문 img 의 /_next/image · srcset · sizes · width/height · 첫 장 eager 나머지 lazy · opacity, 요청 w 가 표시 폭×DPR 이상 중 가장 작은 후보인지
    - 로그 썸네일 srcset · sizes, 모바일 배너(log-banner-strip) 요청 0, md 이상 배너 요청
    - 선택자: `[data-slot='post-prose'] img`, `[data-slot^='log-']`.
- `bun run qa:drafts`(Playwright, 1920x1080, admin 쿠키)
    - 시나리오: 새 글 자동 저장 → /edit/{id} 주소 교체 · 41 작업본 저장 → 공개 불변 → '변경 발행' 반영 · 두 편집기 충돌 409 → '내 내용으로 덮어쓰기' · '작업본 버리기' + 확인 · 저장 실패 주입 → 새로고침 → '복원' · '예약'(radio 나 tab) → '예약 발행' → '예약 변경' → '예약 취소' + 확인
    - 선택자 · 문구: `#editor-title`, `#editor-body`, `[role='alertdialog']`, 문구 '저장됨 HH:mm' · '저장 실패' · '다른 곳에서 이 글이 바뀌었습니다'.
    - B7 은 이 id · 문구를 맞추거나, 다르면 메인 세션이 scripts/qa/qa-drafts.ts 의 EDITOR_SELECTOR · EDITOR_TEXT 를 고친다.

## 9. 응답 계약 요점 (b-hub 와 같게)

- 봉투
    - 성공 `{success:true,data}`, 목록 `{success:true,data:[],pagination:{page,limit,total,totalPages}}`
    - 오류 `{success:false,error:{code,message}}`, 검증 실패 `{success:false,data,error:issues[]}`(400)
    - 없는 경로는 404 NOT_FOUND.
- 글
    - 비admin 의 status · isPublished · isHide 는 무시한다. view 기본은 full.
    - 상세의 이웃은 공개 글일 때만 있다. 공개 글을 상세 조회하면 조회수가 오른다.
    - 비공개 글의 댓글 GET · POST 는 404 BLOG_POST_NOT_FOUND. 비밀 댓글은 작성자 · admin 에게만 원문이다.
    - 시각은 ISO UTC(…Z) 다.
- revision 은 '{posts.revision}.{draft.revision 또는 0}'. 저장 · 발행 시 다르면 409 BLOG_POST_CONFLICT, force:true 면 통과한다.

## 계획과 다르게 한 것

- Server: node:http createServer running on the Bun runtime, not Bun.serve. The mockup has no @types/bun and I am not allowed to add dependencies, so `Bun.serve` would fail the mockup typecheck. Handlers use Web Request/Response, so switching later only means swapping the entry file (mockup/mock-api/server.ts plus http/node-bridge.ts).
- Contract schemas: no zod copy as in plan B3/6.5. The root's real entities/*.schema.ts, lib/auth/session.schema.ts and lib/api/api-response.schema.ts are loaded at runtime with a dynamic import. The mockup tsc applies the mockup's paths, so it cannot follow the root files' `@lib/*` aliases; a static import is not possible. Bun resolves each file with its nearest tsconfig, so the dynamic import works. The loaded value is narrowed from unknown with `instanceof z.ZodType`, which works across zod instances in v4 (checked). Response-building types are local to the mock; correctness is guaranteed by runtime validation and the smoke.
- Extra script beyond plan 6.2: `mock-api:smoke` (the contract smoke).
- Images: plan 6.5 serves fixtures as-is. I serve body, log and gallery images as `.webp` rasterized from the fixture SVGs with sharp. next/image treats `.svg` as unoptimized, which leaves no srcset, so qa:images could not check anything. Uploads are served under `/fixtures/uploads/` so the body-image size lookup (toR2Key) can find them.
- Extra data and features not in the plan: post 39 stale working copy (for the stale-draft UI), one seeded comment on 46 (for the leak check), empty dataset `/__mock/reset?dataset=empty`, `/__mock/state`, `delay` and `method` parameters on fault injection, `times=0` (persist until cleared), `/__mock/fail?clear`, and the b-hub `GET /api/blog/admin/posts`, `PATCH /api/blog/admin/posts/:id` and `/api/blog/posts/:id/thumbnail` (generated PNG, public posts only).
- CORS: the plan reflects only `http://localhost:3000`. I reflect any http://localhost:* or 127.0.0.1:* origin because this check uses 3020.
- Root screen list: besides the plan's exclusions (state=loading, block=*), I also dropped 51 (write save-failure Alert) and 65 (login failure), which need an interaction to appear, and 1 · 67 · 68 (mockup-only pages). The empty and error variants are listed but only run with `--scenario empty|error`: mock state is global and public fetches carry no cookie, so they cannot be isolated per capture. I added 13 root-only entries, ids 69 to 81.
- screenshot.ts: `--screens-file root` defaults base to http://localhost:3000. Both tools treat `--api-origin` (default 4100) as local, not external. Without this, browser direct calls, avatars and images from the mock would count as external-request failures. Neither change is in the plan.
- Comments: plan 4.3 does not spell out details, so I decided: GET for a post that does not exist also returns 404, and the POST public check applies to admin too (preview pages have no comments).
- qa:leak: the plan does not have this; I added positive controls (public content must be present) per page so passes on placeholders are not meaningless.
- docs/PROCESS.md was not updated: the task limits me to the files B3 owns, so the main session needs to record it.

## 남은 문제

- sharp is not in mockup/package.json. I use the copy already in node_modules (Next's optional dependency) for SVG→webp rasterizing, thumbnail PNGs and upload size reading. If it disappears, images and thumbnails fail. The main session should decide whether to add `sharp` to mockup devDependencies (I am not allowed to add dependencies).
- @types/bun is not in the mockup, so the server uses node:http instead of Bun.serve. If adding @types/bun is approved, switching to Bun.serve is a small change to server.ts.
- The current root build (.next) was made with SITE_URL=http://localhost:3020. Before the main session runs screen bundles on 3000, it needs to rebuild with `SITE_URL=http://localhost:3000`, or canonical checks in qa:http will differ.
- ISR cache caveat: qa:leak (+700s on the clock) and qa:drafts (published change on 41) change data. `/__mock/reset` does not clear Next's ISR cache, so changed pages can stay in the root app for up to 300 seconds. Rebuild or wait before running screen or line checks. The mock clock runs in real time, so 46 becomes public 10 minutes after mock start or reset; screen 30 ('다음 없음') then changes. Call reset to put it back.
- The expected status 500 for error-scenario screens (8 · 22 · 38 · 46 · 59) is unverified. Which status the error boundary returns has to be checked by the screen bundles (B4 to B8). In `next start`, ISR pages that are already built serve the cached copy, so the error screen is only seen in dev.
- qa:drafts guesses some selectors and texts for UI that B7 creates: the schedule mode is assumed to be a radio or tab named '예약', the save marker text '저장됨 HH:mm' / '저장 실패', and the confirm buttons in `[role='alertdialog']` (버리기 / 작업본 버리기 / 예약 취소). The scheduled-publish scenario assumes B7 pre-fills a default reservation time. If B7 differs, EDITOR_SELECTOR / EDITOR_TEXT in scripts/qa/qa-drafts.ts must be adjusted; B7 does not own that file, so the main session has to do it.
- qa:http expectations come from plan section 2.4 (titles such as `Next.js 글 | Hyunseok Blog`, `글 - 2쪽 | ...`, `로그 - 2쪽 | ...`, canonical = --base origin + path, ISR cache-control parts `s-maxage=300` and `stale-while-revalidate`). If B10 legitimately renders differently, those expectations need adjusting. The query names `?notice=true` and `?status=public` were taken from the mockup and plan; B4 has to confirm them.
- The b-hub comment rules (non-public post → 404, masking by viewer) belong to H3, which is not implemented yet; the mock follows plan 4.3. The write path mirrors the uncommitted H2b code in b-hub as of now (service/domain/blog/post.ts). If H2b changes, check the mock's post-write.ts against it.
- Current root app state (seen while running the scripts, for B4 to B10): 404 routes return 200 (/article/43 · 46, /write for user and guest, /edit/41 for guest, /preview/43 for guest, /log/page/99). There is no `<head>` metadata or JSON-LD. /feed.xml · /llms.txt · /article/{id}.md · /og/* do not exist. robots.txt has no `Disallow: /api/`. The default Next not-found h1 border-e leaves open vertical line ends.
