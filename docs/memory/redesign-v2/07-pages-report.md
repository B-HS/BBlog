# 07 — 페이지 시안 1차 제작 보고

- 작성일: 2026-12-16
- 출처: 페이지 Workflow(`bblog-mockup-pages`) 각 에이전트의 반환값. 1차 검토 의견(`06-review-round-1.md`)을 반영하기 전의 상태다.

## E 로그인 · 404 · 경계

묶음 E 구현 완료. /login(62~65), not-found(66, 404 경로 33·39·55·60·61 공용), app/error.tsx, app/global-error.tsx 를 만들었다. 로그인은 AUTH / ABOUT / LATEST 구역 격자(lg 2열, 2xl 3열, 최근 글 0건이면 칸과 3열 해제), 404 는 헤더 아래 가운데 블록(푸터 없음)이다. 보는 사람 전환(로그인 as=user, 로그아웃 as=guest)은 a 요소 하드 내비게이션이다. 오류 경계는 임시 throw 라우트로 error.tsx 와 global-error.tsx 를 모두 실제로 띄워 확인한 뒤 임시 라우트와 스크립트를 지웠다. bun run shots 62~66 × 7폭 × 2테마 = 70건 실패 0(가로 넘침 0, 헤더 40/44, h1 1, 콘솔·외부 요청 0), typecheck 통과. 33·39·55·60·61 은 다른 묶음이 notFound() 를 호출하기 전이라 아직 200 이며 FAIL 로 보이는 것이 정상이다.

### 기획안과 다르게 한 것

- 로그인 격자에 flex-1 을 주지 않았다. 처음에는 기획안대로 flex-1 로 칸을 늘렸으나 2560 에서 내용이 위 250px 에만 있고 칸이 1300px 높이로 비어 보였다. 칸은 내용 높이로 두고 남는 높이는 페이지 바탕으로 둔다(격자 아래 border-b 로 닫음). 같은 행 안의 짧은 칸은 justify-between 으로 아래 통계 띠(dl)가 같은 선에 놓인다.
- 인증 칸과 소개 칸 아래에 사실 띠(dl)를 더했다. 인증 칸은 PROVIDER GitHub / VISIBLE 이름 · 이미지 / EMAIL 표시 안 함(기획안 3.6의 설명 문구와 02 3.3 근거), 소개 칸은 POSTS · LOGS · TOPICS(getHomeStats). 칸 높이가 달라도 아래 선이 맞도록 하고 칸 안을 정보로 채우기 위함이다. 기획안에 없던 요소다.
- 인증 칸 바는 SectionBar 를 쓰지 않고 같은 클래스(h-9 border-b)로 직접 조립했다. SectionBar 의 제목은 h2 까지만 허용되는데 h1 로그인은 본문에 두었기 때문이다(h1 -> h2 순서 위반 방지). 바에는 eyebrow AUTH 와 일반 span 라벨(GitHub 계정)을 둔다.
- 소개 칸에 SectionBar 를 둘 두었다(ABOUT 블로그 이름 h2, WITH LOGIN 로그인하면 h3). 기획안의 '블로그 이름 + 소개 + 목록' 구성을 구역 바로 나눈 것이다.
- 로그인 본문 가로 패딩을 p-4 sm:p-6 대신 px-3.5 로 했다. 구역 바 · 행 · 사실 띠의 글자 시작선(14px)을 맞추기 위해서다.
- 404 를 쇼케이스보다 크게 조립했다. 아이콘 틀 size-16(테두리 + bg-card 사각), ERROR 404 mono eyebrow, 제목 Typography display, 문단 sm:text-sm, 버튼 lg. 쇼케이스 크기(제목 text-sm, 아이콘 틀 없음)는 2560 에서 어색하게 작았다. 구조(아이콘 + h1 + 문단 + 버튼 2개, 푸터 없음, 버튼 flex-col sm:flex-row)는 같다.
- error.tsx 와 global-error.tsx 는 지시의 reset 대신 retry 를 쓴다. 설치된 Next 16.4.6 문서가 대부분의 경우 retry 를 권장하고 05 계약도 retry 다(reset 은 재요청 없이 상태만 지움).
- global-error.tsx 는 RouteErrorPanel 대신 같은 모양의 GlobalErrorPanel 을 쓴다. global-error 는 소프트 내비게이션 뒤에도 해제되지 않아 RouteErrorPanel 의 홈으로(next/link) 를 누르면 URL 만 / 로 바뀌고 오류 화면이 남았다. 홈으로를 a 요소 하드 내비게이션으로 바꾼 사본이다.
- 로그인 실패는 기획안 3.6 의 ?error= 대신 시안 규약의 state=error 로 표시한다.
- 로그인 칸 제목은 h1 을 인증 칸 본문(Typography display)에 둔다. PageBar 는 기획안대로 두지 않았다.

### 기존 기능 대조

- 로그인 GitHub 로그인(3.9): 시안에서 흉내 - GitHub로 계속하기가 next 경로에 as=user 를 붙인 하드 내비게이션. 실제 better-auth signIn.social 호출은 구현 단계
- 로그인 Back to Home -> 돌아가기(next, 기본 /): 구현함. guest 는 next/link, 안전하지 않은 next(//, 역슬래시, /login)는 / 로 대체
- 로그인 user/admin: {이름}(으)로 로그인되어 있습니다 + 돌아가기 + 로그아웃(as=guest, next 유지): 구현함
- 로그인 실패 Alert(로그인하지 못했습니다 + 다시 시도): 시안에서 흉내 - state=error 로 표시, 다시 시도는 RetryButton 으로 state 쿼리 제거. 실제 ?error= 쿼리 처리는 구현 단계
- 로그인 소개 칸(블로그 이름 + 소개 + 댓글 작성 · 비밀 댓글 · 내 댓글 수정 삭제 목록): 구현함(정적)
- 로그인 최근 글 칸(LATEST + LinkRow 3, 0건이면 칸 제거): 구현함
- Google 로그인 없음(3.6): 반영함
- 404 안내 + 홈 버튼 + 글 목록 버튼, 한국어, 헤더 포함, 푸터 없음, 정적 아이콘: 구현함
- 404 바운스 아이콘 제거: 반영함
- error.tsx(RouteErrorPanel, 다시 시도): 구현함
- global-error.tsx(html 포함, 헤더 없음, 같은 패널): 구현함
- loading.tsx 는 이 묶음 범위가 아님

### 디자인 시스템 반영 후보

- 404 화면 전체 빈 상태용 Empty 변형이 없다. Empty 는 제목이 p 라서 h1 을 달 수 없고 min-h-44 · bg-card 라 풀 페이지 가운데 블록에 맞지 않아 같은 클래스로 조립했다(기획안 7.2 반영 후보).
- 여러 칸의 아래 사실 띠(dl, eyebrow 라벨 + 값, border-s 로 칸 나눔)는 UserCard stats 에만 있다. 로그인의 두 칸이 같은 모양을 직접 조립했다. 독립 컴포넌트(FactStrip) 후보.
- 섹션 격자에서 내용이 짧을 때 남는 높이를 어떻게 처리할지(flex-1 로 칸을 늘릴지, 페이지 바탕으로 둘지) 규칙이 2560 이상에서 충돌한다. RULES 의 flex-1 규칙과 빈 칸 금지 규칙 사이의 지침이 필요하다.
- 로그인 칸 제목용으로 제목 태그를 h1 까지 받는 구역 바(SectionBar headingTag 에 h1)가 없다.

### 공용 부품에 필요한 변경

- RouteErrorPanel(@widgets/state/route-error-panel)에 홈 이동을 a 요소 하드 내비게이션으로 바꿀 수 있는 prop(예: homeAction 또는 isHardNavigation)이 있으면 global-error 가 GlobalErrorPanel 사본 없이 공용 패널을 쓸 수 있다. 지금은 widgets/not-found/global-error-panel.tsx 가 같은 마크업을 복제한다(구현 단계에서 합치는 후보).
- screenshot.ts 의 INTERACTION_STEPS 에 interactionSteps 의 65번 단계(retry)를 오케스트레이터가 넣어 주면 된다.
- 오류 경계(error.tsx, global-error.tsx)는 평소 URL 로 띄울 수 없어 전체 스크린샷 도구에 포함되지 않는다. 확인 스크린샷은 screenshots/auth-boundary 에 있다. global-error 는 헤더가 없어 screenshot.ts 의 헤더 검사 FAIL 이 나므로 URL 목록에 넣지 않는다.

### 남은 문제

- 로그인 격자를 칸 높이 그대로 두었기 때문에 2560 · 3840 에서는 격자(약 400px) 아래가 모두 페이지 바탕이다. 칸을 늘리면 빈 칸 패널이 되고 내용 칸을 늘리면 기획에 없는 콘텐츠가 필요하다. 이 선택을 사용자 컨펌에서 확인해야 한다.
- dev 오버레이(nextjs-portal)가 오류 경계 화면을 덮어 bun run shot 으로는 global-error 를 직접 찍지 못했다. 오버레이를 숨기는 임시 playwright 스크립트로 찍었고 삭제했다. 운영 빌드(next start)에서의 global-error 는 확인하지 못했다.
- scripts/screenshot.ts 는 404 문서 자체의 Failed to load resource 콘솔 로그를 제외하지만 bun run shot(단건)에서는 404 화면의 콘솔 오류가 1건으로 보인다. 정상 동작이다.
- 33 · 39 · 55 · 60 · 61 은 다른 묶음이 notFound() 를 호출하면 같은 not-found 화면이 된다. 지금은 자리 표시라 200 이다.
- 루트 전체의 tsc 는 통과했으나 untracked 상태의 다른 에이전트 파일(tmp-dist.ts 등)은 건드리지 않았다.

## ?

로그(/log) 화면 시안을 구현했습니다. 페이지 바, 프로필(xl 이상 세로 열 / md~xl 가로 / md 미만 한 줄 띠와 접힌 정보), admin 작성 폼(RHF + zod, 본문 필수, 첨부 미리보기와 제거, 글자 수, 게시), 피드(줄바꿈 유지, 이미지 썸네일 격자, ImageLightbox, admin 삭제 AlertDialog), 피드 끝(더 불러오기, 불러오는 중, 오류와 다시 시도, 끝 표식)을 만들었고 state(loading, error, empty), block(loading, error, empty)을 모두 처리합니다. 다음 쪽은 서버가 넘긴 데이터를 클라이언트가 10개씩 흉내 내고, 쓰기 동작은 상태와 토스트로만 흉내 냅니다. 자기 URL 40~49 전부를 380, 768, 1280, 2560, 다크 · 라이트로 숫자 검사했고(80회, 실패 0), 대표 화면은 직접 열어 확인했습니다. 타입체크는 통과했습니다.

### 기획안과 다르게 한 것

- 프로필 열을 xl 이상에서 안쪽 내용만 sticky top-header 로 고정했습니다(기획안 2.5 '남는 높이는 칸 바탕'은 지켜 열 바탕은 bg-background). 프로필이 피드보다 훨씬 짧아 스크롤하면 열이 텅 비기 때문이며 고정 바가 아니라 내용 블록입니다. 되돌리려면 page.tsx 의 xl:sticky xl:top-header 한 줄을 지우면 됩니다.
- md ~ xl 미만 프로필은 기획안 '가로 배치'를 배너(전폭, h-28) 아래에 [아바타 · 이름 · 소개 256px(헤더 · 페이지 바 세로선과 일치) | 정보 목록] 두 칸으로 짰습니다.
- 2xl 이상 행 안의 이미지는 본문 칸을 40rem 으로 고정하고 그 바로 오른쪽에 2열(96px) 격자로 붙였습니다. 줄 끝으로 밀면 본문과 1,000px 이상 떨어져 끊겨 보였습니다.
- 행 머리(아바타 · 이름 · 시각 · 삭제)를 본문 위 한 줄로 두고 본문과 이미지는 들여쓰기 없이 전폭으로 했습니다. 아바타 칸 들여쓰기가 380 에서 본문 폭을 44px 줄였습니다.
- 센티널 자동 로드는 첫 사용자 스크롤 · 휠 · 터치 · 키 입력 뒤에만 켭니다. 큰 화면(2560 이상)에서 첫 쪽만으로 센티널이 보여 스크린샷마다 몇 쪽이 불러와질지 달라지는 것을 막기 위해서입니다. 더 불러오기 버튼은 항상 동작합니다.
- block=empty(URL 49)는 모든 쪽을 한 번에 불러온 상태로 보여 줍니다. 끝 표식의 날짜(2023.04.01)가 실제 마지막 로그와 맞게 하기 위해서입니다.
- 새로 게시한 로그의 시각은 고정 문구 2026.12.15 12:00 입니다(렌더 · 시안 결정성). 삭제나 게시 뒤 페이지 바 개수는 갱신하지 않습니다.
- 작성 폼 첨부는 실제 파일 선택 대신 샘플 이미지를 순환해 붙입니다(업로드 흉내).

### 기존 기능 대조

- 로그 배너: 구현함(md 이상 MediaImage, hover 확대 제거, md 미만 배너 없음)
- 로그 프로필(주인 정적 이름, 이메일 제거): 구현함(LOG_PROFILE 정적 값, 소개 lang=ja)
- 로그 소개문 · 정보 목록: 구현함(LogInfoList 4항목, md 미만 '프로필 정보' 접이식)
- admin 작성(본문 + 다중 이미지, 본문 필수): 구현함(본문이 비면 게시 비활성, 이미지 첨부 미리보기 · 제거, 0 / 10000)
- 이미지 첨부 업로드와 토스트: 시안에서 흉내(샘플 이미지 4종을 순환해 붙이고 '1개의 이미지가 업로드되었습니다' 토스트, 실제 파일 선택과 '이미지 파일만 업로드 가능합니다' 검증은 구현 단계로 미룸)
- 게시 · 삭제 토스트: 시안에서 흉내('메시지가 생성되었습니다', '메시지가 삭제되었습니다'; 실패 토스트는 시안에서 만들 수 없어 구현 단계로 미룸)
- 무한 스크롤 10개씩(오류 · 끝 · 더 불러오기 추가): 구현함(버튼, 센티널 자동 로드, 불러오는 중, 오류 + 다시 시도, 끝 표식 '처음 로그까지 모두 봤습니다 · 2023.04.01')
- admin 삭제 AlertDialog: 구현함('로그 삭제' 대화상자, 취소 · 삭제)
- 이미지 모달(방향키 · 포커스 복귀 · n / N): 구현함(ImageLightbox, 열림 · 다음 장 · 2 / 2 확인). 터치 스와이프는 Sharpening 에 없어 구현 단계로 미룸
- 본문 줄바꿈 유지: 구현함(whitespace-pre-wrap, 긴 URL 은 wrap-anywhere)
- 오류 · 끝 표시와 실패 시 반복 조회 중단: 구현함(오류 상태에서 자동 로드 중단, 다시 시도 버튼만)
- 서버에서 첫 쪽 렌더(SEO): 구현함(첫 쪽 서버 렌더, 다음 쪽만 클라이언트)
- /thumbnail.webp → /pc.webp 치환: 제거(기획안대로 시안에 대상 없음)

### 디자인 시스템 반영 후보

- LogFeed 가 작성 폼 이미지 첨부, 실패 시 입력 보존, 다음 쪽 오류 상태, 줄 끝 아닌 행 배치를 못 해 같은 클래스로 다시 조립했습니다(기존 판단 확인).
- 프로필 열 남는 높이 처리용 sticky 칸(내용 블록 고정) 패턴이 Sharpening 에 없습니다. 반영 후보입니다.
- LogInfoList 가 2x2 격자나 가로 배치를 지원하지 않습니다. md ~ xl 에서는 세로 목록 그대로 오른쪽 칸에 넣었습니다.
- 이미지 썸네일 격자(96px 정사각, 클릭 시 ImageLightbox)와 첨부 미리보기(제거 버튼 상시 노출)는 컴포넌트가 없어 조립했습니다.
- 피드 끝 상태(더 불러오기 · 불러오는 중 · 오류 · 끝 표식) 한 묶음 컴포넌트가 없습니다.

### 공용 부품에 필요한 변경

- 없음. 공용 부품은 고치지 않고 조합으로 해결했습니다.

### 남은 문제

- 3840 에서 피드 행 폭이 2,880px 이라 본문 · 이미지가 왼쪽 1/3 에만 모여 오른쪽이 비어 보입니다. 기획안 3 / 9 와 풀폭 행 규칙 안에서는 더 줄이지 못했습니다. 컨펌 때 판단이 필요합니다.
- 스크린샷 도구(shot.ts)는 하이드레이션 전에 캡처하면 Playwright 가 textarea 에 넣는 caret-color 스타일 때문에 hydration 경고가 한 번 찍힐 수 있습니다(--wait 900 이면 0, 공식 shots 숫자 검사는 모두 0).
- interactionSteps 의 profile-info-open 은 md 미만(380)에서만 보이는 버튼이라 380 폭으로만 찍어야 합니다. composer-attach 는 업로드 흉내에 700ms 가 걸려 클릭 뒤 대기가 필요합니다.

## 일반 글 본문 보강

일반 글 37편의 본문을 늘려 읽는 시간 분포를 2~3분 12편, 4~6분 15편, 7~12분 10편(7분 8편, 8분 2편)으로 맞췄다. 기존 export GENERAL_POST_BODIES 는 그대로 두고 post-body-general-1~5.fixture.ts 다섯 파일로 나눠 합쳤다. 특수 글(1, 36, 38, 40, 41, 42, 43, 45)은 건드리지 않았다. 45편 전체에서 발췌에 헤딩 글자가 붙은 글은 없다.

### 기획안과 다르게 한 것

- h3 를 쓰지 않고 h2 와 목록 · 표 · 코드 · 인용으로 구성을 다양화했다. 일반 글이 h2 중심이라는 기존 틀을 유지하는 편이 목차 시안과 어울린다고 봤다.
- 7~12분 구간은 7분 8편, 8분 2편으로 뭉쳤고 9분 이상은 없다. 한 글을 3000자 넘게 쓰는 비용이 커서 7분 근방에 몰았다.
- 글 21, 14, 24 등 일부 글은 보강 문단을 정리 절 앞에 끼워 넣어, 정리 절 앞에 아쉬운 점이나 목록이 오는 순서가 약간 어색하다.
- 연속된 목록 항목은 하나의 문자열로 합쳐 느슨한 목록이 되지 않게 했다. 글 12 와 35 는 공지 성격이라 2분대로 두었다.

### 기존 기능 대조

- 읽는 시간 분포: 2~3분 12편(2, 5, 6, 8, 9, 12, 16, 18, 19, 23, 35, 44), 4~6분 15편(4, 10, 11, 13, 15, 17, 20, 22, 25, 26, 29, 30, 32, 37, 39), 7~12분 10편(3, 7, 14, 21, 24, 27, 28, 31, 33, 34). 구현함.
- 첫 문단 200자 이상: 37편 모두, 임시 스크립트로 첫 문단만의 발췌와 전체 발췌가 같고 …로 끝나는지 확인. 구현함.
- 구성 요소 혼합: h2 · 코드 블록 · 목록 · 표 · 인용 · 인라인 코드를 글마다 다르게 섞음. h3 는 쓰지 않았다.
- 문법 완전성: 각 파일은 저장할 때마다 완전한 상태를 유지했고 기존 export 이름과 모양은 그대로다.

### 남은 문제

- 4~6분 일부 글(11, 15, 17, 22, 26)은 비공백 1500자 경계 바로 위(1504~1556자)라, 본문을 조금만 줄이면 3분으로 바뀐다.
- 원문에는 h1 이 없다. 본문 h1 을 한 단계 내리는 동작은 41번 글만 시험한다.
- 글 본문에 쓴 기술 내용은 기억에 의존한 것이다. Next.js 15/16 캐시 기본값, better-auth 옵션 이름, sharp · R2 사용법, rehype-sanitize 기본 clobberPrefix 는 공식 문서와 대조하지 못했다. 시안 fixture 라 실제 문서와 다를 수 있다.

## B 상세 · 댓글

묶음 B 작업으로 /article/[id] 의 자리 표시 페이지를 실제 상세 화면으로 바꿨습니다. 폭별 격자 배치표대로 구현했습니다. xl 미만은 1열이고 순서는 머리 → 접이식 목차 → 본문·태그 → 이전/다음 → 주인 카드 → 같은 카테고리 → 댓글(폼 → 목록)입니다. xl~3xl 은 머리 8/사실 칸 4, 본문(+이전/다음) 8/부가 4, 댓글 목록 8/폼 4 입니다. 4xl 은 6/6, 본문 6·댓글 3·부가 3 이고 이전/다음은 부가 열 안 세로 셀로 갑니다. 5xl 은 머리 4/8, 4·4·4 입니다. 열마다 따로 격자를 두지 않고 같은 12열 격자를 공유해서 세로선이 이어집니다. 읽는 폭(max-w-4xl) 오른쪽 남는 폭은 계산과 일치했습니다: 1280 0, 1920 약 310, 2560 약 316, 3840 약 322px. lg 이상은 ScrollbarToc 와 레일(w-10)을 두었고 lg 미만은 접이식 목차를 둡니다. 헤딩이 2개 미만인 36번 글에는 목차가 없습니다. 페이지 바에는 경로를 두고, admin 에게는 수정 셀과 더보기 메뉴(공지·댓글·숨김 토글, 삭제 AlertDialog)를 붙였습니다. 그 밖에 초안·숨김 상태 알림, 이전/다음(경계 문구 포함), 주인 카드, 같은 카테고리 목록을 넣었습니다. 댓글은 보는 사람에 따라 다르게 그립니다: guest 는 로그인 안내, user 는 작성 폼과 본인 댓글 인라인 수정·삭제, admin 은 남의 댓글 관리 메뉴와 모든 비밀 원문입니다. 닫힌 글 안내, 작성자 표식, 수정됨 표시, block=loading·error·empty 도 그립니다. 작성·수정·비밀 전환·삭제는 클라이언트 상태와 지연 후 토스트로 실제처럼 동작하고 구역 바 수량도 따라 바뀝니다(react-hook-form + zodResolver). 내 소유 파일의 타입 오류는 0 입니다. 남은 문제는 둘입니다. URL 33·39 는 not-found 화면이 그려지지만 loading 경계 때문에 HTTP 상태가 200 입니다. 그리고 상세 머리의 요약 문단을 기획과 달리 뺐습니다(deviations 참고).

### 기획안과 다르게 한 것

- 상세 머리에서 요약 문단(excerpt)을 뺐습니다. excerpt 는 API-01 규칙대로 본문 첫 문단을 200자로 자른 값이라, 머리 바로 아래 본문 첫 문단과 같은 문장이 두 번 보였습니다(41번에서 확인). 그 결과 xl 이상에서 제목 칸 아래에 공백이 생깁니다. 이 공백은 '짧은 쪽 칸의 남는 높이는 칸 바탕' 규칙대로 둡니다. 제목 칸 justify-between 배치도 시험했지만 배지와 제목이 떨어져 보여 되돌렸습니다. 본문과 다른 요약 필드가 생기면 다시 넣을 수 있습니다.
- xl 이상에서 부가 열 내용(주인 카드 · 이전/다음 · 같은 카테고리)과 xl~3xl 의 댓글 폼을 xl:sticky xl:top-header 로 두었습니다. 긴 글(41)에서 부가 열이 수천 px 비어 보였기 때문입니다. 칸 자체는 늘어나 bg-card 를 유지하고 안쪽 래퍼만 sticky 입니다. 쇼케이스 Sidebar 의 md:sticky md:top-header md:self-start 를 선례로 삼았고, 바가 아니므로 data-sticky-chrome 은 붙이지 않았습니다.
- 댓글 구역 바는 공용 SectionBar 대신 features/comment/comment-section-bar.tsx 에서 같은 클래스(data-slot='section-bar', h-9, eyebrow + h2 + CountText)로 조립했습니다. 작성 · 삭제에 따라 수량이 바뀌어야 하는데, 클라이언트 리프(features)는 widgets 를 import 할 수 없기 때문입니다.
- 이전 · 다음 셀은 component-doc-pager 를 바탕으로 조립하면서 세 가지를 바꿨습니다. 제목은 truncate 대신 line-clamp-2 로 하고 카테고리 옆에 mono 작성일을 더했습니다. 가로 배치에서는 sm 미만일 때 카테고리를 숨깁니다(380 에서 말줄임 뒤 날짜가 붙어 어지러움). 경계 셀에도 '이전 글'/'다음 글' 라벨 줄을 남겨 두 셀 높이를 맞췄습니다. hover 는 격자 칸이라 color-mix 불투명 틴트입니다(PITFALLS B-07).
- 접이식 목차 트리거는 기획안의 '목차 · 8' 대신 eyebrow CONTENTS + '목차' + mono 수량으로 했습니다(구역 바와 같은 형식). 목록은 가장 얕은 헤딩 기준으로 들여쓰기 3단입니다.
- 더보기 메뉴 트리거는 '더보기' 글자 대신 Ellipsis bar-icon(aria-label '글 관리 더보기')으로 했습니다(RULES 의 보편 아이콘 우선). 수정 셀은 sm 미만에서 아이콘만 보이고, 380 에서는 헤더 줄 끝 셀(300·340px)과 세로선이 맞습니다.
- 토스트 문구: 글 삭제는 '포스트가 삭제되었습니다'를 새로 썼습니다. 기존 bblog 에 글 삭제 기능이 없어 해당 문구가 없으므로 기존 '포스트가 ~되었습니다' 패턴을 따랐습니다. 플래그 변경은 '포스트가 수정되었습니다', admin 의 비밀로 전환은 '댓글이 수정되었습니다'를 재사용했습니다.
- 플래그 토글(공지 · 댓글 · 숨김)은 메뉴 문구와 아이콘만 바뀌고 머리 NOTICE · 댓글 폼 · 상태 알림에는 반영하지 않습니다. 실제 구현에서는 PUT 뒤 재검증으로 화면이 갱신됩니다.
- block=empty 일 때는 머리와 사실 칸의 댓글 수도 0 으로 맞췄습니다(목록과 숫자가 어긋나지 않게).
- 댓글 행은 이름(+작성자 표식 · 비밀 배지)과 날짜시각을 두 줄로 나눴습니다. CommentThread 는 한 줄입니다. 380 에서 이름 · 표식 · 배지 · 날짜 · 버튼이 한 줄을 넘치지 않게 하고, 32px 아바타와 높이를 맞추기 위해서입니다.
- 빈 댓글 상태는 제목 '아직 댓글이 없습니다', 설명 '첫 댓글을 남겨 주세요.'(닫힌 글이면 '댓글이 닫힌 글입니다.')로 했습니다. Empty 는 제목이 필수라 기획 문구를 설명으로 옮겼습니다.
- 숨김 글 상태 알림의 링크 문구는 '수정에서 숨김 해제'로 했습니다(기획안에는 초안의 '수정에서 발행'만 있음).
- state=error 화면은 페이지 바에 경로 '글'만 두고(글 데이터가 없어 카테고리를 알 수 없음) RouteErrorPanel 제목을 h1 '글을 불러오지 못했습니다'로 했습니다. state=loading · loading.tsx 스켈레톤에는 sr-only h1 '글을 불러오는 중'을 넣었습니다(화면당 h1 1개 검사).
- 4xl 이상 부가 열 순서는 주인 카드 → 이전/다음 세로 셀 → 같은 카테고리입니다.
- 댓글 Textarea 는 register 대신 Controller 로 제어합니다. React Compiler 가 register 의 ref 콜백을 메모해서 reset 뒤 DOM 값이 남는 문제를 흐름 테스트에서 재현했고, Controller 로 고쳤습니다.

### 기존 기능 대조

- 전역 · 스크롤바 목차: 구현함. ScrollbarToc(scrollOffset 미전달, containerSelector='[data-slot=post-detail-body]') + 레일 data-slot='scrollbar-toc-rail'(lg 이상). lg 미만은 Collapsible 접이식 목차(헤딩 2개 이상일 때만)
- 상세 · 머리(카테고리 · 제목 · 작성일): 변경, 구현함. PostHead 에 카테고리 배지 링크, NOTICE, 초안·숨김 배지를 두고, xl 미만은 mono 메타 줄(작성일 · 수정일 · 읽는 시간 · 댓글 수), xl 이상은 PostHeadFacts 사실 칸으로 보임. 요약 문단은 상세에서 뺌(deviations)
- 상세 · 마크다운 파이프라인 13단계 · sanitize: 구현함(공용 renderMarkdown, 헤딩 한 단계 내림)
- 상세 · 코드 블록 언어 표시 · 복사: 구현함(공용 CodeBlock)
- 상세 · 헤딩 앵커 · 표 가로 스크롤 · 외부 링크 새 탭: 구현함(공용 파이프라인)
- 상세 · 이미지 alt 크기 문법: 구현함(공용 파이프라인, 41번 이미지 2장)
- 상세 · 태그 목록: 구현함(본문 끝 PostTagList, /article?tagIds= 링크)
- 상세 · 저자 카드: 변경, 구현함(OwnerCard 통계 없이, 인증 아이콘 없음, 이메일은 mailto 링크)
- 상세 · 메타데이터 · OG 썸네일: 구현 단계로 미룸. 시안은 generateMetadata 로 title 만 넣음
- 상세 · (새) 페이지 바 경로 + admin 수정 · 더보기 · 삭제: 시안에서 흉내. 수정 셀은 /edit/{id} 로 실제 이동. 플래그 토글과 삭제는 지연 뒤 토스트로 흉내 내고, 삭제하면 /article 로 이동
- 상세 · (새) 상태 알림(초안 · 숨김): 구현함(admin 만, 43·45)
- 상세 · (새) 이전 · 다음: 구현함(API-05 fixture, 경계 문구, 4xl 이상은 부가 열 안 세로 셀)
- 상세 · (새) 같은 카테고리의 글: 구현함(현재 글 제외 4개, 'n편 전체' 링크)
- 댓글 · 보일 때 불러오기: 구현 단계로 미룸. 시안은 서버가 넘긴 props 로 바로 그림(전체 페이지 스크린샷에서 지연 활성화가 스켈레톤으로 굳기 때문). 블록 상태는 block 변형으로 확인
- 댓글 · 비로그인 GitHub 로그인 유도: 시안에서 흉내. 폼 자리 안내 블록의 'GitHub로 로그인' 이 /article/{id}?as=user#comments 로 하드 내비게이션해서 로그인 왕복을 흉내 냄
- 댓글 · 작성 · 비밀 체크: 시안에서 흉내(전폭 Textarea → 비밀 댓글 체크 · mono 0 / 5000 · 등록, react-hook-form + zodResolver, 진행 중 Spinner, 성공한 뒤에만 입력 초기화)
- 댓글 · 본인 수정 · 삭제(window.confirm): 변경, 시안에서 흉내(인라인 수정 폼, AlertDialog '댓글 삭제')
- 댓글 · 비밀 댓글 '비밀글입니다.' 표시: 변경, 구현함(비소유자는 같은 문구, 본인 · admin 은 원문과 '비밀' 배지. API-07 은 mock 이 흉내)
- 댓글 · 상대 시각 fromNow: 변경, 구현함(mono 숫자 날짜시각 YYYY.MM.DD HH:mm, 이름 아래 줄)
- 댓글 · 댓글 수 헤더: 구현함(COMMENTS 구역 바, 작성 · 삭제에 따라 수량 갱신)
- 댓글 · (새) admin 관리(비밀로 전환 · 삭제): 시안에서 흉내(남의 댓글에 DropdownMenu, 본인 댓글은 수정 · 삭제)
- 댓글 · (새) 닫힌 글 안내: 구현함(38번, 폼 대신 Alert, 목록은 표시)
- 댓글 · (새) 작성자 표식 · 수정됨: 구현함(Marker tone neutral '작성자', updatedAt 기준 '수정됨')
- 댓글 · (새) 블록 상태: 구현함(loading 행 Skeleton 3, error Alert + 다시 시도는 block 쿼리만 지움, empty 는 Empty)
- 제거 · 저자 카드 인증 체크 아이콘: 구현함(제거)

### 디자인 시스템 반영 후보

- CommentThread 를 다시 조립했습니다. 추가한 것: 실시간 수량 구역 바, 블록 로딩 · 오류 · 빈 상태, admin 관리 메뉴(canModerate), 작성자 표식, 닫힌 댓글 안내, 비동기 제출과 실패 시 입력 보존, 수정됨 표시, 숫자 날짜시각 2줄 배치, 작성 폼을 목록 옆 열(xl)이나 위(그 밖)에 놓는 배치
- 이전 · 다음 pager: component-doc-pager 를 글용으로 조립하고 세로 배치(부가 열 안 셀)와 경계 셀 라벨, 날짜를 더했습니다
- 모바일 접이식 목차: Collapsible 트리거 바(h-9, eyebrow + 수량) + 깊이별 들여쓰기 링크 목록입니다. ScrollbarToc 가 숨는 lg 미만용이고 Sharpening 에 같은 패턴이 없습니다
- 3열 읽기 배치(본문 · 댓글 · 부가): 12열 띠 두 개가 열 경계를 공유하고, 4xl 이상에서는 명시적인 col-start 로 DOM 순서(본문 → 부가 → 댓글)와 시각 순서(본문 · 댓글 · 부가)를 분리했습니다. 부가 열은 sticky 입니다
- 상태 알림 띠: 패딩 있는 bg-card 띠 안에 Alert warning 을 두고 sm 이상에서는 가로(문구 | 링크 버튼)로 배치했습니다
- 페이지 바 관리 클러스터: 수정 bar-sm 셀 + Ellipsis bar-icon DropdownMenu(플래그 토글 3개 + 삭제)와 AlertDialog 입니다
- DropdownMenuItem · CollapsibleTrigger 는 data-slot 을 덮어쓰면 Sharpening 의 앵커가 바뀌므로 상호작용 선택자로 data-action · aria-label 을 썼습니다. 메뉴 항목에 테스트 앵커를 두는 관례가 시스템에 있으면 좋겠습니다
- react-hook-form 과 React Compiler: register 로 연결한 비제어 입력은 reset 이 DOM 에 반영되지 않습니다. Sharpening 폼 문서(Field · Textarea)에 Controller 사용을 권장 사항으로 적을 후보입니다

### 공용 부품에 필요한 변경

- 404 상태 코드(오케스트레이터 · 묶음 A): 묶음 A 의 app/(site)/loading.tsx 가 (site) 아래 모든 라우트를 Suspense 로 감쌉니다. 그래서 notFound() 가 스트리밍 시작 뒤에 실행되고 URL 33 · 39 가 not-found 화면 + noindex 를 그리면서도 HTTP 200 을 냅니다(Next 문서 loading.md 'Status codes'). 내 [id]/loading.tsx 를 빼도 200 인 것을 확인했습니다. 해결하려면 두 가지가 필요합니다. 첫째, 홈 loading 을 (site)/(home)/ 같은 하위 라우트 그룹으로 옮겨 하위 라우트를 감싸지 않게 합니다. 둘째, 상세의 존재 · 권한 확인을 loading 경계 밖에서 해야 합니다. 방법은 app/(site)/article/[id]/layout.tsx(현재 내 소유 경로 밖)에서 getPost 를 확인해 notFound() 를 부르거나, proxy.ts 에서 확인하는 것입니다. layout.tsx 소유를 주면 바로 추가할 수 있습니다.
- scripts/screenshot.ts 의 INTERACTION_STEPS 에 interactionSteps 의 단계를 등록해 주세요(오케스트레이터 소유 파일).
- 공용 SectionBar(@widgets/section-bar): 클라이언트 상태로 바뀌는 수량을 넣을 수 없습니다. count 를 ReactNode 슬롯으로 받거나 features 쪽으로 옮기면 댓글 구역 바를 공용 부품으로 되돌릴 수 있습니다.
- 공용 PostHead(@widgets/post-head): 상세에서는 post.excerpt 를 undefined 로 넘겨 요약 문단을 숨기고 있습니다. 이 결정을 받아들이면 PostHead 에 요약 표시 여부 prop(또는 상세 전용 기본값)을 두는 편이 명확합니다. 다른 화면(에디터 미리보기)과 맞출지는 기반 단계에서 정해 주세요.
- docs 기록(mockup 밖이라 쓰지 못함): 상세 머리 요약 제외, 부가 열 sticky, React Compiler + react-hook-form register 의 reset 미반영(Controller 로 해결) 세 가지를 docs/memory 또는 docs/bug 에 남겨 주세요.

### 남은 문제

- URL 33(/article/43?as=guest) · 39(/article/9999?as=guest)가 not-found 화면을 그리지만 HTTP 상태가 200 이라 스크린샷 검사에서 6건(380 · 1280 · 2560)이 FAIL 입니다. 원인은 loading 경계 뒤의 스트리밍이고, 해결에는 소유 밖 파일이 필요합니다(needsFromOthers 첫 항목).
- xl 이상에서 제목 칸 아래에 공백이 남습니다. 요약 문단을 뺐고 사실 칸(4 타일 + 태그)이 더 높기 때문입니다. 칸 바탕으로 두는 규칙을 따랐지만, 요약 문단을 되살릴지는 사용자 컨펌 항목입니다.
- 4xl 이상 긴 글(41)에서는 댓글 열 아래가 본문 높이만큼 길게 비어 있습니다. 부가 열은 sticky 로 따라오지만, 댓글 목록은 화면보다 길어질 수 있어 sticky 를 걸지 않았습니다.
- sm 이상 admin 화면에서 페이지 바 '수정' 셀의 시작선이 헤더 줄 끝 '글쓰기' 셀의 시작선과 맞지 않습니다(글자 폭이 달라서). 380 에서는 맞습니다.
- 댓글 '보일 때 불러오기'(IntersectionObserver)는 시안에서 구현하지 않았습니다(featureCheck 참고).
- docs/PROCESS.md 체크리스트와 docs 기록은 mockup 밖이라 쓰지 않았습니다.
- 검사 중 다른 묶음의 편집으로 dev 서버가 잠시 500(Module not found: @widgets/home/home-skeleton)을 냈다가 복구됐습니다. mockup 루트에 다른 에이전트의 임시 파일(tmp-dist.ts, tmp-dist2.ts, zz-ge-*.ts, app/zz-boundary/)이 남아 있습니다. 내 파일이 아니라 건드리지 않았습니다.

## A 홈 · 목록

묶음 A(홈 /, 글 목록 /article)를 자리 표시 페이지에서 실제 시안으로 바꿨습니다. 홈은 위 띠(소개 | 공지 / 주인 카드)와 본문 띠(최근 글 매트릭스 / 주제 · 최근 로그 · 태그)가 xl 8/4, 4xl 9/3 열 분할을 함께 씁니다. 위 띠 왼쪽 칸 안의 소개 | 공지 분할도 카드 매트릭스와 같은 열 수(md 2 · 3xl 3 · 4xl 4 · 5xl 6)를 써서, 1280 에서는 426 · 853px 세로선이 위 띠부터 카드 열까지 한 줄로 이어집니다. 짧은 칸의 남는 높이는 1px 선으로 닫은 뒤 bg-background 로 둡니다. 긴 칸의 바닥선은 overflow-clip 과 -mb-px 로 잘라 이중 선이 생기지 않습니다. 목록은 URL(categoryId · tagIds · keyword · notice · status · page, 옛 tagId 포함)을 서버에서 정규화해 상태의 유일한 출처로 씁니다. 화면은 클라이언트 필터(카테고리 셀 aria-pressed · 활성 셀 자동 스크롤, 다중 태그 선택기 AND · 글 수, react-hook-form + zod 검색), 서버 렌더 활성 조건 줄(조건별 빼기 · 초기화 · 결과 수), 카드 매트릭스, 하단 바(총 편수 · 쪽, Paginator flush), admin 공개 상태 토글로 이루어집니다. 빈 상태 2종과 admin 의 '첫 글 쓰기', 로딩 스켈레톤(loading.tsx 와 state=loading 이 같은 컴포넌트), 오류 패널도 있습니다. 내용이 뷰포트보다 짧을 때도 마지막 바의 아랫선이 남도록 SitePageFrame 래퍼를 두었습니다. typecheck 는 통과했습니다. screenshot.ts 로 URL 2~22 × 7개 폭 × 다크 · 라이트 294건을 숫자 검사했고 실패 0입니다. Playwright 상호작용 흐름 검사도 통과했습니다: 카테고리 → 검색 → 초기화 시 입력이 비워짐 → 뒤로 가기로 복원 → 태그 2개 선택 중 팝오버 유지 → 쪽 이동 → 상태 토글 → 옛 tagId 링크.

### 기획안과 다르게 한 것

- 홈 위 띠: 기획안은 소개 아래에 공지를 쌓지만, md 이상에서는 소개 | 공지를 나란히 두었습니다. 위 띠 왼쪽 칸 안의 격자는 카드 매트릭스와 같은 열 수(md 2 · 3xl 3 · 4xl 4 · 5xl 6)를 쓰고, 소개가 1열, 공지가 나머지 열을 차지합니다. 이렇게 하면 소개 | 공지 경계선이 카드 첫 열 선과 일직선이 되고(1280 에서 426 · 853px), 위 띠 높이가 주인 카드와 비슷해져 빈 띠가 없어집니다. 380 에서는 기획안 순서대로 쌓입니다.
- 홈 본문 띠 오른쪽 열: md~xl 미만에서 주제 | 최근 로그를 2열로 두고 태그를 전폭으로 두었습니다(선은 카드 열과 맞음). 5xl(3840)에서도 2열로 둡니다. 960px 폭 한 열에 목록을 쌓으면 오른쪽 열만 길어지기 때문입니다.
- 남는 높이 처리: 기획안 2.5 는 짧은 쪽 칸의 남는 높이를 칸 바탕으로 둡니다. 시안에서는 짧은 칸의 내용 아래를 1px 선으로 닫고 남는 부분을 bg-background 로 두었습니다. 긴 칸의 바닥선은 overflow-clip 과 -mb-px 로 잘라 띠의 border-b 하나만 남깁니다. 카드 행과 같은 bg-card 가 이어지면 마지막 카드가 늘어난 것처럼 보이기 때문입니다. 위 띠 왼쪽 칸(텍스트 · 목록)만 늘려서 채웁니다. 높이 차이가 12px 정도일 때 이중 선처럼 보이는 얇은 띠가 생겼기 때문입니다.
- SitePageFrame(widgets/article-list/site-page-frame.tsx): 페이지 마지막 블록이 border-b 를 가지고, 푸터와 맞닿을 때만 그 선을 잘라 냅니다. 내용이 뷰포트보다 짧은 경우(2560 목록, 초안 2편, 조건 결과 몇 편)에 하단 바가 아랫선 없이 바탕 위에 떠 보이는 문제를 막기 위해서입니다. 홈도 이 래퍼를 씁니다.
- 최근 글 · 최근 로그 구역 바: SectionBar 의 action 은 문자열만 받아 숫자를 mono 로 그릴 수 없습니다. 그래서 같은 클래스(bar-sm, border-s)로 조립한 end 링크를 썼습니다('전체 글 42편 →', '로그 전체 35개 →'). 로그 링크에는 기획안에 없는 전체 개수를 더했습니다.
- 태그 구역 제목을 '자주 쓴 태그'로 하고 수량 20 을 붙였습니다(기획안에는 제목 문구가 정해져 있지 않음). 정렬은 글 수 내림차순, 같으면 tagId 오름차순(계약)입니다.
- 목록 PageBar 의 수량은 필터를 뺀 범위 전체입니다(guest 42, admin 전체 45, status=draft 2). 조건을 적용한 결과 수는 활성 조건 줄과 하단 바에 나옵니다. 세 곳에 같은 숫자가 반복되지 않게 하고, PageBar 를 '규모'로 읽히게 하기 위해서입니다.
- admin 상태 토글은 기획안대로 공개 · 초안 · 숨김 3개입니다. 아무것도 누르지 않은 상태는 전체(초안 · 숨김 포함, URL #10 기대값)이고, 같은 항목을 다시 누르면 해제됩니다. 380 에서는 토글 안 수량을 숨깁니다(sm 이상 표시).
- 필터 바: 범위 전체가 0편(state=empty)이면 필터와 하단 바를 그리지 않습니다. 동작할 대상이 없는 필터는 Placebo 가 되기 때문입니다.
- 활성 조건 줄: sm 미만에서는 'FILTER · 결과 n편 · 초기화'를 첫 줄에, 조건 칩을 둘째 줄에 둡니다. 380 에서 FILTER 라벨만 한 줄을 차지하던 배치를 고쳤습니다.
- 카테고리 셀은 categoryId 순이 아니라 글 수 내림차순(홈 주제와 같은 순서)입니다. 380 첫 화면에 많이 쓰는 카테고리가 먼저 보이게 하기 위해서입니다.
- 태그 선택기 팝오버 하단에 'n개 선택 · 모두 포함한 글'(AND)과 '선택 해제'를 두었습니다. 최대 10개를 넘으면 더 고를 수 없게 했습니다(API-03 상한).
- 검색 아이콘은 ArticleFilter 의 absolute + translate 대신 InputGroup 애드온으로 그렸습니다. 입력은 type=text + inputMode=search 로 두어 브라우저 고유 지우기 버튼이 생기지 않게 했습니다.
- 빈 상태(Empty)는 flex-1 로 남는 main 높이를 채웁니다.
- 범위를 벗어난 page(예: page=9)는 마지막 쪽으로 보정해 그립니다.

### 기존 기능 대조

- 홈 · Informations 링크 3: 구현함. 주인 카드(UserCard) 링크 4개(깃허브 · 이력서 · 포트폴리오 · 이메일 mailto)와 푸터 ABOUT 로 옮김
- 홈 · Tools 링크 7: 구현함. 홈 첫 화면에서 빼고 공용 푸터 TOOLS 에 둠(푸터는 기반 단계 소유)
- 홈 · Notice 카드 3: 구현함. 공지 LinkRow 최대 3개(Marker NOTICE · 제목 · mono 날짜)와 '공지 전체' → /article?notice=true. 0건이면 구역을 그리지 않음
- 홈 · Recent Articles 6: 구현함. 최근 글 12편(발췌 · 읽는 시간 · 작성일), 380 에서는 6편, '전체 글 42편' → /article. 0편이면 빈 상태, admin 은 '첫 글 쓰기'
- 홈 · 새 구역(소개 h1, 주제, 최근 로그 3, 자주 쓴 태그 20, 주인 카드 통계 · admin 관리 줄): 구현함
- 목록 · 제목 + 조건 문자열 + 초기화: 변경 구현. PageBar h1 '글' + mono 편수, 활성 조건 줄(조건마다 빼기 링크 · 초기화 · 결과 수). 초기화 뒤 검색 입력이 비워지는 것은 키 리마운트로 확인
- 목록 · 카테고리 단일 선택 칩: 구현함. 카테고리 셀에 mono 글 수, aria-pressed, 다시 누르면 해제, 활성 셀을 보이는 위치로 스크롤
- 목록 · 제목 검색 + Enter: 구현함. react-hook-form + zodResolver 검색 폼, placeholder '제목·내용·태그 검색'(API-04 채택 가정, mock 이 제목 · 본문 · 태그를 검색)
- 목록 · 카드 격자: 구현함. PostCardMatrix LIST(1 / md 2 / xl 3 / 3xl 4 / 5xl 6), 마지막 쪽 빈 칸에서도 선 유지
- 목록 · 카드 태그 클릭 → 태그 필터: 구현함. 카드 태그 링크는 공용 PostCard(tagIds), 여기에 다중 태그 선택기(AND, 최대 10개, 태그별 글 수)를 더함. 옛 ?tagId= 링크도 읽음
- 목록 · 페이지네이션: 구현함. Paginator flush(창 5 + 처음 · 끝, getHref + router.push), 쿼리 page, 범위 밖 쪽은 마지막 쪽으로 보정, 1쪽이면 문구만, sm 미만은 2줄
- 목록 · 공지 제외 기본값: 변경 구현. 공지를 날짜순으로 섞어 NOTICE 표식, 조건 '공지만'(notice=true)
- 목록 · 카드 숨김 스타일 · [Deleted] 접두: 변경 구현. admin 에게 초안 · 숨김 배지와 흐림을 보이고, PageBar 끝 상태 토글(공개 · 초안 · 숨김, URL status)
- 목록 · 메타데이터 제목(Articles - 조건): 시안에서 흉내. generateMetadata 로 '글 · Next.js · #cache · "검색어"' 형식
- 상태 규칙: 구현함. 홈과 목록 모두 loading(loading.tsx 와 같은 스켈레톤) · error(RouteErrorPanel) · empty(Empty + 동작 1개)
- 쓰기 동작: 해당 없음. 이 묶음에는 쓰기 동작이 없어 토스트도 없음

### 디자인 시스템 반영 후보

- ArticleFilter 를 같은 클래스로 다시 조립했습니다. 반영 후보: searchPlaceholder · tagSearchPlaceholder prop, onCreateTag 가 없을 때 '추가' 문구 제거, 카테고리 셀 aria-pressed, 활성 셀 자동 스크롤, 태그 항목 수, 선택 수와 매칭 방식(AND) 안내, 선택 해제, 루트와 내부의 border-b 이중 선 제거, 검색 아이콘 translate 제거(InputGroup)
- 활성 조건 줄(FILTER eyebrow + 조건 칩별 빼기 링크 + 결과 수 + 초기화, sm 미만 2줄 재배치): Sharpening 에 없는 새 패턴입니다
- 열 분할을 공유하는 2단 띠 레이아웃: 위 띠와 본문 띠가 같은 12열 분할을 쓰고, 안쪽 격자가 카드 매트릭스 열 수와 맞춰 세로선이 이어집니다. 짧은 칸은 선으로 닫고 bg-background, 긴 칸의 바닥선은 clip 으로 잘라 냅니다. 블로그 홈 블루프린트 후보입니다
- 페이지 끝 프레임(SitePageFrame): 내용이 뷰포트보다 짧을 때 마지막 바의 아랫선을 유지하고, 푸터와 맞닿으면 잘라 냅니다. layouts-and-states 의 '문서 끝 레일'과 짝을 이루는 패턴 후보입니다
- Badge 를 링크로 쓰는 경우(태그 묶음): badgeVariants 에 hover · focus 상태가 없어 hover:bg-muted/60 focus-visible:border-ring 를 직접 붙였습니다
- UserCard 스켈레톤이 없어 같은 구조로 조립했습니다(home-owner-skeleton)
- Paginator flush 를 sm 미만에서 별도 줄에 오른쪽 정렬로 둘 때, 첫 링크의 border-s 가 구분선 역할을 하도록 했습니다(쇼케이스는 flex-wrap 바)
- ToggleGroup flush 항목에 수량을 넣는 형태(공개 42 · 초안 2 · 숨김 1)와 0 의 muted 처리(활성 반전 셀 위에서는 opacity)

### 공용 부품에 필요한 변경

- app/(site)/loading.tsx 는 (site) 레이아웃 children 전체(/article, /log, /article/[id])를 감쌉니다. 그래서 소프트 내비게이션 중 새 세그먼트가 suspend 되면 홈 스켈레톤이 대체 화면으로 보일 위험이 있습니다(실행으로 재현하지는 않았습니다). app/(site)/article/loading.tsx 도 [id] 를 감싸 상세로 갈 때 목록 스켈레톤이 보일 수 있습니다. 홈을 app/(site)/(home)/page.tsx 로, 목록을 app/(site)/article/(list)/page.tsx 로 옮겨 각 loading.tsx 가 자기 페이지만 감싸게 하는 것을 권합니다(소유 경로 밖이라 옮기지 않았습니다).
- SitePageFrame 의 동작(마지막 블록 border-b 를 푸터와 맞닿을 때만 잘라 냄)을 app/(site)/layout.tsx 의 main 으로 올리면 모든 (site) 화면이 같은 방식으로 아랫선을 닫을 수 있습니다. 지금은 widgets/article-list/site-page-frame.tsx 에 있고 홈과 목록만 씁니다.
- scripts/shot.ts 는 load 직후 바로 촬영합니다. 그래서 입력창이 있는 화면에서 Playwright 가 캐럿을 숨기려고 넣는 inline style(caret-color)과 하이드레이션이 겹치면 거짓 hydration mismatch 콘솔 오류가 나옵니다. --wait 1000 을 주면 0 이 됩니다. 기본 대기나 하이드레이션 완료 신호를 기다리도록 바꾸는 것을 권합니다(screenshot.ts 는 networkidle 을 기다려 이 문제가 나오지 않았습니다).
- widgets/post-card/post-card-skeleton.tsx 는 제목 2줄 기준이라 높이 176px 이고, 제목이 1줄인 실제 카드는 157px 입니다. 로딩이 끝나면 레이아웃이 조금 이동합니다.
- @sharpening/shadcn 이 COARSE_POINTER_TOUCH_TARGET(internal)을 export 하지 않습니다. 그래서 활성 조건 줄 빼기 버튼에 같은 클래스 문자열을 복사해 두었습니다.

### 남은 문제

- 2560 · 3840 처럼 높은 뷰포트에서는 홈과 목록 내용이 뷰포트보다 짧습니다(홈 12편, 목록 12편/쪽 고정). 그래서 내용과 푸터 사이에 큰 페이지 바탕이 남습니다. RULES 의 '남는 높이는 페이지 바탕'에 맞지만 화면에서는 눈에 띄므로 컨펌 때 판단이 필요합니다.
- (site)/loading.tsx · article/loading.tsx 범위 때문에 다른 라우트로 이동할 때 엉뚱한 스켈레톤이 보일 위험은 코드 구조로 추론한 것이고 실제로 재현하지 않았습니다(needsFromOthers 참고).
- docs/(PROCESS · memory)는 mockup 밖이라 기록하지 않았습니다. 이번 결정(위 띠 안쪽 열 정렬, 남는 높이 처리, SitePageFrame, PageBar 수량 기준)은 오케스트레이터가 기록해 주세요.
- next build 는 지시대로 실행하지 않았습니다(통합 단계).

## D 에디터

묶음 D 에디터(/write, /edit/[id]) 시안을 완성했습니다. 서버 페이지 두 개가 fixture 를 읽고, 공용 위젯 EditorWorkspace 가 화면을 조립합니다. 상호작용이 필요한 부분만 features/editor 의 클라이언트 리프로 뺐습니다. 폼 상태는 react-hook-form + zodResolver 로, 화면 상태(탭, 저장 중, 저장 실패, 이미지 목록, 카테고리와 태그 추가)는 EditorProvider 컨텍스트로 관리합니다.

폭별 구성은 다음과 같습니다.

- lg 미만: 작성 · 미리보기 · 설정 탭으로 나누고 문서 전체가 스크롤됩니다.
- lg: 작성 / (미리보기 · 설정 탭) 2분할이고 높이를 화면에 묶습니다.
- xl ~ 4xl: 작성 / 미리보기 / 인스펙터 320px 3분할입니다.
- 5xl: 세 칸을 같은 폭으로 나누고 인스펙터 안 구역을 2열로 놓습니다.
- lg 이상에서는 문서가 스크롤되지 않고 각 칸이 VirtualScroll container 로 따로 스크롤됩니다(1024 · 1280 · 1920 에서 측정).

화면 구성은 다음과 같습니다.

- 에디터 바: PageBar 에 eyebrow, h1, 상태 배지, 저장 안 된 변경 Marker, 상태별 버튼(초안 저장 + 발행 또는 변경 저장, 편집이면 글 보기)을 둡니다.
- 작성: 제목 Field(글자 수 표시, Enter 로 본문 이동), 툴바 8개(Tooltip + Kbd), contentEditable 원문, 상태 줄(MARKDOWN · GFM, n줄 · n자)입니다.
- 미리보기: PostHead + PostProse + PostTagList 를 useDeferredValue 로 실시간 렌더합니다.
- 인스펙터 4구역
    - 01 분류: 검색 · 추가가 되는 카테고리 · 태그 콤보박스
    - 02 공개 설정: Switch 3개와 비공개로 전환
    - 03 이미지: 이미지 올리기, 64px 타일 매트릭스, 타일 메뉴, 삭제 확인
    - 04 글 정보와 글 삭제 확인

에디터 로직은 BB 의 hooks · utils 를 옮겨 실제로 동작합니다. 히스토리 500단계(100ms 병합), IME 조합 보호, 단축키, 평문 붙여넣기, Enter · Tab 처리, 서식 토글, 링크 삽입, 업로드 자리 표시가 해당합니다. Playwright 로 타이핑, CDP 를 이용한 IME 조합, 붙여넣기, 실행 취소 · 다시 실행, 검증, 저장, 업로드, 비공개 전환, 삭제를 직접 돌려 33개 항목이 모두 통과했습니다.

상태 변형은 다음과 같습니다.

- state=error(/write): 저장 실패 Alert 를 띄우고 입력을 보존합니다.
- block 변형: 이미지 목록의 loading · error(다시 시도하면 정상 목록으로 바뀜) · empty 를 보입니다.
- 편집: state=loading 은 loading.tsx 와 같은 EditorSkeleton, state=error 는 PageBar + RouteErrorPanel 입니다.
- 404: 비admin 과 없는 글은 404 상태 코드를 돌려줍니다.

검사 결과는 다음과 같습니다.

- 작성한 파일의 typecheck 오류가 0 이고 prettier 검사를 통과했습니다. 금지 패턴 grep 결과도 0 입니다.
- shots 숫자 검사 144건(50~54, 56~59 × 8폭 × 다크 · 라이트)이 모두 통과했습니다.
- 404 화면(55, 60, 61)은 상태 코드는 맞지만, 프로젝트 전반의 원인으로 콘솔 오류가 2개 납니다.

### 기획안과 다르게 한 것

- URL 51(/write?state=error) 은 저장 실패 Alert 과 '입력 보존'만 보입니다. 서버 실패를 겪은 작성 중 초안(제목 · 본문 · 카테고리 · 태그)을 미리 채워 둡니다. 필드 오류는 URL 50 의 '발행' 클릭 단계로 보입니다. 빈 폼은 클라이언트 검증에서 막혀 서버로 가지 않으므로, 서버 저장 실패와 필드 오류가 한 화면에 함께 뜨는 일은 실제로 없습니다.
- BB 에디터 로직을 옮기면서 동작은 유지하고 내부 모델은 바꿨습니다.
- 유지한 동작: 히스토리 500단계 · 100ms 병합, IME 보호, 단축키, 평문 붙여넣기, Enter · Tab, 서식 토글과 구분자 제거, 링크의 url 선택, 업로드 자리 표시
- 바꾼 모델: BB 는 innerText 와 <br> + U+200B 를 썼습니다. 시안은 textContent 의 '\n' 문자열 + 커서 오프셋 모델과 contentEditable='plaintext-only' 를 씁니다.
- 이유: BB 방식은 줄 수만큼 커서 위치가 어긋나고, 남은 U+200B 가 줄 앞의 '#' 헤딩 문법을 깨뜨립니다. 같은 이유로 Shift+Enter 도 줄바꿈으로 처리합니다.
- 툴바 동작 세 가지를 BB 와 다르게 했습니다.
- 선택 없이 서식 버튼을 누르면 구분자 한 쌍을 넣고 커서를 가운데에 둡니다. BB 는 아무 일도 하지 않았습니다.
- '코드 블록'은 줄 시작에 맞춘 실제 펜스 블록을 넣습니다. BB 는 같은 줄에 ``` 를 붙여 사실상 인라인 코드가 됐습니다.
- 업로드 자리 표시는 BB 의 ![Uploading...](uploading-ts) 대신 [업로드 중 n: 파일명] 문구를 독립 블록으로 넣습니다. next/image 는 '/' 로 시작하지 않는 src 에서 렌더 오류를 내기 때문입니다.
- 1280~1535px(xl)에서는 작성 칸 폭을 rail + bar-cell(488px)로 고정해, 본문 세로선을 헤더 내비 셀 선(488px)과 맞췄습니다. 1:1 이면 480px 이 되어 8px 어긋났습니다. 2xl 이상은 작성 : 미리보기가 1:1 이고 인스펙터는 320px 입니다.
- 5xl(3840)에서는 세 칸을 같은 폭으로 나누고 인스펙터 안 구역을 2열로 놓습니다. 인스펙터 320px 그대로이면 미리보기 오른쪽이 약 800px 비기 때문입니다. 같은 폭이면 미리보기의 남는 폭이 약 336px 로 기획안 상세 기준(약 320px)과 비슷해집니다.
- lg 미만 탭 바의 첫 칸(작성)을 w-36 md:w-rail 로 했습니다. md 의 인스펙터 2열도 rail 폭(256px)에서 나눕니다. 헤더 브랜드 셀, PageBar 첫 셀, 탭 바, 인스펙터의 세로선이 한 줄로 이어집니다.
- 새 글은 저장 전에는 상태 배지가 없습니다. 초안 저장 뒤 '초안', 발행 뒤 '공개' 배지가 붙습니다. 서버에 없는 글에 '초안'을 붙이면 거짓 상태가 되기 때문입니다.
- 글 보기는 sm 미만에서 PageBar 에서 빼고, 04 구역 바의 action 링크로도 둡니다. 380 에서 초안 글을 수정하는 중이면 h1 '글 수정'이 0 폭으로 잘렸기 때문입니다.
- 380 에서 '변경 저장'은 '저장'으로 줄여 보이고 전체 이름은 sr-only 로 남깁니다. '초안 저장'은 아이콘만 보입니다.
- 기존 bblog 에 대응이 없는 토스트 문구를 새로 넣었습니다: '카테고리를 추가했습니다', '태그를 추가했습니다', '포스트가 삭제되었습니다', '이미지를 본문에 넣었습니다', '클립보드에 복사하지 못했습니다'. 기획안 3.5-4 가 생성 성공 토스트를 요구하고, 삭제 · 본문 넣기는 새 기능입니다.
- /edit/9999 의 404 는 app/(editor)/layout.tsx 가 proxy 가 넘긴 경로 헤더(getRequestLocation)로 글이 있는지 먼저 확인해서 냅니다. edit/[id]/loading.tsx 가 있으면 page 의 notFound() 는 스트리밍이 시작된 뒤라 200 으로 응답하기 때문입니다(Next 문서 streaming.md 'The HTTP contract'). 구현 단계에서는 params 를 받는 edit/[id]/layout.tsx 로 옮기는 것이 맞습니다.
- 미리보기 오류 경계 EditorPreviewBoundary 를 클래스 컴포넌트로 만들었습니다. React 에 함수형 오류 경계가 없어 arrow function 규칙의 '클래스 메서드' 예외로 처리했습니다. 입력 중인 `![a](h)` 처럼 잘못된 이미지 주소가 MarkdownImage(next/image)에서 렌더 오류를 내 페이지 전체를 깨뜨리지 않게 막습니다.
- 기획안이 '구현' 단계로 둔 이탈 경고(beforeunload)를 시안에 넣었습니다. 쓰기 요청과 무관한 브라우저 동작이라 넣었고, next/link 소프트 이동에는 걸리지 않습니다.
- 기타 차이
- 이미지 타일 메뉴의 마크다운 alt 는 r2Key 파일 이름에서 가져옵니다. BB 의 복사는 alt 가 비어 있었습니다.
- 이미지 목록 Empty 에는 동작 버튼을 두지 않았습니다. 같은 구역 바에 '이미지 올리기'가 있기 때문입니다.
- 본문 검증 오류는 상태 줄 왼쪽에 FieldError 로 보이고, 이때 자리 표시 문구도 destructive 색이 됩니다.
- block=error 에서 다시 시도는 RetryButton 의 transition 때문에 중간 Skeleton 없이, 버튼 Spinner 뒤 바로 목록이 됩니다.

### 기존 기능 대조

- 에디터 | 제목 입력 | 구현함: Field + Input(h-9 text-sm), 1~255자 검증과 FieldError, 글자 수 n / 255, 제목에서 Enter 를 누르면 본문으로 이동
- 에디터 | 카테고리 단일 · 태그 다중 + 생성 | 구현함: 인스펙터 01 분류의 검색형 콤보박스(항목별 글 수, "{입력}" 추가, 키보드 이동), 카테고리 필수 FieldError, 태그는 선택 배지 버튼으로 제거. 생성은 시안에서 흉내(클라이언트 목록에 더하고 토스트)
- 에디터 | 툴바 9개 | 변경 구현함: 밑줄을 뺀 8개(실행 취소 · 다시 실행 · 굵게 · 기울임 · 취소선 · 코드 블록 · 링크 · 이미지). 모든 버튼에 aria-label, 서식 버튼에 aria-pressed 와 반전 활성 표시. Tooltip 안 Kbd(맥 ⌘B, 그 밖 Ctrl+B). 되돌릴 것이 없으면 비활성
- 에디터 | 단축키 ⌘B/I/U/D/Z/⇧Z/Y, Enter · Tab | 변경 구현함: ⌘U 만 제거. 맥은 ⌘, 그 밖은 Ctrl. Shift+Enter 도 줄바꿈으로 처리. IME 조합 중에는 키를 가로채지 않음
- 에디터 | 히스토리 500 · IME · 평문 붙여넣기 | 구현함: 500단계와 100ms 병합, compositionstart/end 보호, text/plain 만 붙여넣기. Playwright 와 CDP IME 조합으로 실제 동작을 확인
- 에디터 | 이미지 업로드 3단계 · 10MB 검사 | 시안에서 흉내: image/* · 10MB 검사는 실제로 하고(문구 '이미지 파일만 업로드 가능합니다' · '파일 크기는 10MB 이하여야 합니다'), 업로드는 1.2초 가짜 진행 뒤 fixture 이미지 URL 을 씀. 툴바 이미지는 본문에 자리 표시를 넣었다가 ![파일명](url) 로 바꾸고 '이미지가 업로드되었습니다'
- 에디터 | 이미지 갤러리(클릭 = 복사, hover 삭제) | 변경 구현함: 03 이미지 구역에 64px 타일 매트릭스와 DropdownMenu(본문에 넣기 · 마크다운 복사 · 삭제 → AlertDialog), 여러 장 올리기와 업로드 중 타일. 블록 상태 loading(Skeleton) · error(Alert + 다시 시도) · empty(Empty). 토스트 문구는 BB 그대로('{파일명} 업로드 완료', '이미지를 삭제했습니다', '이미지 마크다운이 복사되었습니다')
- 에디터 | 분할 미리보기(데스크톱만) | 변경 구현함: lg 미만은 작성 · 미리보기 · 설정 탭, lg 는 2분할 + 탭, xl 은 3분할. lg 이상은 높이를 묶고 칸별로 스크롤. 미리보기는 상세와 같은 PostHead · PostProse · PostTagList
- 에디터 | 임시저장 · 발행 두 버튼 | 변경 구현함: 새 글 · 초안은 초안 저장 + 발행, 공개 글은 변경 저장. 02 공개 설정에 Switch 3개와 비공개로 전환. 저장은 흉내(누른 버튼에 Spinner + aria-busy, 다른 버튼 비활성, '포스트가 생성되었습니다' · '포스트가 수정되었습니다', 상태 배지 갱신, 저장 안 된 변경 표식 해제)
- 에디터 | 저장 후 이동 · 무효화 | 구현 단계로 미룸: 시안은 쓰기 요청이 없어 저장 뒤 페이지에 머물며 상태만 바꿈. 글 삭제만 토스트 뒤 /article 로 이동
- 에디터(3.5 추가 요소) | 04 글 정보 · 위험 구역 | 구현함: POST · WRITTEN · UPDATED 사실 칸과 글 삭제 AlertDialog('이 글과 댓글 n개가 삭제됩니다', 0개면 문구를 바꿈). 380 에서는 구역 바에 글 보기 링크
- 에디터(3.5) | 저장 실패 Alert(입력 보존) · 폼 검증 | 구현함: state=error 에서 Alert 와 다시 시도 · 닫기. 실패해도 입력을 유지. 검증에 실패하면 오류가 있는 탭으로 옮기고 첫 오류 필드에 포커스, 탭에 오류 표식
- 에디터(3.5) | 이탈 경고 · params 서버 해석 | 구현함: 변경이 있으면 beforeunload(시안에 포함). params 는 서버 페이지에서 풀어 넘김. 저장 뒤 쿼리 무효화는 구현 단계
- 전역 | Toaster 문구 전수 | 유지: 에디터의 BB 문구를 그대로 씀. 생성 · 삭제 · 본문 넣기 · 복사 실패 문구는 새로 추가(deviations)
- 제거 | 밑줄(<u>) 서식 | 제거함: 툴바 버튼과 ⌘U 둘 다 없음

### 디자인 시스템 반영 후보

- 추가 가능 콤보박스: 검색, 없으면 '"{입력}" 추가' 항목, 다중 선택(열린 채 유지), 항목별 수, aria-invalid 를 갖춘 CreatableCombobox. Sharpening Combobox 에는 추가 · 다중 · 수 표시가 없음
- 반응형 편집 작업 공간: lg 미만 탭(작성 · 미리보기 · 설정), lg 2분할 + 오른쪽 탭, xl 3분할, 5xl 같은 폭. Radix Tabs forceMount 와 폭별 표시 클래스, 높이 구속 + 칸별 VirtualScroll container 로 조립
- 번호 구역 인스펙터: SectionBar eyebrow 에 '01' 같은 번호를 단 구역 격자(gap-px), md 에서 rail 폭으로 2열
- 툴바 버튼: bar-icon + Tooltip + Kbd(플랫폼별 ⌘ / Ctrl), aria-pressed 반전 활성
- 편집기 상태 줄: mono 'MARKDOWN · GFM' + 숫자만 mono 인 'n줄 · n자', 검증 오류일 때 FieldError 로 바꿔 표시
- PageBar 저장 셀: bar-sm signal 주 동작과 outline 보조 동작, 저장 중 Spinner + aria-busy + 다른 셀 비활성, 모바일 짧은 이름 + sr-only 전체 이름, 저장 안 된 변경 Marker(모바일은 점만)
- 탭 오류 표식: TabsTrigger 안 size-1.5 destructive 사각 점 + sr-only '오류 있음'
- 이미지 타일 매트릭스: 64px 정사각 셀, 매트릭스 경계(-me-px -mb-px), 업로드 중 셀, 타일마다 DropdownMenu. 열린 상태 링은 after 오버레이로 그림(이미지가 inset ring 을 덮기 때문)
- 가로 배치 Alert: 제목 · 설명 + 다시 시도 · 닫기 버튼을 sm 이상에서 가로로 둠. AlertTitle 이 h5 라 제목 계층이 건너뛰어, 같은 클래스의 p 로 조립
- 실시간 미리보기 오류 경계: 입력이 바뀌면 다시 시도하고, 실패하면 warning Alert 를 보이는 경계
- ToggleGroup · Tabs 가 아닌 글 공개 상태 배지 규칙(초안 warning, 공개 success, 숨김 outline)의 에디터 바 사용

### 공용 부품에 필요한 변경

- 기반(lib/providers/app-providers.client.tsx 또는 app/not-found.tsx 담당): 라우트에서 notFound() 를 던지면(55 · 60 · 61, 다른 묶음의 /article/9999 도 같음) 브라우저 콘솔에 두 오류가 남습니다.
- 'Encountered a script tag while rendering React component': next-themes ThemeProvider 의 inline script 가 클라이언트 렌더될 때 나옵니다.
- "Failed to execute 'measure' on 'Performance': 'EditorLayout' cannot have a negative time stamp": React 개발 모드 오류입니다.
- page 에서 notFound 를 던지도록 바꿔도 같았고, 매칭되지 않는 URL(66)은 0건입니다.
- shots 콘솔 검사가 404 URL 에서 FAIL 이므로, 공용 쪽에서 고치거나 screenshot.ts 의 허용 목록에 넣어야 합니다.
- features/markdown/markdown-image.client.tsx 담당: '/' 로 시작하지 않는 src 나 next.config 에 없는 호스트를 next/image 에 그대로 넘기면 렌더 중 예외가 납니다. src 를 검사해 대체 표시로 돌리면 좋겠습니다. 에디터는 지금 오류 경계로 막고 있습니다.
- 오케스트레이터: interactionSteps 를 scripts/screenshot.ts 의 INTERACTION_STEPS 에 등록해 주세요. 탭 단계는 폭을 제한해야 합니다(작성 탭은 lg 미만, 탭 바 전체는 xl 미만에만 있음).
- 묶음 B 참고: /article/9999(URL 39)가 지금 200 을 돌려줍니다. loading.tsx 가 있으면 page 의 notFound() 는 200 이 됩니다(이 묶음은 layout 에서 먼저 확인하는 방식으로 해결).

### 남은 문제

- 404 URL(55 · 60 · 61)의 콘솔 오류 2건은 남아 있습니다. 상태 코드는 404 로 맞고 화면도 정상입니다. 원인은 공용 쪽이라 이 묶음에서 고치지 않았습니다(needsFromOthers).
- /edit/[id] 의 404 확인을 레이아웃에 두는 방식은 시안 전용 우회입니다. proxy 의 x-mock-pathname 헤더에 의존합니다. 구현에서는 edit/[id]/layout.tsx 로 옮겨야 합니다.
- 비활성 상태의 실행 취소 · 다시 실행 버튼에는 Tooltip 이 뜨지 않습니다. disabled 버튼은 pointer-events 가 꺼져 있어서이고, Sharpening Editor 도 같습니다.
- lg 이상에서 '글 보기' Link 로 이동하면(소프트 내비게이션) 저장 안 된 변경이 경고 없이 사라집니다. beforeunload 는 새로 고침과 하드 이동에만 걸립니다. 구현 단계에서 라우터 이동 가드가 필요합니다.
- block=loading 은 시안에서 끝나지 않는 상태입니다(의도). 업로드는 늘 성공하는 흉내이고, 업로드 실패 경로(자리 표시 제거 + '이미지 업로드에 실패했습니다')는 코드에만 있고 화면에서는 재현하지 않았습니다.
- 검증용 Playwright 스크립트는 gitignore 대상인 mockup/screenshots/editor/ 에 있습니다. verify.ts · verify-2.ts · verify-3.ts 를 모두 다시 실행해 통과했지만 커밋 대상은 아닙니다.

## 통합 점검

통합 점검 완료. typecheck 오류 0, next build 성공(빌드 뒤 dev 서버 /mockup 200 유지). 전체 검사 380·1280·2560 × 다크·라이트 526건(화면 + 상호작용 단계 포함) 실패 0, 추가로 768·1024·1920·3840 다크 283건 실패 0. 최종 report.json은 captures 526, failed 0. 금지 패턴 grep 위반 0(예외 근거는 deviations). prettier 적용 후 typecheck 재통과. 고친 것: (1) (site) 의 loading 경계 범위 문제를 홈은 app/(site)/(home)/, 목록은 app/(site)/article/(list)/ 로 page·loading 을 옮겨 해결. (2) 404 가 HTTP 200 으로 나오던 문제를 app/(site)/article/[id]/layout.tsx 와 app/(editor)/edit/[id]/layout.tsx 에서 getPost 로 notFound() 를 먼저 부르게 해 해결(33·39·60·61·55 모두 404). 에디터 layout 의 x-mock-pathname 우회와 route-placeholder 파일은 제거. (3) scripts/screenshot.ts 에 INTERACTION_STEPS 를 채우고(16개 URL, 36개 단계, 폭을 단계별로 제한) 전부 동작을 확인. (4) 404 URL 의 콘솔 오류 2종(script tag 경고, Performance.measure 음수 타임스탬프)은 next start 프로덕션 빌드에서 0건임을 확인한 개발 모드 전용 현상이라 screenshot.ts 가 expectedStatus 404 에서만 이 둘을 제외하도록 했다. (5) scripts/shot.ts 기본 --wait 를 0 에서 800 으로 올려 거짓 하이드레이션 경고를 막음.

### 기획안과 다르게 한 것

- 홈 loading 을 (site)/(home)/ 으로, 목록 loading 을 article/(list)/ 로 옮겼다(요청 검토 항목, 타당하고 작아 반영). 상세 / 편집의 404 는 각 [id]/layout.tsx 에서 getPost 로 확인한다. 편집은 proxy 헤더 우회를 없앴고 이 구조가 구현 단계에도 그대로 쓸 수 있다.
- 404 URL 의 개발 모드 전용 콘솔 오류 2건은 앱 코드를 고치지 않고 screenshot.ts 에서 expectedStatus 404 일 때만 제외했다. 근거: 같은 URL 을 next start(프로덕션)로 돌리면 필터 없이 0건. 원인은 React 개발 모드의 script 태그 경고와 Performance.measure 음수 타임스탬프로, 제품 동작과 무관하다.
- 금지 패턴 grep 예외 근거: 1) app/mockup/prose/page.tsx 의 rounded-xl 은 본문 견본이 설명하는 문자열이고 클래스가 아니다. 2) focus-visible:ring-1 ring-inset 은 Sharpening 컴포넌트와 같은 1px 포커스 패턴이다. 3) article-condition-bar 의 pointer-coarse after 터치 타깃은 COARSE_POINTER_TOUCH_TARGET 과 같은 문자열이다(패키지가 export 하지 않아 복사). 4) overflow-x-auto 는 주 헤더(overflow-y-hidden 병기), 코드 블록 pre, 에디터 툴바(overflow-y-hidden 병기)뿐이다. 5) xl:sticky xl:top-header 는 상세 부가 열, 상세 댓글 작성 폼 열, 로그 프로필 열에 있다. PageBar 가 sticky 가 아니라 헤더와 겹치지 않지만 브리프의 sticky 예산(주 헤더 + 보조 바)에서 벗어나므로 컨펌 때 판단이 필요하다. 6) article-list 하단 바의 border-y 는 끝 바가 위아래 선을 직접 소유하는 구조이며 스크린샷에서 이중 선이 없음을 확인했다.
- scripts/shot.ts 기본 대기를 0 에서 800ms 로 바꿨다(하이드레이션 전 촬영으로 생기는 거짓 콘솔 오류 방지).

### 기존 기능 대조

- 통합 단계라 기능 대조표 행을 새로 구현하지 않음. 각 묶음의 대조 결과를 그대로 승계하고 이번 점검에서 확인한 것만 적는다.
- 404 처리(없는 글 · 초안을 guest 가 열기 · admin 이 아닌 사람의 /write · /edit): 구현함, 상태 코드 404 와 not-found 화면 확인
- 로딩 스켈레톤(홈 · 목록 · 상세 · 로그 · 편집)이 서로의 라우트를 덮지 않도록 경계 분리: 구현함(홈과 목록 loading 을 하위 라우트 그룹으로 이동)
- 상호작용 흐름(목록 필터, 태그 선택기, 목차 접이식, 댓글 수정 · 삭제, 글 관리 메뉴와 삭제 대화상자, 로그 라이트박스 · 더 보기 · 삭제 · 첨부 · 재시도, 에디터 탭 · 콤보박스 · 이미지 타일 메뉴 · 삭제 대화상자, 로그인 재시도): 스크린샷 도구로 선택자 동작 확인

### 디자인 시스템 반영 후보

- @sharpening/shadcn 이 COARSE_POINTER_TOUCH_TARGET 을 export 하지 않아 활성 조건 줄 빼기 버튼에 같은 클래스 문자열을 복사했다.
- 페이지 하단 바와 푸터 사이 아랫선을 닫는 래퍼(SitePageFrame)에 해당하는 레이아웃 패턴이 Sharpening 에 없다. 내용이 뷰포트보다 짧을 때 마지막 바의 아랫선 처리.
- xl 이상 열 단위 sticky(부가 열, 프로필 열) 규칙이 Sharpening sticky 예산(주 헤더 + 보조 바)에 정의돼 있지 않다.
- block 상태의 수량이 바뀌는 SectionBar(count 슬롯)가 없다.

### 공용 부품에 필요한 변경

- 반영하지 않은 것 1: SitePageFrame 의 아랫선 처리를 app/(site)/layout.tsx 의 main 으로 올리는 일. 디자인 판단과 모든 (site) 화면 재확인이 필요한 큰 변경이라 보류했다. 현재는 홈과 목록만 쓴다. 상세 · 로그는 푸터와 맞닿는 선이 지금도 정상으로 보이므로 급하지 않다.
- 반영하지 않은 것 2: PostHead 에 요약 표시 여부 prop 추가(상세는 요약을 숨김). 에디터 미리보기와 맞출지는 디자인 결정이라 보류.
- 반영하지 않은 것 3: SectionBar 의 count 를 ReactNode 슬롯으로 받게 하는 일(댓글 구역 바가 지금은 features 쪽 자체 구현). 공용 부품 변경이라 보류.
- 반영하지 않은 것 4: RouteErrorPanel 에 홈 이동 하드 내비게이션 prop 추가(global-error 용 GlobalErrorPanel 사본이 widgets/not-found 에 있음). 구현 단계에서 합치는 후보.
- 반영하지 않은 것 5: features/markdown/markdown-image.client.tsx 가 '/' 로 시작하지 않는 src 나 허용 안 된 호스트를 next/image 에 넘기면 렌더 중 예외. fixture 는 모두 /fixtures 로컬 경로라 시안에서는 발생하지 않는다. 구현 단계에서 src 검사가 필요하다.
- 반영하지 않은 것 6: widgets/post-card/post-card-skeleton.tsx 높이(176px, 제목 2줄 기준)와 실제 카드(제목 1줄 157px)의 차이, 로딩 종료 시 약간의 레이아웃 이동.
- 반영하지 않은 것 7: 에디터 '글 보기' 소프트 내비게이션 시 저장 안 된 변경 경고 없음(beforeunload 는 하드 이동만). 구현 단계에서 라우터 이동 가드 필요.
- mockup 밖이라 기록하지 못한 docs: 상세 머리 요약 제외, 상세 부가 열 sticky, React Compiler 와 react-hook-form register 의 reset 미반영(Controller 로 해결), 홈 위 띠 열 정렬 결정, SitePageFrame, loading 경계와 404 상태 코드 구조(layout 에서 notFound), 404 개발 모드 전용 콘솔 오류. 오케스트레이터가 docs 에 기록해 주세요.
- lib/mock/request-location.ts 는 이제 쓰는 곳이 없다(route-placeholder 와 에디터 layout 우회가 쓰던 것). 공용 lib 이라 지우지 않고 보고만 한다.

### 남은 문제

- 2560 · 3840 처럼 높은 뷰포트에서 홈과 목록, 로그인 내용이 뷰포트보다 짧아 아래에 페이지 바탕이 크게 남는다. RULES 의 '남는 높이는 페이지 바탕'에는 맞지만 눈에 띈다. 컨펌 때 판단 필요.
- 3840 의 로그 피드 행 폭이 2,880px 이라 본문이 왼쪽 1/3 에 모인다. 기획안 3/9 격자 안에서 더 줄이지 못했다. 컨펌 판단 필요.
- xl 이상 상세 머리의 제목 칸 아래 빈 공간(요약을 뺀 결과)과 4xl 이상 긴 글의 댓글 열 아래 빈 공간은 남아 있다. 컨펌 판단 필요.
- sm 이상 admin 상세에서 페이지 바 '수정' 셀 시작선이 헤더 줄 '글쓰기' 셀 시작선과 맞지 않는다(글자 폭 차이). 380 에서는 맞는다.
- global-error 는 개발 오버레이 때문에 도구로 찍을 수 없고 헤더가 없어 screenshot.ts 목록에 넣지 않았다. 운영 빌드의 global-error 는 확인하지 못했다.
- 비활성 상태 실행 취소 · 다시 실행 버튼에 Tooltip 이 뜨지 않는다(disabled 버튼의 pointer-events, Sharpening 도 같음).
- 상세 댓글의 '보일 때 불러오기'(IntersectionObserver)는 시안에서 구현하지 않았다.
- next build 후 .next/types 의 오래된 validator 가 있으면 typecheck 가 잠시 실패할 수 있다(이번에 build 가 재생성해 해결). 라우트 경로를 옮긴 뒤에는 build 를 먼저 돌려야 한다.
- docs/PROCESS.md 와 docs 기록은 mockup 밖이라 쓰지 않았다.
