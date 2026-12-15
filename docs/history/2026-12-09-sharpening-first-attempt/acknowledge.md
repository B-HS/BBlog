# 합의 — Sharpening 디자인 시스템 적용 · Next.js 16.5.1 (2026-12-09)

> 이 문서는 폐기된 첫 시도의 기록이다. 구현 브랜치 `style/sharpening`(끝 커밋 `640bec9`)은 2026-12-15 사용자 지시로 로컬과 원격에서 삭제했고, 같은 이름의 브랜치를 `vercel` 에서 새로 만들어 재디자인 v2 를 진행한다. 아래에 적힌 커밋과 파일은 현재 브랜치에 없다. 이번 작업의 지시와 결정은 [docs/acknowledge/2026-12-15-redesign-v2.md](../../acknowledge/2026-12-15-redesign-v2.md)에 있다.

2026-12-09 세션의 사용자 지시와, 그 범위 안에서 메인 세션이 정한 결정을 기록한다. 브랜치는 `style/sharpening` 이다.

## 사용자 지시

1. Sharpening 디자인 시스템(`/Users/hyunseokbyun/development/sharpning`)으로 사이트 디자인을 전면 교체한다. 구성(라우트 · 섹션 · 기능)은 그대로 둔다.
2. Next.js 를 최신 버전으로 올리고, Sharpening 에 필요한 것은 자유롭게 설치한다.
3. 메인 세션은 오케스트레이션만 하고 조사 · 구현 · 검증은 Workflow 에이전트가 한다.
4. (작업 중 추가) 현재 패스까지만 커밋하고 작업을 끝낸다.
5. (작업 중 추가) 후속 개편은 기획안을 먼저 제대로 작성하고, b-hub 저장소의 API 까지 함께 작성해 같이 push 한다.

## 후속 작업의 전제 (지시 5)

사용자 평가: 레이아웃이 바뀐 만큼 API 와 섹션 내용도 개편이 필요하다. 지금은 기존 기능을 새 레이아웃에 무리하게 끼워 맞춘 부분이 있다.

- 다음 작업은 구현이 아니라 기획안 작성에서 시작한다.
- 프런트(bblog)와 API(b-hub)를 한 작업으로 묶고, 둘이 함께 준비됐을 때 같이 push 한다.
- 기획안에서 다룰 후보(이번 작업에서 확인한 끼워 맞춘 지점):
    - 좌측 레일(256px)은 블루프린트에 있어서 만든 칸이다. 홈은 링크 목록 2개, 상세는 태그와 작성자 카드, 로그는 프로필만 들어가 있다.
    - 글 카드는 카테고리 · 날짜 · 제목 · 태그뿐이다. Sharpening `PostCard` 는 발췌(`excerpt`)와 읽기 시간(`readTimeLabel`)을 전제로 한다. 목록 응답 타입의 `description` · `views` 는 카드에서 쓰지 않는다.
    - 홈은 공지 3건 + 최근 6건 고정이라 4열 격자에서 빈 칸이 남고, 1536px 이상에서는 화면 아래 절반이 빈다.
    - `ArticleFilter` 는 카테고리 · 다중 태그 · 검색어를 다루는데 목록 API 는 `tagId` 하나만 받는다. 태그 선택 영역은 쓰지 않고 있다. 검색창의 고정 문구 '제목·태그 검색...' 이 서버 검색 범위와 맞는지 확인하지 못했다.
    - `UserCard` 의 통계 띠에 넣을 데이터가 없다. 로그 레일의 이름 · 이메일은 글쓴이가 아니라 보는 사람의 세션 값이다.
    - 코드 기본값 API 주소 `https://hub.gumyo.net` 은 DNS 에서 해석되지 않는다(`lib/api/client.ts`, `lib/api/client-fetch.ts`, `lib/auth/session.ts`, `entities/image.client.ts`).

## 메인 세션 결정 (지시 1 ~ 3 의 범위 안)

| 주제             | 결정                                                                                                                                                                                  | 근거                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js          | `next` · `@next/third-parties` 16.5.1, `react` · `react-dom` 19.3.1. `@types/react` 는 19.2.17 유지                                                                                   | 16.5 릴리스에 breaking change 가 없다. 타입을 19.3 으로 올리면 `bun.lock` 의 radix 계열 메타데이터가 19.2.17 을 고정하고 있어 타입이 이중화된다     |
| 설치 방식        | npm 미게시라 tarball 3개(`css` · `scrollbar-toc` · `shadcn` 0.1.0)를 `vendor/sharpening/` 에 커밋하고 상대 경로로 의존한다. `radix-ui` 를 명시 설치하고 `native` 는 넣지 않는다       | 절대 경로 의존은 Vercel 에서 풀리지 않는다. Vercel 의 bun 1.3.14 가 lockfileVersion 1 락파일로 tarball 을 설치하는 것을 프리뷰 빌드 로그로 확인했다 |
| 컴포넌트 소비    | `@sharpening/shadcn/components/<이름>` 을 직접 import 한다. `ui/` 의 shadcn 원본 18개 · `lib/utils.ts` · `components.json` 은 지우고 `ui/image.tsx` · `ui/icons/github.tsx` 만 남긴다 | 패키지 방식은 디자인 시스템을 그대로 따르는 경로다. `MediaImage` 는 순수 `img` 라 `next/image` 최적화를 잃는다                                      |
| 에디토리얼 5종   | `Markdown` · `Editor` · `PostCard` · `CommentThread` · `LogFeed` 는 통째로 쓰지 않고 bblog 로직을 유지한 채 Sharpening 클래스와 프리미티브로 다시 조립한다                            | 통째로 쓰면 sanitize 파이프라인, 중첩 목록, 붙여넣기 정규화와 업로드 검증, 소프트 내비게이션, 실패 시 입력 보존, 이미지 첨부 작성이 없어진다        |
| 그대로 쓰는 것   | `ArticleFilter`, `Paginator`, `CodeBlock`, `LinkGroup`, `UserCard`, `LogInfoList`, `ScrollbarToc`, `VirtualScroll`, `GoToTop` · `GoToTopRail`, `ImageLightbox`, `Marker`              | 기능이 줄지 않는다                                                                                                                                  |
| 로그 이미지 뷰어 | `ImageLightbox` 로 교체한다. `embla-carousel-react` 를 뺀다                                                                                                                           | 터치 스와이프와 이미지 클릭 닫기가 없어지고 방향키 이동과 포커스 복귀가 생긴다                                                                      |
| 미사용 파일      | `widgets/log/log-page-info.tsx`, `features/common/paginator.tsx` 삭제                                                                                                                 | 어디서도 import 하지 않고, 남기면 쓰이지 않는 코드를 새 import 로 옮겨야 한다                                                                       |
| 테마             | `next-themes` 유지, `attribute={['class', 'data-theme']}`, 시스템 추종. 팔레트 `neutral`, 반경 `micro` 고정                                                                           | 현재 동작을 유지한다. 토큰은 `data-theme`, `dark:` 변형은 클래스에 걸려 있어 둘을 함께 바꿔야 한다                                                  |
| 레이아웃         | `max-w-5xl` 가운데 열을 없애고 풀블리드. 주 헤더 + 페이지 바 + 좌측 레일 + 본문 열. 읽기 본문만 `max-w-4xl`                                                                           | Sharpening tech-blog 블루프린트                                                                                                                     |
| 선택기           | 카테고리 · 태그 선택을 cmdk `Command` 에서 `OptionPicker`(Popover + Input + 옵션 목록)로 다시 조립한다. Enter 는 일치 항목이 있으면 선택, 없을 때만 생성                              | Sharpening `Combobox` 에 "없으면 추가" 항목이 없다                                                                                                  |
| 댓글 삭제 확인   | `window.confirm` 을 `AlertDialog` 로                                                                                                                                                  | 네이티브 대화상자는 시스템 밖 표면이다                                                                                                              |
| 로컬 화면 확인   | 실제 API 대신 로컬 목 API 를 쓴다                                                                                                                                                     | 코드 기본값 API 주소가 해석되지 않는다                                                                                                              |
| `AGENTS.md`      | `next dev` 가 저장소 루트에 만든 파일은 커밋하지 않고 그대로 둔다                                                                                                                     | 요청에 없는 파일이다. 커밋할지, `next.config.ts` 의 `agentRules: false` 로 끌지는 사용자 결정이다                                                   |

## 커밋과 푸시 상태

- 푸시됨(`origin/style/sharpening`): `c5ba6d1`(Next 16.5.1), `d1dd2e3`(Sharpening 설치), `c98df3a`(재디자인). 세 커밋의 Vercel 프리뷰 빌드는 통과했다.
- 로컬에만 있음(지시 4): `8104629`(옛 ui · 의존성 정리), `f431135`(리뷰 · 시각 확인 수정), 그리고 이 문서를 포함한 docs 커밋.

## 계획과 달라진 구현 (리뷰 수정 단계)

- 페이지의 마지막 블록이 `border-b` 를 갖고 `GoToTopRail` 이 `-mt-px` 로 같은 좌표에 겹친다. 문서가 200px 넘게 스크롤되지 않아 레일이 없는 화면에서 닫는 선이 없던 문제를 고친 것이다.
- 목록 하단 바는 640px 미만에서 문구 줄 + 페이지 셀 줄로 쌓인다. 페이지 크기는 `page.tsx` 의 값을 prop 으로 넘긴다.
- 에디터의 카테고리 · 태그 선택기는 세로로 쌓는다. `PostHeader` 는 `titleTag` prop 을 받아 미리보기에서 `h2` 로 그린다.
- 이미지 타일은 `fill` 대신 고정 크기 `next/image` 를 쓰고, 빈 상태는 `Empty` 다.
- 헤더의 내비 스크롤 영역을 클라이언트 래퍼(`widgets/layout/header-nav-scroll.tsx`)로 뺐다.
- 공용 컴포넌트 2개를 더했다: `features/common/error-alert.tsx`(오류 Alert + 다시 시도), `features/common/link-list.tsx`.

## 결정 대기

- 작성자 카드에서 빠진 이메일 인증 아이콘과 `@이름` 줄을 되살릴지.
- `AGENTS.md` 를 커밋할지 끌지.
- Sharpening 패키지 쪽 결함 후보를 디자인 시스템에 반영할지([qa.md](./qa.md) 5절).
- npm 게시 뒤 `vendor/` tarball 의존을 레지스트리 버전으로 바꾸는 시점.
