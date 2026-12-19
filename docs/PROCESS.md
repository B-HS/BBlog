# PROCESS — bblog (b-hub 연동 업데이트 · 보안 · admin 제거 · 리팩토링)

> 베이스 룰: `~/.claude/convention/*`. 합의: [docs/acknowledge/2026-07-10-hub-sync-decisions.md](./acknowledge/2026-07-10-hub-sync-decisions.md)
> 패키지매니저: **bun** (2026-09-06 pnpm 에서 전환 — [docs/acknowledge/2026-09-06-bun-migration.md](./acknowledge/2026-09-06-bun-migration.md)). 커밋: 영어 명령형 평문, 브랜치 vercel.

## 작업 1 — 의존성 최신화 · 기준선 검증 (Phase 1)

- [x] a. pnpm 으로 전체 의존성 최신화 (typescript 5.x 유지 · @types/node major 유지, lucide-react 1.x 등 major 는 공식 문서 확인 후 마이그레이션)
- [x] b. next 16 최신(16.2.x) + React Compiler 활성 유지 확인
- [x] c. 검증: `pnpm exec tsc --noEmit` → `pnpm build`
- [x] d. 커밋 (영어 평문)

## 작업 2 — 보안 (Phase 2)

- [x] a. Workflow(opus·xhigh) 심층 보안 감사
- [x] b. `/api/revalidate` · `/api/revalidate/path` 무인증 수정 (시크릿 또는 세션 검증)
- [x] c. 감사 발견 이슈 중 심각·운영 지장 이슈 즉시 수정
- [x] d. 리포트를 docs/ 에 기록 + 커밋

## 작업 3 — admin 페이지 제거 (Phase 4)

- [x] a. `app/admin/` (page + role 게이트 layout) 제거
- [x] b. `widgets/admin/` 5개 컴포넌트 제거 (admin-panel · admin-sidebar · comments-table · posts-table · users-table)
- [x] c. `entities/admin.client.ts`(훅 8개) + `entities/admin.ts` 제거
- [x] d. `lib/constants.ts` 의 QUERY_KEY.ADMIN 제거
- [x] e. 고아가 되는 `ui/sidebar.tsx` · `ui/table.tsx` 제거
- [x] f. 검증(tsc + build) 후 커밋

## 작업 4 — 컨벤션 리팩토링 (Phase 4, 합의 11번)

- [x] a. useCallback 제거 4파일 (features/editor/hooks/use-content-editable · use-shortcuts · use-history · use-keyboard-handler) — React Compiler 위임
- [x] b. barrel 제거 (features/editor/hooks/index.ts · utils/index.ts) — 직접 경로 import 로 전환
- [x] c. QUERY_KEY 전부 배열화 + POST.LIST 파라미터 정렬 직렬화
- [x] d. queryOptions 팩토리 도입 (entities/*.client.ts) + useQuery 수동 제네릭 제거
- [x] e. interface → type 전환 (HTML 속성 확장 제외)
- [x] f. TanstackQueryProvider staleTime 60_000 명시
- [x] g. dead code 제거: entities/log.* · entities/admin.ts 미사용 서버함수 · 빈 shared/ · components/ 잔재 · 주석 1건(app/api/revalidate/route.ts)
- [x] h. 검증 후 커밋

## 작업 5 — 에디터 undo 시 "undefined" 버그 수정 (2026-09-06)

- [x] a. 원인 분석 — use-history 의 배열/인덱스 분리 상태가 500개 상한에서 어긋나 `history[index-1]` 이 undefined (상세: [docs/bug/2026-09-06-editor-undo-undefined.md](./bug/2026-09-06-editor-undo-undefined.md))
- [x] b. 재현 — 수정 전 훅을 브라우저 하네스로 520타 후 undo → undefined 확인 ([docs/utils/editor-history-repro-harness.md](./utils/editor-history-repro-harness.md))
- [x] c. 수정 — useHistory 를 단일 ref `{ entries, index }` 로 재작성(대기 저장 flush · isUndoRedo 제거), useShortcuts 의 undo/redo 중복 경로 제거, edit 페이지는 로드 완료 후 Editor 마운트
- [x] d. 검증 — 하네스 3개 시나리오 수정 후 정상, tsc · prettier · next build 통과
- [x] e. 커밋·푸시·머지 — fix 4599bc8 + docs 커밋을 fix/editor-undo-history 브랜치에서 PR 로 vercel 에 머지

## 작업 6 — Vercel Web Analytics 도입 · 패키지매니저 bun 전환 (2026-09-06)

- [x] a. `app/layout.tsx` body 끝에 `@vercel/analytics/next` 의 `<Analytics />` 추가 (공식 quickstart 기준)
- [x] b. 사용자 확인 후 bun 으로 완전 전환 — `bun install` 이 pnpm-lock 을 마이그레이션해 `bun.lock` 생성, `pnpm-lock.yaml` · package.json `pnpm` 필드 제거
- [x] c. `bun add @vercel/analytics` (2.0.1)
- [x] d. 검증 — tsc 0 오류, prettier 통과, `bun run build` 통과, 차단된 postinstall 없음(`bun pm untrusted`)
- [x] e. 커밋·푸시 — d43c1b6(build: bun 전환) · 83dee78(feat: Analytics) · docs 커밋을 vercel 에 직접 커밋 후 푸시
- [x] f. 배포 실패 대응 — Vercel bun 1.3.14 가 lockfileVersion 2 를 못 읽어 락파일 무시·next 16.3.4 로 상승·빌드 실패. v1 형식으로 재생성해 커밋 4fb4dfa (상세: [docs/bug/2026-09-06-vercel-bun-lockfile-version.md](./bug/2026-09-06-vercel-bun-lockfile-version.md))
- [ ] g. 배포 후 Vercel 대시보드에서 Analytics 페이지뷰 수집 확인 (사용자)

## 작업 7 — Sharpening 재디자인 v2 (2026-12-15 ~, 브랜치 style/sharpening)

> 합의: [docs/acknowledge/2026-12-15-redesign-v2.md](./acknowledge/2026-12-15-redesign-v2.md). 순서는 시안 -> 수정 · 컨펌 -> 구현(b-hub API 포함). 메인 세션은 오케스트레이션, 실작업은 Workflow 의 opus · sonnet 에이전트.

### 7-1. 시안 (완료)

- [x] a. 기존 `style/sharpening` 브랜치 삭제(로컬 `640bec9`, 원격 `c98df3a`), `vercel` 에서 같은 이름으로 새 브랜치 생성
- [x] b. 첫 시도의 결정 · QA 기록을 `docs/history/2026-12-09-sharpening-first-attempt/` 로 복원
- [x] c. 조사 3종: bblog 화면 현황, b-hub 블로그 API, Sharpening 브리프 (`docs/memory/redesign-v2/01~03`)
- [x] d. 기획안: 페이지별 명세, API 변경 제안(필수 2 · 권장 6 · 선택 2), fixture 타입 계약, 시안 제작 계획 (`docs/memory/redesign-v2/04-plan.md`)
- [x] e. 시안 앱 기반: `mockup/` 스캐폴드, Sharpening 설치(`vendor/sharpening/`), 테마, 공용 크롬, fixture, 변형 전달, 스크린샷 도구 (커밋 `60c1a83` · `83b28be`, 사용 계약 `docs/memory/redesign-v2/05-mockup-contracts.md`)
- [x] f. 페이지 시안 1차: `/`, `/article`, `/article/[id]`, `/log`, `/write`, `/edit/[id]`, `/login`, not-found, 로딩 · 빈 상태 · 오류, 시안 목차 `/mockup` (커밋 `60be18b`, 보고 `docs/memory/redesign-v2/07-pages-report.md`)
- [x] g. 검증: 시안 앱 타입체크 · 빌드 통과, 기본 검사 542건 · 세로선 검사 1,111건(폭 15종) · 세로가 큰 뷰포트 816건 실패 0, 독립 리뷰 지적 12건 중 9건 수정 (`docs/memory/redesign-v2/08-revision-1-report.md`)
- [x] h. 루트 앱은 `mockup/` 의 영향을 받지 않음(루트 `tsc --noEmit` 통과, 푸시한 커밋 `2afd5b4` 의 Vercel 빌드 성공), 커밋 · 푸시

### 7-2. 수정 · 컨펌 (완료, 2026-12-16 구현 지시)

- [x] a. 검토 1차 반영 (`docs/memory/redesign-v2/06-review-round-1.md`, 결과 `08-revision-1-report.md`)
    - [x] R1-0 푸터는 홈에만 (ABOUT · TOOLS 두 칸과 저작권 줄)
    - [x] R1-1 글 목록: 필터 레일 + 목록형, 쪽 크기 24, 화면 아래에 붙는 하단 바
    - [x] R1-2 홈에서 주인 카드 제거 (왼쪽 열 488px + 최근 글 카드)
    - [x] R1-3 로그: 위에 프로필, 아래에 무한 스크롤 피드
    - [x] R1-4 본문 `max-w-4xl` 제거 (2560px 이상의 댓글 열 배치는 사용자 결정 대기)
    - [x] R1-5 세로선을 공용 트랙(`mockup/lib/layout/site-track.constant.ts`)으로 정렬, 세로선 검사 도구 추가(`bun run shots --no-shots --audit-lines`) (`docs/feedback/2026-12-16-collinear-lines-and-user-viewport.md`)
    - [x] 공통: 폭 1440 과 세로가 큰 뷰포트로 전 화면 확인
- [x] a-2. 검토 2차 반영 (`docs/memory/redesign-v2/09-review-round-2.md`, 결과 `10-revision-2-report.md`)
    - [x] R2-1 상세의 왼쪽 패널 폭을 488px 에서 레일 폭 256px(`WRITTEN` 칸과 같은 폭)로
    - [x] R2-2 글쓰기 진입점은 변경 없음(admin 헤더의 `글쓰기` 셀 유지, 아바타 메뉴에는 넣지 않음)
    - [x] R2-3 2560px 이상 상세의 본문 폭은 그대로
    - [x] R2-4 로그인의 소개 블록을 왼쪽 열로
    - [x] R2-5 2560px 이상 로그 행은 그대로
- [x] a-3. 검토 3차: 사용자가 2차 반영본 확인
- [x] b. 기획안의 결정 대기 항목과 API 변경 제안 채택 여부 확정

### 7-3. 구현 (진행 중)

기준 문서는 `docs/memory/redesign-v2/15-implementation-plan.md`, 사용자 결정은 `docs/acknowledge/2026-12-16-redesign-v2-implementation.md`.

- [x] a. b-hub API 추가 · 수정(`feat/blog-redesign-api`, 푸시됨. dev 병합은 안 함): 스키마 · 읽기 · 쓰기 · 주변 · 어드민, 독립 리뷰와 수정, 운영 DB 스키마 반영 · 백필 · 시드
- [x] b. bblog 바닥: 의존성 · 설정 · 글꼴, 데이터 계층, 공용 셸
- [x] c. bblog 화면: 홈 · 목록 · 푸터, 상세 · 댓글 · 미리보기, 로그, 에디터(임시저장 · 예약), 로그인 · 404 · 오류, OG 이미지
- [x] d. b-hub 리뷰에서 바뀐 계약 반영, 옛 의존성 19개 제거
- [x] e. SEO · JSON-LD · GEO: 페이지별 메타, 사이트맵, robots, RSS, llms.txt, 글 마크다운 주소
- [x] f. 프로덕션 빌드에서 최종 검사: HTTP 162 · 이미지 118 · 임시저장 32 · 비공개와 예약 글 노출 80 · 화면 선 858(+ 에디터 126) 실패 0
- [x] g. 독립 리뷰(보안 · 렌더링 · 에디터)와 지적 수정(`docs/memory/redesign-v2/25-final-review-and-real-data.md`)
- [x] h. 실제 MySQL 에서 쓰기 경로 확인(사용자 승인, 숨김 글 1편 생성 후 삭제, 19항목 통과, 기존 글 28편 그대로)
- [x] i-1. b-hub 운영 반영(사용자 승인, dev `f819f50`): 배포 전후 공개 글 23편의 순서와 기존 값 동일, 백필 대상 0
- [x] i-2. bblog 운영 반영(사용자 지시, 2026-12-17): 이전 버전을 `vercel-v1`(`f1bb162`)로 보존하고 `vercel` 에 병합(`537bf3f`), 배포 성공, 백필 대상 0. blog.gumyo.net 에서 글 23편의 페이지 · OG · `.md` 69개 200, 비공개 경로 404, 화면 5곳 콘솔 오류 0
- [ ] i-3. 운영에서 사용자 확인: GitHub 로그인, 글쓰기 · 임시저장 · 예약, 공유 카드
- [ ] j. `mockup/` 제거(계획 6.7)

이어 갈 때 로컬 서버: 목 API `cd mockup && bun run mock-api`(4100), 루트 앱 `NEXT_PUBLIC_API_URL=http://localhost:4100 SITE_URL=http://localhost:3000 IMAGE_DEV_ORIGIN=http://localhost:4100 node_modules/.bin/next dev -p 3000`. admin 으로 보기는 http://localhost:4100/__mock/viewer?as=admin 을 먼저 연다.

## 작업 8 — 코드 블록 가상 스크롤 · 소개와 TOOLS 설정 화면 (2026-12-17)

> 계약: [docs/memory/site-links/01-plan-and-contract.md](./memory/site-links/01-plan-and-contract.md)

- [x] a. Sharpening `CodeBlock` 가로 스크롤을 `VirtualScroll` 로 변경(Sharpening `260bb57`), 새 패키지를 `vendor/sharpening/` 에 반영. 파일 이름이 같으면 `bun install` 이 건너뛰므로 `bun add ./vendor/...tgz` 로 잠금 파일의 해시까지 갱신한다
- [x] b. b-hub: `site_tools.section` 컬럼, `GET /api/blog/site-links`, `GET · PUT /api/blog/admin/site-links`. 운영 DB 반영 · 배포(`fb8adf3`) · 소개 4건 시드 완료
- [x] c. bblog: 관리자 전용 `/settings`(소개 · TOOLS 추가 · 수정 · 삭제 · 순서 · 숨김), 소개 링크를 쓰던 푸터 · 글 왼쪽 패널 · JSON-LD · `llms.txt` 를 DB 값으로 변경
- [x] d. README 사진과 기술 목록 갱신
- [x] e. bblog 운영 반영(`vercel` `72ea251`, 사용자가 직접 푸시). 운영 글 5편의 코드 블록 104개에 브라우저 스크롤바 없음, 푸터와 글 왼쪽 패널의 소개 링크가 DB 값, `/settings` 손님 404
- [ ] f. 운영에서 사용자 확인: `/settings` 저장

## 작업 9 — 표 가상 스크롤 · 프로필 설정 · 홈 빈칸 · b-hub 취약 패키지 (2026-12-17)

> 계약: [docs/memory/site-links/02-profile-contract.md](./memory/site-links/02-profile-contract.md)

- [x] a. Sharpening `Table` 가로 스크롤을 `VirtualScroll` 로 변경, `VirtualScroll` 이 RTL 범위를 다루게 수정(Sharpening `86db5dc`), 새 패키지 반영. 운영 글에는 아직 표가 없다
- [x] b. b-hub: `site_profile` 테이블과 시드, `GET /api/blog/site-settings`, `GET · PUT /api/blog/admin/site-settings`(프로필과 링크를 한 트랜잭션으로 저장). 운영 배포 `a0e675b`
- [x] c. bblog: `/settings` 에 프로필 구역, 이름 · 핸들 · 직함 · 한 줄 소개 · 로그 문구 · 시작일 · 위치를 DB 값으로 변경. 사이트 OG 이미지는 300초 ISR, 주소 버전은 값의 해시
- [x] d. 홈 최근 로그를 공지 · 주제 수와 폭에 따라 5 ~ 10개. 운영 데이터 1440 폭의 왼쪽 빈칸 약 320px -> 35px(안쪽 여백 포함), 오른쪽 빈칸 없음
- [x] e. b-hub 취약 패키지: `mongodb` 7.10.1, `satori` 0.66.1(레이아웃 기본값이 바뀌어 썸네일 · 배지에 `box-sizing` 보정), `deploy/upload-server` 의 `sharp` 0.35.6
- [x] f. bblog 운영 반영(`vercel` `815b6fe`, 사용자가 직접 푸시)
- [ ] g. 업로드 서버 Docker 재배포(사용자), metrics 수집이 다시 쓰일 때 동작 확인(토큰 마지막 사용 2026-07-22)

## 작업 9 — CVE 대응 의존성 갱신 (2026-12-17)

> 브랜치 `chore/cve-deps`(`origin/vercel` 에서 분기), PR 로 올리고 병합은 사용자가 한다. `bun audit` 결과 `mdast-util-to-hast` 13.2.0(moderate, class 속성 미살균, GHSA-4fh9-h7wg-q85m, remark-rehype 경유) 1건.

- [x] a. `bun.lock` 의 `mdast-util-to-hast` 항목(버전 · integrity)과 `remark-rehype` 의 의존 표기만 13.2.2 로 변경. `bun install` 로 다시 풀면 락파일이 v2 로 바뀌므로 항목만 고쳤다. lockfileVersion 1 유지
- [x] b. 검증(Bun 1.3.14, Vercel 과 같은 버전): `bun install --frozen-lockfile` 통과, `bun audit` 0건(323 패키지), `next build` 컴파일 · TypeScript 통과, 이후 `bunx tsc --noEmit` 0. 정적 페이지 생성은 이 환경에서 `api.gumyo.net` 에 닿지 못해 멈췄다(의존성과 무관). remark-parse → remark-gfm → remark-rehype 로 코드 블록 · 각주 변환 확인
- [ ] c. 운영 반영(사용자 병합 뒤 Vercel 배포)

## 작업 10 — ClaudeBot 크롤링 양 줄이기 (2026-12-18)

> Cloudflare 에서 ClaudeBot 요청이 하루 약 93.9만 건. 막지 않고 양만 줄인다. 브랜치 `chore/claudebot-crawl-delay`, PR 로 올리고 병합은 사용자가 한다.

- [x] a. 끝없이 늘어나는 주소 확인 — 글 목록 태그 필터가 선택한 태그에 하나씩 덧붙인 링크를 만들어(최대 10개, 순서 포함) 카테고리 · 페이지와 곱해진다. 모든 페이지의 로그인 링크가 `?next=` 로 주소마다 다르다. `/_next/image` 는 이미지마다 폭 · 품질 조합이 생긴다
- [x] b. `app/robots.ts` 에 ClaudeBot 그룹 추가 — `Crawl-delay: 10`, 기본 그룹의 `/api/` 반복, 이미지 최적화 · OG · `/md/` 내부 경로 · 로그인 · 에디터 경로, 글 목록의 `tagIds` · `tagId` · `keyword` · `notice` · `status` 조합 차단. 글 본문, `categoryId` · `page` 목록, `.md` 원문, sitemap · feed · llms.txt 는 그대로 허용. 다른 봇 규칙은 그대로
- [x] c. 검증 — Next 의 `resolveRobots` 로 실제 출력 확인, `next typegen` 뒤 `tsc --noEmit` 0, prettier 통과
- [ ] d. 운영 반영(사용자 병합 뒤 Vercel 배포). robots.txt 는 크롤러가 다시 받아 갈 때부터 적용된다

## 작업 11 — 반복 요청에 약한 곳 줄이기 (2026-12-18)

> ClaudeBot 일(작업 10) 뒤 다른 크롤러 · 반복 요청에 약한 곳을 점검했다. 브랜치 `fix/article-crawl-abuse`, PR 로 올리고 병합은 사용자가 한다. b-hub 쪽(키워드 검색 · 댓글 쓰기 레이트 리밋)은 b-hub 의 `fix/blog-public-rate-limit` PR 이다.

- [x] a. `app/robots.ts` — 글 목록의 `tagIds` · `tagId` · `keyword` · `notice` · `status` 조합과 로그인 · 에디터 경로를 모든 크롤러에 차단. 이미지 최적화 · OG · `/md/` 차단은 ClaudeBot 에만 남김(검색 이미지 · 링크 미리보기용)
- [x] b. 필터 레일 · 조건 바 링크에 `prefetch={false}`, 태그 · 해제 · 초기화 링크는 `rel='nofollow'`, 카테고리 링크는 색인 대상 목록에서만 따라가게 함(`isArticleListIndexable`)
- [x] c. 목록 `page` 상한 1000(`ARTICLE_LIST_PAGE_MAX`) — 큰 페이지 번호마다 캐시 키가 새로 생기는 것을 막음
- [x] d. `getServerSession` 은 better-auth 세션 쿠키가 있을 때만 b-hub 세션 조회(분석 쿠키만 있는 방문마다 캐시 없는 조회가 나가던 것)
- [x] e. 검증 — `next typegen` 뒤 `tsc --noEmit` 0, 바꾼 파일 prettier 통과, Next 의 `resolveRobots` 로 robots.txt 출력 확인. `next build` 는 컴파일 · 타입 검사까지 통과하고 정적 생성에서 이 환경이 `api.gumyo.net` 에 닿지 못해 멈춤(코드 문제 아님, Vercel 미리 보기 빌드로 확인)
- [ ] f. 운영 반영(사용자 병합 뒤 Vercel 배포)

## 작업 10 — Sharpening 을 npm 패키지로 전환 (2026-12-19)

> 지시: Sharpening 이 npm 에 게시됐으므로 `vendor/` tarball 대신 npm 에서 설치한다. 컴포넌트 패키지의 이름은 `@sharpening/shadcn` 에서 `@sharpening/core` 로 바뀌었다.

- [x] a. `style/sharpening` 을 `origin/vercel`(10커밋 앞)까지 fast-forward 한 뒤 진행
- [x] b. 의존성: 루트 앱과 `mockup/` 의 tarball 3개(`vendor/sharpening/`) 의존을 지우고 `@sharpening/core` · `@sharpening/css` · `@sharpening/scrollbar-toc` `0.3.0` 을 npm 에서 설치. 루트 `bun.lock` 은 `lockfileVersion` 1 그대로(`mockup/bun.lock` 은 2 그대로). tarball 파일 삭제
- [x] c. import 경로 `@sharpening/shadcn/*` → `@sharpening/core/*`(코드 258개 파일, 두 `globals.css` 의 테마 import 포함). 쓰던 tarball 과 `0.3.0` 의 패키지 소스는 같다
- [x] d. 검증: 루트 `bunx tsc --noEmit` 오류 0 · `bun run build` 통과, `mockup` `bun run typecheck` 오류 0 · `bun run build` 통과
- `docs/memory/redesign-v2/03-sharpening-brief.md` 6절의 tarball 설치 절차는 그때의 기록으로 남긴다. 지금 설치는 `bun add @sharpening/core @sharpening/css @sharpening/scrollbar-toc` 이다
- [x] e. 운영 반영: `vercel` 을 `54fd275` 로 fast-forward push, Vercel 운영 배포 success(2026-12-19)

## 진행 로그

- 2026-07-10: 정찰 완료(기준선 tsc PASS · 테스트 없음), 합의 문서 기록, 체크리스트 작성.
- 2026-07-10: 작업 1 완료 — 의존성 최신화(lucide 1.24 무변경 판정 · hast className 타입 대응) · tsc/build 통과 · 커밋 c196c60.
- 2026-07-10: 보안 감사 완료(BBLOG-1/2 medium 확정). revalidate 라우트 세션 검증 + credentials·경로 화이트리스트 근본수정. 커밋 68db494. 리포트: docs/security-audit-2026-07-10.md
- 2026-07-10: 작업 3(admin 제거) 완료 — 11개 파일 삭제 + QUERY_KEY.ADMIN 제거, tsc/build 통과. 커밋 0e346de. followUp: use-mobile.ts·ui/sheet.tsx 전이 고아(범용 프리미티브, 정리는 선택).
- 2026-07-10: 작업 4(컨벤션 리팩토링) 완료 — useCallback/barrel 제거, QUERY_KEY 배열화+CACHE_TAG 분리, queryOptions 팩토리, interface→type, dead code. tsc/build 통과. 커밋 82dd88c.
- 2026-07-10: docs 검수 — 4개 작업 전부 완료(체크박스 정합). 코드 실측으로 확인: admin 트리 부재(app/admin·widgets/admin·entities/admin.* 없음), revalidate 두 라우트에 getServerSession 게이트 유지, 트리거 4파일(post·comment·category·tag client)에 credentials:'include' 유지, CACHE_TAG 분리, staleTime 60_000 명시, queryOptions 팩토리 6곳. 잔존 useCallback 4건은 vendored ui/carousel.tsx(shadcn)로 리팩토링 범위 밖. 보안 리포트의 admin 참조는 감사 시점(admin 제거 이전) 스냅샷 — 리포트 말미에 정합 주석 보강.
- 2026-09-06: 작업 5(에디터 undo undefined 버그) 완료 — use-history ref 재작성 + 단축키 중복 제거 + edit 페이지 초기화 게이트. 하네스 재현·검증, tsc/prettier/build 통과. 커밋 4599bc8(fix) + docs 커밋, PR 로 vercel 에 머지.
- 2026-09-06: 작업 6 완료 — Analytics 컴포넌트 추가, bun 전환(lockfile 마이그레이션), @vercel/analytics 2.0.1. tsc/prettier/bun run build 통과. 커밋 d43c1b6 + 83dee78 + docs, vercel 직접 푸시.
- 2026-09-06: bun 전환 후 Vercel 배포 실패(lockfileVersion 2 미지원) → bun.lock 을 v1 로 재생성, 커밋 4fb4dfa. 운영 규칙: bun.lock 은 lockfileVersion 1 유지.
- 2026-12-15: 작업 7 시작 — 첫 시도 브랜치 삭제 후 `vercel` 에서 `style/sharpening` 재생성, 첫 시도 기록 복원, 조사 · 기획 Workflow 실행.
- 2026-12-16: 작업 7-1 e 완료 — 시안 앱 뼈대와 공용 부품(fixture · 데이터 함수, 헤더 · 푸터 · 공용 위젯, 마크다운 본문, 시안 목차, 스크린샷 도구). 시안 앱 typecheck · build 통과, 루트 tsc 는 `mockup/` 을 읽지 않음. 페이지 5묶음 제작 Workflow 실행.
- 2026-12-16: 작업 7-1 f 완료 — 페이지 시안 1차(타입체크 · 빌드 통과, 전체 URL 검사 526건 실패 0). 제작 중 사용자 검토 의견 6건 접수, 수정 Workflow 실행(공용 트랙 · 세로선 검사 도구 -> 화면 5묶음 -> 독립 리뷰 -> 수정 · 통합).
- 2026-12-16: 검토 1차 반영 완료 — 세로선을 공용 트랙으로 정렬, 홈 · 목록 · 로그 · 상세 · 에디터 · 로그인 재구성. 시안 앱 typecheck · build 통과, 세로선 검사 1,111건 실패 0(예외 0). 사용자 결정 대기 항목은 `08-revision-1-report.md` 마지막 절과 `04-plan.md` 8절.
- 2026-12-16: 검토 2차 의견 2건 접수(`09-review-round-2.md`). R2-2 는 변경 없음으로 정리, R2-1 은 Workflow 를 시작했다가 사용자의 세션 전환 요청으로 멈췄다(파일 변경 없음). 인계 내용을 위 '다음 세션에서 이어 갈 때'에 기록.
- 2026-12-16: 검토 2차 반영 완료 — 같은 세션에서 이어서 진행. 물었던 세 가지를 다시 물어 답을 받음(R2-3 · R2-5 그대로, R2-4 반영). 상세 왼쪽 패널 256px, 로그인 소개 블록 이동. 시안 앱 typecheck · build 통과, 세로선 검사 1,111건 실패 0.
- 2026-12-16: 작업 7-3 a ~ c 완료. 통합 점검이 같은 검사를 되풀이해 50분이 걸려 중단(`docs/feedback/2026-12-16-verification-time.md`).
- 2026-12-17: 작업 7-3 d · e 완료. 프로덕션 빌드에서 HTTP 162건 · 이미지 118건 · 임시저장 32건 검사(HTTP 1건은 홈 주소 끝 `/` 비교식 문제로 검사 쪽을 고침).
- 2026-12-17: 작업 7-3 f ~ i-1 완료. 실제 운영 데이터로 빌드해 본문의 폭 없는 공백 때문에 OG 이미지 6장의 요약이 겹치는 문제와 요약의 구분선 잔재를 발견해 고침.
- 2026-12-17: 작업 7-3 i-2 완료. 새 블로그 운영 반영. 되돌리기는 Vercel 의 이전 배포 승격 또는 `vercel-v1`.
- 2026-12-17: 작업 9 a · b 완료. `mdast-util-to-hast` 13.2.2, `bun audit` 0건. PR 로 올림.
- 2026-12-18: 작업 10 a ~ c 완료. ClaudeBot 전용 robots 그룹(Crawl-delay 10, 무한 조합 경로 차단). PR 로 올림.
- 2026-12-18: 작업 11 a ~ e 완료. 모든 크롤러 대상 robots 조합 차단 · 필터 링크 nofollow · 페이지 상한 · 세션 쿠키 없으면 세션 조회 생략. PR 로 올림.

## 미결·후속 (이번 범위 밖, 선택)

> 합의 6번(운영 지장 이슈만 즉시 수정)에 따라 아래 low/info 는 의도적으로 이번 세션에서 제외했다. 상세는 [docs/security-audit-2026-07-10.md](./security-audit-2026-07-10.md).

- [ ] BBLOG-3 [low] 보안 헤더/CSP 부재 (next.config.ts headers() 없음, 현재도 미적용) — 하드닝.
- [x] BBLOG-4 [low] 전이 의존성 취약점 3건(defu·mdast-util-to-hast·postcss) — defu 6.1.5 · postcss 8.5.33 은 이전 갱신으로 해소, mdast-util-to-hast 는 작업 9 에서 13.2.2 로 갱신.
- [ ] BBLOG-6 [info] user-card 외부 링크 rel='noopener' 누락(현재도 target='_blank'만) — 신뢰 정적 URL이라 실위험 없음.
- [ ] revalidate 인가를 admin/author role 로 좁히는 강화(현재 로그인 사용자 전원 허용) — 흐름 변경이라 별도 단계.
