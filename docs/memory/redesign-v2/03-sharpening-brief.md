# 03 — Sharpening 디자인 시스템 브리프 (재디자인 v2)

- 작성일: 2026-12-15
- 조사 대상: `/Users/hyunseokbyun/development/sharpning` (HEAD `04b01aa`, 2026-12-13). 읽기 전용으로 조사했고 그 저장소의 파일은 고치지 않았다. tarball 은 스크래치 디렉터리에 풀어 비교만 했다.
- 경로 표기: 접두가 없으면 Sharpening 저장소 루트 기준, `bblog:` 는 `/Users/hyunseokbyun/development/bblog` 기준이다. `파일:줄` 은 조사 시점의 줄 번호다.
- 이 문서는 기획자(04-plan)와 시안 구현자(`mockup/`)가 규칙을 지키기 위한 요약이다. 규칙 문서와 다르면 원문(9절)이 정본이다.

## 0. 먼저 알아야 할 것

| 번호 | 사실                                                                                                                                                                                                                                      | 근거                                                                                         |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 1    | 반경은 구조 `0px` · 컨트롤 `2px` · 썸 `1px`, 그림자는 떠 있는 표면과 플로팅 스크롤 버튼만, 굵기는 `400/500/600`, 모든 선은 `1px` 이다                                                                                                     | `docs/ai/RULES.md:5-59`                                                                      |
| 2    | 블로그 블루프린트(`/examples/tech-blog`)는 좌측 `256px` 프로필 레일, 가로 시리즈 스트립, `PostCard` 격자, 목차 레일을 전제하고, 각 칸은 데이터(발췌, 읽기 시간, 카테고리 수, 통계, 시리즈)를 요구한다. 데이터가 없으면 칸을 만들지 않는다 | `apps/showcase/src/widgets/tech-blog/tech-blog.tsx:41-126`, `docs/ai/HARNESS-CONTRACT.md:18` |
| 3    | `Markdown` · `Editor` · `PostCard` · `CommentThread` · `LogFeed` · `Paginator` 는 통째로 쓰면 bblog 기능이 줄어든다(4.7절). 첫 시도도 이 다섯을 Sharpening 클래스로 다시 조립했다                                                         | `bblog:docs/history/2026-12-09-sharpening-first-attempt/acknowledge.md:36`                   |
| 4    | `ArticleFilter` 는 다중 태그 · 태그 생성 · 카테고리 수를 다루는 UI 다. API 가 받지 못하는 기능은 숨기거나 API 를 바꾼다. 동작하지 않는 필터는 금지다                                                                                      | `packages/shadcn/components/article-filter.tsx:24-37`, `docs/ai/HARNESS-CONTRACT.md:18`      |
| 5    | `@sharpening/css/reset` 은 네이티브 스크롤바를 숨긴다. 전역 `VirtualScroll mode='window'` 가 필수다                                                                                                                                       | `docs/ai/PITFALLS.md:37` (E-27), `packages/css/reset.css:16`                                 |
| 6    | 테마 토큰은 `data-theme`, `dark:` 변형은 클래스와 `data-theme` 모두에 걸린다. next-themes 는 `attribute={['class', 'data-theme']}` 로 둘 다 바꿔야 한다                                                                                   | `packages/shadcn/theme.css:6`, `packages/css/tokens.css:77-78,164-166`                       |
| 7    | `dist/packages/*.tgz` 는 최신 소스를 담고 있다(6.1절). 다시 묶을 필요가 없다                                                                                                                                                              | 6.1절 비교 결과                                                                              |
| 8    | `@sharpening/shadcn` 은 `radix-ui` 통합 패키지를 peer 로 요구한다. bblog 는 `@radix-ui/react-*` 개별 패키지만 있다                                                                                                                        | `packages/shadcn/package.json` peerDependencies, `bblog:package.json`                        |
| 9    | 비밀 댓글은 `CommentThread` 가 화면에서만 가린다. 본문이 props 로 내려가므로 서버가 비소유자에게 본문을 보내지 않아야 한다                                                                                                                | `packages/shadcn/components/comment-thread.tsx:263-265`                                      |

## 1. 절대 불변식

### 1.1 형태 · 표면

| 항목        | 규칙                                                                                                                                                                                                                                                                                  | 근거                                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 반경        | 구조 컨테이너(Card, Panel, Dialog, Sheet, Popover, Table, CodeBlock, Sidebar) `rounded-none`. 컨트롤(Button, Input, Select, Checkbox, Badge, Toggle, Kbd, Toast, Tooltip) `var(--sp-radius-control)` = `2px`(`data-radius='sharp'` 에서 `0`). 썸 `1px`                                | `docs/ai/RULES.md:5-9`                                                                                                |
| 반경 금지   | `rounded-md` · `rounded-lg` · `rounded-xl` · `rounded-2xl` · `rounded-3xl`, 장식용 `rounded-full`. 원형 아바타 · 원형 체크박스도 금지(아바타는 사각 `size-8 rounded-[var(--sp-radius-control)]`)                                                                                      | `docs/ai/RULES.md:10`, `docs/components/data-display-and-typography.md:20`, `docs/components/forms-and-actions.md:49` |
| 그림자      | 카드 · 패널 · 버튼 · 입력 · 토스트 `shadow-none`. `shadow-md` 이상은 Dialog · AlertDialog · Sheet(`xl`), Drawer(`2xl`), Popover · HoverCard · DropdownMenu · ContextMenu · Menubar · Select · NavigationMenu 콘텐츠(`lg`), Tooltip(`md`), GoToTop · MessageScroller 이동 버튼(`md`)만 | `docs/ai/RULES.md:37-40`, `docs/foundations/design-tokens.md:41-42`                                                   |
| 깊이 3단    | `bg-sidebar`(가장 깊음: 레일, 코드 본문, 주 헤더) -> `bg-background`(바탕 · 틈) -> `bg-card`(콘텐츠 면). 다크 기본값 `oklch(0)` · `0.162` · `0.2`, 라이트 `0.915` · `0.955` · `1`                                                                                                     | `docs/ai/RULES.md:31`, `docs/foundations/design-tokens.md:5-11`                                                       |
| 외곽 무패딩 | 구분선 · 탭 바를 품는 Card · article · 레일 · 섹션 · PopoverContent 는 `p-0`, 패딩은 하위 영역마다. 구분선은 좌우 끝에 붙는다                                                                                                                                                         | `docs/ai/RULES.md:50`, `docs/feedback/2026-12-03-card-zero-padding-full-bleed-divider.md`                             |
| 장식        | 그라데이션, 말풍선 꼬리, 큰 반경, `backdrop-blur` 같은 장식을 쓰지 않는다                                                                                                                                                                                                             | `docs/components/ai-and-observability.md:7`, `bblog:docs/history/2026-12-09-sharpening-first-attempt/qa.md:15`        |

### 1.2 선(1px 헤어라인)

| 항목           | 규칙                                                                                                                                                                                                                                                                                          | 근거                                                                        |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 두께           | 구분선 · 격자 틈(`gap-px bg-border`) · 리사이저(`w-px`) · 슬라이더 트랙(`h-px`) · 탭 활성 막대(`inset 0 -1px`) · 셀 경계 · 포커스 표시 모두 `1px`. 예외는 시작 쪽 상태색 강조선 `4px`(Alert · Toast · Markdown 인용 · 콜아웃)뿐                                                               | `docs/ai/RULES.md:41-42`                                                    |
| 색             | 구분선 · 격자 · 리사이저 `--sp-border`, 탭 활성 막대 `--sp-foreground`, 포커스 `--sp-ring`. 알파 보더(`border-foreground/15`) 혼용 금지                                                                                                                                                       | `docs/ai/RULES.md:41`, `docs/feedback/2026-12-03-resizer-hairline-width.md` |
| 이중 보더 금지 | 한 좌표의 선은 한 요소만 소유. 바 셀(`size='bar*'`)은 `border-0` 위 한쪽(`border-s` 또는 `border-e`)만. 테두리 컨테이너 안 행(`Item` · `AccordionItem` · `TableRow`)은 `last:border-b-0`. 빈 칸이 생길 수 있는 카드 매트릭스는 컨테이너 `border-t border-s` + 셀 `border-e border-b`(`gap-0`) | `docs/ai/RULES.md:51-54`                                                    |
| 논리 방향      | 새 코드는 `border-s/e`, `ps/pe`, `ms/me`, `inset-s/e`, `text-start/end`. `TabsTrigger` 만 `border-r` + `rtl:` 변형 유지                                                                                                                                                                       | `docs/ai/RULES.md:52,55,84`                                                 |
| 말단 선        | 오른쪽에 빈 트랙이 남는 오픈형 바(헤더 내비, `TabsList variant='bar'`, NavigationMenu)는 마지막 셀도 줄 끝 선 유지. 테두리 안 전폭 탭(`fitted`) · 외곽 보더 그룹 · 줄 끝 액션 클러스터는 제거                                                                                                 | `docs/ai/RULES.md:81-84`, `docs/patterns/layouts-and-states.md:36-43`       |

### 1.3 타이포그래피

| 항목           | 규칙                                                                                                                                                                                                                                     | 근거                                                                                               |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 굵기           | `font-normal`(400) · `font-medium`(500) · `font-semibold`(600)만. `font-bold` 이상 금지(검사기가 거부)                                                                                                                                   | `docs/ai/RULES.md:14-15`, `docs/foundations/design-tokens.md:33`, `scripts/verify-system.ts:11-14` |
| UI 크기        | UI 위계는 `11px`(`text-2xs`) · `12px`(`text-xs`) · `14px`(`text-sm`) 세 단계와 명도(`text-foreground` / `text-muted-foreground`)로. `9px`(`text-3xs`)는 Kbd · 단축키 · 코드 언어 표시 · eyebrow · mono 메타 표식에만                     | `docs/ai/RULES.md:16`                                                                              |
| 큰 크기        | `lg`(18) 이상은 지표 숫자(`Typography` `metric` · `submetric`)와 문서 제목에만. `Typography` 변형: `display` 24/30px, `h1` 18, `h2` 16, `h3` 14, `body` 12, `doc` 14                                                                     | `docs/foundations/design-tokens.md:32`, `packages/shadcn/components/typography.tsx:6-30`           |
| 본문(마크다운) | `Markdown` 본문은 `text-sm`(14px), `.sp-prose` 줄 높이 `1.7`. 헤딩 `h1` 20px · `h2` 18 · `h3` 16 · `h4` 14 · `h5` 12 · `h6` 11                                                                                                           | `packages/shadcn/components/markdown.tsx:17-24,135`, `packages/css/components.css:860-864`         |
| mono 허용 범위 | 코드 · 원문 입력, 식별자(해시, 버전, 계정 핸들, `PostCard` 태그), 단축키, 시각 · 날짜 · 읽는 시간, 수량(카운트, 통계, `1 / 3` 위치, 파일 크기, 인덱스 `01`), 시스템 표식(영문 대문자 형식 라벨, 아바타 이니셜). 목록 밖 글자는 본문 글꼴 | `docs/ai/RULES.md:18-25`                                                                           |
| mono 와 한글   | 값과 한글 문구가 섞이는 요소는 값 요소에만 `font-mono`. 한글이 mono 로 가면 대체 글꼴로 넓게 벌어진다                                                                                                                                    | `docs/ai/RULES.md:26`                                                                              |
| 숫자           | 모든 숫자(조회수, 댓글 수, 쪽 번호, 날짜, 읽는 시간)는 `tabular-nums`, 값 `0` 은 `text-muted-foreground`                                                                                                                                 | `docs/ai/RULES.md:17`                                                                              |
| 한글 줄바꿈    | `<html lang='ko'>` 만 선언하면 `reset` 이 `keep-all` 을 건다. 컴포넌트에 `break-keep` · `break-words` 를 두지 않는다                                                                                                                     | `docs/ai/RULES.md:27`                                                                              |
| 아이콘 + 글자  | `inline-flex items-center leading-none [&_svg]:block [&_svg]:shrink-0`. 단 `truncate` 요소와 여러 줄 문구에는 `leading-none` 금지(하강부 잘림)                                                                                           | `docs/ai/RULES.md:88`, `docs/ai/PITFALLS.md:42` (P-04)                                             |

### 1.4 간격 · 밀도 · 높이 리듬

| 항목                    | 값                                                                                                                                                      | 근거                                                                                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 주 헤더                 | 모바일 `40px`(`h-header-mobile`), `768px` 이상 `44px`(`md:h-header`)                                                                                    | `docs/ai/RULES.md:68`                                                                                                                                                                       |
| 보조 바 · 사이드바 헤더 | `40px`(`h-sub-bar`). 2단 헤더 옆 Sidebar 헤더와 반드시 같은 높이                                                                                        | `docs/ai/RULES.md:74`                                                                                                                                                                       |
| 바 · 탭 · 메뉴바        | `36px`(`h-9`), 바 안 컨트롤은 `h-full`                                                                                                                  | `docs/components/layout-and-navigation.md:8`                                                                                                                                                |
| 컨트롤                  | `xs 24` · `sm 28` · `default 32` · `lg 36`. 같은 행 이종 컨트롤은 같은 높이(기본 `32px`, 바 안 `36px`). 다줄 `Textarea` 옆에 단줄 버튼 금지             | `docs/components/forms-and-actions.md:8`, `docs/ai/RULES.md:87`                                                                                                                             |
| 메뉴 · 목록 행          | 떠 있는 표면 안 행은 `h-7`(28px) 고정                                                                                                                   | `docs/ai/RULES.md:89`                                                                                                                                                                       |
| 열 폭                   | 좌측 스파인 `256px`(`w-rail`), 바 셀 `232px`(`xl:w-bar-cell`), 우측 유틸리티 `80px`(`w-20`), 접힌 레일 `48px`, 컨텍스트 패널 `320px`(`w-context-panel`) | `docs/foundations/design-tokens.md:23`, `packages/css/tokens.css:38-42`                                                                                                                     |
| 내부 패딩 관례          | 레일 블록 `p-3`, 카드 본문 `p-4`, 바 좌우 `px-3.5`, 읽기 패널 `p-4 sm:p-6`, 카드 하단 띠 `px-4 py-2`                                                    | `apps/showcase/src/widgets/tech-blog/tech-blog.tsx:45,88,100`, `packages/shadcn/components/post-card.tsx:42,59`, `apps/showcase/src/features/tech-blog/markdown-studio-panel.client.tsx:45` |
| 격자                    | 카드 묶음은 바깥 마진 없는 `grid gap-px bg-border` + 자식 `bg-card`. 마진 있는 카드 스택(`space-y-4`) 금지                                              | `docs/ai/DECISION-MATRIX.md:27-29`, `docs/ai/HARNESS-CONTRACT.md:57`                                                                                                                        |
| 바 묶음                 | 바 안 버튼 · 토글 · 탭은 `gap-0` 한 줄 스트립. 바에는 `flex-wrap` 금지, 제목 `min-w-0 truncate`, 컨트롤 `shrink-0`                                      | `docs/ai/RULES.md:79`, `docs/ai/RULES.md:102`                                                                                                                                               |

### 1.5 색

| 항목              | 규칙                                                                                                                                          | 근거                                                                                                                  |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 토큰만            | `#hex` · `rgb()` · `hsl()` · `oklch()` 직접 기입 금지. `bg-card`, `text-muted-foreground`, `border-border`, `bg-signal`, `var(--sp-*)` 만     | `docs/ai/RULES.md:32`                                                                                                 |
| 시그널            | 버밀리온(`--sp-signal`)은 핵심 CTA, `Marker`, 선택 체크, `ScrollbarToc` 호버 테두리, 콜아웃 `IMPORTANT` 같은 작은 표식에만. 넓은 면 채움 금지 | `docs/foundations/design-tokens.md:15`                                                                                |
| 상태색            | destructive · warning · success · info 는 14~16% 틴트나 시작 쪽 `4px` 선. 색만으로 상태를 전달하지 않음(문구 · 아이콘 병행)                   | `docs/foundations/design-tokens.md:16`, `docs/ai/RULES.md:33`                                                         |
| 활성 셀           | 헤더 내비 · 카테고리 활성 셀은 반전(`bg-foreground text-background`)                                                                          | `apps/showcase/src/features/site-nav/site-nav.client.tsx:20`, `packages/shadcn/components/article-filter.tsx:114,128` |
| 호버              | `hover:border-foreground` 금지. 배경만 `hover:bg-muted/60` 등 미세 전환                                                                       | `docs/ai/RULES.md:49`                                                                                                 |
| 격자 칸 상태 틴트 | `gap-px bg-border` 격자 칸은 불투명 배경 유지. 틴트는 `bg-[color-mix(in_oklab,var(--sp-muted)_25%,var(--sp-card))]`                           | `docs/ai/PITFALLS.md:22` (B-07)                                                                                       |

### 1.6 모션

| 항목        | 규칙                                                                                                                                                                           | 근거                                                          |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| 시간 · 곡선 | 오버레이 · 시트 · 아코디언 · 플로팅 인디케이터는 `120~180ms`, 진입 `cubic-bezier(0.2, 0, 0, 1)`, 퇴장 `cubic-bezier(0.4, 0, 1, 1)`. 유틸리티는 `animate-sp-*`, `ease-standard` | `docs/ai/RULES.md:76`, `docs/foundations/design-tokens.md:25` |
| 줄이기      | `prefers-reduced-motion: reduce` 에서 정지(`reset` 이 처리). JS `scrollTo` 의 `smooth` 는 호출 때마다 `matchMedia` 로 판정                                                     | `docs/ai/RULES.md:77`, `docs/ai/PITFALLS.md:36` (M-02)        |
| 바 버튼     | 바 셀은 누름 변위 없음. `Button` 을 `absolute` 로 가운데 둘 때 `-translate-*-1/2` 금지(`inset-y-0 my-auto`)                                                                    | `docs/ai/RULES.md:77,117`                                     |

### 1.7 포커스 · 터치

| 항목         | 규칙                                                                                                                                                                                                                                                                                       | 근거                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| 포커스 한 줄 | 네 변 테두리 컨트롤: `outline-none focus-visible:border-ring`. 이웃과 선을 나누는 바 셀: `outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring`. 테두리 없는 요소: 전역 아웃라인(잘리는 패널은 `focus-visible:-outline-offset-1`). 외부 `ring-1` 덧대기 금지 | `docs/ai/RULES.md:43-47`   |
| 상태 포커스  | 상태가 테두리 색을 바꾸는 컨트롤은 `data-[state=checked]:focus-visible:border-ring`, `aria-invalid:focus-visible:border-ring` 병기                                                                                                                                                         | `docs/ai/RULES.md:47`      |
| 터치 영역    | `28px` 이하 아이콘 버튼은 굵은 포인터에서 `44px`(`COARSE_POINTER_TOUCH_TARGET`). 이웃 중심 거리 `44px` 이상. `24px` 버튼 묶음은 `gap-5`. 숨긴 컨트롤은 `pointer-events-none` 병기                                                                                                          | `docs/ai/RULES.md:108-115` |
| 터치 예외    | `ScrollbarToc` 막대는 굵은 포인터에서 숨김. 바 높이 셀(`bar*`, `flush` 페이지 링크)은 확장 없음                                                                                                                                                                                            | `docs/ai/RULES.md:113-114` |
| 시맨틱       | 동작 `button`, 이동 `a`(`asChild` + `Link`). `div onClick` 금지. `h1 -> h2 -> h3` 계층                                                                                                                                                                                                     | `docs/ai/RULES.md:122`     |

### 1.8 헤더 · 스크롤

| 항목        | 규칙                                                                                                                                                                                                                                                                                        | 근거                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 주 헤더     | `sticky top-0 z-30`, `border-b` 만(`border-y` · `border-t` 금지), `data-sticky-chrome='header'`, 안쪽 가로 스크롤 래퍼는 `overflow-x-auto overflow-y-hidden`                                                                                                                                | `docs/ai/RULES.md:64-65,70`                                               |
| 헤더 수     | 원칙 1개. 2단이 불가피하면 `md:w-rail` · `xl:w-bar-cell` · `w-20` 열 폭을 공유해 수직선이 일직선                                                                                                                                                                                            | `docs/ai/RULES.md:72-73`                                                  |
| sticky 예산 | 모바일(`< 768px`)은 주 헤더만 sticky, 필터 · 탭 바는 `static`. 데스크톱은 주 헤더 + 단일 행 보조 바까지(`md:sticky md:top-header md:z-20`, `border-t-0`, `data-sticky-chrome='sub-bar'`, 합 `84px`)                                                                                         | `docs/ai/RULES.md:68-69`                                                  |
| 앵커 오프셋 | `html` `scroll-padding-block-start` 하나가 정함(`40` · `44` · `84px`). 섹션 · 헤딩에 `scroll-mt-*` 금지                                                                                                                                                                                     | `docs/ai/RULES.md:70`                                                     |
| 스크롤바    | 네이티브 스크롤바는 `reset` 이 숨김. 전역 `VirtualScroll mode='window'` 를 앱에 한 번 둔다                                                                                                                                                                                                  | `docs/ai/PITFALLS.md:37` (E-27)                                           |
| 목차 레일   | `ScrollbarToc` 를 두는 풀블리드 화면은 `lg` 이상에서 페이지 전체 높이의 줄 끝 레일 `<div aria-hidden='true' data-slot='scrollbar-toc-rail' className='hidden w-10 shrink-0 border-s border-border bg-sidebar lg:block' />` 를 본문 행의 마지막 열로 예약. 그 아래에 본문 컨트롤을 두지 않음 | `docs/ai/RULES.md:100`, `docs/components/editorial-and-scroll.md:53`      |
| 문서 끝     | 창 스크롤 페이지는 스크롤 내용 끝에 `GoToTopRail`(세로 flex 열의 마지막 자식, 격자 안 금지)                                                                                                                                                                                                 | `docs/patterns/layouts-and-states.md:20`, `docs/ai/PITFALLS.md:17` (Y-12) |
| Next.js     | `<html data-scroll-behavior='smooth'>` 필수                                                                                                                                                                                                                                                 | `docs/ai/RULES.md:67`                                                     |

### 1.9 금지 패턴 목록 (모아 보기)

| 금지                                                             | 대신                                                                      | 근거                                                                           |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 카드에 `rounded-xl shadow-sm p-6`                                | `rounded-none shadow-none border border-border bg-card p-0` + 영역별 패딩 | `docs/ai/HARNESS-CONTRACT.md:33-34`                                            |
| 바 안 여백 낀 `size='sm'` 버튼                                   | 바 `items-stretch pe-0` + `size='bar'` · `variant='flush'`                | `docs/ai/HARNESS-CONTRACT.md:35`                                               |
| `TabsList` 에 `px-3 gap-1`                                       | `px-0 gap-0 h-9 items-stretch`                                            | `docs/ai/HARNESS-CONTRACT.md:36`                                               |
| `border` + `focus-visible:ring-1`                                | `focus-visible:border-ring` 단독                                          | `docs/ai/HARNESS-CONTRACT.md:40`                                               |
| `hover:border-foreground`                                        | `hover:bg-muted/60`                                                       | `docs/ai/HARNESS-CONTRACT.md:41`                                               |
| 모바일에서 sticky 바 여러 개                                     | 주 헤더만 sticky                                                          | `docs/ai/HARNESS-CONTRACT.md:44`                                               |
| 헤더에 테마 · 팔레트 · 반경 버튼 나열                            | 아이콘 클릭 순환 1개 + `DropdownMenu`                                     | `docs/ai/HARNESS-CONTRACT.md:45`, `docs/ai/RULES.md:86`                        |
| 좌상단 `max-w-xl` 한 열 + 3/4 공백, 가운데 열(`max-w-* mx-auto`) | 다단 헤어라인 격자, 풀블리드                                              | `docs/ai/HARNESS-CONTRACT.md:51`, `docs/components/editorial-and-scroll.md:53` |
| 목록을 `space-y-4` 카드 스택                                     | 풀폭 `Item` 행(`border-b`) 또는 `grid gap-px bg-border`                   | `docs/ai/HARNESS-CONTRACT.md:57`                                               |
| 로딩을 가운데 스피너 하나                                        | 실제 레이아웃과 같은 높이 · 열의 `Skeleton`                               | `docs/ai/HARNESS-CONTRACT.md:59`                                               |
| 제목에 `font-bold`                                               | `font-semibold`, 시맨틱 `h1/h2`                                           | `docs/ai/HARNESS-CONTRACT.md:53`                                               |
| 페이지 전체를 한 `'use client'` 파일에                           | 서버 골격 + 상호작용 리프만 클라이언트                                    | `docs/ai/HARNESS-CONTRACT.md:54`                                               |
| 가짜(Placebo) 필터 · 버튼 · 단축키 라벨                          | 실제 상태 · 핸들러 연결, 없으면 만들지 않음                               | `docs/ai/HARNESS-CONTRACT.md:18`                                               |
| 가운데 표면에 `-translate-x/y-1/2`                               | `fixed inset-0 m-auto h-fit`                                              | `docs/ai/RULES.md:57`                                                          |
| 한 요소에 `relative` + `absolute`                                | `position` 유틸리티 하나                                                  | `docs/ai/RULES.md:58`                                                          |
| 비계층 CSS, `@source` 누락                                       | `@import 'tailwindcss'` 뒤 `@sharpening/shadcn/theme` + `@layer` 안 CSS   | `docs/ai/HARNESS-CONTRACT.md:56`                                               |
| `function`, `useMemo`, `useCallback`, 코드 주석                  | arrow `FC<Props>`, React Compiler, 주석 0                                 | `docs/ai/HARNESS-CONTRACT.md:60`                                               |

## 2. 레이아웃 패턴

### 2.1 6종 레이아웃

| 시안                                                 | 구성                                                                                                                                                                                                         | 블로그에 쓸 곳                                        | 근거                                                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 01 PaaS 콘솔(`/examples/paas-console`)               | 단일 헤더 + `Sidebar` 256/48px(헤더 `h-sub-bar`) + KPI 격자 + `2xl:` 8열 표 · 4열 레일                                                                                                                       | 블로그에는 맞지 않음(관리자 대시보드가 생기면 후보)   | `docs/patterns/layouts-and-states.md:5`                                                |
| 02 AI 워크벤치(`/examples/ai-workbench`)             | 뷰포트 높이 구속 + `1px` `ResizableSplit` 분할                                                                                                                                                               | 에디터 분할 화면의 높이 구속 방식 참고                | `docs/patterns/layouts-and-states.md:6`                                                |
| 03 워크스페이스 설정(`/examples/workspace-settings`) | `grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-px bg-border flex-1` 구역 격자, 번호 붙은 구역 바(`01 기본 정보`), 요약 지표 띠                                                                              | 에디터 메타 폼(제목 · 카테고리 · 태그 · 공개), 로그인 | `docs/patterns/layouts-and-states.md:7`, `docs/patterns/SHOWCASE-BLUEPRINTS.md:26-34`  |
| 04 미디어 스튜디오(`/examples/media-studio`)         | 단일 `Menubar`(`256px` 수직선) + 캔버스 + 우측 `p-0` 인스펙터                                                                                                                                                | 에디터(툴바 + 본문 + 우측 메타 인스펙터) 후보         | `docs/patterns/layouts-and-states.md:8`                                                |
| 05 개발자 포털(`/examples/developer-portal`)         | `NavigationMenu` 보조 바(`h-sub-bar`, 헤더 셀과 수직선 공유) + `xl:grid-cols-12`(문서 7 + 부가 5) + 하단 `3xl:grid-cols-6` 매트릭스                                                                          | 읽기 본문(본문 7~8열 + 목차 · 메타 · 관련 글 열)      | `docs/patterns/layouts-and-states.md:9`                                                |
| 06 기술 블로그(`/examples/tech-blog`)                | `h-sub-bar` 보조 바 + 좌측 프로필 · 메타 레일(`lg:w-rail`) + 가로 시리즈 스트립 + `ArticleFilter` · `PostCard` · `Paginator` + `Markdown` · `ScrollbarToc` + 목차 레일 `w-10` + 댓글 · 로그 `xl:grid-cols-2` | 홈 · 목록 · 피드의 기본 셸                            | `docs/patterns/layouts-and-states.md:10`, `docs/patterns/SHOWCASE-BLUEPRINTS.md:52-61` |

스크린샷으로 확인한 시각 언어(`apps/showcase/e2e/__screenshots__/darwin/chromium/examples/`):

- 다크: 주 헤더와 레일은 `bg-sidebar`(검정), 보조 바와 카드는 `bg-card`. 헤더의 활성 셀은 흰 면 반전. 시그널은 배지 · `NOTICE` 마커 · 인덱스 번호 · 콜아웃 선 · 주 CTA 에만 보인다(`tech-blog/desktop-1440x900--neutral-dark.png`).
- 영문 대문자 mono 라벨(`FEATURED DIAGRAM`, `POSTS`, `QUICK LINKS`)이 구역 제목 역할을 한다. 구역은 여백이 아니라 `1px` 선으로 나뉜다.
- 개발자 포털 라이트: 2단 헤더의 셀 경계(256 · 232px)가 위아래로 일직선이다(`developer-portal/desktop-1440x900--neutral-light.png`).
- 워크스페이스 설정: `01` · `02` · `03` 번호 바가 붙은 2열 구역, 아래로 풀폭 목록(`workspace-settings/desktop-1440x900--neutral-dark.png`).
- 관찰한 약점: `380px` 에서 좌측 레일(프로필 · 다이어그램 · 메타 · 링크)이 본문 위로 먼저 쌓여, 글 목록이 화면 약 2.5개 아래에서 시작한다(`tech-blog/mobile-380x812--neutral-light.png`). `2560px` 에서 읽기 패널의 `max-w-4xl` 본문 오른쪽 절반 이상이 비어 있다(`tech-blog/qhd-2560x1440--neutral-dark.png`). 블로그에서는 두 지점을 그대로 따르지 말고 기획에서 정한다(2.4절).

### 2.2 헤더 구조

| 층      | 높이      | sticky                                                                                              | 내용                                                                                                                                             | 근거                                                                                                                      |
| ------- | --------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| 주 헤더 | 40 / 44px | 항상 `sticky top-0 z-30`, `data-sticky-chrome='header'`                                             | 브랜드 셀(`w-36 md:w-rail`, mono 대문자) + 내비 셀(`xl:w-bar-cell`, 활성 반전, `border-e`) + 줄 끝 `bar-icon` 셀(테마 순환, 설정 `DropdownMenu`) | `apps/showcase/src/widgets/theme-bar/theme-bar.tsx:6-24`, `apps/showcase/src/features/site-nav/site-nav.client.tsx:18-23` |
| 보조 바 | 40px      | 모바일 `static`, 데스크톱 선택적 `md:sticky md:top-header md:z-20` + `data-sticky-chrome='sub-bar'` | 브랜드 열과 같은 폭의 첫 셀 + `h1`(`text-xs font-semibold truncate`) + `Breadcrumb`(`hidden md:block`) + 줄 끝 배지 · 액션                       | `apps/showcase/src/widgets/tech-blog/tech-blog.tsx:43-68`                                                                 |
| 섹션 바 | 36px      | `static`                                                                                            | 섹션 제목 · 카운트 · `bar-sm` 액션, `TabsList`                                                                                                   | `apps/showcase/src/features/tech-blog/markdown-studio-panel.client.tsx:29-43`                                             |

- 한 화면의 헤더는 주 헤더 하나가 원칙이다. 보조 바는 그 화면에만 있는 제목 · 경로 · 액션이 있을 때만 둔다(`docs/ai/RULES.md:72`).
- 바 안 텍스트는 `380px` 에서 두 줄로 접히면 안 된다. 보조 표시는 `hidden sm:inline-flex`(`docs/ai/RULES.md:102`).

### 2.3 State Triad (로딩 · 오류 · 빈 상태 · 결과)

| 상태    | 규칙                                                                                                                                                    | 컴포넌트                                                                           | 근거                                                                                                             |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 로딩    | 결과와 같은 높이 · 열 구조의 `Skeleton`. 가운데 스피너 단독 금지. `Spinner` 는 인라인 상태와 이미 보이는 목록 끝의 추가 로딩(`LogFeed` 더 불러오기)에만 | `Skeleton`(Server, `animate-pulse rounded-none bg-muted`)                          | `docs/patterns/layouts-and-states.md:26`, `docs/components/overlays-and-feedback.md:39`                          |
| 오류    | `Alert variant='destructive'`(루트가 `role='alert'`) + 재시도 버튼. 실패 시 입력을 지우지 않음                                                          | `Alert` · `AlertTitle` · `AlertDescription` + `Button variant='outline' size='sm'` | `docs/patterns/layouts-and-states.md:27`, `packages/shadcn/components/alert.tsx:25-27`                           |
| 빈 상태 | `Empty` + 제목 + 한 줄 설명 + 동작 버튼 최대 1개(`outline sm`). 화면 전체가 빈 상태면(404) `Empty` 대신 같은 클래스로 조립하고 제목을 `h1` 로           | `Empty`(Server, `title` 은 `<p>`)                                                  | `docs/patterns/layouts-and-states.md:28`, `docs/ai/PITFALLS.md:54` (A-12), `apps/showcase/src/app/not-found.tsx` |
| 결과    | 숫자 `tabular-nums`, `0` 은 muted                                                                                                                       | -                                                                                  | `docs/patterns/layouts-and-states.md:29`                                                                         |

- Next.js 라우트에서는 `loading.tsx`(Skeleton), `error.tsx`(Alert + `reset`), `not-found.tsx` 로 나눌 수 있다. 블록 단위로 불러오는 클라이언트 영역(댓글, 로그 다음 쪽)은 블록 안에서 네 상태를 모두 그린다. 이 배치는 Sharpening 문서가 정하지 않은 구현 판단이다.

### 2.4 블로그 페이지 유형별 패턴

bblog 라우트는 `/`, `/article`, `/article/[id]`, `/log`, `/write`, `/edit/[id]`, `/login`, not-found 이다(`bblog:app/` 트리, `bblog:docs/acknowledge/2026-12-15-redesign-v2.md` 시안 범위).

| 유형                         | 어울리는 패턴                                                                                                                                                                                                                                | 어울리지 않는 패턴                                                                                                                        | 주의                                                                                                                                                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 홈 `/`                       | 06 셸(주 헤더 + 보조 바 + 본문). 공지 · 최근 글을 카드 목록 격자(`grid-cols-1 md:grid-cols-2 3xl:grid-cols-4`)로. 시리즈 데이터가 있으면 가로 `VirtualScroll` 스트립. 넓은 화면은 열 수와 정보 밀도(카테고리 · 태그 · 최근 로그 구역)로 채움 | 데이터 없는 통계 띠 · 좌측 레일, 고정 개수(3 · 6건) 때문에 마지막 행에 빈 칸이 남는 `gap-px bg-border` 격자, 카드 행을 남는 높이로 늘리기 | 카드 목록 격자는 늘리지 않는다(`docs/ai/RULES.md:96`). 빈 칸이 생길 수 있으면 매트릭스 구조(1.2절). 모바일에서 레일이 본문 앞을 막지 않게 순서 · 표시를 정한다                                                                |
| 목록 `/article`              | `ArticleFilter`(카테고리 셀 + 검색, 태그는 API 가 받는 만큼) + `PostCard` 격자 + 하단 바(총 편수 mono + `Paginator variant='flush'`)                                                                                                         | API 가 받지 못하는 다중 태그 · 태그 생성, 클라이언트 쪽 필터링으로 흉내 낸 서버 검색                                                      | 필터 상태는 URL(검색 파라미터)과 맞춘다. `ArticleFilter` · `Paginator` 는 콜백 기반이라 클라이언트 래퍼가 필요(4.1절)                                                                                                         |
| 읽기 본문 `/article/[id]`    | 05 포털식 `xl:grid-cols-12`(본문 + 부가 열) 또는 06 읽기 패널. 본문 `article` + `ScrollbarToc` + 목차 레일 + `GoToTopRail`. 헤더 구역: 카테고리 배지, `h1` 제목, mono 날짜 · 읽는 시간 · 조회수, 태그. 아래에 `CommentThread` 구역           | 가운데 열(`max-w-* mx-auto`)로 양옆을 비우는 배치, 목차 레일 없이 `ScrollbarToc` 만 두기, `2560px` 이상에서 본문 오른쪽을 비워 두기       | 본문 `#` 헤딩이 화면 `h1` 과 겹쳐 `h1` 이 둘이 된다(`bblog:docs/history/2026-12-09-sharpening-first-attempt/qa.md:49`). 읽는 폭(본문 `max-w-4xl` 등)과 전 해상도 공백 규칙이 충돌하므로 부가 열에 무엇을 둘지 기획에서 정한다 |
| 피드 `/log`                  | 06 셸 + 시간순 행 목록(`border-b` 풀폭 행, `last:border-b-0`) + 이미지 썸네일 + `ImageLightbox` + 무한 스크롤(`Spinner` 허용). 관리자 작성 폼은 목록 위                                                                                      | 카드 스택, 데이터 없는 프로필 통계, 보는 사람의 세션 값을 글쓴이처럼 보이기                                                               | 첫 시도에서 로그 레일의 이름 · 이메일이 보는 사람 세션 값이었다(`bblog:docs/history/2026-12-09-sharpening-first-attempt/acknowledge.md:26`)                                                                                   |
| 에디터 `/write` `/edit/[id]` | 03 구역 격자(메타 필드) + 전폭 편집 영역, 또는 04 스튜디오(툴바 + 본문 + 우측 인스펙터). 데스크톱에서 분할 편집이면 `lg:h-[calc(100dvh-var(--sp-dim-header-height))] lg:overflow-hidden` 로 이중 스크롤 차단                                 | 좌상단 `max-w-xl` 한 열 폼, 다줄 편집 영역 옆 단줄 버튼                                                                                   | 폼은 `react-hook-form` + `zodResolver` + `FieldError`(`docs/adapters/nextjs-shadcn.md:212-215`). 고정 높이 외곽 안 서브 바는 `lg:static`(`docs/ai/PITFALLS.md:31`, S-07)                                                      |
| 로그인 `/login`              | 짧은 인증 블록. 넓은 화면 공백을 피하려면 `lg:grid-cols-2` 구역(사이트 소개 + 인증) 같은 다단 구역                                                                                                                                           | 좌상단 작은 카드 하나와 나머지 공백                                                                                                       | Sharpening 에 로그인 시안은 없다. 공백 규칙(`docs/ai/RULES.md:94`)만 적용된다                                                                                                                                                 |
| 404                          | `Empty` 와 같은 클래스로 조립, 제목 `h1`, 동작 버튼 `flex-col sm:flex-row`                                                                                                                                                                   | `Empty` 그대로(제목이 `<p>`)                                                                                                              | `docs/ai/PITFALLS.md:54` (A-12), `apps/showcase/src/app/not-found.tsx`                                                                                                                                                        |

### 2.5 tech-blog 블루프린트가 전제하는 구성과 데이터

| 구역                  | 컴포넌트                                              | 요구 데이터                                                                                                                                                                                                                | 근거                                                                                                                            |
| --------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 보조 바               | `h1`, `Breadcrumb`, `Badge`                           | 화면 제목, 경로                                                                                                                                                                                                            | `apps/showcase/src/widgets/tech-blog/tech-blog.tsx:43-68`                                                                       |
| 좌측 레일 프로필      | `UserCard`                                            | `name`, `handle`, `roleLabel`, `bio`, `avatarSrc`, `stats[{label, value}]`(글 · 시리즈 · 로그 수), `links[]`                                                                                                               | 같은 파일 `:74-86`                                                                                                              |
| 좌측 레일 대표 이미지 | `MediaImage`                                          | 이미지 URL, `alt`                                                                                                                                                                                                          | 같은 파일 `:88-96`                                                                                                              |
| 좌측 레일 메타        | `LogInfoList`                                         | `{id, icon, label, value, href?, isMono?}`(출처, 최종 동기화일 등)                                                                                                                                                         | 같은 파일 `:34-39,98`                                                                                                           |
| 좌측 레일 링크        | `LinkGroup showLabels`                                | `{id, label, href, icon, isExternal}`                                                                                                                                                                                      | 같은 파일 `:27-32,100-108`                                                                                                      |
| 시리즈 스트립         | `VirtualScroll orientation='horizontal'` + 카드       | `{id, index('01'), title, topic, postCount, updatedAt}`                                                                                                                                                                    | `apps/showcase/src/entities/blog/blog.type.ts`, `apps/showcase/src/features/tech-blog/horizontal-series-strip.client.tsx:32-50` |
| 아카이브              | `ArticleFilter` + `PostCard` + `Paginator`            | 카테고리 `{id, label, count}`, 태그 `{id, label}`, 글 `{id, title, categoryId, categoryLabel, updatedAt, readTimeLabel, excerpt, tags[], isNotice}`, 총 쪽 수                                                              | `apps/showcase/src/entities/blog/blog.type.ts`, `apps/showcase/src/features/tech-blog/blog-archive-explorer.client.tsx:61-117`  |
| 리더                  | `Markdown` + `ScrollbarToc(containerRef, contentKey)` | 마크다운 본문                                                                                                                                                                                                              | `apps/showcase/src/features/tech-blog/markdown-studio-panel.client.tsx:45-50`                                                   |
| 커뮤니티              | `CommentThread` · `LogFeed` · `ImageLightbox`         | 댓글 `{id, userId, userName, userImage?, body, createdAtLabel, isSecret?}`, `currentUserId`, `isAuthenticated`. 로그 `{id, authorName, authorAvatar?, createdAtLabel, body, images[{id, url, alt?, caption?}]}`, `hasMore` | `packages/shadcn/components/comment-thread.tsx:24-47`, `packages/shadcn/components/log-feed.tsx:24-42`                          |

쇼케이스 블루프린트는 한 화면에 모든 기능을 모은 시연이다. bblog 는 라우트가 나뉘어 있으므로 구역을 라우트별로 나눠 쓴다. 이 판단의 근거는 bblog 라우트 구조이고 Sharpening 문서에는 없다.

### 2.6 지난 시도의 실패와 이번에 적용할 규칙

| 지난 시도의 결과(`bblog:docs/history/2026-12-09-sharpening-first-attempt/acknowledge.md:21-27`) | 관련 규칙                                                                                          | 이번 방향                                                |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| 내용 없는 좌측 레일(256px)                                                                      | 레일은 데이터가 있는 블루프린트 칸. 빈 사분면 금지(`docs/ai/RULES.md:94`)                          | 레일에 넣을 데이터를 API 로 만들거나 레일을 두지 않는다  |
| 발췌 · 읽기 시간 없는 글 카드                                                                   | `PostCard` 는 `excerpt` · `readTimeLabel` 을 전제(`packages/shadcn/components/post-card.tsx:6-17`) | 목록 응답에 발췌 · 읽는 시간을 넣거나 카드 구성을 바꾼다 |
| 격자의 빈 칸                                                                                    | 빈 칸 가능 격자는 매트릭스 구조(`docs/ai/RULES.md:54`), 카드 행 늘리지 않음(`docs/ai/RULES.md:96`) | 개수를 열 수의 배수로 맞추거나 매트릭스 구조             |
| API 가 받지 못하는 다중 태그 필터                                                               | Placebo 금지(`docs/ai/HARNESS-CONTRACT.md:18`)                                                     | API 가 다중 태그를 받게 하거나 단일 태그 UI 로           |
| 데이터 없는 통계 띠                                                                             | `UserCard` 는 `stats` 가 있을 때만 띠를 그림(`packages/shadcn/components/user-card.tsx:50`)        | 통계 API 를 만들거나 `stats` 를 넘기지 않는다            |

## 3. 반응형 기준 (`380px ~ 3840px`)

브레이크포인트: `xs 380` · `sm 640` · `md 768` · `lg 1024` · `xl 1280` · `2xl 1536` · `3xl 1920` · `4xl 2560` · `5xl 3840`(`packages/shadcn/theme.css:95-103`, `docs/foundations/design-tokens.md:22`).

| 폭             | 규칙                                                                                                                                                                            | 근거                                                                                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `< 640`        | 모달 · 폼 푸터 버튼은 세로(`flex-col-reverse`, 전폭). 바 보조 문구 숨김. 토스트는 `600px` 이하에서 좌우 `16px` 만 남긴 전폭                                                     | `docs/components/overlays-and-feedback.md:19,32`, `docs/ai/RULES.md:102`                                                                                                        |
| `< 768`        | 주 헤더 `40px`, sticky 는 주 헤더 하나. 선택지 · 액션 묶음 세로 스택. 문서 전체 네이티브 스크롤. 06 셸은 레일이 본문 위로 쌓임(`flex-col lg:flex-row`)                          | `docs/ai/RULES.md:68,93`, `docs/patterns/layouts-and-states.md:17`, `apps/showcase/src/widgets/tech-blog/tech-blog.tsx:70-73`                                                   |
| `>= 768`       | 주 헤더 `44px`. 보조 바 `md:sticky` 가능(합 84px). 헤더 브랜드 셀 `md:w-rail`. 카드 격자 2열(`md:grid-cols-2`). 선택지 좌우 배치                                                | `docs/ai/RULES.md:69`, `apps/showcase/src/features/tech-blog/blog-archive-explorer.client.tsx:94`                                                                               |
| `>= 1024`      | 좌측 레일이 옆 열로(`lg:w-rail lg:border-e`). 목차 레일 `lg:block w-10`. `ScrollbarToc` 표시(가는 포인터일 때만). `ArticleFilter` 한 행(`lg:flex-row`). 분할 워크벤치 높이 구속 | `apps/showcase/src/widgets/tech-blog/tech-blog.tsx:71-73,122`, `docs/components/editorial-and-scroll.md:42`, `packages/shadcn/components/article-filter.tsx:101`                |
| `>= 1280`      | 바 셀 `xl:w-bar-cell`(232px). 댓글 · 로그 2열(`xl:grid-cols-2`). 포털식 `xl:grid-cols-12`(7 + 5)                                                                                | `apps/showcase/src/features/site-nav/site-nav.client.tsx:19`, `apps/showcase/src/features/tech-blog/interactive-community-panel.client.tsx:62`, `docs/ai/DECISION-MATRIX.md:13` |
| `>= 1536`      | 구역 격자 3열(`2xl:grid-cols-3`), 표 8열 + 레일 4열 병렬                                                                                                                        | `docs/ai/DECISION-MATRIX.md:9,11`                                                                                                                                               |
| `>= 1920`      | 카드 격자 4열(`3xl:grid-cols-4`), 매트릭스 6열(`3xl:grid-cols-6`), 캔버스 `3xl:max-w-4xl`                                                                                       | `apps/showcase/src/features/tech-blog/blog-archive-explorer.client.tsx:94`, `docs/ai/DECISION-MATRIX.md:12-13`                                                                  |
| `2560`, `3840` | 쇼케이스는 `4xl` · `5xl` 유틸리티를 블로그 시안에 쓰지 않는다. 규칙은 "빈 사분면 금지, 구역 격자만 `flex-1`, 카드 목록 격자는 늘리지 않음, 남는 높이는 페이지 바탕"             | `docs/ai/RULES.md:94-97`                                                                                                                                                        |

| 질문                  | 답                                                                                                 | 근거                                                                                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 최대 폭               | 페이지 전체 최대 폭은 없다(풀블리드). 쇼케이스 읽기 본문만 `max-w-4xl`(왼쪽 정렬)                  | `apps/showcase/src/features/tech-blog/markdown-studio-panel.client.tsx:46`, `docs/components/editorial-and-scroll.md:53` |
| 풀블리드              | 헤더 · 바 · 격자 · 구분선은 뷰포트 끝까지                                                          | `docs/ai/RULES.md:94`                                                                                                    |
| 좌우 전환점           | 선택지 묶음 `sm:` / `md:`, 레일 · 필터 `lg:`, 2열 커뮤니티 `xl:`                                   | 위 표                                                                                                                    |
| 가로 스크롤 레일      | `gap-px bg-border` 는 `w-max min-w-full` 내부 래퍼에, 카드에 `grow`(QHD · UHD 보더색 빈 블록 방지) | `docs/ai/RULES.md:103`                                                                                                   |
| grid · flex 항목 넘침 | 가로 스크롤(코드 블록, 표, 탭)을 품는 항목에 `min-w-0`                                             | `docs/ai/PITFALLS.md:13` (Y-01)                                                                                          |

## 4. 컴포넌트 인벤토리

공통: 패키지 방식 import 는 `@sharpening/shadcn/components/<이름>`, 유틸은 `@sharpening/shadcn/lib/cn`. 배럴이 없다(`packages/shadcn/README.md` Components 절). 아래 `S` 는 Server Component(파일에 `'use client'` 없음), `C` 는 Client Component 다. `C` 컴포넌트에는 함수 props 를 Server Component 에서 넘길 수 없다(`docs/adapters/nextjs-shadcn.md:198`).

### 4.1 에디토리얼 · 스크롤 · 커뮤니티

#### PostCard (`post-card`, S)

- props(`packages/shadcn/components/post-card.tsx:6-17`): 필수 `title: string`, `href: string`, `category: string`, `updatedAt: string`. 선택 `excerpt?`, `readTimeLabel?`, `tags?: readonly string[]`, `isNotice?`, `isHidden?`, `className?`.
- 데이터: 제목, 상세 URL, 카테고리 이름, 날짜 문자열(`<time dateTime>` 에 그대로 들어감), 발췌, 읽는 시간 문구, 태그 이름 배열, 공지 여부, 숨김 여부.
- 모양: `p-0` 카드, 공지면 `signal` 배지 + `Marker NOTICE` + 불투명 틴트, 제목 · 발췌 `line-clamp-2`, 하단 `#태그` mono 띠.
- 쓰면 안 되는 상황: 소프트 내비게이션 · 프리페치가 필요할 때. 링크가 `next/link` 가 아닌 순수 `<a href>` 다(`:40-41`). 카테고리가 null 인 글(빈 배지), 썸네일 · 조회수 · 댓글 수를 보여야 할 때(prop 없음).
- 결함 · 한계: 태그는 링크가 아니다. `isHidden` 은 제목 앞에 `[숨김]` 고정 문구. 격자에 넣을 때 `className='border-0'`(바깥 격자가 선 소유).

#### ArticleFilter (`article-filter`, C)

- props(`article-filter.tsx:24-37`): 필수 `categories: readonly {id, label, count?}[]`. 선택 `selectedCategoryId?: string | null`, `onCategoryChange?(id | null)`, `tags?: readonly {id, label}[]`, `selectedTagIds?: readonly string[]`, `onTagsChange?(ids: string[])`, `onCreateTag?(label)`, `keyword?`, `onKeywordChange?`, `onSearch?(keyword)`, `tagFilterLabel?`(기본 `'태그 필터'`), `className?`.
- 데이터: 카테고리 id · 이름 · 글 수, 태그 id · 이름. 태그 선택은 배열(다중), 검색은 폼 제출.
- 구조: 가로 `VirtualScroll` 카테고리 셀(`전체` 포함) + 태그 `Popover` 콤보박스 + 검색 `Input` · `Button`(32px) + 선택 태그 띠(`ACTIVE TAGS`).
- 쓰면 안 되는 상황: 읽는 사람 화면에서 `onCreateTag` 를 넘기는 것(태그 생성은 Placebo). API 가 다중 태그를 받지 못하는데 태그 UI 를 그대로 두는 것. 서버 검색 범위가 `제목·태그` 가 아닌데 고정 문구를 쓰는 것(`:212` placeholder 고정).
- Server/Client: 상태가 콜백이라 URL 검색 파라미터와 맞추려면 클라이언트 래퍼(`router.push`)가 필요하다.
- 결함: 카테고리 셀에 `aria-pressed` · `aria-current` 가 없음(색으로만 활성 표시). 활성 셀로 가로 스크롤을 옮기지 않음(`380px` 에서 잘린 채 시작). 검색 아이콘이 `top-1/2 -translate-y-1/2`(`:206`). 루트에 `border-b` 가 있어 테두리 섹션 안에서는 바닥선이 겹칠 수 있음. 앞 세 항목은 첫 시도 기록(`bblog:docs/history/2026-12-09-sharpening-first-attempt/qa.md:63-65`)과 소스로 확인했다.

#### Paginator (`paginator`, C)

- props(`paginator.tsx:8-17`): 필수 `currentPage`, `totalPages`. 선택 `windowSize?`(기본 5), `variant?: 'default' | 'flush'`, `hasEdgeButtons?`(기본 true), `onPageChange?(page)`, `getHref?(page)`, `className?`.
- 데이터: 현재 쪽, 전체 쪽 수(총 건수와 쪽 크기에서 계산).
- 쓰면 안 되는 상황: Server Component 에서 `getHref` 함수를 직접 넘기는 것(직렬화 불가). `getHref` 만 주면 순수 `<a>` 라 전체 문서를 다시 불러오고, 둘 다 없으면 `#page-n`(`:68`).
- 권장 조합(구현 판단): 클라이언트 래퍼가 직렬화 가능한 값(경로, 쿼리)을 받아 `getHref` 와 `onPageChange`(`router.push`)를 함께 준다. 서버에서 그리려면 `Pagination` 프리미티브 + `PaginationLink asChild` + `Link` 로 조립한다(`docs/components/overlays-and-feedback.md:40`).
- 바 안에서는 `variant='flush'`(터치 확장 꺼짐). 기본 변형을 가로 스크롤 래퍼 끝에 두면 래퍼에 터치 영역만큼 패딩(`docs/ai/PITFALLS.md:60`, T-05).

#### Markdown (`markdown`, S, `extractMarkdownToc` 함께 export)

- props(`markdown.tsx:125-129`): 필수 `content: string`. 선택 `hasHardBreaks?`(기본 true, 줄바꿈 = `<br>`), `className?`.
- 지원: ATX 헤딩(고유 슬러그 id + `#` 앵커 링크), 펜스 코드(언어 · 파일명 → `CodeBlock`), GFM 표(정렬), 인용, 콜아웃 `[!NOTE|TIP|IMPORTANT|WARNING|CAUTION]`, 순서 · 비순서 목록, 체크리스트, 수평선, 인라인 굵게 · 기울임 · 취소선 · 코드 · 링크 · 이미지(`MediaImage`) · `<u>` · `<kbd>`. URL 은 http(s) · mailto · tel · 상대 · 해시 · `data:image` base64 · blob 만(`packages/shadcn/internal/markdown-parser.ts:55-76`).
- 통째로 쓰면 없어지는 것(소스 `markdown-parser.ts:144-292,306` 확인): 줄을 `trim` 해 읽으므로 중첩 목록이 평탄화된다. 목록 항목은 한 줄뿐이다. 순서 목록 시작 번호가 무시된다. `<u>` · `<kbd>` 외 HTML(`<img>`, `<picture>`, `<details>`, `<br>`)은 글자로 보인다. 각주, 참조식 링크, 맨 URL 자동 링크, setext 헤딩, 들여쓴 코드 블록이 없다. 표 셀 안 `\|` 이스케이프가 없다. 코드 강조는 자체 토크나이저라 highlight.js 와 결과가 다르다(`packages/shadcn/internal/code-highlight.tsx:86-89`).
- 링크 · 이미지: 내부 링크도 순수 `<a>`, 이미지는 순수 `<img>`(`next/image` 최적화 없음).
- 결함: 루트 `gap-3.5` 와 `.sp-prose > * + * { margin-top: 1rem }` 가 합쳐져 블록 간격이 30px 이 된다(`markdown.tsx:135`, `packages/css/components.css:866-868`). 본문 `#` 은 `h1` 로 그려져 화면 `h1` 과 겹친다.
- bblog 현재 렌더러는 remark/rehype(sanitize, slug, autolink, external links, highlight.js, 각주)다(`bblog:features/editor/markdown.tsx:1-60`). 실제 글이 위 미지원 문법을 쓰는지는 미확인이다. 쓰면 `Markdown` 을 그대로 쓸 수 없고 기존 파이프라인 출력에 Sharpening 클래스를 입힌다.

#### Editor (`editor`, C)

- props(`editor.tsx:31-40`): 모두 선택 `value?`, `defaultValue?`, `onChange?(string)`, `onUploadImage?(file) => Promise<string>`, `placeholder?`, `defaultViewMode?: 'write' | 'split' | 'preview'`, `className?`, `minHeightClassName?`.
- 제공: `contentEditable` 마크다운 원문, Undo/Redo 500단계, 한국어 IME 안전, 단축키(`Ctrl/Cmd+B/I/U/D/Z/Y`), 링크 입력 바, 이미지 업로드 버튼, 작성 · 분할 · 미리보기 셀, 줄 · 글자 수 상태 줄, 미리보기는 Sharpening `Markdown`.
- 통째로 쓰면 없어지는 것: 붙여넣기 · 끌어다 놓기 이미지 처리(`onPaste` · `onDrop` 없음), 헤딩 · 목록 · 인용 · 표 버튼(툴바는 실행 취소 · 다시 실행 · 굵게 · 기울임 · 밑줄 · 취소선 · 인라인 코드 · 코드 블록 · 링크 · 이미지뿐, 코드 블록 언어는 `ts` 고정), 제목 · 카테고리 · 태그 · 공개 여부 필드, 업로드 파일 검증.
- 쓰면 안 되는 상황: `onUploadImage` 없이 쓰는 것. 없으면 `URL.createObjectURL` 의 blob 주소가 본문에 들어가 새로 고침 뒤 깨진다(`:254`). 읽기 화면이 `Markdown` 이 아닌 렌더러를 쓰면 미리보기와 결과가 다르다.
- 의존: 내부에서 `sonner` 의 `toast` 를 부른다(`:5,265-267`). `Toaster` 와 `TooltipProvider` 가 마운트돼 있어야 한다. 문구는 한국어 고정.

#### CodeBlock (`code-block`, S, 복사 버튼만 내부 C 리프)

- props(`code-block.tsx:22-31`): 선택 `code?`, `children?`, `language?`(기본 `'ts'`), `filename?`, `hasLineNumbers?` / `showLineNumbers?`(기본 true), `isHighlighted?`(기본 true), `className?`.
- 모양: `bg-sidebar` 본문, `h-8` 머리(언어 대문자 `9px` mono, 파일명), `pre dir='ltr'`, `overflow-x-auto overflow-y-hidden`.
- 주의: 테두리 컨테이너 안에서는 `border-0`(`docs/patterns/layouts-and-states.md:45`). grid · flex 항목이면 부모에 `min-w-0`.

#### ScrollbarToc (`scrollbar-toc`, C, `null` 렌더)

- props(`scrollbar-toc.tsx:10-18`): 모두 선택 `containerSelector?`(기본 `'article'`), `containerRef?`, `scrollOffset?`, `rightOffset?`(기본 8), `buttonHeight?`(기본 22), `exceptLevel?: number[]`, `contentKey?`.
- 필수 동반: 전역 `VirtualScroll mode='window'`(썸 정합), 목차 레일 `data-slot='scrollbar-toc-rail'`(펼침 포인터 영역), `@sharpening/css/components`(막대 모양).
- 쓰면 안 되는 상황: `scrollOffset` 을 따로 넘기는 것(트랙이 스크롤바와 어긋남, `docs/ai/PITFALLS.md:38` S-10). 레일 없는 풀블리드 화면. `lg` 미만 · 터치 기기에서는 숨으므로 모바일 목차가 필요하면 별도 UI 를 기획한다.
- 데이터: 컨테이너 안 실제 `h1~h6`. 내용이 바뀌면 `contentKey` 로 다시 만든다.

#### VirtualScroll (`virtual-scroll`, C)

- props(`virtual-scroll.tsx:27-40`): 모두 선택 `mode?: 'window' | 'container'`, `orientation?: 'vertical' | 'horizontal' | 'both'`, `alwaysVisible?`, `hideDelayMs?`(1200), `enableWheelHorizontal?`(true), `enableDragSwipe?`(true), `friction?`(0.94), `targetRef?`, `viewportClassName?`, `className?`, `children?`.
- 쓰는 곳: 앱 전역 `mode='window'` 하나, 가로 시리즈 스트립(`orientation='horizontal'`, 내부 `w-max min-w-full gap-px bg-border`).
- 주의: 마우스 드래그 직후 클릭 한 번이 억제된다(`docs/components/editorial-and-scroll.md:12`). 스트립 안 카드는 링크여도 드래그로 넘길 수 있다.

#### GoToTop · GoToTopRail (`go-to-top`, C)

- `GoToTop` props(`go-to-top.tsx:10-16`): `threshold?`(200), `targetRef?`, `isSmooth?`, `className?`, `ariaLabel?`. 전역 한 번. `fixed right-4 bottom-4`, `shadow-md` 허용 대상.
- `GoToTopRail` props(`:101-104`): `threshold?` + `div` props. 스크롤 내용 끝, 세로 flex 열의 마지막 자식. 격자 안 금지.
- 결함: `Toaster` 기본 위치도 오른쪽 아래(`packages/shadcn/components/toast.tsx:10`)라 토스트가 버튼을 덮는다(`bblog:docs/history/2026-12-09-sharpening-first-attempt/qa.md:66`). 레일은 하이드레이션 뒤 생겨 문서 높이가 `60px` 늘어난다(`docs/ai/PITFALLS.md:150`, S-09).

#### CommentThread (`comment-thread`, C)

- props(`comment-thread.tsx:24-47`): 필수 `comments: readonly CommentEntry[]`. 선택 `currentUserId?`, `isAuthenticated?`(기본 **true**), `isLazy?`, `isSubmitting?`, `signInSlot?`, `onCreateComment?({body, isSecret})`, `onUpdateComment?({id, body, isSecret})`, `onDeleteComment?(id)`, `onRequestSignIn?`, `className?`.
- 데이터(`CommentEntry`): `id`, `userId`, `userName`, `userImage?`, `body`, `createdAtLabel`(미리 만든 문자열), `isSecret?`.
- 제공: 작성 폼(비밀글 체크), 소유자 수정 · 삭제(`AlertDialog`), 빈 상태 `Empty`, 지연 활성화.
- 통째로 쓰면 없어지는 것: 답글(평면 목록), 관리자 권한(비밀글은 `userId` 소유자만 보임, `:185-187`), 실패 시 입력 보존(콜백이 동기 void 이고 호출 직후 입력을 비움, `:86`), 블록 안 로딩 Skeleton · 오류 상태.
- 보안: 비밀 본문 가림은 화면에서만 한다(`:263-265`). 서버가 비소유자 응답에서 `body` 를 지워야 한다.
- 결함: 시각 문구가 `font-mono text-3xs`(`:200`)라 한글 상대 시각("방금 전")을 넣으면 대체 글꼴로 벌어진다. 날짜 숫자 형식으로 넘긴다. 게스트 화면에서는 `isAuthenticated={false}` 를 반드시 넘긴다.

#### LogFeed (`log-feed`, C)

- props(`log-feed.tsx:33-42`): 필수 `entries: readonly LogFeedEntry[]`. 선택 `canWrite?`, `canDelete?`, `hasMore?`, `isLoadingMore?`, `onCreateEntry?(body)`, `onDeleteEntry?(id)`, `onLoadMore?`, `className?`.
- 데이터: `id`, `authorName`, `authorAvatar?`, `createdAtLabel`, `body`, `images?[{id, url, alt?, caption?}]`.
- 통째로 쓰면 없어지는 것: 작성 폼의 이미지 첨부(파일 입력 없음, 블루프린트 문서의 "이미지 첨부"는 표시만 해당), 본문 마크다운 · 자동 링크(`whitespace-pre-wrap` 텍스트, `:191`), 실패 시 입력 보존(`:85`), 다음 쪽 오류 상태.
- 주의: 다음 쪽 조회가 실패하면 `hasMore` 를 끄거나 오류를 표시하지 않으면 센티널이 보이는 동안 다시 부른다(bblog 기존 결함과 같은 모양, `bblog:docs/history/2026-12-09-sharpening-first-attempt/qa.md:55`). 이미지는 `MediaImage` `h-24 w-32` 썸네일 + 내장 `ImageLightbox`.

#### ImageLightbox (`image-lightbox`, C)

- props(`image-lightbox.tsx:17-23`): 필수 `images: readonly {id, url, alt?, caption?}[]`, `isOpen`, `onOpenChange`. 선택 `initialIndex?`, `className?`.
- 제공: 풀뷰포트 `Dialog`, 방향키 순환, `n / total` mono 카운터, 포커스 복귀.
- 한계: 터치 스와이프가 없다(`bblog:docs/history/2026-12-09-sharpening-first-attempt/acknowledge.md:38`).

#### MediaImage (`media-image`, C)

- props(`media-image.tsx:8-14`): 필수 `src`, `alt`. 선택 `subSrc?`(2차 폴백), `containerClassName?`, `fallbackLabel?`, 그 밖의 `img` 속성.
- 한계: 순수 `<img>` 라 `next/image` 최적화 · 크기 예약이 없다. 비율은 `containerClassName` 으로 사용처가 잡아야 CLS 가 없다.

#### UserCard (`user-card`, S)

- props(`user-card.tsx:12-22`): 필수 `name`. 선택 `handle?`, `roleLabel?`, `bio?`, `avatarSrc?`, `avatarFallback?`, `stats?: readonly {label, value: string | number}[]`, `links?: readonly LinkGroupItem[]`, `className?`.
- 모양: 이름 `h2`, 핸들 mono, 통계 띠(값 `0` 은 muted), 하단 `LinkGroup flush`(아이콘 + Tooltip, `aria-label='<name> 링크'`).
- 쓰면 안 되는 상황: 통계 데이터가 없는데 띠를 채우는 것. 보는 사람 세션 값으로 글쓴이 카드를 만드는 것. 이름이 `h2` 라 페이지 제목 계층과 맞는지 확인.

#### LinkGroup (`link-group`, S, 안에 Tooltip)

- props(`link-group.tsx:6-18`): 필수 `links: readonly {id, label, href, icon?, isExternal?}[]`. 선택 `variant?: 'bordered' | 'flush'`, `showLabels?`, `nav` 속성(`aria-label` 등).
- 한계: 순수 `<a>`. `http(s)` 로 시작하면 자동 새 탭(`isExternal` 로 끔). 아이콘만 쓰면 Tooltip 이 붙으므로 `TooltipProvider` 필요. 한 화면에 여러 묶음이면 `aria-label` 을 다르게(`docs/ai/PITFALLS.md:53`, A-06).

#### LogInfoList (`log-info-list`, S)

- props(`log-info-list.tsx:4-16`): 필수 `items: readonly {id, icon?, label?, value: string, href?, isMono?}[]`. 선택 `className?`.
- 한계: `https` 링크는 항상 새 탭(끄는 prop 없음). `isMono` 는 값이 mono 허용 범위일 때만.

#### Marker (`marker`, S)

- props(`marker.tsx:12-15`): 필수 `label: string`. 선택 `tone?: 'neutral' | 'signal' | 'success' | 'warning' | 'destructive'`(기본 `signal`), `span` 속성. `size-1.5` 사각 점 + `text-2xs` 라벨.

### 4.2 레이아웃 · 내비게이션 프리미티브

| 컴포넌트                     | S/C | 핵심 props · 구조                                                                                                                                                                        | 블로그 쓰임                                          | 주의                                                         | 근거                                                                                 |
| ---------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `Button`                     | S   | `variant`: default · outline · secondary · ghost · destructive · signal · link. `size`: xs · sm · default · lg · bar · bar-sm · bar-icon · icon · icon-xs · icon-sm · icon-lg. `asChild` | 모든 동작, `asChild` + `Link` 로 이동                | 바 셀은 `border-0` 위 한쪽 선만. `bar-icon` 은 `h-full w-10` | `docs/components/forms-and-actions.md:13-22`                                         |
| `Breadcrumb` 계열            | S   | `BreadcrumbLink asChild`                                                                                                                                                                 | 보조 바 경로                                         | `md` 미만 숨김 관례                                          | `docs/components/layout-and-navigation.md:23-24`                                     |
| `Tabs` 계열                  | C   | `TabsList variant='bar' \| 'fitted'`                                                                                                                                                     | 에디터 작성 · 미리보기, 상세의 댓글 · 관련 글 전환   | `TabsList` 는 `px-0 gap-0 h-9`. 라벨 한 줄                   | `docs/components/layout-and-navigation.md:25-28`                                     |
| `NavigationMenu` 계열        | C   | 바 셀 + 드롭다운                                                                                                                                                                         | 2단 헤더가 필요할 때만                               | 가로 스크롤 래퍼로 감싸지 않음(드롭다운 잘림)                | `docs/components/layout-and-navigation.md:30`, `docs/ai/PITFALLS.md:32` (C-02)       |
| `Sidebar` · `SidebarNavItem` | C   | `isCollapsed`, `isMobileOpen`, `brand`, `footer`, `asChild`                                                                                                                              | 관리자 화면이 생기면. 블로그 공개 화면에는 맞지 않음 | 헤더 `h-sub-bar`                                             | `docs/components/layout-and-navigation.md:11-19`                                     |
| `Separator`                  | C   | `orientation`                                                                                                                                                                            | 구역 구분                                            | `1px`                                                        | `packages/shadcn/components/separator.tsx:9`                                         |
| `ScrollArea`                 | C   | 세로 · 가로                                                                                                                                                                              | 고정 높이 패널 안 목록                               | 창 스크롤에는 쓰지 않음                                      | `docs/components/layout-and-navigation.md:40`                                        |
| `Card` 계열                  | S   | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`                                                                                          | 로그인 블록, 에디터 메타 구역                        | 격자 안에서는 `border-0`                                     | `docs/components/data-display-and-typography.md:11-15`                               |
| `Item`                       | S   | 필수 `title: string`, 선택 `leading`, `trailing`, `description`                                                                                                                          | 로그 · 태그 · 카테고리 행 목록                       | `last:border-b-0`                                            | `packages/shadcn/components/item.tsx:4-11`                                           |
| `Badge`                      | S   | `variant`: default · secondary · outline · signal · destructive · warning · success, 높이 `20px`                                                                                         | 카테고리, 공지, 상태                                 | `0` 숫자 배지 규칙                                           | `packages/shadcn/components/badge.tsx:5-23`                                          |
| `Avatar` 계열                | C   | `Avatar`, `AvatarImage`, `AvatarFallback`                                                                                                                                                | 작성자 · 댓글                                        | 사각, 이니셜 mono                                            | `docs/components/data-display-and-typography.md:20`                                  |
| `Typography`                 | S   | `variant`: display · h1 · h2 · h3 · metric · submetric · body · doc · muted · micro · eyebrow · code, `asChild`                                                                          | 상세 제목(`display`), 구역 라벨(`eyebrow`)           | 변형이 태그를 고름                                           | `packages/shadcn/components/typography.tsx:6-50`                                     |
| `Kbd`                        | S   | `kbd` 속성                                                                                                                                                                               | 단축키 표기                                          | 표기하면 실제 `keydown` 연결                                 | `docs/components/data-display-and-typography.md:21`                                  |
| `Table` 계열                 | S   | `TableHead` `text-start`, 숫자 열 `text-end`                                                                                                                                             | 관리용 목록                                          | 래퍼 `relative w-full overflow-x-auto overflow-y-hidden`     | `docs/components/data-display-and-typography.md:25`, `docs/ai/PITFALLS.md:14` (Y-15) |
| `Pagination` 계열            | S   | `variant='default' \| 'flush'`, `PaginationLink asChild`                                                                                                                                 | 서버에서 그리는 쪽 이동                              | `flush` 링크는 터치 확장 끔                                  | `docs/components/overlays-and-feedback.md:40`                                        |

### 4.3 폼

| 컴포넌트                               | S/C       | 핵심                                                                                                                                    | 블로그 쓰임            | 주의                                                                              | 근거                                                                                                                     |
| -------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `Field` 계열                           | S         | `FieldSet`, `FieldLegend`(`mb-3`), `FieldGroup`, `Field`, `FieldLabel`, `FieldDescription`, `FieldError errors={[...]}`(`role='alert'`) | 에디터 메타, 댓글 폼   | 인라인 오류가 있으면 중복 토스트 금지                                             | `docs/components/forms-and-actions.md:24-39`                                                                             |
| `Input` · `Textarea`                   | S         | 32px, `aria-invalid:border-destructive`                                                                                                 | 제목, 검색, 댓글       | 다줄 `Textarea` 는 단독 행, 액션은 아래 바                                        | `docs/components/forms-and-actions.md:8`                                                                                 |
| `InputGroup`                           | S         | 래퍼가 테두리 소유, 오류를 `has-[...]` 로 이어받음                                                                                      | 아이콘 붙은 검색       | 자식은 `h-full`                                                                   | `docs/ai/PITFALLS.md:84-85`                                                                                              |
| `Checkbox` · `Switch`                  | C         | 사각, 32px 행과 높이 맞춤                                                                                                               | 비밀글, 공개 여부      | `indeterminate` 스타일 있음                                                       | `docs/components/forms-and-actions.md:47-51`                                                                             |
| `Select` · `NativeSelect` · `Combobox` | C · S · C | `Combobox size`, `PopoverContent p-0`, 옵션 `h-7`                                                                                       | 카테고리 선택          | `Combobox` 에 "없으면 추가" 항목이 없다(첫 시도는 Popover + Input 으로 다시 조립) | `docs/components/forms-and-actions.md:59-65`, `bblog:docs/history/2026-12-09-sharpening-first-attempt/acknowledge.md:42` |
| `Label`                                | C         | `peer-disabled:opacity-40`                                                                                                              | 폼 라벨                | -                                                                                 | `docs/ai/PITFALLS.md:27` (ST-01)                                                                                         |
| `Command`                              | C         | `items[{id, group, label, shortcut?, onSelect}]`, `onEscape`                                                                            | 검색 팔레트를 기획하면 | Popover · Dialog 안에서는 `onEscapeKeyDown` 처리                                  | `docs/components/ai-and-observability.md:25`                                                                             |

### 4.4 오버레이

| 컴포넌트            | S/C | 핵심                                                             | 블로그 쓰임                | 주의                                        | 근거                                                                                                  |
| ------------------- | --- | ---------------------------------------------------------------- | -------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `Dialog` 계열       | C   | `max-w-md`, `hasCloseButton`, 자동 여백 가운데 정렬, 포커스 복귀 | 짧은 폼                    | 푸터 `< 640` 세로                           | `docs/components/overlays-and-feedback.md:12-19`                                                      |
| `AlertDialog` 계열  | C   | 취소 `ghost sm` + 실행 `destructive sm`                          | 글 · 댓글 · 로그 삭제      | `window.confirm` 대체                       | `docs/components/overlays-and-feedback.md:13`                                                         |
| `Sheet` 계열        | C   | `side`, `hasCloseButton`                                         | 모바일 메뉴 · 모바일 목차  | 바 헤더면 기본 닫기 끄고 `bar-icon` 닫기 셀 | `docs/components/overlays-and-feedback.md:14`                                                         |
| `Popover` 계열      | C   | `PopoverContent` 기본 `p-0`, `collisionPadding` 8                | 태그 선택기                | 짧은 문구면 `p-3`                           | `docs/ai/PITFALLS.md:69` (O-09)                                                                       |
| `DropdownMenu` 계열 | C   | 행 `h-7`, `RadioGroup` · `CheckboxItem` · `Shortcut`             | 헤더 설정 · 사용자 메뉴    | 선택 표시는 체크 아이콘(배경 금지)          | `docs/components/overlays-and-feedback.md:23-25`, `docs/ai/PITFALLS.md:55` (F-09)                     |
| `Tooltip` 계열      | C   | `TooltipProvider` 전역 필수, `collisionPadding` 8                | 아이콘 버튼 설명           | 터치에서 열리지 않음                        | `apps/showcase/src/shared/providers/app-providers.client.tsx:20-27`, `docs/ai/PITFALLS.md:148` (A-13) |
| `HoverCard`         | C   | `p-0`                                                            | 작성자 미리보기를 기획하면 | 터치 불가                                   | `docs/ai/PITFALLS.md:148`                                                                             |

### 4.5 피드백

| 컴포넌트                | S/C | 핵심                                                                       | 주의                                                  | 근거                                          |
| ----------------------- | --- | -------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------- |
| `Empty`                 | S   | 필수 `title`, 선택 `description`, `icon`, `action`, `hasReticle`           | 제목이 `<p>`. 화면 전체 빈 상태면 직접 조립           | `packages/shadcn/components/empty.tsx:4-32`   |
| `Skeleton`              | S   | `div` 속성                                                                 | 결과와 같은 높이 · 열                                 | `packages/shadcn/components/skeleton.tsx`     |
| `Alert` 계열            | S   | `variant`: default · destructive · warning · success · info, 시작 쪽 `4px` | 루트 `role='alert'` 내장                              | `packages/shadcn/components/alert.tsx:5-27`   |
| `Spinner`               | S   | `label?`(기본 `'불러오는 중'`)                                             | 인라인 · 목록 끝 추가 로딩만                          | `docs/components/overlays-and-feedback.md:39` |
| `Toaster`(`AppToaster`) | C   | sonner 래퍼, 기본 `bottom-right`, `closeButton`                            | 전역 한 번. `GoToTop` 과 같은 자리라 위치를 정해야 함 | `packages/shadcn/components/toast.tsx:10-38`  |

### 4.6 앱 전역에 한 번 두는 것

`TooltipProvider`(바깥), `VirtualScroll mode='window' orientation='vertical'`, `GoToTop`, `Toaster`. 쇼케이스는 이 넷을 하나의 클라이언트 프로바이더에 둔다(`apps/showcase/src/shared/providers/app-providers.client.tsx:15-29`). bblog 는 현재 자체 `VirtualScroll` · `GoToTop` · `Toaster` 를 루트 레이아웃에 둔다(`bblog:app/layout.tsx:36-44`).

### 4.7 통째로 쓰면 기능이 줄어드는 컴포넌트 요약

| 컴포넌트                    | 그대로 쓰면 잃는 것                                                                                                   | 대안                                                                                                                             |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `Markdown`                  | 중첩 목록, HTML(`img` · `picture` · `details`), 각주, 자동 링크, sanitize 파이프라인, highlight.js, 소프트 내비게이션 | 기존 remark/rehype 출력에 Sharpening 클래스 · 프리미티브(`CodeBlock`, `Table`, 콜아웃 스타일)를 입힘. 실제 글 문법 표본으로 판단 |
| `Editor`                    | 붙여넣기 · 드롭 이미지, 업로드 검증, 헤딩 · 목록 버튼, 메타 필드                                                      | 기존 에디터 로직 유지 + Sharpening 바 · 버튼 · 탭으로 다시 조립                                                                  |
| `PostCard`                  | `next/link` 소프트 내비 · 프리페치, 썸네일 · 조회수 · 댓글 수, 태그 링크                                              | 같은 클래스로 다시 조립(`Link` 사용)                                                                                             |
| `CommentThread`             | 답글, 관리자 열람, 실패 시 입력 보존, 블록 로딩 · 오류                                                                | 같은 클래스로 다시 조립하거나 API 결과를 기다리는 래퍼                                                                           |
| `LogFeed`                   | 이미지 첨부 작성, 실패 시 입력 보존, 다음 쪽 오류                                                                     | 같은 클래스로 다시 조립                                                                                                          |
| `Paginator`                 | 서버 컴포넌트에서 직접 사용, 소프트 내비                                                                              | 클라이언트 래퍼 또는 `Pagination` + `Link`                                                                                       |
| `MediaImage`                | `next/image` 최적화                                                                                                   | 본문 외 이미지는 `next/image` 에 같은 테두리 · 깊이 클래스                                                                       |
| `LinkGroup` · `LogInfoList` | 내부 링크 소프트 내비, 새 탭 끄기(LogInfoList)                                                                        | 내부 링크가 많으면 다시 조립                                                                                                     |

첫 시도는 `ArticleFilter`, `Paginator`, `CodeBlock`, `LinkGroup`, `UserCard`, `LogInfoList`, `ScrollbarToc`, `VirtualScroll`, `GoToTop` · `GoToTopRail`, `ImageLightbox`, `Marker` 를 그대로 썼다(`bblog:docs/history/2026-12-09-sharpening-first-attempt/acknowledge.md:37`).

## 5. 프리셋과 테마

| 속성           | 값                                 | 기본      | 적용 위치 | 근거                                |
| -------------- | ---------------------------------- | --------- | --------- | ----------------------------------- |
| `data-palette` | `neutral` · `warm`                 | `neutral` | `<html>`  | `packages/css/README.md` Presets 절 |
| `data-theme`   | `dark` · `light`                   | `dark`    | `<html>`  | 같은 곳                             |
| `data-radius`  | `micro`(0 / 2px) · `sharp`(전부 0) | `micro`   | `<html>`  | 같은 곳                             |

- 이번 재디자인은 `neutral` · `micro` 고정, 다크 · 라이트 둘 다다(`bblog:docs/acknowledge/2026-12-15-redesign-v2.md` 테마 행).
- 토큰 선택자(`packages/css/tokens.css`): 다크 `:root, [data-palette='neutral'][data-theme='dark']`(`:77-78`), 라이트 `[data-theme='light'], .light, [data-palette='neutral'][data-theme='light']`(`:164-166`). 각 블록이 `color-scheme` 도 정한다.
- `dark:` 변형: `&:is(.dark *, [data-theme='dark'] *, :root:not([data-theme='light']):not(.light) *)`(`packages/shadcn/theme.css:6`).
- next-themes 와 함께 쓰는 방법:
    - `ThemeProvider attribute={['class', 'data-theme']}`(next-themes 0.4.6 이 배열을 받음, `bblog:node_modules/next-themes/dist/index.d.ts:40-41`). 첫 시도도 이 설정이었다(`bblog:docs/history/2026-12-09-sharpening-first-attempt/acknowledge.md:40`).
    - `<html>` 에는 `data-palette='neutral' data-radius='micro'` 만 정적으로 두고 `data-theme` · `className='dark'` 는 적지 않는 것을 권한다. 정적 `data-theme='dark'` 가 남은 채 클래스만 `light` 로 바뀌면 `[data-palette='neutral'][data-theme='dark']`(명시도 0,2,0)가 `.light`(0,1,0)를 이겨 라이트가 적용되지 않는다. 이 위험은 선택자 명시도로 판단했고 실행으로 재현하지는 않았다.
    - `suppressHydrationWarning` 유지. `enableSystem` 이면 해석된 `dark` · `light` 가 속성에 들어간다.
    - 현재 bblog 는 `attribute='class'`(`bblog:app/layout.tsx:36`)라 바꿔야 한다.
- 전환 UI: 헤더 줄 끝 `bar-icon` 하나로 클릭 순환(Sun/Moon), 그 밖의 설정은 `DropdownMenu`(`docs/ai/RULES.md:86`, `apps/showcase/src/features/theme-switcher/theme-switcher.client.tsx:41-89`). 시스템 추종을 세 번째 상태로 넣을지는 기획 결정이다.
- 전환 시 주의: bblog `globals.css` 의 자체 `:root` · `.dark` 토큰과 `@custom-variant dark (&:is(.dark *))`(`bblog:app/globals.css:1-80`)를 지워야 Sharpening 토큰 · 변형과 충돌하지 않는다. `highlight.js` 테마 CSS 를 계속 불러오면 다크 고정 색이 라이트 화면에 남는다(기존 렌더러를 유지할 때 판단 필요).
- 글꼴: 본문 `--sp-font-sans` = `'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Segoe UI', sans-serif`, 고정폭 `'JetBrains Mono', ui-monospace, ...`(`packages/css/tokens.css:1-5`). 패키지는 글꼴 파일을 번들하지 않는다(`docs/foundations/design-tokens.md:31`). Pretendard · JetBrains Mono 를 앱이 불러오지 않으면 macOS 는 Apple SD Gothic Neo, 그 밖은 설치된 글꼴로 떨어진다. Sharpening CI 의 Linux 한글 기준은 `Noto Sans CJK KR` 이다(`docs/ai/PITFALLS.md:124`, E-12). 글꼴 로딩 방식(`next/font/local`, CDN)은 결정이 필요하다.
- `lang='ko'` 필수(`docs/adapters/nextjs-shadcn.md:21`). bblog 는 이미 있다(`bblog:app/layout.tsx:33`).

## 6. 설치 절차 (소비자 Next.js 앱, npm 미게시)

### 6.1 tarball 최신성 판정

| 항목                    | 값                                                                                                                                                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| tarball                 | `dist/packages/sharpening-{css,scrollbar-toc,shadcn,native}-0.1.0.tgz`, 수정 시각 2026-12-13 17:26                                                                                                                                    |
| `packages/` 마지막 커밋 | `2bdc066` 2026-12-13 17:31:29 +0900 (css · shadcn · scrollbar-toc), native 는 `89fba7c` 2026-12-06                                                                                                                                    |
| 작업 트리               | `git status --porcelain packages` 비어 있음                                                                                                                                                                                           |
| 내용 비교               | tarball 을 풀어 `packages/shadcn/{components,internal,lib,dist/components}`, `theme.css`, `registry.json`, `packages/css/{tokens,reset,layout,components,sharpening}.css`, `packages/scrollbar-toc/dist` 와 `diff -rq` 한 결과 차이 0 |
| sha256                  | css `8399c4f2…0ee9`, scrollbar-toc `ad08e5e0…cb51`, shadcn `7bab0026…0677`                                                                                                                                                            |
| 판정                    | 커밋보다 5분 앞서 묶였지만 내용이 현재 소스와 같다. 다시 묶지 않아도 된다                                                                                                                                                             |

Sharpening 소스가 바뀌어 다시 묶어야 하면 Sharpening 루트에서 `bun run pack:packages` 를 실행한다(의존 순서로 4개를 묶고 이전 `.tgz` 를 지운다, `docs/adapters/nextjs-shadcn.md:142`). 이 명령은 Sharpening 의 `dist/` 를 바꾸므로 시안 단계의 Workflow 에이전트는 실행하지 않는다. 버전이 `0.1.0` 그대로라 파일 이름이 같으므로, 다시 묶은 뒤 bun 이 새 내용을 설치하는지는 미확인이다. 설치 뒤 `node_modules/@sharpening/shadcn/dist` 의 바뀐 파일을 직접 비교한다.

### 6.2 필요한 패키지와 peer

| 패키지                                               | 필요                            | bblog 현재                                      | 근거                                                  |
| ---------------------------------------------------- | ------------------------------- | ----------------------------------------------- | ----------------------------------------------------- |
| `@sharpening/css`                                    | 필수(shadcn 의 peer)            | 없음                                            | `packages/shadcn/package.json` peerDependencies       |
| `@sharpening/scrollbar-toc`                          | 필수(shadcn 의 peer)            | 없음(npm `scrollbar-toc@^1.0.3` 은 다른 패키지) | 같은 곳, `packages/scrollbar-toc/README.md` 마지막 절 |
| `@sharpening/shadcn`                                 | 필수                            | 없음                                            | -                                                     |
| `@sharpening/native`                                 | 불필요(네이티브 토큰을 쓸 때만) | -                                               | `docs/adapters/nextjs-shadcn.md:101-106`              |
| `radix-ui` `^1.0.0`                                  | peer                            | **없음**(`@radix-ui/react-*` 개별 패키지만)     | `bblog:package.json`                                  |
| `react` `^19`                                        | peer                            | `^19.2.7`                                       | -                                                     |
| `lucide-react` `^1.0.0`                              | peer                            | `^1.24.0`                                       | -                                                     |
| `sonner` `^2`                                        | peer                            | `^2.0.7`                                        | -                                                     |
| `class-variance-authority` `^0.7.1`, `clsx` `^2.1.1` | peer                            | 있음                                            | -                                                     |
| `tailwind-merge` `^3`                                | peer                            | devDependencies `^3.6.0`                        | -                                                     |
| `tailwindcss` v4 + `@tailwindcss/postcss`            | peer 아님, 앱이 설정            | `^4.3.5`                                        | `packages/shadcn/README.md` Installation 절           |

### 6.3 절차

1. tarball 을 앱 저장소 안으로 복사한다. 절대 경로 의존은 Vercel 에서 풀리지 않는다(`bblog:docs/history/2026-12-09-sharpening-first-attempt/acknowledge.md:34`). 합의된 위치는 `bblog:vendor/sharpening/`(`bblog:docs/acknowledge/2026-12-15-redesign-v2.md` 산출물 위치).
    ```bash
    mkdir -p /Users/hyunseokbyun/development/bblog/vendor/sharpening
    cp /Users/hyunseokbyun/development/sharpning/dist/packages/sharpening-{css,scrollbar-toc,shadcn}-0.1.0.tgz /Users/hyunseokbyun/development/bblog/vendor/sharpening/
    ```
2. 설치 대상 앱 디렉터리에서 tarball 3개와 `radix-ui` 를 한 명령으로 설치한다. `css` · `scrollbar-toc` 를 빠뜨리면 npm 레지스트리에서 찾다 실패한다(`docs/adapters/nextjs-shadcn.md:122`). 루트 앱은 `./vendor/sharpening/...`, `mockup/` 앱은 `../vendor/sharpening/...` 상대 경로다.
    ```bash
    bun add ./vendor/sharpening/sharpening-css-0.1.0.tgz ./vendor/sharpening/sharpening-scrollbar-toc-0.1.0.tgz ./vendor/sharpening/sharpening-shadcn-0.1.0.tgz radix-ui
    head -2 bun.lock
    ```
    `bun.lock` 은 `lockfileVersion: 1` 이어야 한다(Vercel 의 bun 1.3.14 가 v2 를 못 읽음). 첫 시도에서 Vercel 빌드가 `./vendor/sharpening/*.tgz` 를 설치한 것이 확인됐다(`bblog:docs/history/2026-12-09-sharpening-first-attempt/qa.md:14`). `bun add` 가 `package.json` 에 적는 경로 형식은 이번에 실행하지 않아 미확인이다.
3. 전역 CSS(순서 고정, `docs/adapters/nextjs-shadcn.md:9-15`):
    ```css
    @import 'tailwindcss';
    @import '@sharpening/shadcn/theme';
    @import '@sharpening/css/reset';
    @import '@sharpening/css/layout';
    @import '@sharpening/css/components';
    ```
    `theme` 이 `@sharpening/css/tokens.css` 를 불러오고 `@source './components'` · `@source './internal'` 로 패키지 소스를 스캔한다(`packages/shadcn/theme.css:1-4`). 앱이 `@source` 를 더하지 않는다. 앱의 자체 CSS 는 `@layer base` · `@layer components` 안에 둔다(`docs/ai/RULES.md:59`). `tw-animate-css` · 자체 토큰 · 자체 `@custom-variant dark` 는 지운다.
4. 루트 레이아웃 `<html>`: `lang='ko' data-scroll-behavior='smooth' data-palette='neutral' data-radius='micro' suppressHydrationWarning`, 테마는 next-themes 가 `class` · `data-theme` 를 넣는다(5절).
5. 전역 프로바이더: `TooltipProvider` 안에 앱 + `VirtualScroll mode='window' orientation='vertical'` + `GoToTop` + `Toaster`(4.6절). 고정 주 헤더에 `data-sticky-chrome='header'`.
6. `next.config.ts`: 패키지 방식은 `transpilePackages` · `tsconfig` paths 가 필요 없다(`docs/adapters/nextjs-shadcn.md:131`). `reactCompiler: true` 유지. 본문 이미지가 `MediaImage`(순수 `img`)면 `images.remotePatterns` 와 무관하다.
7. `postcss.config.mjs`: `{ plugins: { '@tailwindcss/postcss': {} } }`(fixture 와 bblog 동일, `fixtures/consumer-next/postcss.config.mjs`, `bblog:postcss.config.mjs`).
8. 브라우저 대상: Next.js 기본 대상에서 Turbopack 은 토큰의 `oklch()` 를 16진 대체값과 `lab()` 으로 낮춘다. 쇼케이스는 `browserslist` 를 `chrome 111, edge 111, firefox 113, safari 16.4` 로 둔다(`docs/ai/PITFALLS.md:149`, K-17). bblog 는 `browserslist` 가 없고 `next build`(Turbopack)다. 지원 범위는 결정이 필요하고, 정하지 않으면 다크 · 라이트 색이 쇼케이스와 미세하게 다를 수 있다(측정하지 않음).
9. 확인: 타입체크, 빌드(`NEXT_PUBLIC_API_URL=https://example.invalid bun run build`, bblog 메모리 기준), 화면에서 기본 `Button` 높이 `32px` · 반경 `2px`, `--sp-*` 정의(`distribution/skills/sharpening-setup/SKILL.md` 7절).

### 6.4 fixtures/consumer-next 와의 차이

| 항목            | fixture (`fixtures/consumer-next`)                                       | bblog                                                                 | 영향                                       |
| --------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------- | ------------------------------------------ |
| 구조            | `src/app`                                                                | 루트 `app` · `widgets` · `features` · `entities` · `lib` · `ui`       | 없음                                       |
| 버전            | `next 16.4.6`, `react 19.3.0`, `tailwindcss ^4.3.3`, `typescript ^5.8.3` | `next ^16.4.6`, `react ^19.2.7`, `tailwindcss ^4.3.5`                 | 검증된 조합과 같은 계열                    |
| 빌드            | `next build --webpack`                                                   | `next build`(Turbopack), `output: 'standalone'`                       | Turbopack 경로는 소비자 검증 범위 밖(K-17) |
| 설치            | tarball 4개를 임시 디렉터리의 절대 경로로                                | 저장소 안 상대 경로 3개 + `radix-ui`                                  | Vercel 배포 가능 여부가 갈림               |
| peer            | 템플릿이 peer 를 직접 선언하지 않고 자동 설치                            | `@radix-ui/react-*` 만 있어 `radix-ui` 를 더해야 함                   | 빠지면 `Module not found`                  |
| 테마            | 정적 `data-theme='dark' className='dark'`                                | next-themes `attribute='class'`, `defaultTheme='system'`              | 5절대로 바꿔야 함                          |
| 전역 CSS        | 다섯 줄 import 만                                                        | 자체 토큰 · `tw-animate-css` · `highlight.js` CSS                     | 정리 필요                                  |
| 전역 클라이언트 | 없음                                                                     | 자체 `VirtualScroll` · `GoToTop` · `Toaster`, `TanstackQueryProvider` | Sharpening 것으로 교체                     |
| React Compiler  | 없음                                                                     | `reactCompiler: true`                                                 | 영향 확인 안 됨, 첫 시도 빌드는 통과       |
| 락파일          | 검사하지 않음                                                            | `lockfileVersion: 1` 유지 필수                                        | 설치 뒤 확인                               |

## 7. 함정 목록 (블로그 화면 해당분)

| 증상                                                            | 피하는 방법                                                                                                                | 근거                                                                                                                       |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 목록 · 코드 블록 · 표가 든 열이 모바일에서 문서를 가로로 민다   | grid · flex 항목에 `min-w-0`                                                                                               | `docs/ai/PITFALLS.md:13` (Y-01)                                                                                            |
| 표 래퍼 안 `sr-only` 가 문서 스크롤을 넓힌다                    | 래퍼 `relative w-full overflow-x-auto overflow-y-hidden`                                                                   | `docs/ai/PITFALLS.md:14` (Y-15)                                                                                            |
| 나란한 패널 중 짧은 쪽 아래가 빈다                              | 격자 기본 `items-stretch` + 짧은 패널 `flex-1`                                                                             | `docs/ai/PITFALLS.md:16` (Y-06)                                                                                            |
| `GoToTopRail` 이 격자 한 칸만 차지하고 선이 하나 더 생긴다      | 세로 flex 열의 마지막 자식으로                                                                                             | `docs/ai/PITFALLS.md:17` (Y-12)                                                                                            |
| 문서 끝에서 맨 위로 버튼이 마지막 내용을 가린다                 | 스크롤 내용 끝에 `GoToTopRail`                                                                                             | `docs/bug/2026-12-05-go-to-top-covers-end-of-document.md`                                                                  |
| `PostCard` 격자에서 호버 · 공지 칸에 선 색이 비친다             | 칸 배경은 불투명 `color-mix`, 숨김 흐림은 직계 자식(`*:opacity-50`)                                                        | `docs/ai/PITFALLS.md:22-23` (B-07 · B-08)                                                                                  |
| 좁은 폭에서 세로로 쌓인 바 사이 구분선이 끊긴다                 | `border-t` 로 나누는 래퍼에 `gap` 금지, 간격은 안쪽 패딩                                                                   | `docs/ai/PITFALLS.md:24` (B-09)                                                                                            |
| 이미지 실패 상태에서만 선이 겹친다                              | 두 상태가 같은 `containerClassName` 을 받게                                                                                | `docs/ai/PITFALLS.md:26` (B-11)                                                                                            |
| 비활성 컨트롤이 활성처럼 보인다                                 | `disabled:opacity-40`, 링크는 `aria-disabled` + `pointer-events-none opacity-40`                                           | `docs/ai/PITFALLS.md:27` (ST-01)                                                                                           |
| 가로 스크롤 시리즈 레일 오른쪽에 보더색 빈 블록(QHD · UHD)      | 선은 `w-max min-w-full` 래퍼에, 카드 `grow`                                                                                | `docs/ai/RULES.md:103`, `docs/bug/2026-12-04-series-strip-border-colored-block-on-wide-screens.md`                         |
| 카드 목록 행이 큰 화면에서 늘어난다                             | 페이지 루트에서 카드 격자까지 `flex-1` · `grow` 를 잇지 않음                                                               | `docs/ai/RULES.md:96`, `docs/bug/2026-12-05-components-overview-cards-stretch-on-uhd.md`                                   |
| 해시 · 목차 이동이 헤더에 가리거나 너무 내려간다                | `scroll-mt-*` 금지, `data-sticky-chrome` 표시, 헤딩 위 여백은 `reset` 한 곳                                                | `docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`, `docs/bug/2026-12-04-markdown-anchor-double-offset.md` |
| 고정 헤더 안 컨트롤에 포커스가 가면 문서가 튄다                 | 고정 헤더 · 보조 바에 `data-sticky-chrome`                                                                                 | `docs/bug/2026-12-05-focus-in-sticky-chrome-scrolls-page.md`                                                               |
| 목차 막대와 스크롤바 썸 위치가 어긋난다                         | `ScrollbarToc` 에 `scrollOffset` 을 넘기지 않음, 전역 `VirtualScroll mode='window'`, 레일 `data-slot='scrollbar-toc-rail'` | `docs/ai/PITFALLS.md:38` (S-10), `docs/acknowledge/2026-12-13-scrollbar-toc-rail-hover-and-thumb-alignment.md`             |
| 목차 인디케이터가 본문 오른쪽 컨트롤 · 날짜 · 태그를 덮는다     | `lg` 이상 전체 높이 레일 예약, 그 아래에 컨트롤 금지                                                                       | `docs/bug/2026-12-04-scrollbar-toc-indicator-overlaps-content.md`                                                          |
| 직접 `scrollTo` 한 위치가 레이아웃 변화 뒤 낡는다               | 동작 시점에 `getBoundingClientRect().top + scrollY - scroll-padding-top`                                                   | `docs/ai/PITFALLS.md:35` (V-05)                                                                                            |
| 동작 줄이기 설정에서도 부드럽게 스크롤된다                      | `matchMedia('(prefers-reduced-motion: reduce)')` 판정                                                                      | `docs/ai/PITFALLS.md:36` (M-02)                                                                                            |
| 스크롤바가 보이지 않는다                                        | 전역 `VirtualScroll mode='window'`                                                                                         | `docs/ai/PITFALLS.md:37` (E-27)                                                                                            |
| 말줄임 제목의 `g` · `p` · `y` 아래가 잘린다                     | `truncate` 에 `leading-none` 금지                                                                                          | `docs/ai/PITFALLS.md:42` (P-04)                                                                                            |
| 말줄임이 안 되고 잘리기만 한다                                  | `truncate` 는 자식에, flex 항목에 `min-w-0`                                                                                | `docs/ai/PITFALLS.md:43` (P-05)                                                                                            |
| 카드 · 표 칸이 한 글자 폭으로 좁아진다                          | `wrap-anywhere` 는 필요한 곳에만                                                                                           | `docs/ai/PITFALLS.md:44` (P-03)                                                                                            |
| 한글이 어절 중간에서 끊긴다 · 일본어가 안 끊긴다                | `<html lang='ko'>`, 다른 언어 영역에 `lang`                                                                                | `docs/bug/2026-12-05-hangul-midword-line-break.md`                                                                         |
| 한글 상대 시각이 mono 로 넓게 벌어진다                          | mono 요소에는 숫자형 날짜만                                                                                                | `docs/ai/RULES.md:26`, `bblog:docs/history/2026-12-09-sharpening-first-attempt/qa.md:68`                                   |
| 선택 전 문구가 흐려지지 않는다(button 트리거)                   | `data-[placeholder]:text-muted-foreground`                                                                                 | `docs/ai/PITFALLS.md:46` (P-08)                                                                                            |
| 반응형으로 문구를 숨긴 아이콘 버튼의 이름이 사라진다            | 항상 `aria-label`, 상태 토글은 `aria-pressed`                                                                              | `docs/ai/PITFALLS.md:51` (A-04)                                                                                            |
| 스크롤 전 숨은 버튼이 탭 순서에 남는다                          | `inert` 또는 `tabIndex={-1}` + `aria-hidden`                                                                               | `docs/ai/PITFALLS.md:52` (A-05)                                                                                            |
| 같은 이름의 `navigation` 랜드마크가 여러 개                     | 묶음마다 다른 `aria-label`                                                                                                 | `docs/ai/PITFALLS.md:53` (A-06)                                                                                            |
| 404 화면에 제목 요소가 없다                                     | `Empty` 대신 같은 클래스 + `h1`                                                                                            | `docs/ai/PITFALLS.md:54` (A-12), `docs/bug/2026-12-05-not-found-page-missing-heading.md`                                   |
| 현재 메뉴 항목과 포커스가 구분되지 않는다                       | 체크 아이콘 + `aria-current`, 배경으로 표시 금지                                                                           | `docs/ai/PITFALLS.md:55` (F-09)                                                                                            |
| 이전 · 다음 페이지 버튼 터치 영역이 모자라다                    | `icon*` 가 아닌 아이콘 버튼에 `relative` + `COARSE_POINTER_TOUCH_TARGET`                                                   | `docs/ai/PITFALLS.md:59` (T-04)                                                                                            |
| 가로 스크롤 끝의 작은 버튼 터치 영역이 잘린다                   | 래퍼에 터치 확장만큼 패딩                                                                                                  | `docs/ai/PITFALLS.md:60` (T-05)                                                                                            |
| 오른쪽 끝 작은 아이콘 버튼 때문에 터치 기기에서 가로로 흔들린다 | 화면 끝에 붙는 셀은 `bar-icon`(확장 없음)                                                                                  | `docs/bug/2026-12-04-touch-target-expansion-horizontal-overflow.md`                                                        |
| 팝오버 · 메뉴의 구분선이 좌우에서 떨어진다                      | `PopoverContent` 는 `p-0`, 짧은 문구만 `p-3`                                                                               | `docs/ai/PITFALLS.md:69` (O-09)                                                                                            |
| 날짜 기반 표시가 하이드레이션 불일치를 낸다                     | 렌더 중 `new Date()` 금지, 서버에서 만든 문자열을 props 로                                                                 | `docs/ai/PITFALLS.md:70` (H-06), `docs/adapters/nextjs-shadcn.md:176`                                                      |
| 이미지가 하이드레이션 전 로드 · 실패하면 스켈레톤에 머문다      | `MediaImage` 사용(마운트 때 확인 내장)                                                                                     | `docs/bug/2026-12-04-media-image-skeleton-stuck-after-hydration.md`                                                        |
| 라이트박스 버튼이 이미지를 덮거나 누를 때 튄다                  | 이미지 영역 `px-14`, `inset-y-0 my-auto`                                                                                   | `docs/components/editorial-and-scroll.md:131-132`                                                                          |
| `0` 이 기본값으로 덮인다                                        | `??`                                                                                                                       | `docs/ai/PITFALLS.md:105` (N-01)                                                                                           |
| 태그 콤보박스에 접근성 이름이 없다                              | `role='combobox'` 트리거에 `aria-label`                                                                                    | `docs/ai/RULES.md:116`, `docs/bug/2026-12-04-article-filter-tag-combobox-missing-name.md`                                  |
| 모달을 닫은 뒤 포커스가 사라진다(삭제처럼 연 요소가 없어질 때)  | 결정 대기 영역. 삭제 뒤 포커스 위치를 화면이 정한다                                                                        | `docs/ai/PITFALLS.md:147` (F-07)                                                                                           |
| 토스트가 맨 위로 버튼을 덮는다                                  | `Toaster position` 을 바꾸거나 버튼 위치를 조정                                                                            | `bblog:docs/history/2026-12-09-sharpening-first-attempt/qa.md:66`                                                          |
| 마크다운 블록 간격이 30px 로 벌어진다                           | `Markdown` 을 쓸 때 루트 `gap` 또는 `.sp-prose` 여백 중 하나만 남기도록 `className` 조정(구현 판단)                        | `bblog:docs/history/2026-12-09-sharpening-first-attempt/qa.md:67`                                                          |
| 시안 스냅샷이 결함을 정상처럼 굳힌다                            | 바뀐 이미지를 직접 열어 본다                                                                                               | `docs/ai/PITFALLS.md:114` (E-02)                                                                                           |

## 8. 자가 점검 목록 (완료 전)

### 8.1 CHECKLIST 대조 (`docs/ai/CHECKLIST.md` 1~16번 요약)

1. `rounded-md` 이상 · 장식 `rounded-full` 없음.
2. `font-bold` · `font-extrabold` · `font-black` 없음.
3. 그림자는 1.1절 허용 목록만.
4. 색 값 직접 기입 없음.
5. 숫자 `tabular-nums`, `0` 은 muted.
6. 모든 선 · 포커스 `1px`(시작 쪽 `4px` 강조선만 예외), 호버는 배경만.
7. 외곽 `p-0` + 구분선 좌우 밀착, 이중 보더 없음, 말단 선이 배치 맥락에 맞음, 논리 방향.
8. 주 헤더 `sticky top-0` + `border-b` 만 + `overflow-y-hidden`, 모바일 40px 단일 sticky.
9. 오버레이 `120~180ms` 모션, `<html data-scroll-behavior='smooth'>`.
10. 활성 셀이 위아래로 튀어나오지 않음, 같은 행 컨트롤 높이 같음, 아이콘 · 글자 가운데 정렬, 토스트 가로 배치.
11. 선택지 · 액션 묶음 모바일 세로 · 태블릿 이상 가로, `380 ~ 3840px` 빈 사분면 없음.
12. 데이터 블록마다 로딩 · 오류 · 빈 상태, 가짜 컨트롤 없음.
13. `app` · `widgets` 는 Server Component, 상호작용 리프만 클라이언트(1파일 1컴포넌트).
14. 직접 감싼 Radix 컴포넌트는 명시적 `FC` + `data-slot`.
15. `function` · `useCallback` · `useMemo` · 중첩 삼항 · 코드 주석 · 이모지 없음.
16. 다필드 폼은 `react-hook-form` + `zodResolver` + `FieldError`.

17 · 18번(Sharpening 저장소의 검증 게이트와 E2E)은 소비자 앱에 해당하지 않는다(`distribution/skills/sharpening-ui/SKILL.md` 5절).

### 8.2 금지 패턴 grep

`distribution/skills/sharpening-ui-review/SKILL.md` 3절의 확장 정규식을 bblog 경로에 맞춘 것이다. 결과는 후보이며 근거 절의 예외(떠 있는 표면 그림자, `TabsTrigger` 의 `border-r`, 사용처가 쪽을 고르는 API, 뷰포트 고정 배치)를 확인한 뒤 위반으로 센다.

```bash
cd /Users/hyunseokbyun/development/bblog
G() { grep -rnE --exclude-dir=node_modules --exclude-dir=.next --include='*.tsx' --include='*.ts' --include='*.css' "$1" app widgets features entities lib ui mockup 2>/dev/null; }
G 'rounded-(md|lg|xl|2xl|3xl|full)'
G 'font-(bold|extrabold|black)|font-\[(7|8|9)00\]|(font-weight|fontWeight):[[:space:]]*.?(700|800|900|bold)'
G 'shadow(-(2xs|xs|sm|md|lg|xl|2xl))?([^-a-z0-9]|$)|shadow-(inner|\[|\()|boxShadow'
G '#[0-9a-fA-F]{3,8}([^-0-9a-zA-Z_]|$)|(rgba?|hsla?|oklch)\('
G 'hover:border-foreground|focus-visible:ring-'
G '(^|[^a-z])([mp][lr]|left|right)-([0-9]|auto|px|\[)|border-[lr]([^a-z]|$)|text-(left|right)([^a-z]|$)|(margin|padding|border)-(left|right)|(margin|padding)(Left|Right)'
G 'scroll-mt-|translate-[xy]-1/2'
G 'break-(keep|words)'
G 'overflow-x-auto|sticky|space-y-'
G 'backdrop-blur|border-y|max-w-(xs|sm|md|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl).*mx-auto'
G '(^|[^a-zA-Z])function[[:space:]]+[A-Za-z_]|useCallback|useMemo|\{/\*|^[[:space:]]*//'
G 'ScrollbarToc[^>]*scrollOffset|onCreateTag|createdAtLabel|font-mono'
G 'scrollbar-toc-rail|GoToTopRail|data-sticky-chrome|data-scroll-behavior'
```

- `overflow-x-auto` 줄은 `overflow-y-hidden` 병기를, `sticky` 줄은 주 헤더 `border-b` 전용과 모바일 단일 sticky 를, `space-y-` 줄은 카드 스택 여부를 본다.
- `font-mono` 줄은 1.3절 허용 범위인지, `createdAtLabel` 줄은 한글 상대 시각이 들어가는지 본다.
- 마지막 줄은 있어야 하는 것이다: `ScrollbarToc` 를 쓰는 화면에 레일이, 창 스크롤 화면에 `GoToTopRail` 이, 고정 헤더에 `data-sticky-chrome` 이, 루트 `<html>` 에 `data-scroll-behavior` 가 있는지 확인한다.

### 8.3 화면 확인

| 항목      | 방법                                                                                             | 근거                                        |
| --------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| 폭        | `380`, `768`, `1024`, `1280`, `1920`, `2560`, `3840` 에서 다크 · 라이트                          | `docs/ai/RULES.md:94`                       |
| 이중 보더 | 맞닿은 두 요소의 선이 한 좌표에 겹치는지                                                         | `docs/ai/RULES.md:51`                       |
| 행 높이   | 같은 행 컨트롤 높이 차이 0, 고정 높이 바의 문구 한 줄                                            | `docs/ai/RULES.md:87,102`                   |
| 넘침      | 문서 `scrollWidth - clientWidth = 0` 에 더해 `overflow-hidden` 안 잘림, 닫혀 있던 표면을 연 상태 | `docs/ai/PITFALLS.md:113,130` (E-01 · E-21) |
| 터치      | 굵은 포인터 에뮬레이션에서 `28px` 이하 버튼 히트 영역 `44px`                                     | `docs/ai/RULES.md:108-112`                  |
| 헤더      | 주 헤더 40 / 44px, 보조 바 40px                                                                  | `docs/ai/RULES.md:68-69`                    |
| 상태      | `?state=loading                                                                                  | empty                                       | error` 각각(시안 앱 규약) | `bblog:docs/acknowledge/2026-12-15-redesign-v2.md` |

재지 못한 항목은 통과로 적지 않는다(`distribution/skills/sharpening-ui/SKILL.md` 5절 6번).

## 9. 구현자가 직접 읽어야 하는 원문

이 브리프는 요약이다. 아래는 정확한 클래스 · 수치 · 예외가 원문에만 있는 문서다.

| 우선 | 문서                                                                                                                                                                                                                                                                                                                                                                                                     | 이유                                                         |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1    | `docs/ai/RULES.md` 1~8절                                                                                                                                                                                                                                                                                                                                                                                 | 모든 불변식의 정본, 예외와 결정 대기 목록                    |
| 1    | `docs/ai/HARNESS-CONTRACT.md` 2절                                                                                                                                                                                                                                                                                                                                                                        | 흔한 드리프트와 정답 표                                      |
| 1    | `docs/ai/DECISION-MATRIX.md`                                                                                                                                                                                                                                                                                                                                                                             | 레이아웃 · 경계 · 컴포넌트 선택                              |
| 1    | `docs/patterns/layouts-and-states.md`                                                                                                                                                                                                                                                                                                                                                                    | 6종 레이아웃, sticky 모델, State Triad, 말단 선 판별표       |
| 1    | `docs/components/editorial-and-scroll.md`                                                                                                                                                                                                                                                                                                                                                                | `ScrollbarToc` · `VirtualScroll` 배치 규칙과 에디토리얼 15종 |
| 1    | `docs/adapters/nextjs-shadcn.md` 1 · 1-1 · 3 · 4절                                                                                                                                                                                                                                                                                                                                                       | CSS 순서, `html` 계약, tarball 설치, RSC 경계, 폼            |
| 2    | `docs/ai/PITFALLS.md` 1절                                                                                                                                                                                                                                                                                                                                                                                | 화면 함정 전체(이 브리프는 블로그 해당분만 추림)             |
| 2    | `docs/ai/CHECKLIST.md`                                                                                                                                                                                                                                                                                                                                                                                   | 완료 전 점검                                                 |
| 2    | `docs/components/overlays-and-feedback.md`, `forms-and-actions.md`, `layout-and-navigation.md`, `data-display-and-typography.md`                                                                                                                                                                                                                                                                         | 쓰는 프리미티브의 정확한 모양                                |
| 2    | `docs/foundations/design-tokens.md`, `docs/tokens.json`                                                                                                                                                                                                                                                                                                                                                  | 토큰 이름과 값                                               |
| 2    | `docs/acknowledge/2026-12-13-scrollbar-toc-rail-hover-and-thumb-alignment.md`                                                                                                                                                                                                                                                                                                                            | 목차 레일 · 썸 정합 결정                                     |
| 3    | `apps/showcase/src/widgets/tech-blog/tech-blog.tsx`, `apps/showcase/src/features/tech-blog/*.client.tsx`                                                                                                                                                                                                                                                                                                 | 블로그 블루프린트의 실제 조립                                |
| 3    | `apps/showcase/src/widgets/theme-bar/theme-bar.tsx`, `apps/showcase/src/features/site-nav/site-nav.client.tsx`, `apps/showcase/src/features/theme-switcher/theme-switcher.client.tsx`                                                                                                                                                                                                                    | 주 헤더 · 내비 셀 · 테마 순환                                |
| 3    | `apps/showcase/src/shared/providers/app-providers.client.tsx`, `apps/showcase/src/app/not-found.tsx`                                                                                                                                                                                                                                                                                                     | 전역 프로바이더, 404 조립                                    |
| 3    | `packages/shadcn/components/<쓰는 컴포넌트>.tsx`                                                                                                                                                                                                                                                                                                                                                         | props 와 실제 클래스(다시 조립할 때 같은 클래스를 써야 함)   |
| 3    | `packages/css/reset.css`, `packages/css/components.css` 의 `[data-bscroll-toc]` · `.sp-prose` · `.sp-eyebrow`                                                                                                                                                                                                                                                                                            | 전역 스크롤 · 포커스 규칙, 목차 모양                         |
| 3    | `distribution/skills/sharpening-ui/SKILL.md`, `distribution/skills/sharpening-ui-review/SKILL.md`                                                                                                                                                                                                                                                                                                        | 사용자 프로젝트용 절차와 grep 식                             |
| 4    | `docs/bug/2026-12-05-go-to-top-covers-end-of-document.md`, `docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`, `docs/bug/2026-12-13-scrollbar-toc-markers-off-window-scrollbar-thumb.md`, `docs/bug/2026-12-04-series-strip-border-colored-block-on-wide-screens.md`, `docs/bug/2026-12-04-post-card-translucent-background.md`, `docs/bug/2026-12-05-not-found-page-missing-heading.md` | 블로그 화면과 같은 구조에서 난 결함                          |
| 4    | `bblog:docs/history/2026-12-09-sharpening-first-attempt/acknowledge.md`, `qa.md`                                                                                                                                                                                                                                                                                                                         | 첫 시도의 결정, 끼워 맞춘 지점, 패키지 결함 후보             |
| 4    | `bblog:node_modules/next/dist/docs/`                                                                                                                                                                                                                                                                                                                                                                     | bblog `AGENTS.md` 지시(Next.js 16 변경점)                    |

## 10. 미확인 · 결정 필요

| 항목                                                                   | 상태                                                                |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------- |
| npm 게시 여부                                                          | 작업 지시 기준 미게시. 이번 조사에서 레지스트리를 조회하지 않았다   |
| `bun add ./vendor/...tgz` 가 `package.json` 에 적는 경로 형식          | 실행하지 않아 미확인. 첫 시도 Vercel 로그로 상대 경로 설치는 확인됨 |
| 같은 버전으로 다시 묶은 tarball 을 bun 이 새로 설치하는지              | 미확인                                                              |
| bblog 실제 글이 `Markdown` 미지원 문법(중첩 목록, HTML, 각주)을 쓰는지 | 미확인. 실제 API 주소가 로컬에서 해석되지 않음(bblog 메모리)        |
| `Markdown` 코드 강조의 언어 범위                                       | 자체 토크나이저라는 것만 확인. 언어별 결과는 미확인                 |
| next-themes 정적 `data-theme` 충돌                                     | 선택자 명시도로 판단. 실행 재현 안 함                               |
| Turbopack 의 `oklch` 낮춤이 bblog 화면 색에 주는 차이                  | 측정 안 함. 브라우저 지원 범위는 결정 필요                          |
| 글꼴 로딩(Pretendard · JetBrains Mono)                                 | 결정 필요                                                           |
| 테마 전환 UI 에 시스템 추종 상태를 넣을지                              | 결정 필요                                                           |
| 읽기 본문의 읽는 폭과 `2560px` 이상 공백 처리                          | 기획 결정 필요(2.4절)                                               |
| 모바일에서 좌측 레일의 위치 · 표시                                     | 기획 결정 필요(2.1절 관찰)                                          |
| `Toaster` 와 `GoToTop` 위치 겹침 처리                                  | 결정 필요                                                           |
| `3840px` tech-blog 스크린샷                                            | 보지 않음(QHD · 데스크톱 · 모바일만 확인)                           |
