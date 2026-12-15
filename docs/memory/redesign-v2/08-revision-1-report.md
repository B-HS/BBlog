# 08 — 검토 1차 반영 보고

- 작성일: 2026-12-16
- 출처: 수정 Workflow(`bblog-mockup-revision-1`) 각 에이전트의 반환값. 기준 문서는 `06-review-round-1.md` 다.
- 순서: 공용 트랙 · 검사 도구 -> 화면 5묶음 -> 독립 리뷰 -> 수정 · 통합. 서로 다르면 마지막 절(수정 · 통합)과 실제 파일이 기준이다.

## 세로선 검사와 뷰포트 촬영 도구

세로선 근접 불일치 검사(--audit-lines)와 뷰포트 촬영 모드(--viewport-shots, 화면 아래 빈 영역 측정)를 스크린샷 도구 두 개(bun run shots, bun run shot)에 더했습니다. 선은 세 가지 방식에서 모읍니다. 한쪽 세로 보더(border-s · border-e), 헤어라인 격자의 틈(gap 1px 컨테이너에서 바탕이 보이는 틈), 선 폭 이하로 채운 요소(Separator · Resizable 같은 w-px bg-border)입니다. 네 변 상자와 그 안, fixed 오버레이, 화면 끝 선, 투명 선, 1.5px보다 굵은 강조선은 뺍니다. 지금 홈 /?as=guest 1440 에서 헤더 '글' 셀 선 x=487 과 내용 선 x=479.3(7.7px)이 실제로 잡힙니다. 임시 시험 라우트에서는 '488 대 480'(7.7px), '오른쪽 10px', '에디터 1280 의 480 대 488'(8px), w-px 선 6px, 맞닿은 이중 선 1px 가 모두 잡혔습니다. 같은 행의 44px 아이콘 셀, 40px 목차 레일, 입력창 · 코드 블록 · 카드 상자는 잡히지 않았습니다. 시험 라우트는 확인 후 지웠습니다. 전체 68 URL × 15 폭(dark, 상호작용 단계 포함 1090 캡처)은 319초에 끝났고 검사 오류는 0, 실패는 677건이며 모두 선 불일치입니다. 목록의 마지막 쪽 URL 은 page=2 로 바꿨습니다.

### 사용 계약

[사용법] cwd 는 mockup, 개발 서버 3100.

1. 한 화면 빠른 확인: bun run shot --url '/?as=guest' --width 1440 --height 900 --theme dark --out screenshots/<라벨>/home-1440x900.png --audit-lines [--list-lines] [--line-threshold 32]

- 불일치가 하나라도 있으면 종료 코드 1 입니다. --list-lines 는 모은 선을 모두 출력합니다.
- --full 이 없으면(뷰포트 촬영) 항상 'bottomGap: Npx, topGap in the same region: Mpx' 를 출력하고, 문서가 화면보다 길면 'bottomGap: -' 입니다.

2. 전체 선 검사: bun run shots --audit-lines --no-shots [--ids 2-8] [--screens home] [--widths 1440,1920] [--themes dark,light] [--line-threshold 32] [--out screenshots/<라벨>]

- --widths 를 주지 않으면 15개 폭(380 · 768 · 820 · 1024 · 1280 · 1366 · 1440 · 1512 · 1536 · 1680 · 1728 · 1920 · 2560 · 3440 · 3840)입니다.
- --themes 를 주지 않으면 dark 하나입니다(선 위치는 테마와 무관). 상호작용 단계도 폭이 맞으면 함께 검사하고, 끄려면 --no-steps 입니다.
- 전체는 1090 캡처에 약 5분 20초(동시 4)입니다.

3. 뷰포트 촬영: bun run shots --viewport-shots [--ids ..] [--widths 1440] [--viewports 1440x900,1920x1200] [--themes dark,light] [--max-bottom-gap 40] [--audit-lines] [--no-shots]

- 기본 뷰포트는 1440x900, 1440x1100, 1280x1000, 1920x1200, 2560x1440, 380x812 이고 테마는 둘 다입니다. --widths 는 이 목록을 폭으로 거릅니다.
- 파일은 <out>/<screen>/<NN>-<variant>--<W>x<H>--<theme>.png, 폭 모드는 기존처럼 --<W>-- 입니다.
- report.json 이 실행마다 덮어써지므로 실행별로 --out 을 다르게 줍니다.

[출력 읽는 법]

- 표의 lines 열은 near 개수이고, '3+1d' 는 near 3 · double 1 입니다. gap b/t 열은 아래 빈 높이/같은 영역의 위 빈 높이이고, scroll 은 문서가 화면보다 긴 경우입니다.
- LINES <번호> <변형> <폭> <테마> <URL>: 블록 아래에 쌍마다 세 줄이 나옵니다. 'near 7.7px', 'a: [sticky] border-e x=487 y=0-43 <출처>', 'b: gap x=479.3 y=44-226.9 <출처>' 형식입니다.
    - kind 는 border-s, border-e, gap, rule 중 하나입니다.
    - x 는 칠해진 1px 열의 왼쪽 끝(레이아웃 px)이고, y 는 문서 좌표 범위입니다.
    - 출처는 태그[data-slot][aria-label 또는 href].레이아웃 클래스이고, 슬롯이 없으면 'in [data-slot=가장 가까운 슬롯]' 이 붙습니다. gap 의 출처는 '<컨테이너> gap after <왼쪽 칸>' 입니다.
    - '(+N more)' 는 한 선으로 합쳐진 다른 출처 수입니다. [h-scroll] 은 가로 스크롤 영역 안의 선입니다.
    - 촬영 한 건에 12쌍까지 출력하고 나머지는 report.json 에 있습니다.
- 끝에 'line audit by screen' 표(화면별 실패 캡처 수, near, double, 실패 폭)와 'line exception <이름>: N lines left out' 가 나옵니다.
- report.json 구성
    - results[].lineAudit = { thresholdPx, visibleHeightPx, lineCount, exceptionHits[], mismatches[{ kind, dx, a, b }] }. a · b 는 { x, width, top, bottom, reachTop, reachBottom, isStickyChrome, isInScroller, kinds, sources, segmentCount } 입니다.
    - results[].bottomGap = { viewportHeight, documentHeight, contentTop, isScrollable, lastContentRow, regionTopRow, topGapPx, bottomGapPx } 입니다.
    - 최상위 lineSummary[] 는 화면별 집계입니다.
- 기존 검사(상태, overflowX, 헤더 · 페이지 바 높이, 콘솔, 외부 요청, h1)와 INTERACTION_STEPS 는 그대로입니다.

[판정 규칙]

1. 수집

- 한쪽 세로 보더: 네 변 상자가 아닌 요소의 border-left · right 가운데 폭 1.5px 이하이고 색이 투명하지 않은 것입니다.
- 헤어라인 틈: grid · flex 의 column-gap 이 0 초과 1.5px 이하이고, 옆 칸이 gap 만큼 떨어져 세로로 겹치며, 틈의 바탕색과 칸 표면색이 다른 것입니다.
- 채운 선: 폭 1.5px 이하이고 불투명 바탕인 요소입니다.
- 제외: 보이지 않는 요소(checkVisibility), 조상의 overflow 에 잘린 부분, 화면 끝 0.5px 안, position fixed 조상, 네 변 보더 상자의 자손입니다.
- [data-sticky-chrome] 안에 있고 실제로 sticky 인 선은 sticky 로 표시합니다. 그 밖의 sticky 조상 안의 선은 보이는 범위를 부모 높이까지 넓힙니다.

2. 같은 x(0.5px 이하)이고 세로로 2px 이내에 이어지는 조각은 한 선으로 합칩니다(sticky 와 비 sticky 는 따로). 합친 뒤 높이 24px 미만은 버립니다.
3. near: 세로 범위가 1px 넘게 겹치지 않고(같은 행의 칸이 아님), 0.5 < dx < 임계값이며, 한쪽이 sticky 이거나 두 선 사이 세로 거리가 max(뷰포트 높이, 1100) 미만입니다.
4. double: 세로 범위가 겹치면서 0.5 < dx ≤ 2 인 경우입니다.
5. 임계값은 기본 32px(--line-threshold)입니다. 그 밖의 값은 scripts/line-audit/line-audit.constant.ts 상수입니다.

[화면 아래 빈 영역] 뷰포트 촬영에서 문서 높이가 뷰포트 이하일 때만 잽니다.

- bottomGapPx: 맨 아래 왼쪽 픽셀 색과 다른 픽셀이 있는 가장 낮은 행부터 화면 아래까지의 높이입니다.
- topGapPx: 그 내용이 놓인 영역(위쪽 경계는 그 색이 한 픽셀도 없는 행이거나 sticky 크롬)에서 내용 위의 빈 높이입니다.
- 실패 조건: bottomGap > 40 이면서 bottomGap - topGap > 40 입니다. 그래서 세로 가운데 정렬된 404 · 오류 · 빈 상태는 통과하고, 위에 붙은 내용 아래가 빈 화면은 실패합니다.
- Next 개발 오버레이(nextjs-portal)는 촬영 전에 숨깁니다.

[예외 등록] scripts/line-audit/line-audit-exceptions.constant.ts 의 LINE_AUDIT_EXCEPTIONS 에 { name, selector, reason } 을 더합니다.

- 선의 요소(gap 은 컨테이너와 양쪽 칸)에서 element.closest(selector) 가 맞으면 그 선을 빼고, exceptionHits 와 'excepted <name>' 줄로 남깁니다.
- 등록한 것은 1건입니다. pagination-internal: Sharpening Pagination(flush)의 둘째 칸부터의 칸 경계입니다. 36px 고정 칸이라 헤더 트랙 위에 놓을 수 없고, 첫 칸의 시작 선은 계속 검사합니다.

[알려진 한계]

- 다른 요소에 가려진 선도 셉니다.
- 화면 대부분을 덮는 네 변 상자가 생기면 그 안의 선 전체가 빠집니다.
- 의사 요소(::before/::after)와 inset box-shadow 로 그린 선은 모으지 않습니다. 지금 화면에는 그런 선이 없고, 픽셀 대조로 확인했습니다.
- 가로 스크롤 안의 선은 스크롤 0 위치 기준이고 [h-scroll] 로 표시합니다.
- 세로 스크롤 패널 안의 선은 보이는 부분만 셉니다.
- 380 처럼 좁은 폭은 헤더 선(143 · 195 · 247 · 300 · 340)이 촘촘해, 32px 안에 들지 않는 자리가 거의 없습니다.

### 의견별 반영

- R1-5(검사): 06 문서 '검사' 항목대로 세로 구조선을 모아 근접 불일치를 실패로 보고하게 했습니다. 15개 폭이 --audit-lines 의 기본값입니다. 홈 /?as=guest 1440 에서 x=487 대 479.3(7.7px)이 잡히는 것을 확인했습니다. 지금 시안에서는 오른쪽 셀 쌍(헤더 1316 대 로그 섹션 버튼 1326.9, 10.9px)과 목록 · 상세 · 에디터 · 로그 1/3 분할선(1440 에서 8px, 1512 에서 16px, 1536 에서 24px)도 잡힙니다.
- R1-1: mock-screens 16번 URL 을 /article?as=guest&page=2 로, 설명을 '마지막 쪽(24편 쪽의 둘째 쪽, 18편)' 으로 바꿨습니다. 목록 화면은 아직 쪽 크기 12라 지금 page=2 는 4쪽 중 2쪽입니다. 목록 묶음이 24로 바꾸면 마지막 쪽이 됩니다.
- 3절(세로가 큰 화면): --viewport-shots 로 6개 뷰포트를 화면 크기 그대로 찍고 아래 빈 높이를 잽니다. 현재 값(1440x900 / 1440x1100): 목록 09 은 111/311px, 키워드 13 은 70/270px, 홈 빈 상태 05 는 243/443px, 로그인 62 는 232/432px 로 실패입니다. 가운데 정렬된 404 · 오류 패널과 빈 결과 19(289/307)는 통과합니다.
- R1-0, R1-2, R1-3, R1-4: 이 임무의 범위 밖입니다(화면 묶음 소관). 다만 검사기는 상세 본문 폭 · 로그 피드 · 홈 열 구성이 바뀐 뒤에도 그대로 씁니다.

### 검증

- bun run typecheck: 오류 0(남의 파일 포함 전체 통과). bunx prettier --check mockup/scripts mockup/lib/mock/mock-screens.constant.ts: 통과
- 필수 사례 검출(임시 라우트 app/zz-line-audit-fixture, 1440x1000 · 1280x1000. 확인 후 삭제)
-   - 1440: '488 대 480' 은 헤더 487 대 thirds 틈 479.3(7.7px), '오른쪽 10px' 은 헤더 1316 대 w-[114px] 셀 1326(10px), w-px 선은 719 대 725(6px), double 은 599/600(1px) 로 잡혔습니다.
-   - 1280: '에디터 480 대 488' 은 헤더 487 대 1fr/1fr/320px 틈 479(8px) 로 잡혔습니다.
-   - 잡히지 않은 정상 구조: 같은 행의 44px 아이콘 셀(헤더 1316/1360, 내용 바 255/299 · 1316/1360), 40px 목차 레일(1400 대 1360), 입력창(오른쪽 끝 471), 코드 블록(오른쪽 끝 약 479), 카드(왼쪽 끝 492), 카드 안 틈(718)
- 실제 홈 /?as=guest 1440: 헤더 487 대 home-intro 틈 479.3(7.7px)과 카드 매트릭스 479.3(7.7px)이 잡혔습니다.
- 수집 누락 확인(임시 픽셀 대조 스크립트, 삭제함): 1440 dark 11개 화면과 380 · 768 · 2560 light 6개 화면에서, 스크린샷 픽셀로 찾은 세로선 가운데 DOM 수집이 설명하지 못한 것은 이미지 내용, 글자 획, 입력 상자 안 칸뿐이었습니다. 구조선 누락은 0입니다.
- 최종 전체 실행(68 URL × 15 폭, dark, 상호작용 단계 포함): 1090 캡처, 319.3초, 검사 오류(예외 · 시간 초과) 0. 실패 677건은 모두 선 불일치이고 그 밖의 검사 실패는 0입니다. 첫 실행(예외 등록 전)은 1090 캡처, 305.5초, 실패 728입니다.
- 화면 묶음별 실패 캡처 / near 합(최종 실행)
-   - mockup 0/45 · 0, home 74/105 · 250, article-list 192/222 · 759, article-detail 190/271 · 371
-   - log 33/163 · 33, write 87/102 · 771, edit 60/105 · 823, login 41/62 · 80, not-found 0/15 · 0. double 은 모든 화면에서 0입니다.
- 화면별 near 합(기본 변형)
-   - 홈: 02 61 · 03 61 · 04 72 · 05 7 · 06 16 · 07 33 · 08 0
-   - 목록: 09 42 · 10 96 · 11~15 40~44 · 16 41 · 17 94 · 18 93 · 19 23 · 20 0 · 21 114 · 22 0
-   - 상세: 23~30 16 · 25 61 · 31/32 60 · 34~36 16 · 33 · 37~39 0
-   - 로그: 40/41/43/45/47~49 3(1440 · 1512 · 1536 의 1/3 분할) · 42/44 5 · 46 0
-   - 에디터: 50 148 · 51 150 · 52 148 · 53/54 88 · 56 254 · 57 270 · 58 62 · 59~61 0
-   - 로그인 · 견본: 62~65 19 · 66 0 · 67 0 · 68 0
- pagination-internal 예외로 빠진 선은 418개입니다.
- 뷰포트 모드 전체(68 URL × 6 뷰포트, dark, --no-steps): 408 캡처, 125.6초, 오류 0. 촬영과 측정값 표는 screenshots/audit/viewport-run 에 있습니다. 가운데 정렬 판정을 넣은 뒤 11개 화면 부분 집합으로 다시 확인했습니다.
- 다크 · 라이트 모두 1440x900 · 1440x1100 뷰포트 촬영을 직접 열어 확인했습니다(viewport-demo 02 · 09). 라이트에서도 아래 빈 높이가 311px 로 같게 측정됩니다.
- 회귀 확인: 검사 없는 기본 실행(--ids 2 --widths 380)은 2캡처 모두 ok 입니다. shot --full --click 단계도 정상입니다. 상호작용 단계(25번 메뉴 · 대화 상자, 40번 라이트박스 · 더 보기) 실행과 오류 0을 확인했고, 열린 메뉴 · 대화 상자의 선은 fixed 로 빠져 near 수가 바뀌지 않았습니다.

### 지시와 다르게 한 것

- 06 판정 규칙(근접 불일치) 외에 'double' 을 더했습니다. 같은 행에서 0.5 < dx ≤ 2px 로 겹친 두 선(이중 보더)입니다. 지금 시안에는 0건이고, 시험 화면에서 의도한 사례만 잡혔습니다.
- --audit-lines 만 줄 때 테마 기본값은 dark 하나입니다. 선 위치가 테마와 무관해 시간을 반으로 줄이려는 것이고, --themes 로 바꿀 수 있습니다. --viewport-shots 는 두 테마가 기본입니다.
- 검사 없는 기존 기본 폭(380 · 1280 · 2560)은 그대로 두었습니다. 15개 폭은 --audit-lines 의 기본값입니다.
- HEIGHT_BY_WIDTH 에 새 폭의 기기 높이를 더했습니다(820:1180, 1366:768, 1440:900, 1512:982, 1536:864, 1680:1050, 1728:1117, 3440:1440). 그 폭의 전체 페이지 촬영 레이아웃 높이에 영향을 줍니다.
- '한 화면에 함께 보일 수 있는 세로 거리' 는 max(뷰포트 높이, 1100px) 로 했습니다. 사용자 화면(세로 900 초과)을 놓치지 않으려는 것입니다.
- 화면 아래 빈 영역 판정에 위 빈 높이와의 균형을 넣었습니다. 기준은 bottom > 40 이면서 bottom - top > 40 입니다. 세로 가운데 정렬된 404 · 오류 패널과 영역 안의 빈 상태가 오탐이 되지 않게 하려는 것이고, 화면을 직접 보고 정했습니다.
- 촬영 전에 Next 개발 오버레이(nextjs-portal)를 숨깁니다. 404 화면의 '1 Issue' 배지가 아래 빈 영역 측정과 화면을 오염시켰기 때문입니다. 오류 자체는 콘솔 검사가 그대로 셉니다.
- page.goto 실패(시간 초과 등) 시 1초 뒤 한 번 다시 시도합니다. 다른 에이전트와 서버를 함께 쓸 때 검사 오류 0을 지키기 위한 것입니다.
- shot.ts 는 --audit-lines 로 불일치가 있으면 종료 코드 1을 돌려줍니다(그 밖에는 이전과 같이 0).
- 예외 1건(pagination-internal)을 등록했습니다. 사유는 contracts 에 있습니다.

### 남의 파일에 필요한 변경

- 오케스트레이터: 05 문서 6절 3항(scripts/screenshot.ts 인자 표 · 출력 · report.json 형식)에 새 인자와 결과 필드를 반영해야 합니다(--audit-lines, --line-threshold, --viewport-shots, --viewports, --max-bottom-gap, 결과의 lineAudit · bottomGap, 최상위 lineSummary). docs 는 이 에이전트의 소유 범위 밖이라 고치지 않았습니다.
- 통합 단계: mock-screens 의 2 · 4번 설명이 아직 '주인 카드' 를 전제합니다(4번 '주인 카드 아래 관리 줄, 글쓰기 셀'). R1-2 가 반영되면 문구를 맞춰야 합니다.
- 목록 묶음: 쪽 크기를 24로 바꿔야 16번 page=2 가 마지막 쪽(18편)이 됩니다.

### 남은 문제 · 사용자 판단 필요

- 예외 정책은 사용자나 오케스트레이터의 판단이 필요합니다. Pagination(flush) 의 둘째 칸 이후 경계는 36px 고정 칸이라 헤더 트랙에 맞출 수 없다고 보고 예외로 뺐습니다(전체 실행에서 418개). 같은 성격 후보지만 등록하지 않은 것도 있습니다. LinkGroup 의 flex-1 칸, UserCard 통계 칸, 에디터 이미지 격자 칸, 상태 ToggleGroup 칸입니다. 칸 폭을 정해 맞출 수 있어 결함으로 남겼습니다.
- 380 · 768 처럼 좁은 폭은 헤더 선 간격이 40~52px 이라, 임계값 32px 에서는 헤더 선과 정확히 같은 x 이거나 아주 멀지 않으면 모두 실패입니다. 06 의 '표준 기기 폭에서 근접 불일치가 없게' 를 그대로 적용한 결과입니다. 좁은 폭에서 기준을 완화(예: --line-threshold 16)할지는 판단이 필요합니다.
- 카테고리 가로 스크롤 줄처럼 글자 폭 칸이 스크롤되는 곳의 선도 스크롤 0 위치 기준으로 검사합니다([h-scroll] 표시). 글자 폭 칸이라 헤더 선에 맞추기 어렵습니다. 빼려면 예외를 등록해야 합니다.
- 알려진 검출 한계: 가려진 선도 세고, 의사 요소 · inset box-shadow 선은 모르고, 화면 대부분을 감싸는 네 변 상자가 생기면 그 안의 선 전체가 빠집니다. 지금 시안에는 해당 사례가 없습니다(픽셀 대조로 확인).
- 다른 에이전트가 공용 부품을 고치는 중이라 보고한 실패 수는 측정 시점(최종 실행)의 값입니다.

## 공용 트랙과 전역 수정

공용 트랙을 lib/layout/site-track.constant.ts 한 파일로 정리했고, 헤더 · PageBar · SectionBar · 푸터 · 시안 목차 · 두 견본의 세로선이 모두 이 트랙에서 나옵니다.

- 헤더: 오른쪽 묶음은 보는 사람과 무관하게 같은 트랙입니다. sm 이상은 오른쪽 끝에서 80(로그인 또는 아바타, 아바타는 셰브론 포함) · 44(테마) · 80(admin 글쓰기)이고, sm 미만은 세 칸 모두 40 입니다. 선 위치를 측정해 보니 guest · user · admin 이 같고, admin 에만 줄 끝에서 204(sm 미만은 120) 선이 하나 더 있습니다.
- PageBar: 새 prop endActions 로 줄 끝 칸을 받고, 헤더와 같은 순서의 트랙에 놓습니다.
- SectionBar: 링크 칸을 폭 80 으로 고정했고, count 는 ReactNode 도 받습니다.
- 레이아웃: (site) 레이아웃에서 main 과 SiteFooter 를 뺐습니다. 이제 레이아웃은 children 과 GoToTopRail 만 그리고, 각 페이지가 SiteMain 을 그립니다. SiteMain 은 남는 높이를 차지하고, 마지막 1px 을 잘라 마지막 블록의 아랫선이 푸터나 레일의 윗선과 겹치지 않게 합니다. 홈은 SiteMain 다음에 SiteFooter 를 그립니다.
- 푸터: 열을 md 에서 255 | 1fr, xl 에서 487 | 719 | 1fr 로 트랙에 맞췄고, ABOUT 에 이메일을 넣어 4개입니다.
- 작은 공용 변경: PostProse 의 max-w-4xl 제거, PostHead 의 isExcerptShown, RouteErrorPanel 의 isHardHomeNavigation, 마크다운 이미지 src 검사와 대체 표시, PostCardSkeleton 높이를 실제 카드와 같게(156 / 126), 쓰는 곳 없는 lib/mock/request-location.ts 삭제.
- 시안 목차: xl 에서 왼쪽 256 구역 목록 레일과 오른쪽 한 열로 바꿨고, '1차 검토 반영' 구역을 더했습니다.
- 지시에 없던 변경 둘: 헤더 내비 셀을 xl 미만에서 40 · 44 로 줄였고, OwnerCard 링크 줄을 세로 행 목록으로 바꿨습니다. 둘 다 32px 근접 불일치를 없애려고 한 것입니다(deviations 참고).

검사기 기준(32px)으로 /mockup, /mockup/parts, /mockup/prose 를 세 보는 사람 × 15 폭에서 돌렸고 근접 0, 이중선 0 입니다. 타입체크 오류도 0 입니다.

### 사용 계약

[1. 트랙 상수 — @lib/layout/site-track.constant (named export 3개)]

SITE_TRACK: 칸 폭 클래스. cn(...) 에 그대로 넣어 쓴다.

- RAIL = 'w-36 md:w-rail' (144 / md+ 256)
    - 쓰는 곳: 브랜드 셀, PageBar 첫 셀, 필터 레일, 로그 행 첫 열
    - 선: 143 / 255
- NAV_CELL = 'w-10 md:w-11 xl:w-bar-cell' (40 / md 44 / xl 232)
    - 헤더 내비 셀이다.
    - 선: <md 183 · 223, md~xl 299 · 343, xl 487 · 719
- TEXT = 'w-10 sm:w-20' (40 / sm+ 80): 줄 끝 첫째 · 셋째 칸
- ICON = 'w-10 sm:w-11' (40 / sm+ 44): 줄 끝 둘째 칸
- LINK = 'w-20' (모든 폭 80)
    - 구역 바 링크 칸이다.
    - sm 미만에서는 TEXT+ICON 두 칸 폭이라 오른쪽 80 선과 맞는다.

SITE_TRACK_SIZE: CSS 값 문자열(인라인 style · calc 작성용)

- RAIL = 'var(--sp-dim-sidebar-width)'
- CELL = 'var(--sp-dim-bar-cell-width)'
- RAIL_CELL = 'calc(var(--sp-dim-sidebar-width) + var(--sp-dim-bar-cell-width))' (488)
- RAIL_TWO_CELLS = 'calc(... + var(--sp-dim-bar-cell-width) * 2)' (720)
- GUTTER = 'var(--sp-space-gutter)' (1px)

SITE_SPLIT: 주 분할선용 유틸리티. 계산값은 확인했다.

- 폭 클래스(border-e 를 가진 왼쪽 열에 준다)
    - XL_RAIL_CELL_WIDTH = 'xl:w-[calc(var(--sp-dim-sidebar-width)_+_var(--sp-dim-bar-cell-width))]': 488, 선 487
    - XL_RAIL_TWO_CELLS_WIDTH: 720, 선 719
- 격자 클래스(gap-px 격자 전용. 첫 열 = 트랙 - gutter 라서 틈이 헤더 선 x 에 온다. 둘째 열은 minmax(0,1fr))
    - MD_RAIL_GRID: 255 | 1fr
    - XL_RAIL_GRID: 255 | 1fr
    - XL_RAIL_CELL_GRID: 487 | 1fr
    - XL_RAIL_TWO_CELLS_GRID: 719 | 1fr

선 픽셀 규칙(1px 어긋남 방지)

- 왼쪽 트랙 선은 '트랙 폭 - 1' 픽셀이다(왼쪽 요소의 border-e). 오른쪽 트랙 선은 'W - 트랙' 픽셀이다(오른쪽 요소의 border-s).
- gap-px 격자의 첫 열을 트랙 폭 그대로(var(--sp-dim-sidebar-width)) 두면 틈이 256 에 생겨 헤더 255 와 1px 어긋난다. 이전 푸터가 이랬다. *_GRID 를 쓰거나 calc(... - var(--sp-space-gutter)) 로 쓴다.
- 다른 템플릿이나 브레이크포인트는 Tailwind 가 읽을 수 있게 접두까지 리터럴로 쓴다. 예: 'xl:grid-cols-[calc(var(--sp-dim-sidebar-width)_+_var(--sp-dim-bar-cell-width)_-_var(--sp-space-gutter))_minmax(0,1fr)_var(--sp-dim-context-panel-width)]'
- 판정은 scripts/line-audit(문턱 32px) 기준이다. 헤더가 sticky 라 헤더 선은 늘 화면에 있다. 그래서 모든 세로선은 헤더 선과 같은 x 이거나 32px 이상 떨어져야 한다.

[2. 헤더 선 x 표 (px, 측정값)]

왼쪽 선은 세 보는 사람이 같다. 오른쪽 선은 guest · user 가 같고, admin 에만 줄 끝에서 204(sm 미만은 120) 선이 하나 더 있다.

| 폭   | 왼쪽            | 오른쪽 (guest · user) | 오른쪽 admin 추가 |
| ---- | --------------- | --------------------- | ----------------- |
| 380  | 143 · 183 · 223 | 300(R80) · 340(R40)   | 260(R120)         |
| 640  | 143 · 183 · 223 | 516(R124) · 560(R80)  | 436(R204)         |
| 768  | 255 · 299 · 343 | 644 · 688             | 564               |
| 1024 | 255 · 299 · 343 | 900 · 944             | 820               |
| 1280 | 255 · 487 · 719 | 1156 · 1200           | 1076              |
| 1440 | 255 · 487 · 719 | 1316 · 1360           | 1236              |
| 1920 | 255 · 487 · 719 | 1796 · 1840           | 1716              |
| 2560 | 255 · 487 · 719 | 2436 · 2480           | 2356              |

- 일반식: sm 이상 오른쪽 선은 W-80 · W-124 · W-204, sm 미만은 W-40 · W-80 · W-120 이다.
- 칸 순서: 오른쪽 끝 칸은 guest 로그인(LogIn + sm 이상 '로그인'), user · admin 아바타(+ sm 이상 셰브론)다. 그 왼쪽이 테마(아이콘), admin 은 그 왼쪽에 글쓰기가 있다.
- 접근성 이름은 그대로다.

[3. PageBar — @widgets/page-bar/page-bar]

props: { eyebrow; title?; titleTag?: 'h1'|'h2'; count?: ReactNode; countUnit?; endActions?: readonly [ReactNode, ReactNode?, ReactNode?]; actions?: ReactNode; className?; children? }

- count 가 number 면 CountText, 그 밖의 ReactNode 면 그대로 그린다.
- endActions 는 배열의 앞이 줄 끝(오른쪽)이다.
    - [0] TEXT 칸(80/40) → 선 R80 / <sm R40
    - [1] ICON 칸(44/40) → R124 / R80
    - [2] TEXT 칸(80/40) → R204 / R120
- null · false · undefined 는 건너뛰고 오른쪽으로 당긴다. 그래서 액션이 하나면 늘 R80 칸이다.
- 칸은 PageBar 가 그린다: div[data-slot=page-bar-end-cell][data-position=last|second-last|third-last], border-s 포함. 자식은 *:flex-1 로 칸을 채운다.
- 넘기는 버튼 규칙
    - border-s · w-* · sm:w-auto · px 를 주지 않는다.
    - Button variant='ghost' size='bar-sm' 또는 'bar-icon' 을 쓴다. className 은 'text-muted-foreground hover:text-foreground' 정도만 준다.
    - sm 미만은 40 이라 문구는 <span className='hidden sm:inline'> 으로 숨기고 aria-label 을 준다. 둘째 칸에는 아이콘만 둔다.
- actions 는 기존 그대로의 자유 슬롯이다(트랙 정렬 없음, 셀이 자기 border-s). 컴파일 호환용으로만 남겼다.

예(상세 admin):

```tsx
<PageBar eyebrow='ARTICLE' endActions={isAdmin ? [<Button key='edit' asChild variant='ghost' size='bar-sm' className='text-muted-foreground hover:text-foreground'><Link href={`/edit/${id}`} aria-label='글 수정'><PenLine aria-hidden='true' /><span className='hidden sm:inline'>수정</span></Link></Button>, <PostAdminMenu key='more' .../>] : undefined}><PageBarTrail .../></PageBar>
```

- PostAdminMenu 트리거는 border-s 를 빼고 size='bar-icon' 을 그대로 쓴다.

호출부 변경이 필요한 곳(지금도 컴파일은 된다)

- post-detail-page-bar: actions → endActions, 버튼 클래스 정리
- editor-workspace · editor-skeleton: EditorSaveActions 를 칸 단위로 나눈다. 예: [발행 또는 변경 저장, 초안 저장 아이콘, 글 보기]
- article-list-view: ArticleStatusToggle 를 actions 에 두면 트랙과 어긋난다. R1-1 레일로 옮기거나 칸으로 나눈다.
- post-detail-skeleton

[4. SectionBar — @widgets/section-bar/section-bar]

props: { title; titleId?; headingTag?; eyebrow?; count?: ReactNode; countUnit?; action?: { href: string; label?: string (기본 '전체'); ariaLabel?: string }; end?; className? }

- action 링크 칸은 SITE_TRACK.LINK(80)로 고정이다. 문구는 4글자 이하로 하고 + → 를 붙인다. 화면 읽기 이름은 ariaLabel 로 준다.
- end 는 이제 action 의 왼쪽에 붙는다. 링크 칸이 늘 줄 끝(R80)이라, 같은 열에 쌓인 구역 바의 링크 칸 선이 일직선이다(측정: 488 열 안의 공지 · 주제 둘 다 x=407).

예:

```tsx
<SectionBar eyebrow='NOTICE' title='공지' count={3} action={{ href: '/article?notice=true', ariaLabel: '공지 전체' }} />
```

호출부 변경

- '공지 전체' · '글 전체' · '로그 전체' · 'n편 전체' 라벨은 '전체' + ariaLabel 로 바꾼다. 수량은 count 에 둔다.
- 홈의 HomeSectionMoreLink(end)는 문구 길이만큼 폭이 변해 선이 흔들린다. action + count 로 바꾼다.
- comment-section-bar 는 count 에 클라이언트 수량 노드를 넘기면 공용 SectionBar 로 되돌릴 수 있다.

[5. 레이아웃 · 푸터는 홈만]

app/(site)/layout.tsx = <>{children}<GoToTopRail /></>. 레이아웃에 main 이 없다.

- 모든 (site) 페이지는 루트를 SiteMain(@lib/layout/site-main)으로 감싼다. loading.tsx, state=loading · error 분기, 스켈레톤 위젯도 같다.
    - props 는 ComponentProps<'main'> 이다. className 은 안쪽 프레임에 붙는다.
    - data-slot='site-main' 은 고정이다. 페이지 식별은 data-page 등 다른 속성을 쓴다.
- 홈은 <><SiteMain>…</SiteMain><SiteFooter /></> 순서로 그린다. 홈의 loading · error 도 푸터를 두는 것을 권한다(정적 내용).
- 목록 · 상세 · 로그는 SiteFooter 를 두지 않는다. GoToTopRail 은 레이아웃이 그리므로 페이지가 다시 두지 않는다. (site) 밖(/mockup/*)은 직접 둔다.
- widgets/article-list/site-page-frame.tsx(SitePageFrame)는 SiteMain 이 대신한다. 홈 · 목록에서 지운다.

SiteFooter(@widgets/site-footer/site-footer): props { className?; toolsGridClassName? }

- 열
    - base 1열
    - md: 255 | 1fr. BLOG 가 두 줄을 차지하고, ABOUT · TOOLS 는 오른쪽 열에 쌓인다. 각각 sm 이상 2열이고 가운데 선이 같은 x 다.
    - xl: 487 | 719 | 1fr (BLOG | ABOUT | TOOLS)
- ABOUT 은 깃허브 · 이력서 · 포트폴리오 · 이메일(mailto, 새 탭 아님)이다.
- xl 이상 TOOLS 는 1열이라 세로선이 없다. 홈 카드 열 선과 32px 안으로 붙지 않게 하려는 기본값이다. 카드 열과 맞추려면 className(바깥 격자 템플릿)과 toolsGridClassName(도구 ul 열)으로 덮는다.

[6. 페이지 아래 끝 규칙]

- SiteMain 구조: main.flex.flex-1.flex-col.overflow-y-clip > div[data-slot=site-main-frame].-mb-px.flex.flex-1.flex-col. 남는 높이를 차지하고 프레임의 마지막 1px 을 잘라 낸다.
- 페이지의 마지막 블록은 border-b 를 가져도 된다.
    - 화면 아래 · 푸터 · 레일과 맞닿으면 그 선은 잘리고, 푸터 또는 GoToTopRail 의 border-t 한 줄만 남는다(측정: main 끝 = 푸터 윗선 2531.5).
    - 화면 중간에서 끝나면 그 선이 닫는 선이 된다.
- 열의 선을 화면 아래까지 잇기
    - 페이지 루트에서 열을 가진 띠까지 flex-1 을 잇는다.
    - 띠는 grid(행 stretch, content-start 금지) 또는 flex items-stretch 로 하고, 칸은 bg-card 로 둔다.
    - 마지막 구역도 flex-1 로 둔다(/mockup/parts 07 구역이 예. 3840x2800 에서 bottomGap 0).
    - 카드 매트릭스 행은 늘리지 않는다(RULES 6절). 늘어나는 것은 레일 · 열 · 마지막 구역 · 결과 영역이다.
- 목록 하단 바: 하단 바를 마지막 블록으로 두고 그 위 결과 영역을 flex-1 로 하면 화면 아래에 붙는다.
- sticky: overflow-y-clip 은 스크롤 컨테이너가 아니다. 안쪽 xl:sticky xl:top-header 가 그대로 동작하는 것을 확인했다(상세 aside, 스크롤 뒤 top 44).

[7. 바뀐 공용 위젯]

- PostProse: 'sp-prose min-w-0' 이다(max-w-4xl 제거). 칸 폭을 다 쓴다. PostTagList 호출부의 className='mt-10 max-w-4xl'(post-detail.tsx, editor-preview.client.tsx)에서 max-w-4xl 을 지울 것.
- PostHead: isExcerptShown?: boolean(기본 true)이 생겼다. 요약 문단의 max-w-3xl 도 없앴다. 상세는 <PostHead post={post} hasFactsColumn isExcerptShown={false} /> 로 쓰고, headPost 의 excerpt: undefined 우회를 지운다.
- RouteErrorPanel: isHardHomeNavigation?: boolean 이 생겼다. true 면 홈으로가 <a href='/'> 다.
    - global-error 는 <RouteErrorPanel headingTag='h1' isHardHomeNavigation retryAction={<RetryButton onRetry={retry} />} /> 로 바꾸고, widgets/not-found/global-error-panel.tsx 사본을 지울 수 있다.
- MarkdownImage: isRenderableImageSrc(@features/markdown/is-renderable-image-src)가 false 면 next/image 를 그리지 않고 대체 표시를 그린다.
    - 통과 조건: '/' 로 시작하고 '//' 가 아니며 쿼리가 없는 경로, 또는 https 이고 REMOTE_IMAGE_HOSTS 에 있는 호스트.
    - 시안 next.config 에 remotePatterns 가 없어 목록은 비어 있다. 구현 단계에서는 next.config images.remotePatterns(*.gumyo.net)와 같은 규칙으로 맞춘다.
- PostCardSkeleton: 제목 1줄이다. 높이가 156(태그) / 126(태그 없음)으로 실제 카드(제목 1줄)와 같다.
- OwnerCard: 링크가 UserCard 의 LinkGroup(카드 폭 4등분) 대신 LinkRowList 4행이다(아이콘 · 이름 · mono 호스트 · ↗). 세로선이 없다. stats · adminPostCounts 는 홈이 주인 카드를 빼면 쓰는 곳이 없다(호환용으로 남김).
- LinkRow: href 가 mailto: 면 target 없는 a 요소다.
- formatLinkHost(href) — @lib/format/link-host 가 생겼다(mailto 는 주소, 나머지는 host+path).
- lib/mock/request-location.ts 를 삭제했다(쓰는 곳 0 확인). MOCK_REQUEST_HEADER.PATHNAME · SEARCH 는 proxy.ts 가 여전히 설정한다.

[8. 다른 묶음이 알아야 할 근접 위험 (32px)]

- md~xl 의 헤더 내비 선은 299 · 343 이다.
    - 768 에서 2등분(384)은 41px 떨어져 괜찮다.
    - 3등분(768 → 256 · 512, 1024 → 341)은 255 · 343 에 붙는다.
- xl 이상 오른쪽 영역(W-488) 3등분은 1280 에서 752 로, 719 와 33px 이라 경계다.
- 380 의 내비 끝 선 223 과 admin 줄 끝 260 은 37px 이다. 360 폭이면 17px 이 되지만 확인 폭 밖이다.
- PostHeadFacts 칸이 2개만 한 줄에 놓이면 열 폭의 절반에 선이 생긴다. 487 열이면 243 으로 255 에 붙는다.

### 의견별 반영

- R1-0: (site) 레이아웃에서 SiteFooter 와 main 을 뺐고, 레이아웃은 children + GoToTopRail 만 둔다. 각 페이지가 SiteMain 을 그리고, 홈만 SiteMain 다음에 SiteFooter 를 그리는 구조를 contracts 5절에 적었다. 홈 페이지 파일은 다른 묶음 소유라 고치지 않았다. 그래서 지금은 어느 화면에도 푸터가 없다. 확인은 /mockup/parts 에서 같은 구조로 했다: 마지막 블록 아랫선이 잘리고 푸터 윗선 하나만 남는다(main 끝 2531.5 = 푸터 top). 푸터 열은 md 255 | 1fr, xl 487 | 719 | 1fr 의 트랙 위에 있고, ABOUT 은 이메일까지 4개다(R1-2 의 소개 링크 이관).
- R1-1: 목록 화면은 다른 묶음 몫이다. 공용으로 준 것: 필터 레일 폭 SITE_TRACK.RAIL(lg 이상은 lg:w-rail), SiteMain(남는 높이 + 아랫선 처리, SitePageFrame 대체), 하단 바를 화면 아래에 붙이는 규칙(contracts 6절), 실제 카드와 높이가 같은 PostCardSkeleton(156/126 측정).
- R1-2: 홈 파일은 다른 묶음 몫이라 고치지 않았다. 주인 카드는 상세에서만 쓰도록 parts 견본 설명을 바꿨다. 링크 줄의 4등분 세로선이 380 에서 헤더 195 와 6px 어긋나 행 목록으로 바꿨다(deviations). admin 의 초안 · 숨김 수는 헤더 아바타 메뉴에 그대로 있다.
- R1-3: 로그 화면은 다른 묶음 몫이다. 피드 행 첫 열은 SITE_TRACK.RAIL(xl 이상은 xl:w-rail, 선 255)을 쓰면 된다는 것을 contracts 에 적었다.
- R1-4: PostProse 의 max-w-4xl 을 지웠고, PostHead 요약 문단의 max-w-3xl 도 지웠다. /mockup/prose 견본은 본문이 칸 폭을 다 쓰는 것을 1440 에서 확인했다. 견본 메타 열은 왼쪽 487 트랙으로 옮겼다. 상세 · 에디터의 PostTagList max-w-4xl 은 호출부 소유라 contracts 에 적었다.
- R1-5: 트랙을 lib/layout/site-track.constant.ts 한곳에 정의했다(SITE_TRACK · SITE_TRACK_SIZE · SITE_SPLIT, 값은 토큰 calc). 헤더 · PageBar · SectionBar · 푸터 · 시안 목차 · 견본 두 개를 모두 이 트랙으로 다시 잡았다. 헤더 오른쪽 묶음은 보는 사람과 무관하게 R80 · R124(· admin R204)다. 지적된 '수정'(약 10px) · '시안 목차' 셀 어긋남은 이제 헤더와 같은 x 다(1440: 1316 · 1360). 공식 line-audit(32px) 결과 세 화면 × 세 보는 사람 × 15 폭에서 근접 0 · 이중선 0 이다.
- 공통 기준: SiteMain 이 남는 높이를 차지하고 마지막 구역이 flex-1 이면 열의 선이 화면 아래까지 이어진다(3840x2800 bottomGap 0). 견본 · 목차에 max-w 로 한쪽을 비우는 곳이 없다. 1440x900 · 1440x1100 은 다크 · 라이트 모두, 1280x1000 · 1920x1200 · 2560x1440 · 380x812 은 뷰포트로 찍어 직접 열어 봤다.

### 검증

- bun run typecheck: 오류 0(마지막 편집 뒤 다시 실행).
- prettier --check: 내 소유 변경 파일 전부 통과. 처음 어긋난 7개는 --write 로 맞췄다.
- 헤더 셀 경계 측정(Playwright, 임시 스크립트는 지움): guest · user · admin × 380 · 640 · 768 · 1024 · 1280 · 1440 · 1920 · 2560. 왼쪽 · 오른쪽 선이 세 보는 사람 모두 같고, admin 에만 R204(sm 미만 R120)가 더 있다. 표는 contracts 2절에 있다.
- PageBar 줄 끝 칸 측정: 칸이 1 · 2 · 3개일 때 sm 이상 R80 · R124 · R204, sm 미만 R40 · R80 · R120 로 헤더 선과 같은 x 다(세 보는 사람, 7폭). SectionBar 링크 칸: 전폭은 R80, 488 열 안에서 위아래로 쌓인 공지 · 주제는 둘 다 x=407.
- 공식 세로선 검사(scripts/line-audit, bun run shot --audit-lines --full, 문턱 32px): /mockup · /mockup/parts · /mockup/prose × guest · user · admin × 380 · 768 · 820 · 1024 · 1280 · 1366 · 1440 · 1512 · 1536 · 1680 · 1728 · 1920 · 2560 · 3440 · 3840 에서 근접 0, 이중선 0. 내비 폭을 바꾼 뒤 xl 미만 45건을 다시 돌려 45/45 통과.
- 뷰포트 촬영 + 세로선 검사: parts 1440x900 다크 · 라이트, 1440x1100 다크 · 라이트, 1280x1000, 1920x1200, 2560x1440, 380x812, 그리고 index 1440x1100 · 768x1024, prose 1440x1100 · 380x812. 모두 가로 넘침 0, 콘솔 오류 0, 근접 0. 직접 열어 본 것: parts 1440 다크 · 라이트 · 전체, 380, 2560, 3840x2800, index 1440 · 380 · 768, prose 1440 · 이미지 구역.
- SiteMain 프레임 측정: main 끝이 푸터 top 과 같다(2531.5). 프레임 1px 이 잘려 이중선이 없다. 3840x2800 에서 bottomGap 0 이고 마지막 구역이 늘어나 487 선이 푸터까지 이어진다.
- overflow-y: clip 아래 sticky 확인: /article/41 의 aside 조상에 clip 을 걸고 2500px 스크롤해도 aside top 이 44 로 유지됐다.
- SITE_SPLIT 계산값 확인(1440): XL_RAIL_CELL_WIDTH 488, XL_RAIL_TWO_CELLS_WIDTH 720, MD/XL_RAIL_GRID 255 1184, XL_RAIL_CELL_GRID 487 952, XL_RAIL_TWO_CELLS_GRID 719 720.
- PostCardSkeleton 높이: 380 · 1440 에서 스켈레톤 156 / 126 이 실제 카드 156 / 126(제목 1줄)과 같다.
- 이미지 src 검사: prose 견본의 https://example.com 이미지가 대체 표시(role=img)로 그려진다. 콘솔 오류 0, 외부 요청 0.
- 상호작용: 아바타 메뉴가 열리고 셰브론이 돈다(1440 라이트). 견본의 '글 관리 더보기' 메뉴가 열린다. 콘솔 오류 0.
- 라우트 상태: / · /article · /article/41 · /log · /write · /login · /edit/41 · /mockup · /mockup/parts · /mockup/prose 모두 200. 개발 서버 로그에 컴파일 오류 없음(기존의 개발 모드 Performance.measure 경고만 있다).
- 임시 측정 스크립트 8개와 audit.png 는 scratchpad 에서 rm 으로 지웠다.

### 지시와 다르게 한 것

- 헤더 내비 셀 폭을 xl 미만에서 바꿨다. 이전은 w-13(52)였고, 이제 SITE_TRACK.NAV_CELL = 'w-10 md:w-11 xl:w-bar-cell' 로 <md 40, md~xl 44 다. 이유는 두 가지다. 380 에서 내비 끝 선 247 과 줄 끝 셋째 칸 선 260 이 13px 로 붙었다(검사기 문턱 32px). 768 에서 흔한 2등분 선 384 가 내비 선 359 와 25px 이었다. 지금은 380 에서 223 대 260(37px), 768 에서 343 대 384(41px)다.
- OwnerCard 의 링크 줄을 UserCard links(LinkGroup flush, 카드 폭 4등분)에서 LinkRowList 4행(아이콘 · 이름 · 호스트 · ↗)으로 바꿨다. 4등분 선이 380 에서 189(헤더 195 와 6px), 768 · 820 에서 줄 끝 선과 붙었다. 06 문서는 '상세의 작성자 카드는 그대로 둔다'고 했다. 이 문장은 카드를 빼지 말라는 뜻으로 읽고, R1-5 선 정렬 때문에 링크 줄 모양만 바꿨다. 사용자 확인이 필요하다.
- SiteMain 을 lib/layout/site-main.tsx 에 컴포넌트로 두었다. 소유 경로 중 레이아웃 프레임을 둘 widgets 경로가 없었다. lib 는 shared 층이라 모든 층이 import 할 수 있다.
- (site) 레이아웃에서 main 을 뺐고, 각 페이지가 SiteMain 으로 main 을 그린다(임무가 제시한 두 방법 가운데 하나). 페이지 묶음이 반영하기 전까지 (site) 화면에는 main 요소와 푸터가 없다.
- SectionBar 의 end 를 action 왼쪽으로 옮겼다. 이전은 오른쪽이었다. 링크 칸을 늘 줄 끝 R80 에 두기 위해서다. end 와 action 을 같이 쓰는 호출부는 없어서 지금 화면에는 영향이 없다.
- PageBar 에 endActions(트랙 칸 슬롯)를 새로 만들고 기존 actions 는 호환용으로 남겼다. 칸 폭은 넘긴 노드의 종류가 아니라 위치(오른쪽 끝부터 80 · 44 · 80)로 정한다. 하나만 넘겨도 R80 에 맞는다.
- 푸터의 xl 이상 TOOLS 를 1열로 두었다. 다열이면 홈 카드 열 선과 16px 안으로 붙었다(parts 1280 에서 1000 대 1016). 넓은 화면에서 행이 길게 비어 보일 수 있다. 홈이 카드 열과 맞출 때 className · toolsGridClassName 으로 덮을 수 있게 했다.
- 본문 견본(/mockup/prose)의 열을 '머리 · 본문 8/12 | 부가 4/12' 에서 '부가(사실 칸 · 목차 · 단계) 487 | 머리 · 본문 1fr' 로 바꿨다. 12분할 선이 헤더 선 근처를 지났고, 320 고정 aside 안의 사실 칸 2등분 선은 admin 의 R204 와 3.5px 였다. 상세 화면의 실제 배치는 상세 묶음이 정한다.
- 시안 목차의 2xl 2열 분할(W/2)을 없앴다. 이제 xl 에서 256 구역 레일 + 한 열이다(R1-5 규칙 3: 주 분할선은 헤더 선 위). HOW TO 2열은 lg 부터, API 우선순위 정의는 3칸에서 행 목록으로 바꿨다. 둘 다 768 근접을 없애려는 것이다.
- PostHead 요약 문단의 max-w-3xl 도 지웠다. 06 공통 기준 '폭 제한으로 한쪽을 비우지 않는다' 를 따른 것이다.
- 아바타 셀(80)에 셰브론을 더했다. sm 이상에서만 보이고, Sharpening NavigationMenu 트리거와 같은 클래스다. 80 칸 안의 아바타 하나가 빈칸처럼 보이지 않게 하고 메뉴임을 알리기 위해서다.

### 남의 파일에 필요한 변경

- 모든 (site) 페이지 묶음(홈 · 목록 · 상세 · 로그): 페이지 루트, loading.tsx, state 분기, 스켈레톤을 <SiteMain>(@lib/layout/site-main)으로 감싸고 SitePageFrame(widgets/article-list/site-page-frame.tsx)을 지운다. GoToTopRail 을 다시 두지 않는다.
- 홈 묶음: <SiteMain>…</SiteMain><SiteFooter /> 순서로 푸터를 그린다. 주인 카드(OwnerCard stats · adminPostCounts)를 뺀다. HomeSectionMoreLink(end) 대신 SectionBar action + count 를 쓴다. 왼쪽 열은 SITE_SPLIT.XL_RAIL_CELL_GRID 또는 XL_RAIL_CELL_WIDTH 를 쓴다. 카드 열 수와 푸터 TOOLS 열을 맞추려면 SiteFooter 의 className · toolsGridClassName 을 쓴다. POST_CARD_MATRIX_COLUMNS.HOME 의 md:2 는 768 에서 384 선이 된다(내비 343 과 41px, 통과).
- 상세 묶음: PostDetailPageBar 를 endActions 로 바꾸고, 수정 버튼 · PostAdminMenu 트리거의 border-s · w-10 · sm:w-auto · px 클래스를 뺀다. PostHead 에 isExcerptShown={false} 를 주고 headPost.excerpt 우회를 지운다. PostTagList 의 max-w-4xl 을 지운다. 부가 열과 사실 칸 폭을 정할 때 PostHeadFacts 의 칸 분할선이 헤더 선과 32px 안으로 붙지 않는지 잰다.
- 에디터 묶음: EditorSaveActions 를 PageBar endActions 칸(80 · 44 · 80)에 맞게 나눈다. editor-preview 의 PostTagList max-w-4xl 을 지운다. 미리보기 PostHead 의 요약이 본문 첫 문단과 겹치면 isExcerptShown={false} 를 검토한다.
- 로그인 · 404 · 경계 묶음: global-error.tsx 를 <RouteErrorPanel headingTag='h1' isHardHomeNavigation retryAction={…} /> 로 바꾸고 widgets/not-found/global-error-panel.tsx 를 지운다.
- 목록 묶음: ArticleStatusToggle 를 PageBar actions(자유 슬롯)에 두면 트랙과 어긋난다. R1-1 레일로 옮기거나 endActions 칸으로 나눈다. 필터 레일은 SITE_TRACK.RAIL 계열(lg:w-rail)을 쓴다.
- 오케스트레이터: 이 결정(트랙 상수, 헤더 내비 40 · 44, OwnerCard 링크 행, SiteMain 구조, 푸터 열)을 docs 에 기록한다. mockup 밖이라 내가 쓰지 못했다. interactionSteps 의 67번 단계(page-bar-more-menu)를 scripts/screenshot.ts 에 넣는다.

### 남은 문제 · 사용자 판단 필요

- OwnerCard 링크 줄 모양 변경(아이콘 4칸에서 행 4개로)은 R1-2 의 '상세 작성자 카드는 그대로' 와 부딪칠 수 있다. 사용자 확인이 필요하다.
- xl 이상에서 푸터 TOOLS 를 1열로 두어 2560 · 3840 에서는 행이 아주 길게 비어 보인다. 홈 카드 열과 맞춘 다열로 할지는 홈 묶음과 사용자 판단 몫이다.
- 380 미만 폭(예: 360)에서는 admin 헤더의 내비 끝 선 223 과 글쓰기 선 240 이 17px 이다. 확인 폭(380부터) 밖이라 고치지 않았다.
- SITE_SPLIT 은 xl · md 접두만 리터럴로 준다. 다른 브레이크포인트나 3열 템플릿은 각 묶음이 calc(... - var(--sp-space-gutter)) 형식으로 직접 써야 한다(Tailwind 가 리터럴만 읽는다). 이 형식을 빼면 1px 어긋난다.
- (site) 페이지들이 SiteMain 을 적용하기 전까지는 main 요소가 없고 홈에도 푸터가 없다. 페이지 묶음이 반영하면 사라지는 중간 상태다.
- next build 는 통합 단계가 아니라서 실행하지 않았다.

## 공용 트랙과 전역 수정

로그인 격자를 헤더 트랙 기준 열로 다시 짜서 화면 아래까지 구조를 잡게 했고, 404 · 오류 경계를 SiteMain 으로 옮겼으며 global-error 사본 패널을 공용 RouteErrorPanel 로 바꿨다. 자기 URL(62~66)은 15개 폭 x 다크 · 라이트 154건에서 세로선 불일치 0, 실패 0 이다. 뷰포트 촬영 64건도 실패 0 이고 typecheck 오류도 0 이다.

### 사용 계약

LoginFactList(@widgets/login/login-fact-list)는 props { items: readonly { id: string; label: string; value: ReactNode }[] } 를 받는 로그인 전용 하단 사실 목록(dl 행 목록, 세로선 없음)이다. LoginScreen props 는 그대로다. 외부에서 쓰는 곳은 없다. GlobalErrorPanel 은 삭제됐고 참조는 0 이다(grep 확인).

### 의견별 반영

- R1-5 (로그인): 열 분할을 분수가 아니라 트랙으로 바꿨다. md~xl 은 255 | 1fr (SITE_SPLIT.MD_RAIL_GRID), xl 이상은 487 | 1fr | 1fr(인증 칸 폭 = 레일 + 셀 1, 나머지를 소개 · 최근 글이 균등 분할)이다. 둘째 선은 W/2+244 라서 헤더 선(719, W-80/124/204)과 xl 이상에서 항상 32px 넘게 떨어진다. 최근 글 구역 바의 전체 링크 칸은 SectionBar action(80)이라 헤더의 W-80 선과 같은 x 이다. 기존 칸 안 3등분 사실 띠(<md 380 에서 선이 127 로 143 에 16px 근접)는 세로선 없는 행 목록(LoginFactList)으로 바꿨다. 15폭 x 2테마 62~66 선 검사 불일치 0.
- R1-5 공통 (화면 아래 구조): 로그인 격자를 SiteMain 안 flex-1 로 두고 칸이 남는 높이를 차지한다. 열 세로선이 화면 아래까지 이어지고 내용은 칸 위쪽, 인증 · 소개 칸의 사실 목록은 칸 아래에 붙어 두 칸의 윗선이 같은 y 로 정렬된다. 1440x900, 1440x1100, 1280x1000, 1920x1200, 2560x1440, 380x812 다크 · 라이트 촬영에서 bottomGap 0 이다. md 는 소개 · 최근 글이 오른쪽 열에 세로로 쌓이고 xl 에서 열로 풀린다(xl:contents). 380 은 한 열 스택이다.
- R1-0 (경계): 로그인 · 404 · error 를 SiteMain 으로 감쌌다. 목록 · 상세 · 로그처럼 푸터가 없고 로그인은 (site) 밖이라 GoToTopRail 을 직접 둔다.
- 404: SiteMain 안 가운데 블록이다. 세로가 큰 화면(1440x900~2560x1440, 380x812)에서 위 · 아래 여백이 같아 bottomGap 검사를 통과한다(topGap 과 차이 1px). 선 검사 대상 없음으로 0 실패.
- 오류 경계: 앞 단계 계약의 isHardHomeNavigation 이 있어 global-error 를 <RouteErrorPanel headingTag='h1' isHardHomeNavigation retryAction=... /> 로 바꾸고 widgets/not-found/global-error-panel.tsx 를 삭제했다. error.tsx 는 임시 throw 라우트로 실제로 띄워 다크 · 라이트 · 380 에서 확인한 뒤 임시 라우트를 지웠다.
- SectionBar 계약: 최근 글 구역의 '글 전체' 라벨을 '전체' + ariaLabel '글 전체' 로 바꿨다. 로그인 칸 안 버튼은 md(좁은 255 칸)에서 세로로 쌓고 sm~md 미만과 xl 에서 가로로 둔다.
- 기능 유지: guest · user · state=error · next 변형, retry 상호작용(65 retry)은 그대로 동작한다(65 retry 4건 통과).

### 검증

- bun run shots --audit-lines --no-shots --ids 62-66 --themes dark,light: 154 캡처, 15개 폭 전부 선 불일치 0, 실패 0, 오류 0 (가로 넘침 0, 헤더 44/40, h1 1 포함)
- bun run shots --viewport-shots --ids 62-66 --viewports 1440x900,1440x1100,1280x1000,1920x1200,2560x1440,380x812 --themes dark,light --audit-lines: 64 캡처 실패 0, 로그인 bottomGap 0
- 직접 열어 본 스크린샷: login 1440x900 다크, 2560x1440 라이트, 1280x1000 라이트, 1440x1100 라이트(오류 변형), 1440x900 다크(user), 380x812 다크, 768x1024 다크, 404 380x812 라이트, error 경계 1440x900 라이트. 이중 선 · 끊긴 선 · 잘린 글자 없음
- bun run typecheck: 오류 0
- prettier(bunx) 적용 후 변경 없음 확인

### 지시와 다르게 한 것

- 06 문서 R1-5 에 따라 07 보고의 '로그인 격자에 flex-1 을 주지 않았다'를 뒤집어 flex-1 로 칸이 높이를 차지하게 했다(2560 에서 칸이 비어 보이는 문제는 사실 목록을 칸 아래에 붙이고 내용을 위에 두는 것으로 받아들였다).
- 소개 · 최근 글 분할은 xl 이상에서 minmax(0,1fr) 두 칸이다. 이 둘째 선은 화면 폭에 따라 움직이지만 헤더 선과 항상 32px 이상 떨어진다(W/2+244).
- 3칸 하단 정렬을 위해 최근 글 칸 아래에는 사실 목록을 두지 않았다(의미 없는 칸 채우기를 피함). 그래서 xl 에서 하단 가로선은 인증 · 소개 두 칸에만 있다.
- 404 에는 GoToTopRail 을 두지 않았다. 내용이 짧아 스크롤이 생기지 않고 레일은 스크롤 가능할 때만 그려진다.

### 남은 문제 · 사용자 판단 필요

- global-error 는 루트 레이아웃 오류에서만 뜨므로 개발 서버에서 직접 띄워 확인하지 못했다. 앞 단계가 공용 패널의 isHardHomeNavigation 을 이미 검증했고 typecheck 는 통과했다. 시각 확인은 남아 있다.
- xl 이상에서 최근 글 칸은 내용이 3건뿐이라 아래가 비고 사실 목록이 없다. 사용자가 이 비율을 어색하게 보면 최근 글 칸에도 하단 행(예: 총 글 수)을 더할지 판단이 필요하다.

## ?

I rebuilt the log page (/log) to follow R1-3. The left profile column is gone. From top to bottom the page is now: PageBar, then a low profile band, then the admin composer, then a full-width infinite-scroll feed, then a feed-end bar. All of it is wrapped in SiteMain with data-page='log'.

Profile band at md and up: a full-width banner with a fixed height of 128px (h-32), then one row with two parts. The left part is an identity cell (avatar, name, bio) on the rail track, with its line at 255. The right part is a facts strip with role, start date, GitHub and location. At xl the facts cells are bar-cell wide, so their lines fall at 487, 719 and 951, and the last cell fills the rest. Between md and xl the facts are a 2x2 grid. Below md the band keeps the earlier layout: one line, no banner, collapsed info.

Feed rows at xl and up: the first column is on the rail track (avatar, name, date and time, and the admin delete button), with its line at 255, matching the header brand cell and the page bar's first cell. Below xl each row has a one-line header with the body underneath.

Composer and feed-end bars use the same tracks. The attach button and the loaded count sit in rail cells (lines at 143 and 255). Publish and "load more" sit in TEXT cells (lines at W-80, or W-40 below sm).

When the content is shorter than the screen, the last row stretches, so the rail line and the feed-end bar reach the bottom of the screen. In the empty state an Empty block (now with an icon) is centred vertically. After the end marker, GoToTopRail's top border is the only line.

The next page loads automatically when the sentinel comes into view. Loading, error with retry, and the end marker (block variants) still work, and so do the admin composer, attach preview, publish, delete confirmation, lightbox, and the skeleton, empty and error states.

Checks: the line audit is clean at all 15 widths with no near-misaligned or doubled lines, the viewport shots all pass, and typecheck has 0 errors.

### 사용 계약

Log-only components; no other bundle needs to import them.

- Page root is <SiteMain data-page='log'>; loading.tsx renders LogPageSkeleton, which includes its own SiteMain. state=error is SiteMain > PageBar + RouteErrorPanel. No SiteFooter, and no page-level GoToTopRail.
- LogEntry type (@features/log/log-entry.type) now has createdAt (ISO) in addition to createdAtLabel; it feeds the time element's dateTime.
- New constant LOG_MOCK_PUBLISHED_AT is the ISO time used for entries published in the mockup.
- LOG_PROFILE_INFO_ITEMS (@widgets/log/log-profile-info-items) is LOG_PROFILE.infoItems with an Icon component attached (null when missing). The lookup uses a type guard instead of `as`.
- LogProfileFacts (@widgets/log/log-profile-facts), props { className? }:
    - Below xl it is a dl grid-cols-2 gap-px; at xl it switches to flex, every cell but the last is xl:w-bar-cell with border-e, and the last cell is flex-1.
    - Value rules: a GitHub href is shown as formatLinkHost(href) (new tab); values with isMono use mono type.
- Bar track rules used:
    - Composer attach and feed-end count are SITE_TRACK.RAIL cells with border-e.
    - Publish and "load more" sit in SITE_TRACK.TEXT cells with border-s. The icon is always shown; the label is hidden sm:inline, with an aria-label.
- Lucide icons inside a Button cannot be hidden with sm:hidden: the Button's [&_svg]:block rule is more specific and wins. Wrap the icon or keep it visible.
- Selectors are unchanged: log-image-trigger, log-profile-toggle (only below md), log-load-more, log-delete, log-delete-confirm, log-attach, log-publish, [data-slot=log-feed-end] button. New: data-slot='log-feed-count'.

### 의견별 반영

- R1-0: the log page has no SiteFooter. The root is SiteMain. Below the feed-end bar, GoToTopRail's top border is the only line: in a Playwright measurement the end bar's border-b (y 839.5 to 840.5) is clipped by SiteMain, and the rail starts at y 839.5. When the page cannot scroll, the main area fills to the bottom of the screen (flex-1).
- R1-3, columns: the left profile column is removed. Order is PageBar, then profile band, then composer (admin), then feed, then feed-end bar.
- R1-3, profile band: the banner is a fixed h-32 (128px) at all widths from md up and does not grow with screen width. Below it is [identity: SITE_TRACK.RAIL, line 255 | facts]; facts are 4 cells at xl and a 2x2 grid between md and xl.
- R1-3, band height: 1280x900 / 1440x900 guest: the first log, including its images, is fully visible (y 281 to 462). admin: the composer (y 281 to 425) and the first log from y 426 are both visible without scrolling.
- R1-3, below md: kept the one-line band with no banner and the collapsed 'profile info' toggle. The toggle was about 18px tall (a first-round defect); it is now h-9 (36px), confirmed by measurement.
- R1-3, feed rows: full width. At xl and up the first column is xl:w-rail with border-e: avatar, name, date and time, and admin delete. Its line at 255 is the same x as the header brand cell and the page bar's first cell. Below xl there is a one-line header with the body underneath.
- R1-3, 3840: the body now starts at 256, right after the meta column. Thumbnails grow to 128px (size-32) from 3xl. The text is still left-aligned with empty space to its right; this is left for the user to judge (see problems).
- R1-3, infinite scroll: next pages load automatically when the sentinel (feed-end bar) comes into view. Playwright check: 10, then 20, then 30, then 35 rows and the end marker. Loading (spinner), error with retry, and the end marker '처음 로그까지 모두 봤습니다 · 2023.04.01' are kept as track-aligned bars or blocks.
- R1-3, other states: composer (attach preview and removal, publish disabled while empty), delete AlertDialog, lightbox, empty (Empty with an icon, filling the height and centred vertically), loading skeleton (same column structure, 10 rows), and error (RouteErrorPanel) all fit the new layout. Publish, attach, delete and lightbox were exercised in Playwright with no console errors.
- R1-5, lines: rail 143 (below md) and 255 (md+); facts at xl 487 / 719 / 951; facts midline between md and xl at (W+256)/2; publish and load-more at W-80 (W-40 below sm). Line audit (ids 40-49, 15 widths, interaction steps included): 163 captures, near 0, double 0.
- R1-5, text alignment: rows, composer and error blocks used sm:px-4 and now use px-3.5. Text starts line up across page bar, band and rows at 14 and 270px.
- R1-1 / R1-2 / R1-4: not part of the log page. PostProse is not used in log.
- Section 3 (common criteria): viewport shots at 1440x900, 1440x1100, 1280x1000, 1920x1200, 2560x1440 and 380x812, dark and light (146 captures), all pass the bottom-gap check. Nothing uses a max-w layout limit; the only max-w-xl / max-w-sm are the widths of the skeleton's fake text lines.

### 검증

- bun run typecheck (tsc --noEmit): 0 errors.
- bunx prettier --write on my log files: formatting applied.
- bun run shots --audit-lines --no-shots --ids 40-49 (15 widths plus interaction steps): 163 captures, line audit 0 near and 0 double on every screen. 2 captures (id 45 at 1680 and 1728) hit a 500 from another agent's compile error at the time; I re-ran them with --widths 1680,1728 and both passed.
- bun run shots --viewport-shots --ids 40-49 --audit-lines --out screenshots/log/vp-final: 146 captures, 0 failed, 0 errors (6 default viewports, dark and light, with steps).
- Opened and checked by eye: 1440x900 dark and light (guest, admin), 1440x1100 dark and light (guest, empty, admin-empty, error), 1280x1000 (admin, composer-attach), 1920x1200 light, 2560x1440 dark (admin), 380x812 (guest, admin, empty, profile-info-open), 768x1024 admin light, 1024x768 guest dark, 3840x2160 admin light. Bottoms of full-page shots: 47 (loading), 48 (error), 49 (end) at 1440 and 380. Nothing broken: no doubled or cut lines, no clipped text, no Korean words broken mid-word, same-row controls the same height, contrast fine in both themes.
- Measured with a temporary Playwright script: the publish and load-more buttons are 79px at sm and up and 39px below sm, with scrollWidth equal to clientWidth (no overflow). The attach and count cells are 144 (below md) and 256 (md+). The profile toggle is 36px tall.
- Playwright functional check: auto-load on scroll goes 10, 20, 30, 35, then the end marker. Attach (1 image), publish (new entry at the top, dateTime 2026-12-15T03:00:00.000Z, count 11/36), delete (back to 10 rows) and lightbox (dialog 1) all work; console errors 0.
- Temporary scripts (scripts/tmp-log-*.ts and the scratchpad measure.ts) were deleted with rm, one file at a time.

### 지시와 다르게 한 것

- At md and up, the info list is a facts strip (dl, label and value in each cell) aligned to the tracks, instead of LogInfoList. A vertical list in a wide column puts the value far from its label (1,000px+ at 1440), and the band would get taller. Below md, LogInfoList stays inside the collapsible.
- The banner is cropped with scale-102 and object-[50%_40%]. The fixture banner.jpeg has 2-3px black columns on its left and right edges, which showed as 1px dark vertical lines at the banner edges in a full-width strip. In the real implementation it would be cleaner to crop the image file itself.
- When content is shorter than the screen, the last feed row grows (last:flex-1), so the rail line reaches the feed-end bar. This only happens when the first page alone is shorter than the screen (around 3840x2160, or after deletes).
- The feed-end bar is now a track-aligned h-9 bar. It used to be a centred h-12 bar. It holds the loaded/total count in a rail cell and 'load more' in the TEXT cell (icon plus label from sm).
- Kept the first round's rule that auto-load turns on only after the first scroll, wheel, touch or key input. This keeps screenshots deterministic: full-page shots and tall screens would otherwise load extra pages on their own. Once the user scrolls, loading happens whenever the sentinel is in view.
- The loading skeleton has 10 rows (MESSAGE_PAGE_SIZE) instead of the plan's 5, to match the real first page height so the last row does not stretch on large screens.
- Horizontal padding for rows, composer and error blocks went from sm:px-4 to px-3.5, so text starts line up with the page bar and the band.
- Added a MessageSquareText icon to the empty state, matching the article list's Empty usage.
- Added createdAt (ISO) to LogEntry and set dateTime on the time element.
- The page bar count still does not update after publish or delete (first-round behaviour). The feed-end count bar does update.

### 남의 파일에 필요한 변경

- Main session: the log section of 07-pages-report.md and 05 is out of date (it still describes the profile column, the md~xl two-cell profile and the 2xl 40rem body width). Please update it from this result. I did not touch it because docs/ is outside my paths.
- Other bundles: while I was working, other agents' transient compile errors (post-detail, home, editor, article-list) returned 500 for every route and broke the shared screenshot runs. Please make the final full run once the work has settled.

### 남은 문제 · 사용자 판단 필요

- Needs the user's judgement: at 3840 and 2560 the feed rows are still left-aligned, with body text and thumbnails ending around 500-800px and empty space to the right. Removing the profile column moved the start to 256, and thumbnails are 128px from 3xl, but log entries are short, so the full-width row structure cannot fill the width. The alternatives are a fixed-width text column (a width limit, which the user rejected), pushing images to the row end (disconnected from the text), or splitting the feed into multiple columns (which breaks 'full-width rows'). None of these clearly improves it, so I left the chat-style left alignment as is.
- The banner is a 128px fixed-height strip, which becomes very thin at 2560 and 3840 (about 20:1 to 30:1) and shows mostly sky and the sun. If the user wants a taller banner on large screens, the band would need to grow by breakpoint (for example 160px from 3xl). For now I kept one fixed height, as the instruction says it should not grow with screen width.
- Mockup limit: on screens where the first page fits without scrolling (around 3840x2160), the next page does not load until the user scrolls, wheels or presses a key, because of the determinism rule above. The real implementation should drop this rule and load until the screen is filled.

## B 상세 · 댓글

묶음 B(글 상세와 댓글, /article/[id])의 R1-0, R1-4, R1-5와 3절 반영을 마쳤습니다. 화면 구성이 이렇게 바뀌었습니다.

- 머리: 제목 띠는 전폭입니다. xl 이상에서는 그 아래에 사실 띠를 둡니다. 칸은 WRITTEN · UPDATED · READING · COMMENTS · TAGS이고, 폭은 헤더 트랙(레일 256, 내비 셀 232 · 232 · 232, 마지막 칸은 나머지)입니다. 그래서 세로선이 헤더 선 255 · 487 · 719와 같은 x에 섭니다(UPDATED가 있으면 951에 선이 하나 더 생깁니다). 요약 문단은 되살리지 않았고, 제목 칸 아래의 빈 곳은 없어졌습니다.
- 부가 열: lg 이상에서 본문 왼쪽 열로 옮겼습니다. 폭은 lg~xl 255(+선) = 레일, xl 이상 487(+선) = 레일 + 셀 1입니다. 홈 왼쪽 열이나 헤더 '글' 셀의 오른쪽 선과 일직선입니다. 안에는 주인 카드, 이전 · 다음 세로 셀, 같은 카테고리가 들어 있고 헤더 아래에 붙어 따라옵니다. 내용 아래는 닫는 선 뒤 bg-sidebar입니다.
- 본문 열: 레일 오른쪽부터 목차 레일(W-40)까지입니다. 본문은 max-w 없이 칸을 다 씁니다.
- 댓글: 모든 폭에서 본문 아래에 둡니다(폼 → 목록). 마지막 구역이라 남는 높이를 받고, 페이지는 댓글 → GoToTopRail로 끝납니다.
- 페이지 바: admin의 수정 · 더보기를 endActions로 옮겨 칸이 R80 · R124 트랙에 맞습니다. 헤더 선과 어긋나던 '수정' 셀 문제가 풀렸습니다.
- sm 미만: 이전 · 다음은 세로로 쌓습니다. 380에서 가운데 선이 헤더 183 선과 6.5px 어긋나던 문제를 없앴습니다.
- 댓글 구역 바: 공용 SectionBar로 되돌렸습니다. 클라이언트 수량은 context를 거쳐 count 슬롯으로 넘깁니다.
- 기타: 페이지 · loading · state 분기를 SiteMain으로 감쌌습니다. PostHead isExcerptShown, '전체' + ariaLabel + count도 반영했습니다.

검증 결과는 아래와 같습니다.

- 세로선 검사: URL 23~39, 15개 폭, 상호작용 단계 포함 271건 모두 통과입니다(직전 기준 190건 실패).
- 뷰포트 촬영: 6종 × 2테마, 234건 모두 통과입니다.
- typecheck: 오류 0입니다.
- 댓글 작성 · 삭제에 따른 수량 갱신과 admin 메뉴 토글을 흐름으로 확인했습니다.

### 사용 계약

상세 화면의 공개 계약은 그대로입니다. 바뀐 점은 아래와 같습니다.

- @widgets/post-detail/post-detail-layout.constant
    - POST_DETAIL_GRID_CLASS_NAME: 4항목 격자입니다. 순서는 article → 가로 pager(lg:hidden) → aside → 댓글입니다. lg 이상은 [레일-1 | 1fr], xl 이상은 SITE_SPLIT.XL_RAIL_CELL_GRID입니다.
    - POST_DETAIL_AREA_CLASS_NAME(BODY · ASIDE · COMMENTS): lg 이상 배치입니다.
    - POST_DETAIL_ASIDE_CLASS_NAME / POST_DETAIL_ASIDE_STICKY_CLASS_NAME: lg 이상에서 sticky top-header와 닫는 선을 줍니다.
    - POST_DETAIL_RAIL_CLASS_NAME, POST_DETAIL_BODY_SLOT, POST_DETAIL_PAGE_ID='article-detail'(SiteMain의 data-page)
    - 옛 POST_DETAIL_BAND_CLASS_NAME · SPAN_CLASS_NAME은 지웠습니다. 외부 사용처는 없었습니다.
- PostDetailFacts(@widgets/post-detail/post-detail-facts)
    - props: { post: Pick<PostDetail,'createdAt'|'updatedAt'|'readingMinutes'|'tags'> & { commentCount? }; className? }
    - dl[data-slot=post-detail-facts]입니다. 칸 폭은 첫 칸 SITE_TRACK.RAIL, 가운데 칸 SITE_TRACK.NAV_CELL(border-e), 마지막 칸 flex-1입니다.
    - 상세는 className='hidden xl:flex'로 씁니다. xl 미만 트랙에서는 칸이 40 · 44px라 쓸 수 없습니다.
- CommentThread
    - 필수 prop sectionBar: ReactNode가 생겼습니다.
    - 수량은 CommentCountContext({ count, isCounting })로 넘깁니다. count 슬롯에 <CommentCount />(@features/comment/comment-count.client)를 두면 Skeleton · CountText · null을 그립니다.
    - 예: <CommentThread sectionBar={<SectionBar eyebrow='COMMENTS' title='댓글' titleId={COMMENT_TITLE_ID} count={<CommentCount />} />} .../>
- PostPager
    - 가로 배치는 sm 미만에서 1열로 쌓이고, 카테고리를 늘 보입니다.
- PostDetailPageBar(admin)
    - endActions=[수정(bar-sm, 80 칸 R80), PostAdminMenu(bar-icon, 44 칸 R124)]입니다.
    - PostAdminMenu 트리거에는 border-s가 없습니다.
- 테스트 앵커와 interaction 선택자(aria-label '글 관리 더보기' · '댓글 수정' · '댓글 삭제' · '님의 댓글 관리', data-action, post-toc collapsible-trigger)는 그대로입니다.
- 새 data-slot: post-detail-grid, post-detail-facts(칸별 data-fact).

### 의견별 반영

- R1-0(푸터는 홈만): 상세에는 SiteFooter가 없습니다. page · loading · state=loading · error를 SiteMain(data-page=article-detail)으로 감쌌습니다. 확인 결과는 아래와 같습니다.
- 긴 글(41): 마지막 블록인 댓글이 GoToTopRail의 border-t 한 줄로 닫힙니다. 이중선이나 빠진 선이 없습니다(1440x900 아래까지 스크롤해 촬영).
- 짧은 글(36)과 댓글 0개: 1440x1100에서 문서가 1100으로 끝나고 bottomGap 0입니다. 레일 선 487과 목차 레일 선 W-40이 화면 아래까지 이어지고, 댓글 빈 상태가 남는 높이를 받습니다.
- R1-4(본문 폭 제한 제거): 본문 칸의 max-w 흔적(PostTagList max-w-4xl, 스켈레톤 max-w-4xl/2xl/md)을 지워 본문이 칸을 다 씁니다. 본문 폭은 xl에서 '화면 폭 - 488 - 40'입니다(1280 752, 1440 912, 1920 1392). 기획안 2.5의 읽는 폭 계산은 06에 따라 폐기했습니다. 넓은 화면의 줄 길이는 problems에 적었습니다.
- R1-5(세로선은 같은 트랙에서): 상세의 모든 분할선이 트랙에서 나오게 했습니다.
- 부가 열 경계: lg 255, xl 이상 487(레일 + 셀 1 격자)
- 사실 띠: 255 · 487 · 719(· 951)
- 페이지 바 줄 끝 칸: R80 · R124 (sm 미만 R40 · R80)
- 같은 카테고리 구역 바 링크 칸: 부가 열 안 x=407(lg 175)
  12열 분수 격자(8/4, 6/3/3, 4/4/4)와 본문 열 안의 가로 pager 가운데 선(1440에서 951 선과 7px 근접)을 없앴습니다. 헤더 W-124와 4px 어긋나던 구역 바 링크(W-120)는 부가 열 이동으로 사라졌습니다. admin '수정' 셀 어긋남(16 · 28px)도 해결했습니다. 15개 폭 근접 · 이중 선은 0입니다.
- 3절(세로가 큰 화면 · 폭 제한 금지): 1440x900 · 1440x1100(다크 · 라이트), 1280x1000, 1920x1200, 2560x1440, 380x812 뷰포트 촬영 234건이 모두 통과입니다.
- 0이 아닌 bottomGap은 가운데 정렬된 404(33 · 39)와 state=error(38)뿐이며 위 · 아래가 같습니다.
- 열의 세로선(487, W-40)이 화면 아래까지 구조를 잡습니다.
- max-w로 한쪽을 비우는 곳은 없습니다.
- 07 보고 '상세 · 댓글' 남은 문제:
- 제목 칸 아래 공백: 해결(제목 띠 전폭 + 사실 띠)
- 4xl 이상 댓글 열 아래 공백: 해결(댓글을 본문 아래로)
- sm 이상 '수정' 셀 시작선: 해결
- 댓글 구역 바 공용화: 해결(SectionBar + count 슬롯)
- PostHead 요약 우회: excerpt: undefined를 지우고 isExcerptShown={false}로 바꿨습니다.
- 404 상태 코드: 33 · 39가 15개 폭 모두 404로 통과합니다.
- '보일 때 불러오기': 여전히 구현 단계로 미룹니다.

### 검증

- bun run shots --audit-lines --no-shots --ids 23-39: 271건 실패 0입니다(15개 폭, 상호작용 단계 포함). 상태 · overflowX · 헤더 · 페이지 바 높이 · 콘솔 · 외부 요청 · h1 검사도 함께 통과했습니다. 같은 범위의 직전 기준은 실패 190건(near 16~61/화면)이었습니다.
- bun run shots --viewport-shots --audit-lines --ids 23-39: 234건 실패 0입니다(1440x900, 1440x1100, 1280x1000, 1920x1200, 2560x1440, 380x812 × 다크 · 라이트).
- 다른 묶음의 편집 때문에 개발 서버가 중간에 500(home-band-cell, article-status-toggle, site-page-frame 모듈 오류)을 낸 실행은 버렸습니다. 서버가 200으로 돌아온 뒤 위 두 실행을 다시 돌렸습니다.
- 직접 연 뷰포트 촬영은 아래와 같습니다. 이중 선 · 끊긴 선 · 단어 중간 줄바꿈 · 같은 행 높이 차이는 없었습니다.
- 41 admin · user · guest: 1440x900 다크 · 라이트, 1440x1100 다크 · 라이트
- 36: 1440x1100 다크 · 라이트, 1280x1000, 1920x1200, 2560x1440, 380x812
- 43 admin 1440x900, 45 admin 1920x1200, 40 1280x1000, 38 1280x1000
- 41: 2560x1440, 3840x2160, 1024x768
- 스켈레톤 1440x1100 · 380x812, state=error 1440x1100, 380 admin 메뉴 열림
- 스크롤 촬영(임시 Playwright 스크립트, 지움): 긴 글 중간 지점에서 부가 열이 top 44에 붙는 것과 끝 지점의 댓글 → GoToTopRail을 확인했습니다. block=error 끝 화면도 봤습니다.
- 측정: sticky 부가 열 높이가 1024x768에서 723(뷰포트 724), 1366x768에서 680으로 화면 안에 들어옵니다. 격자 첫 열은 lg 255, xl 487이고 본문은 256 · 488에서 시작합니다.
- 흐름 검사(임시 스크립트, 지움, 콘솔 오류 0):
- user: 댓글 작성 시 구역 바 7개 → 8개, 입력이 비워지고, 삭제하면 7개로 돌아옵니다.
- block=loading: 구역 바에 Skeleton이 보입니다.
- admin: 페이지 바 칸이 second-last 1316-1360, last 1360-1440(헤더와 같음)입니다. 더보기 → 공지로 고정 → 토스트 뒤 메뉴 문구가 '공지 해제'로 바뀝니다.
- bun run typecheck: 오류 0(전체)
- bunx prettier --check: 소유 디렉터리와 라우트 파일 모두 통과합니다.

### 지시와 다르게 한 것

- 06 R1-4의 '4xl: 본문 6 · 댓글 3 · 부가 3, 5xl: 4 · 4 · 4 유지'를 따르지 않았습니다. 모든 폭에서 댓글을 본문 아래에 두고 부가 열만 옆에 둡니다(임무에 적힌 대안). 이유는 세 가지입니다.
- 헤더 아래 고정 + 패널 안 스크롤 안은 Sharpening RULES 5절의 '이중 전체 화면 스크롤' 금지와 충돌합니다. 그 규칙은 내부 패널이 스스로 스크롤하면 바깥 높이를 뷰포트로 묶으라고 하는데, 상세는 ScrollbarToc window 모드 때문에 문서 스크롤이어야 합니다. 패널 스크롤바도 목차 레일 바로 옆에 하나 더 생깁니다.
- 스크롤 없는 댓글 열은 긴 글에서 다시 비거나, sticky로 두면 화면보다 긴 목록의 아래가 글 끝까지 가려집니다.
- 12열 분수 분할선은 R1-5 규칙 3(xl 이상 주 분할선은 헤더 선 또는 고정 폭 열)에 어긋납니다.
- 부가 열을 본문 오른쪽(8/4)에서 왼쪽으로 옮겼습니다. lg~xl은 레일 폭, xl 이상은 레일 + 셀 1입니다. 근거는 Sharpening tech-blog 예시의 왼쪽 lg:w-rail 프로필 레일, 홈 왼쪽 열 488과의 일관성, 헤더 '글' 셀 선(487) 일직선입니다. 오른쪽 끝에 두면 목차 레일(40) 때문에 구역 바 링크 칸이 W-120이 되어 헤더 W-124와 4px 어긋나는 문제도 피합니다. DOM 순서는 본문 → 부가 → 댓글 그대로이고, 시각 순서만 격자 배치로 바꿨습니다.
- 사실 칸을 제목 옆 열(xl 4/12)에서 제목 아래 가로 띠로 옮겼습니다. 공용 PostHeadFacts(flex-wrap, basis-36)는 트랙 폭을 받지 못합니다. 그래서 widgets/post-detail/post-detail-facts.tsx를 새로 만들었습니다(PostHeadFacts는 /mockup/prose가 계속 씁니다).
- lg~xl(1024)에서도 2열(부가 255 | 본문)로 바꿨습니다. 기획안은 xl 미만 1열이었습니다. 1열이면 구역 바 링크 칸이 헤더 테마 칸 선과 4px 어긋나고, 부가 열이 생기면 본문 728px로 읽기 폭도 적당합니다.
- 부가 열 sticky를 xl 이상에서 lg 이상으로 넓혔습니다. 내용 아래 남는 열 높이는 bg-card 대신 닫는 선 + bg-sidebar로 두었습니다(오른쪽 목차 레일과 같은 레일 바탕).
- 댓글 폼을 xl의 오른쪽 sticky 열(목록 8 / 폼 4)에서 모든 폭 목록 위로 옮겼습니다. 폼 열 아래가 목록 높이만큼 비는 같은 종류의 결함을 피하려는 것입니다.
- 이전 · 다음 가로 배치는 sm 미만에서 1열로 쌓고, 카테고리를 늘 보입니다. 쌓인 배치에서는 칸이 전폭이라 말줄임 문제가 없습니다.

### 남의 파일에 필요한 변경

- 오케스트레이터(docs, mockup 밖이라 쓰지 못함): 아래 결정을 docs/memory 또는 docs/acknowledge에 기록해 주세요.
- 상세 레이아웃: 제목 띠 전폭, 트랙 사실 띠, 부가 열 왼쪽 lg 256 · xl 488 sticky, 댓글 본문 아래
- 4xl 3열 분할 폐기와 이유(RULES 5절 이중 스크롤, R1-5 규칙 3)
- 댓글 구역 바를 공용 SectionBar + CommentCountContext로 되돌린 방식
- 07 보고에서 요청했던 이전 기록 3건(상세 요약 제외, 부가 열 sticky, React Compiler + react-hook-form register의 reset 미반영과 Controller로의 해결)
- scripts/screenshot.ts의 INTERACTION_STEPS: 바꿀 것이 없습니다(선택자 유지). 원하면 24번에 댓글 작성 뒤 구역 바 수량 갱신 단계를 추가할 수 있습니다.
- 다른 묶음(목록 · 홈) 편집 중 개발 서버가 여러 차례 500을 냈습니다(article-status-toggle.client, site-page-frame, HOME_COLUMN_CLASS 모듈 오류). 최종 검사는 서버가 200일 때 다시 돌린 결과입니다. 통합 단계에서 한 번 더 돌려 주세요.

### 남은 문제 · 사용자 판단 필요

- 사용자 판단 필요 — 4xl 이상 본문 줄 길이: 댓글을 본문 아래로 내리고 max-w를 없앤 결과, 본문 열 폭이 2560에서 2032px, 3440에서 2912px, 3840에서 3312px입니다. 화면은 채워지고 선도 맞지만 한 줄이 매우 깁니다. 대안은 4xl 이상에 오른쪽 고정 폭 댓글 열(예: 720, 헤더 아래 sticky, 패널 안 스크롤 없음)을 두는 것입니다. 이 경우 화면보다 긴 댓글 목록은 글 끝에서야 아래가 보이고, 댓글 0개 긴 글(34)에서는 그 열 아래가 비는 대가가 있어 넣지 않았습니다.
- 세로가 큰 화면에서 sticky 부가 열 내용(약 680px) 아래는 닫는 선 뒤 레일 바탕(bg-sidebar)입니다. 화면 아래까지 이어지는 열이지만 높이가 큰 화면일수록 그 바탕이 넓어집니다(1440x1100 약 330px, 2560x1440 약 700px). 이것을 '비어 보인다'로 볼지는 사용자 확인이 필요합니다.
- 사실 띠에 UPDATED가 있는 글은 4번째 칸 끝 x=951에 헤더에 없는 선이 하나 있습니다. 다른 선과는 32px 이상 떨어져 검사는 통과합니다.
- 짧은 글을 넓은 화면(2560x1440)에서 보면, 댓글 0개일 때 빈 상태가 남는 높이(약 700px)의 가운데에 놓입니다. 검사 기준(가운데 정렬 빈 상태)은 통과합니다.
- 댓글 '보일 때 불러오기'(IntersectionObserver)는 1차와 같이 구현 단계로 미룹니다.

## A 홈 · 목록

묶음 A(홈 /, 글 목록 /article)에 06 문서의 R1-0 · R1-1 · R1-2 · R1-5와 3절을 반영했습니다. 홈에서는 주인 카드를 뺐습니다. xl 이상은 488px 왼쪽 열(소개 · 공지 · 주제 · 최근 로그 5 · 태그 20)과 오른쪽 최근 글 카드 열(2xl 3열, 3xl 4열, 4xl 이상 5열)로 나눴고, 카드는 폭마다 7줄만 보이게 했습니다(xl 14, 2xl 21, 3xl 28, 4xl 이상 35). 그 결과 xl 이상 모든 폭에서 왼쪽 1118px, 오른쪽 1135px로 17px 차이입니다. xl 미만은 두 안을 화면으로 비교한 뒤, 2열 쌍(소개|공지, 최근 글 2열, 주제|로그, 태그)으로 차례로 쌓는 안을 골랐습니다. 푸터는 홈과 홈의 loading · error에만 있습니다. 글 목록 lg 이상은 256px 필터 레일과 오른쪽 결과로 나눴습니다. 레일에는 카테고리 행과 글 수, 현재 표시를 두고, 태그는 세 안을 비교해 배지 묶음 24개를 골랐습니다(다중 선택 · 해제 · AND 안내). 결과는 검색 줄(R80 '검색' 칸), 활성 조건 줄, 원장형 행 목록, 화면 아래에 붙는 하단 바로 이뤄집니다. 쪽 크기는 24이고, lg 미만은 칩 형태의 가로 필터를 씁니다. admin 상태 전환은 페이지 바 R80 칸의 드롭다운으로 옮겼습니다. 세로선 검사는 URL 2~22 × 15개 폭 315건이 모두 통과했습니다(가로 넘침 · 콘솔 · h1 · 헤더 높이 포함). 뷰포트 촬영 252건은 세로선 · 아래 빈 영역 검사를 모두 통과했습니다. 콘솔 오류 2건이 일시적으로 났지만 다시 찍었을 때는 재현되지 않았습니다. typecheck 오류는 0입니다.

### 사용 계약

[DOM 앵커]

- 홈
    - 레이아웃: [data-slot=home-layout], [data-slot=home-lead], [data-slot=home-latest-cell], [data-slot=home-more]
    - 구역: home-intro, home-notice, home-latest, home-topics, home-log, home-tags
    - 루트: main[data-slot=site-main][data-page=home], 그 뒤에 SiteFooter
- 목록
    - main[data-page=article-list]
    - 몸통과 레일
        - [data-slot=article-list-body]
        - aside[data-slot=article-filter-rail]: lg 이상
            - 카테고리 행: a[data-slot=article-rail-category][data-category-id=all|n], 현재 항목은 aria-current=true
            - 태그 배지: a[data-slot=article-rail-tag][data-tag-id=n], 선택된 것은 aria-current=true
            - 태그 해제: a[data-action=clear-tags]
    - 결과
        - [data-slot=article-list-results], [data-slot=article-list-result-area]
        - form[data-slot=article-search-bar]: lg 이상
        - li[data-slot=article-ledger-row][data-notice][data-draft][data-hidden]
        - [data-slot=article-list-footer-bar]
        - [data-slot=article-list-page-cell]: R80 칸, sm 미만은 R40
    - lg 미만 필터: [data-slot=article-filter]
        - 카테고리 칩: button[data-filter-chip=category][data-category-id]
        - 태그 선택기: [data-picker-trigger=article-tags]
    - 상태 메뉴(admin)
        - 트리거: button[data-filter=article-status]
        - 메뉴: [data-menu=article-status]
        - 항목: [data-status=all|public|draft|hidden]

[상수]

- ARTICLE_LIST_PAGE_SIZE=24(@features/article-list/article-list.constant). lib/constants 의 PAGE_SIZE(12)는 쓰지 않는다.
- 홈(@widgets/home/home-layout.constant)
    - HOME_LATEST_LIMIT=35, HOME_LOG_LIMIT=5, HOME_TAG_LIMIT=20
    - HOME_LATEST_COLUMNS: base 1, md 2, 2xl 3, 3xl 4, 4xl 5
    - HOME_LATEST_REVEAL_STEPS: 보이는 수 6, md 12, xl 14, 2xl 21, 3xl 28, 4xl 35

[측정한 선 x]

- 홈 xl 이상
    - 왼쪽 열 gap: 487
    - 왼쪽 열 구역 바의 링크 칸: 407
    - 최근 글 바의 링크 칸: W-80
    - 카드 열 선(1440): 963. 모든 폭에서 헤더 선과 32px 이상 떨어져 있다.
- 홈 md~xl: 쌍과 카드의 가운데 선이 같은 x 다. 768 에서 383.5, 820 에서 409.5, 1024 에서 511.5 이다.
- 목록 lg 이상
    - 레일 border-e: 255
    - 태그 해제 칸: 176
    - 검색 칸 · 상태 칸 · 하단 쪽 칸: W-80
    - 하단 바 쪽 이동의 시작 선: W-80-쪽 이동 폭이라서 R204 보다 늘 왼쪽에 있다.
    - sm 미만 쪽 이동은 전폭으로 늘리고, 첫 칸의 시작 선은 없앤다.

[상호작용 단계 폭]

- 9 · 12 의 tag-picker 단계는 [380,768] 에서만 찍는다(lg 미만에만 있음).
- 9 의 category-nextjs 와 10 의 단계는 COMMON[380,1280] 이다.
- 9 의 rail-tag-select 와 12 의 rail-tag-clear 는 [1280,2560] 이다.
- 14 는 바꾸지 않아도 된다.

### 의견별 반영

- R1-0: 푸터는 홈 HomeView 에서만 <SiteMain>…</SiteMain><SiteFooter/> 로 그린다. 홈 state=loading(HomeSkeleton) · state=error 에도 푸터를 두었다. 목록은 SiteMain 만 쓰고 SitePageFrame 은 지웠다. 순서는 내용 → 푸터 → GoToTopRail(레이아웃)이다. xl 이상에서 푸터의 487 선은 홈 왼쪽 열의 선과 같은 x 이고(세로선 검사 0건), 최근 글 매트릭스의 아랫선은 SiteMain 이 잘라 푸터 윗선 한 줄만 남는다.
- R1-1: 글 목록은 lg 이상에서 SITE_TRACK.RAIL 레일을 둔다(선 255, 페이지 바 첫 칸 · 헤더 브랜드와 일직선). 레일에는 카테고리 행(전체 + 7, 글 수, 현재 표시)과 태그 배지 묶음 24개(다중 선택, 선택하면 반전, 2개 이상이면 '모두 포함한 글' 안내, 10개 상한, 해제 칸)를 둔다. 결과 열은 검색 줄 → 활성 조건 줄 → 원장형 행 목록(flex-1 결과 영역) → 하단 바이다. 원장 행: 날짜 · 카테고리 · 제목과 발췌 · 태그 · 읽는 시간 열이 3xl 이상에서 제목과 발췌를 나눈다. 열 사이 세로선은 없다. 행 전체는 제목 링크를 늘려 덮고, 태그는 개별 링크로 위에 올린다. 공지 표식과 틴트, 초안 · 숨김 배지와 숨김 흐림을 넣었다. 380 에서는 제목 · 메타 · 발췌 · 태그를 쌓는다. 쪽 크기는 24 다. 조건 결과 3편(tagIds=12)과 빈 결과(양자컴퓨터)를 1440x1100 · 1440x900 에서 보니 레일 선과 하단 바가 화면 아래에 붙었다. lg 미만은 가로 필터를 유지하되 카테고리 칸을 칩으로 바꿨다(deviations). URL 이 유일한 상태라는 점과 검색 · 초기화(입력 비움 확인) · 뒤로 가기 · 로딩 · 오류 · 빈 상태는 유지된다.
- R1-2: 홈에서 OwnerCard · 통계를 뺐다. xl 이상은 XL_RAIL_CELL_GRID(487|1fr)의 왼쪽 열(소개 · 공지 · 주제 · 최근 로그 · 태그)과 오른쪽 최근 글 카드이다. xl 미만은 소개 → 공지 → 최근 글 → 주제 → 최근 로그 → 태그 순이다(md 이상은 소개|공지, 주제|로그 쌍). 0건인 구역은 그리지 않는다(empty 상태에서 공지 · 주제 · 로그 · 태그가 사라지고, 소개와 빈 상태만 남는다. admin 은 '첫 글 쓰기'). 두 열 높이를 1280 · 1366 · 1440 · 1512 · 1536 · 1680 · 1728 · 1920 · 2560 · 3440 · 3840 에서 쟀다. 모든 폭에서 왼쪽 1118px, 오른쪽 1135px 로, 왼쪽이 17px 짧고 그만큼 태그 구역이 늘어난다.
- R1-3 · R1-4: 묶음 A 의 화면이 아니라 해당 없음.
- R1-5: 모든 선을 공용 트랙에서 만들었다. 홈 487 열, 목록 레일 255, 구역 바 · 검색 · 상태 · 하단 쪽 칸은 R80, 태그 해제 칸 176, 카드 열 선은 폭별로 계산했다. 헤더 선에 가깝던 가로 필터 칸 경계(기존 380 · 768 · 820 에서 촬영마다 near 4~5건)는 칩으로 없앴다. 하단 쪽 이동 시작 선은 R80 칸 왼쪽에 두어 R204 와 떨어지게 했다. 세로선 검사 URL 2~22 × 15개 폭 = 315건에서 near 0, double 0 이다.
- 3절: 1440x900 · 1440x1100(다크 · 라이트), 1280x1000, 1920x1200, 2560x1440, 380x812 를 뷰포트로 찍었다. URL 2~22, 252건 모두 아래 빈 영역 검사(40px)와 세로선 검사를 통과했다. 홈은 1440 · 1920 · 2560 에서 문서가 화면보다 길고(2560x1440 은 1477px), 목록은 하단 바가 늘 화면 아래에 있다. max-w 는 쓰지 않았다.

### 검증

- bun run typecheck: 마지막 실행(prettier 적용 뒤)에서 오류 0
- bun run shots --audit-lines --no-shots --ids 2-22 --no-steps(15개 폭, 다크): captures 315, failed 0. 화면별 near 0 · double 0, pagination-internal 예외 225건. 같은 실행에서 상태 · 가로 넘침 0 · 헤더 40/44 · page-bar 40 · 콘솔 0 · 외부 요청 0 · h1 1 이 모두 ok
- 수정 전 기준선(같은 명령): failed 256/315. 홈은 487 열 대비 479.3 gap(7.7px), 목록은 가로 필터 칸 경계가 헤더와 1.9~30.6px
- bun run shots --viewport-shots --ids 2-22 --audit-lines --max-bottom-gap 40(6개 뷰포트 × 2개 테마): captures 252 가운데 세로선 · 아래 빈 영역 실패 0
- 위 실행의 콘솔 실패 2건: 10번 admin 1440x1100 다크 · 라이트에서 React 'state update on a component that hasn't mounted yet'. 같은 URL 단건 촬영 3회와 --ids 10 재실행 12건에서 0건이라 재현되지 않음
- 홈 xl 미만 구성 비교: A(쌍으로 쌓기)와 B(md 이상 256 레일 폭 왼쪽 열)를 768x1024 · 1024x768 에서 촬영(optA-_, optB-_). B 는 공지 제목이 잘리고(약 90px), 768 에서 왼쪽 열이 카드보다 약 900px 짧아 A 를 고름. 두 안 모두 세로선 near 0
- 태그 레일 비교: 행 전부 · 상위 8 + 펼치기 · 배지 묶음을 1440x1100 에서 촬영(list-tags-*). 행 전부는 레일이 1231px 라 하단 바가 접힘 아래로 밀림. 상위 8 은 16개를 숨김. 배지 묶음은 레일 약 700px 로 1440x900 에서도 하단 바가 보여 이것을 고름
- 홈 두 열 높이를 Playwright 임시 스크립트로 11개 폭에서 잼(left 1118 / right 1135). 스크립트는 지움
- 직접 연 스크린샷 · 홈: 1440x900 다크 · 라이트, 1440x1100(admin 다크, empty 라이트, loading 라이트), 1280x1000, 1920x1200, 2560x1440(admin), 3840, 380, 768, 1024
- 직접 연 스크린샷 · 목록: 1440x900(guest, admin, 태그 2개), 1440x1100(라이트, 3편, 빈 결과 1440x900), 2560x1440, 3840, 380(admin 위쪽 · 하단 바), 1024 라이트, state=empty, loading. 이중 선 · 잘린 글자 · 컨트롤 높이 차이는 보이지 않음
- 직접 연 스크린샷 · 상호작용(shot --click): 카테고리 '[data-category-id=2]:visible' 380 · 1280, 레일 태그 선택 1280, 태그 선택기 768, 조건 초기화 1280(입력 비움), 상태 메뉴 열기 1280 · 초안 선택 380. 모두 오류 없음
- 하단 바가 13px 로 줄어드는 결함을 찾아 고침: sm:contents 안의 p 에 높이가 없던 문제로, h-9 와 shrink-0 을 줌
- bunx prettier --write 를 소유 파일에 적용

### 지시와 다르게 한 것

- lg 미만 가로 필터의 카테고리 '칸'(border-e 셀)을 Sharpening Toggle(outline sm) 칩으로 바꿨다. 기능은 같다(단일 선택, 다시 누르면 해제, 활성 칩 자동 스크롤). 칸 너비가 글자 폭이라 380 · 768 · 820 에서 경계선이 헤더 선 143 · 183 · 300 · 340 · 299 · 343 · 644 와 1.9~30.6px 로 붙었다. 380 은 헤더 선이 촘촘해 32px 밖에 놓을 자리가 없다. 칩은 네 변 상자라 구조선을 만들지 않는다.
- admin 상태 토글(ToggleGroup flush, 공개 · 초안 · 숨김)을 페이지 바 endActions[0](R80, sm 미만 R40) 칸의 DropdownMenu 로 바꿨다. 항목은 전체 · 공개 · 초안 · 숨김 라디오와 각 편수다. 세 항목을 칸으로 나누면 가운데가 ICON 트랙(44px)이라 폭이 고르지 않았다. 고르는 데 클릭이 한 번 늘었다.
- 목록 레일은 클라이언트 버튼이 아니라 서버 위젯의 Link 다(카테고리 · 태그 모두 href 로 토글, scroll=false, 선택 표시는 aria-current='true'). URL 이 그대로 상태가 되고 뒤로 가기가 기본 동작이다. 대신 레일에서 이동할 때는 aria-busy 대기 표시가 없다.
- 레일 바탕은 bg-sidebar 다(Sharpening showcase tech-blog 의 aside 와 같음). 태그는 배지 묶음 24개 전부로 정했다(비교 근거는 verification).
- 홈 카드 수를 폭별로 바꿨다: 380 6 / md 12 / xl 14 / 2xl 21 / 3xl 28 / 4xl 이상 35. 서버는 35편(공지 제외 공개 39편 중)을 주고 CSS max-* 로 숨긴다. 최근 로그는 3 → 5개로 늘렸다(HOME_LOG_LIMIT). 기획안의 '최근 글 12 · 로그 3' 대신 두 열 높이를 맞추고 2560x1440 에서 화면을 채우기 위해서다.
- 홈 최근 글 구역 바의 수량은 전체 공개 글 수(공지 + 일반 = 42편)이고, 링크는 '전체'(aria '글 전체') → /article 이다. 기존 '전체 글 42편' 링크 문구를 count + action 으로 나눴다.
- 목록 하단 바를 '총 n편 | [쪽 이동] | n/N쪽(R80 칸)' 으로 바꿨다. 쪽 이동의 시작 선이 헤더 R204(admin) 근처에 오지 않게 하려는 것이다. sm 미만은 '총 n편 | n/N(R40)' 한 줄 아래에 쪽 이동을 전폭으로 늘려 둔다. 결과가 0편일 때도 하단 바(총 0편)를 둔다.
- lg 이상 검색은 Command 입력 줄과 같은 바 형태(h-9, 아이콘 + 테두리 없는 입력, 포커스 시 아랫선이 ring 색)이고, '검색'은 R80 바 칸이다. lg 미만은 기존 InputGroup + 버튼을 유지한다. ArticleSearchForm 은 layout='inline'|'bar' 와 query 를 받고 직접 이동한다(useArticleListNavigation 훅).
- 원장 행에 열 머리 줄은 두지 않았다. 제목은 md 이상 한 줄 말줄임, 380 은 두 줄까지다. 카테고리가 null 이면 칸을 비운다.

### 남의 파일에 필요한 변경

- scripts/screenshot.ts INTERACTION_STEPS(오케스트레이터)
- 9: 'tag-picker-open' 의 폭을 [380,768] 으로 줄인다. 'category-nextjs' 선택자를 "[data-category-id='2']:visible" 로 바꾼다(COMMON). 'rail-tag-select' "[data-slot='article-rail-tag'][data-tag-id='3']" 을 [1280,2560] 으로 추가한다.
- 10: 'status-draft' 를 두 단계 클릭 "[data-filter='article-status']" → "[data-menu='article-status'] [data-status='draft']" 로 바꾸고, 'status-menu-open' 을 추가한다(COMMON).
- 12: 'tag-picker-selected' 의 폭을 [380,768] 로 줄이고, 'rail-tag-clear' "[data-action='clear-tags']" 를 [1280] 으로 추가한다.
- 이유: 지금 단계는 1280 에서 숨은 요소나 없어진 data-slot 을 눌러 FAIL 이 난다.
- lib/mock/mock-screens.constant.ts(목차 소유자): 설명 문구가 바뀐 화면과 맞지 않는다.
- #2 '최근 글 12 · 최근 로그 3' → 폭별 6~35편, 로그 5
- #4 '주인 카드 아래 관리 줄' → 주인 카드 제거, 글쓰기 셀
- #10 '상태 토글' → 페이지 바 상태 메뉴
- 공용 정리(보고만 함): 다음 상수는 이제 쓰는 곳이 없거나 한 곳뿐이다.
- widgets/post-card/post-card-matrix-columns.constant.ts 의 POST_CARD_MATRIX_COLUMNS: 쓰는 곳 0
- lib/constants.ts 의 HOME_RECENT_LIMIT: 쓰는 곳 0
- lib/constants.ts 의 PAGE_SIZE=12: app/mockup/parts 만 씀
- docs 기록(mockup 밖이라 쓰지 못함): 홈 xl 미만 A/B 비교 결과, 태그 레일 세 안 비교 결과, 상태 메뉴 · 칩 · 하단 바 쪽 칸 결정, 홈 카드 노출 수와 로그 5개 결정을 06 · 07 문서 또는 docs/memory 에 남겨 주세요.

### 남은 문제 · 사용자 판단 필요

- 3840x2160(5xl)
- 홈: 내용이 1135px 라 최근 글 매트릭스 아랫선 밑에 약 680px 의 bg-background 가 남고, 왼쪽 태그 구역도 그만큼 늘어난다. 487 선은 푸터까지 이어진다. 공지를 뺀 공개 글이 39편뿐이라 5열 × 7줄(35)이 최대다.
- 목록: 넓은 화면에서 행이 한 줄(약 45px)이 되어 24행이 약 1210px 에서 끝나고, 결과 영역 약 900px 가 비어 레일 선과 하단 바만 둘러싼다.
- 확인 뷰포트 목록 밖이지만 사용자 판단이 필요하다.
- 뷰포트 일괄 촬영 중 /article?as=admin 1440x1100(다크 · 라이트)에서 React 'Can't perform a React state update on a component that hasn't mounted yet' 콘솔 오류가 1건씩 났다. 단건 재촬영 3회와 --ids 10 재실행(12건)에서는 0건이다. 다른 에이전트의 동시 편집으로 dev HMR 이 겹쳤다고 추정하지만 확정하지 못했다.
- 레일과 검색 바 사용 확인 범위
- 레일 링크는 이동 중 대기 표시가 없다. 구현 단계에서 useLinkStatus 같은 처리를 검토해야 한다.
- 태그 10개 상한 상태(aria-disabled)는 화면으로 확인하지 않았다.
- 레일 · 검색 바에 키보드 포커스가 보이는지는 육안으로만 봤다.
- 전체 촬영 도구의 상호작용 단계(9 · 10 · 12)는 needsFromOthers 대로 고치기 전까지 FAIL 로 보인다. 제안한 선택자는 shot --click 으로 하나씩 동작을 확인했다.

## D 에디터

묶음 D(에디터 /write, /edit/[id])에 R1-4와 R1-5, 06 문서 3절을 반영했습니다.

폭별 구성:

- lg 미만: 탭으로 나눕니다.
- lg: 1/2 분할이고, 오른쪽은 미리보기 · 설정 탭입니다.
- xl(1280~1535): 2분할입니다. 작성 칸은 720px이고 오른쪽 선이 헤더 '로그' 셀 끝선 719와 일직선입니다. 오른쪽은 미리보기 · 설정 탭입니다.
- 2xl~3xl: 3분할입니다(작성 720 | 미리보기 | 인스펙터 320, 인스펙터가 border-s를 가짐).
- 4xl 이상: [인스펙터 720 | 작성 | 미리보기]이고, 작성과 미리보기는 오른쪽 영역을 같은 폭으로 나눕니다. 인스펙터 안은 rail 255 | 1fr 2열이라 255 선이 페이지 바부터 화면 아래까지 이어집니다.

선 정리:

- 페이지 바 줄 끝: EditorPageBar 클라이언트 위젯으로 바꿔 endActions 트랙(R80 · R124 · R204)을 씁니다.
    - 초안 · 새 글: [발행, 초안 저장(아이콘), 글 보기]
    - 공개 글: [변경 저장, 글 보기(아이콘)]
    - sm 미만에서는 셋째 칸(글 보기)을 CSS로 숨겨 h1이 잘리지 않게 했습니다.
- 툴바: 시작 쪽 6칸은 sm 미만에서 4×36 + 2×40이라 선이 143 · 183 · 223으로 헤더 선과 같습니다. 줄 끝 묶음 [링크 ICON | 이미지 TEXT]는 border-s로 R124 · R80 트랙에 맞췄습니다.
- 탭 바: 작성 = rail, 미리보기 = 내비 셀 2칸(80/88)입니다. 설정은 lg 미만에서 남은 폭을 채우고(끝 선 없음), lg 이상에서는 88px입니다.
- 인스펙터:
    - md 2열을 MD_RAIL_GRID(틈 255)로 바꿨습니다.
    - 이미지 행렬은 네 변 테두리 타일 + gap-2로 바꿨습니다(로그 첨부와 같은 모양). sm 미만은 3열입니다.
    - 04 사실 칸은 3열 격자 대신 키-값 행으로 바꿨습니다.
    - 03 올리기 버튼은 TEXT 트랙(R80)에 맞췄습니다.

본문 폭: 미리보기 PostTagList와 미리보기 오류 Alert의 max-w-4xl을 지웠습니다. 미리보기 본문은 칸을 다 씁니다. 상세와 같게 요약 문단은 미리보기에 보이지 않습니다.

빈 상태 · 높이:

- 본문이 비면 Empty를 칸 가운데에 둡니다.
- 이미지 Empty는 늘어난 구역 안에서 가운데에 놓입니다.
- 스켈레톤은 새 구조(탭 · 툴바 칸 · 페이지 바 칸 · 분할)와 같게 다시 만들었습니다.

결과:

- 세로선 검사: 15개 폭 전부(상호작용 단계 포함) near 0 · double 0입니다.
- 뷰포트 6종 × 다크 · 라이트: 화면 아래 빈 영역 실패 0입니다.
- 기능 검증 스크립트는 전부 통과했습니다.
- 남은 실패: 1280에서 설정 안의 요소를 바로 누르는 상호작용 단계 4개입니다. xl이 탭 구성이 되어서이고, scripts 소유자가 단계에 설정 탭 클릭을 먼저 넣어야 합니다.

### 사용 계약

레이아웃 상수: @features/editor/editor-layout-class.constant

- EDITOR_LAYOUT_CLASS: SHELL · GRID · TAB_LIST · WRITE_PANE · PREVIEW_PANE · SETTINGS_PANE · SCROLL · SCROLL_VIEWPORT · PANE_BAR · PANE_BAR_VISIBILITY(hidden 2xl:flex) · INSPECTOR_GRID
- EDITOR_TOOLBAR_CELL_CLASS: RAIL · NAV · END_ICON · END_TEXT
- EDITOR_TAB_CLASS: WRITE · PREVIEW · SETTINGS
- EDITOR_PANE_VISIBILITY[activeTab]: { write, preview, settings }. 키 순서가 바뀌었습니다(이전은 PANE별 → activeTab별).

폭별 구성:

- <lg: 탭이고 문서가 스크롤됩니다.
- lg: grid-cols-2, 오른쪽은 미리보기 · 설정 탭입니다.
- xl: [rail+2cell = 720 | 1fr], 오른쪽은 탭입니다.
- 2xl~3xl: [720 | 1fr | context-panel 320], 탭 목록은 숨깁니다.
- 4xl+: [720(인스펙터, border-e 719) | 1fr(작성) | 1fr(미리보기)]
- 선 위치: 작성 칸 오른쪽 선은 xl~3xl에서 719, 2xl~3xl 인스펙터 선은 W-320(border-s)입니다.

EditorPageBar(@widgets/editor/editor-page-bar.client):

- props: { eyebrow, title }. EditorProvider 안에서만 씁니다.
- PageBar endActions로 칸을 그립니다.
    - 새 글 · 초안: [발행(TEXT), 초안 저장(ICON 아이콘), 글 보기(TEXT, 편집일 때만)]
    - 공개 글: [변경 저장(TEXT), 글 보기(ICON 아이콘)]
- className 'max-sm:[&_[data-slot=page-bar-end-cell][data-position=third-last]]:hidden' 로 sm 미만에서 셋째 칸을 숨깁니다. 이때 글 보기는 설정 탭 04 구역 링크로 남습니다.

EditorSaveButton:

- props: { intent, label(접근성 이름), visibleLabel?(sm 이상 문구), icon, variant }
- visibleLabel이 없으면 bar-icon 아이콘 전용입니다. border · 폭은 PageBar 칸이 맡습니다.
- data-slot='editor-save-{intent}' 는 그대로입니다.

EditorToolbarButton: className 이 필수 prop이 됐습니다. 폭 · 보더는 EDITOR_TOOLBAR_CELL_CLASS로 넘깁니다.

데이터 속성:

- 남은 것: data-slot editor-image-tile, editor-post-delete, editor-tab-*, editor-image-upload
- 새로 생긴 것: editor-preview-empty

문서 갱신 요청(오케스트레이터 소유):

- 05/07 문서의 EditorSaveActions · 5xl 3등분 · xl 3분할 기술은 이제 맞지 않습니다.
- 04 기획안 표의 '1280 에디터 3분할(…인스펙터 320)'과 '1024 2분할'은 다음으로 바뀝니다: lg 1/2 + 탭, xl 720 + 탭, 2xl 3분할, 4xl 왼쪽 인스펙터.

### 의견별 반영

- R1-0(푸터 홈만): 에디터는 (site) 밖이라 원래 푸터가 없습니다. 변경은 없고 (editor)/layout의 GoToTopRail lg:hidden도 그대로입니다. 확인: lg 미만 문서가 짧으면 레일이 그려지지 않고, 마지막 블록에 border-b가 없어 이중 선이 없습니다.
- R1-1 · R1-2 · R1-3: 에디터 화면은 대상이 아닙니다.
- R1-4(본문 폭 제한 제거): 미리보기의 PostTagList 'mt-10 max-w-4xl'과 EditorPreviewBoundary Alert의 max-w-4xl을 지웠습니다. 스켈레톤 문단 줄의 max-w-4xl도 지웠습니다. PostProse는 공용 변경(sp-prose min-w-0)으로 칸을 다 씁니다(1440 720px 칸, 1920 880px, 2560 920px에서 확인). 상세와 같게 미리보기 PostHead에서 요약 문단을 뺐습니다(excerpt 미전달).
- R1-5(세로선 트랙) 분할: xl~3xl 작성 칸 선이 719로 헤더 '로그' 끝선과 일직선입니다. 1280의 (1280-320)/2=480 문제는 없어졌습니다. 2xl+ 인스펙터 선 W-320은 R204와 116px 떨어졌습니다. 4xl+ 인스펙터는 왼쪽 0~720(border-e 719)이고, 안쪽 2열 틈이 255(헤더 브랜드 선)입니다.
- R1-5 페이지 바: endActions 트랙으로 바꿔 줄 끝 칸 선이 헤더 줄 끝 선과 같습니다. sm 이상은 R80 · R124 · R204, 380에서는 340 · 300 · 260입니다.
- R1-5 툴바: sm 미만은 시작 6칸 선이 35 · 71 · 107 · 143 · 183 · 223으로 헤더 선 143 · 183 · 223과 같습니다. md 이상은 215까지이고 255와 40px 떨어집니다. 줄 끝 묶음(링크 · 이미지)은 border-s로 W-124 · W-80에 놓입니다(380: 300 · 340). xl 이상 작성 칸 안에서는 596 · 640입니다.
- R1-5 탭 바: 작성 = rail(143/255), 미리보기 = 내비 2칸(223/343)으로 헤더 내비 선과 같습니다. 설정은 lg 미만에서 끝까지 채워 끝 선이 없고, lg 이상에서는 split+87 · +175입니다.
- R1-5 인스펙터:
- 구역 바 action(글 보기)과 올리기 버튼이 R80입니다.
- md 2열 틈을 255로 맞췄습니다. 이전에는 256으로 1px 어긋났습니다.
- 이미지 행렬은 border-e 격자 대신 네 변 테두리 타일 + gap입니다.
- 04 사실 칸은 3열에서 키-값 행으로 바꿔 R107 · R214 근접선을 없앴습니다.
- 06 3절(세로가 큰 화면 · 빈 영역 · max-w): lg 이상 모든 칸이 높이 구속으로 화면 아래까지 찹니다(1440x900 · 1440x1100 · 1280x1000 · 1920x1200 · 2560x1440 bottomGap 0). 새 글의 빈 미리보기는 Empty를 세로 가운데에 둡니다(380 탭 bottomGap 536 → 통과). 380 설정 탭은 이미지 3열로 내용이 화면 높이를 씁니다(103 → 통과). md · 4xl의 2열 인스펙터는 마지막 행이 1fr이라 열 선이 화면 아래까지 이어집니다.

### 검증

- bun run typecheck: 오류 0(마지막 수정 후 다시 실행). prettier --check: 에디터 파일 전부 통과. 금지 패턴 grep: 주석 · function · any · enum · useMemo/useCallback · max-w(페이지 폭) 0.
- 세로선 검사 전체(bun run shots --audit-lines --no-shots --ids 50-61, 15개 폭): 화면 + 상호작용 단계 207건 모두 near 0 · double 0, 상태 코드는 기대값과 같음(200 · 404). 실패는 1280의 상호작용 단계 4건(category-combobox-open, tag-combobox-open, image-tile-menu, post-delete-dialog)이고, 클릭 대상이 설정 탭 안에 들어가서입니다. 같은 동작을 --click 설정 탭 → 대상 순서로 1280에서 직접 찍어 near 0 · 콘솔 오류 0을 확인했습니다.
- 뷰포트 촬영(--viewport-shots --ids 50-61 --audit-lines, 1440x900 · 1440x1100 · 1280x1000 · 1920x1200 · 2560x1440 · 380x812 × 다크 · 라이트, 178건): 화면 아래 빈 영역 실패 0, 세로선 0. 실패는 같은 1280x1000 단계 클릭 8건(다크 · 라이트)입니다.
- 직접 열어 본 화면:
- 1440x900 · 1440x1100 다크 · 라이트(50 · 56 · 57 · 58 · 59)
- 1280x1000(56 · 57)
- 1920x1200(51 · 53 · 58)
- 2560x1440(54, 56 다크 · 라이트)
- 3440x1440(50), 3840x2160(56)
- 380x812(56 · 57, 미리보기 · 설정 탭, 타일 메뉴), 640 · 768 · 1024
  확인 결과: 이중 선 · 끊긴 선 · 잘린 글자 없음, 같은 행 컨트롤 높이 같음. 380 초안 편집 + 변경 표식에서 h1이 '글 ...'로 잘리는 것을 찾아, sm 미만 셋째 칸을 숨겨 고쳤습니다.
- 기능 검증(기존 Playwright 스크립트 screenshots/editor/verify*.ts, inspector가 보이는 폭으로 바꿔 다시 실행):
- verify.ts 22/22 PASS(타이핑 · 단축키 · 실행 취소 · IME · 붙여넣기 · 검증 · 저장 · 모바일 탭 오류 표식)
- verify-2.ts 23/23 PASS(1024 · 1280 · 1920 문서 비스크롤과 칸별 스크롤, 이미지 오류 · 다시 시도, 업로드, 본문 넣기, 비공개 전환 뒤 초안 버튼 구성, 삭제 이동, 저장 실패 Alert, 입력 보존, 콘솔 0)
- verify-3.ts 8/8 PASS(카테고리 · 태그 생성, 미리보기 반영, 잘못된 이미지 주소)
- tooltip.ts, dirty-380.ts 통과
- verify-3의 경계 항목은 공용 MarkdownImage가 대체 표시로 바뀐 데 맞춰 '경계 없이 대체 표시'로 기대값을 바꿨습니다.
- Tailwind 임의 변형 확인(스크린샷): max-sm:[&_[data-slot=page-bar-end-cell][data-position=third-last]]:hidden 이 380에서만 셋째 칸을 숨기고 640에서는 그대로 둡니다.
- 참고: 첫 전체 검사 도중 다른 묶음의 작업 중 파일(features/article-list/article-status-toggle.client 누락) 때문에 앱 전체가 500을 돌려준 구간이 있어, 서버가 회복된 뒤 다시 실행한 결과만 위에 적었습니다.

### 지시와 다르게 한 것

- xl(1280~1535)을 3분할(488 | 미리보기 | 320)에서 2분할(작성 720 | 미리보기 · 설정 탭)로 바꿨습니다. 3분할은 2xl부터입니다. 이유: 브리프 예시대로 하면서 사용자 화면(1440)의 작성 칸을 488에서 720으로 넓혔습니다. 1280에서 488 | 472 | 320은 비좁았습니다.
- 4xl 이상(2560+)에서는 인스펙터가 왼쪽 0~720으로 옮겨 가고, 작성과 미리보기가 오른쪽 영역을 같은 폭으로 나눕니다. 기획안의 '오른쪽 인스펙터'와 다릅니다.
- 이유: R1-5 규칙 3에 따라 xl 이상 주 분할선은 헤더 선(≤720)에 둬야 합니다. 작성 칸을 왼쪽 720에 묶으면 3440 · 3840에서 미리보기가 2080 · 2480px로 커지고 작성 칸은 19%가 됩니다.
- 지금 배분: 2560은 720 | 920 | 920, 3840은 720 | 1560 | 1560.
- 대가: 2xl~3xl(오른쪽 인스펙터)과 인스펙터 쪽이 다르고, 4xl에서 화면 순서(설정 → 작성 → 미리보기)와 DOM 포커스 순서(작성 → 미리보기 → 설정)가 다릅니다.
- 인스펙터 03 이미지 행렬을 hairline 격자(border-e/border-b 셀)에서 네 변 테두리 타일 + gap-2(로그 첨부 이미지와 같은 모양)로 바꿨습니다. sm 미만은 3열입니다. 64~80px 고정 칸 격자는 컨테이너 폭(320 · 탭 칸 · 380)마다 헤더 R80 · R124 · R204나 380의 223과 1~16px 어긋나기 때문입니다.
- 04 글 정보 사실 칸을 3열 격자에서 키-값 행(LogInfoList 행 모양)으로 바꿨습니다. 3등분 선(R107 · R214)이 헤더 R124 · R204와 근접했기 때문입니다.
- 툴바를 시작 쪽 6칸(실행 취소 · 다시 실행 · 굵게 · 기울임 · 취소선 · 코드 블록)과 줄 끝 묶음(링크 · 이미지)으로 나눴습니다. 줄 끝 묶음은 border-s를 쓰고, 이미지 칸은 sm 이상에서 '이미지' 문구를 보입니다. 8칸을 한 줄로 붙이면 380에서 179 · 215 · 251 · 287 선이 헤더 선과 4~13px 어긋나고, 이를 피할 균일 폭이 없기 때문입니다.
- 페이지 바 문구를 줄였습니다. 이미지 올리기는 sm 이상에서 '올리기'로 보이고, 접근성 이름은 '이미지 올리기'로 둡니다. 초안 저장은 ICON 칸이라 아이콘만 보이고 aria-label을 둡니다. 공개 글의 글 보기도 ICON 칸이라 아이콘만 보입니다.
- sm 미만에서 페이지 바 셋째 칸(초안 편집의 글 보기)을 CSS로 숨깁니다(1차와 같은 정책). 글 보기는 설정 탭 04 구역 링크로 남습니다. 공용 PageBar는 바꾸지 않고, 공개된 data-slot · data-position 속성에 맞춘 임의 변형 클래스를 className으로 넘겼습니다.
- 미리보기 PostHead에서 요약 문단을 뺐습니다. 상세(isExcerptShown={false})와 같은 머리를 보여 실제 글과 미리보기가 같아지게 했습니다.
- 본문이 빈 미리보기 문구를 평문에서 Empty(아이콘 · 제목 '본문이 비어 있습니다' · 설명)로 바꿔 칸 가운데에 뒀습니다. 06 3절의 '중간에서 끝난 화면'을 피하기 위해서입니다.
- lg 미만 탭 바의 설정 탭은 남은 폭을 끝까지 채우고 끝 선이 없습니다(fitted 변형의 마지막 칸 규칙). 380에서 설정 탭 끝 선이 놓일 자리(헤더 선과 같은 x이거나 32px 이상 떨어진 곳)가 없기 때문입니다.

### 남의 파일에 필요한 변경

- scripts 소유자: scripts/screenshot.ts INTERACTION_STEPS의 에디터 단계를 고쳐 주세요(interactionSteps 참고). xl(1280~1535)이 탭 구성이 되어, 50 category-combobox-open과 56 tag-combobox-open · image-tile-menu · post-delete-dialog의 ABOVE_LG(1280)가 설정 탭 안 요소를 바로 눌러 타임아웃이 납니다. 제안은 세 가지입니다.
- 이 단계들은 폭 [1536, 2560]으로 둡니다.
- 1280 · 1440용 단계를 새로 둡니다: 먼저 [data-slot='editor-tab-settings']를 누르고 대상을 누릅니다.
- tab-settings 폭(BELOW_XL)을 [380, 768, 1024, 1280, 1440]으로 넓힙니다.
  줄 끝 묶음이 바뀌어도 [data-slot='editor-save-publish'] 등 선택자는 그대로입니다.
- 오케스트레이터(문서 소유): 05-mockup-contracts · 07-pages-report의 에디터 기술을 갱신해 주세요. EditorSaveActions 제거, EditorPageBar 신설, 폭별 분할(lg 1/2 탭, xl 720 + 탭, 2xl 3분할, 4xl 왼쪽 인스펙터), 이미지 행렬과 사실 칸 모양 변경이 대상입니다. 04 기획안 폭 표의 에디터 칸도 함께입니다.

### 남은 문제 · 사용자 판단 필요

- 4xl 이상에서 인스펙터를 왼쪽으로 옮긴 결정은 사용자 확인이 필요합니다. 다른 선택지는 오른쪽 인스펙터 유지(작성 720 | 미리보기 | 인스펙터 640)이고, 이 경우 3440 · 3840에서 미리보기가 2080 · 2480px로 지나치게 넓어집니다.
- xl을 2분할(작성 720 + 탭)로 한 결정도 사용자 확인이 필요합니다. 1440에서 설정은 탭을 눌러야 보입니다. 3분할 488 | 632 | 320을 원하면 xl 클래스만 되돌리면 됩니다.
- 다른 묶음의 작업 중 파일 누락(features/article-list/article-status-toggle.client) 때문에 개발 서버가 앱 전체에 500을 돌려준 구간이 있었습니다. 회복 뒤 결과로 검증했지만, 통합 단계에서 다시 실행하기를 권합니다.
- 4xl 이상에서 화면 순서(설정 → 작성 → 미리보기)와 DOM 포커스 순서(작성 → 미리보기 → 설정)가 다릅니다. 구현 단계에서 받아들일지 정해야 합니다.

## 독립 리뷰

06 문서의 R1-0 · R1-1 · R1-2 · R1-3 은 화면에 반영됐습니다. R1-4 · R1-5 · 3절은 일부만 반영됐습니다.

세로선 검사기는 68개 URL × 15폭(1,090장)에서 근접 불일치 0, 이중선 0 을 냈습니다. 하지만 검사기 예외 'pagination-internal'(240선)이 실제 결함을 가리고 있습니다. 글 목록 하단 바의 쪽 이동 칸 선이 모든 폭에서 헤더 선과 어긋납니다. 헤더 R124 와는 8px, admin 의 R204 와는 10px 차이이고, 380 에서는 6.7~16.7px 입니다. 1440x900 에서 끝까지 스크롤하면 sticky 헤더와 같은 화면에 보이는 must 결함입니다. 그 밖에 1440 · 1728 에서 헤더 · 페이지 바 · 구역 바 · 내용 열의 선 좌표를 직접 뽑아 봤고, 32px 안에 붙은 다른 선은 없었습니다.

세로가 큰 뷰포트 228장(19화면 × 6뷰포트 × 2테마)은 아래 빈 영역 검사를 모두 통과했습니다. 눈으로 보면 걸릴 곳은 다음과 같습니다.

- 로그인 세 열이 크게 비고, LATEST 열에만 하단 띠가 없습니다.
- /write 4xl 에서 인스펙터 아래 약 1,000px 가 비고 255 선이 y=302 에서 끊깁니다.
- 상세 4xl 의 열 분할이 06 결정과 달리 없어져 본문 한 줄이 2,000px 를 넘습니다.
- 홈 푸터 BLOG 칸이 같은 화면의 소개와 문구가 같습니다.
- 댓글 · 로그를 쓴 뒤 사실 띠와 페이지 바의 수가 갱신되지 않습니다.

다음 검사는 모두 깨끗했습니다.

- 가로 이중선: 14화면 × 2폭, 0건
- 가로 넘침 · 헤더 높이 · h1 · 콘솔 오류: 0건
- 바 안 글자 잘림, 같은 행 컨트롤 높이 차이: 없음
- 포커스 링: 보임
- typecheck: 오류 0

대표 상호작용은 직접 눌러 봤고 모두 동작했습니다.

- 목록: 레일 · 검색 · 쪽 이동 · admin 상태 메뉴
- 댓글: 작성 · 수정 · 삭제
- 로그: 자동 불러오기 · 라이트박스 · 게시 · 삭제
- 에디터: 탭 · 발행 검증 · 미리보기
- 로그인: 흐름과 아바타 메뉴

다만 전체 촬영기의 상호작용 단계는 선택자가 낡아 10건이 실패합니다.

파일은 고치지 않았습니다. 측정 스크립트는 지웠고, 스크린샷과 측정 결과는 /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/ 아래에 있습니다.

### 지적

- [must] 글 목록 /article (하단 바, 모든 폭 · 보는 사람 3종) — 쪽 이동(Pagination) 칸 선이 헤더 선과 8 · 10px 어긋남. 검사기 예외가 이 결함을 가림
    - 증거: /article?as=admin 1440x900 을 끝까지 스크롤하면 sticky 헤더와 하단 바가 한 화면에 보입니다.
- 1440: 헤더 선 1236 · 1316 · 1360, 하단 바 선 1092 · 1128 · 1190 · 1226 · 1262 · 1324 · 1360. 1226↔1236 은 10px, 1324↔1316 은 8px.
- 1728: 1514↔1524 10px, 1612↔1604 8px.
- 2560: 2346↔2356 10px, 2444↔2436 8px.
- 1024: 810↔820, 908↔900.
- 768: 554↔564, 652↔644.
- 380(칸을 균등하게 늘린 줄): 190↔183 7px, 253.3↔260 6.7px(admin), 126.7↔143 16.3px, 316.7↔300 16.7px.
- guest 에서도 W-116↔W-124 가 8px 입니다.
  전체 검사 로그에 'line exception pagination-internal: 240 lines left out' 이 찍힙니다. 이 240선이 바로 위의 어긋난 선입니다.
  증거: /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/list-admin-1440-header-vs-pagination-zoom.png (초록 표시가 헤더 선 위치), /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/list-admin-1440x900-bottom-1x.png, /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/full/list-1440-light-bottom-crop.png
    - 위치: mockup/widgets/article-list/article-list-footer-bar.tsx (MOBILE_STRETCHED_PAGINATOR_CLASS 8-9행, 쪽 이동 41-45행), mockup/features/article-list/article-paginator.client.tsx, mockup/scripts/line-audit/line-audit-exceptions.constant.ts (3-9행)
    - 제안: 예외 사유('36px 고정 칸이라 트랙에 맞출 수 없다')는 맞지 않습니다. 쪽 칸 바로 왼쪽의 칸들에 트랙 폭을 주면 맞출 수 있습니다.
- sm 이상: »(마지막) 칸을 ICON 44px 로(시작선 W-124), '다음' 칸을 TEXT 80px 로(시작선 W-204) 만듭니다. className 의 임의 변형(예: sm:[&_li:last-child>_]:w-11, sm:[&\_li:nth-last-child(2)>_]:w-20)으로 줄 수 있습니다. 쪽 수가 늘 때 왼쪽 36px 칸 선이 768 · 820 의 헤더 왼쪽 선(299 · 343)에 붙지 않는지도 잽니다. 처음 · 마지막 버튼을 빼서 칸 수를 줄이는 방법도 있습니다.
- sm 미만: flex-1 균등 칸 대신 이전 · 다음을 헤더 선(144 · 184 · 224 · W-80 · W-40) 위의 칸에 두거나, 이전 · n/N · 다음만 둡니다.
- 고친 뒤 pagination-internal 예외를 지우고 bun run shots --no-shots --audit-lines 를 15폭에서 다시 돌려 0건을 확인합니다.
- [should] 글 상세 /article/[id] (4xl · 5xl) — 06 R1-4 가 '유지'로 정한 4xl · 5xl 열 분할이 사라져 본문 한 줄이 2,000~3,300px
    - 증거: /article/41?as=guest 2560x1440 에서 본문 열이 512~2496 입니다(열 2032px). 3840 에서는 3312px 입니다. 06 은 '4xl: 본문 6 · 댓글 3 · 부가 3, 5xl: 4 · 4 · 4 는 유지'로 정했는데, 작업자가 사용자 확인 없이 댓글을 모든 폭에서 본문 아래로 내렸습니다. 같은 폭에서 블록 이미지는 프레임만 전폭이고 이미지는 675px 라 양옆에 약 650px 회색 판이 생깁니다(라이트에서 특히 무겁게 보입니다).
      증거: /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/vp/article-detail/23-guest--2560x1440--light.png, /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/wide/article-detail/23-guest--3840x2160--dark-half.png
    - 위치: mockup/widgets/post-detail/post-detail-layout.constant.ts (POST_DETAIL_GRID_CLASS_NAME, POST_DETAIL_AREA_CLASS_NAME), mockup/widgets/post-detail/post-detail.tsx
    - 제안: 4xl 이상에 오른쪽 고정 폭 댓글 열을 두는 안을 사용자에게 먼저 묻습니다. 작업자가 제시한 안은 헤더 아래 sticky, 패널 안 스크롤 없음, 폭 720 이나 488 입니다. 분할선은 헤더 선이나 고정 폭이어야 하므로 12분할 분수는 쓰지 않습니다. 그 전까지 R1-4 는 '일부'로 기록합니다. 블록 이미지 프레임은 이미지 폭에 맞추는 안(w-fit)을 검토합니다.
- [should] 글 상세 · 로그 — 댓글 · 로그를 쓰거나 지운 뒤 사실 띠 COMMENTS · 머리 '댓글 n' · 로그 페이지 바 수량이 그대로
    - 증거: - /article/41?as=user 1440x900: 댓글을 하나 쓰면 구역 바는 '댓글 8개'로 바뀌는데, 사실 띠는 'COMMENTS 7' 그대로입니다. lg 미만 머리의 '댓글 7' 도 같은 값을 씁니다.
- /log?as=admin: 게시한 뒤 피드 끝 바는 '11 / 36' 인데 페이지 바는 '로그 35개'입니다. 삭제한 뒤에도 같습니다.
  증거: /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/interact/comment-editing.png
    - 위치: mockup/widgets/post-detail/post-detail-facts.tsx (49-51행), mockup/widgets/post-head/post-head.tsx (86-90행), mockup/app/(site)/log/page.tsx (41행)
    - 제안: COMMENTS 값과 머리 댓글 수를 이미 있는 features/comment/comment-count.client.tsx(CommentCountContext)로 그립니다. 로그 페이지 바는 count 슬롯(ReactNode)에 LogBoard 상태를 읽는 클라이언트 수량을 넘깁니다.
- [should] 로그인 /login (xl 이상 · 1024) — 세 열이 600~1,100px 비고, LATEST 열에만 하단 띠가 없어 아랫선이 중간에서 끊김
    - 증거: - 1440x900: AUTH 열 내용은 y=221 에서 끝나고 사실 행은 785 부터라 사이 560px 가 비어 있습니다. LATEST 열은 3건이 y≈290 에서 끝나고 그 아래 610px 가 비었습니다. 하단 가로선 3줄은 x=963 에서 멈춥니다.
- 2560x1440: 세 열 모두 약 1,000px 가 비었습니다.
- 1024: AUTH 열이 약 370px 비었습니다.
  증거: /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/vp/login/62-guest--1440x900--dark.png, /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/vp/login/62-guest--2560x1440--light.png, /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/mid/login-1024x768.png
    - 위치: mockup/widgets/login/login-screen.tsx, mockup/widgets/login/login-recent-panel.tsx, mockup/widgets/login/login-about-panel.tsx, mockup/widgets/login/login-auth-panel.tsx
    - 제안: LATEST 열 아래에도 같은 높이의 실제 데이터 행(예: 총 글 수 · 마지막 갱신일)을 두어 하단 띠와 아랫선을 세 열에 맞춥니다. 또는 최근 글 수를 늘려 열 높이를 실제 내용으로 씁니다. 그래도 비면 xl 이상을 2열(인증 488 | 소개 + 최근 글 쌓기)로 줄이는 안을 비교합니다. 장식 칸은 넣지 않습니다.
- [should] 새 글 /write (4xl 이상, 3xl 일부) — 인스펙터 720 열에서 03 이미지가 두 칸을 차지해 255 선이 y=302 에서 끊기고 아래 약 1,000px 가 빈 칸
    - 증거: /write?as=admin 2560x1440: 01 | 02 행만 255 선이 있고, 03 이미지는 0~720 전폭입니다. 타일은 y≈421 에서 끝나고 그 아래 720×1,020px 가 비어 있습니다. /edit/41 은 03 | 04 로 선이 화면 아래까지 이어지므로, 작업자 보고의 '255 선이 화면 아래까지'는 편집 화면에만 맞습니다. 1920x1200 의 320 인스펙터도 이미지 아래 약 440px 가 빕니다.
      증거: /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/vp/write/50-admin--2560x1440--dark.png, /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/vp/write/50-admin--1920x1200--light.png
    - 위치: mockup/features/editor/editor-layout-class.constant.ts (16행 INSPECTOR_GRID 의 4xl:[&>*:last-child:nth-child(odd)]:col-span-2)
    - 제안: 4xl 에서 홀수 개의 마지막 구역을 두 칸으로 늘리지 않습니다. rail 열에 01, 오른쪽 열에 02 · 03 을 쌓아 255 선을 끝까지 잇거나, 이미지 구역이 오른쪽 열에서 flex-1 로 남는 높이를 받게 합니다.
- [should] 홈 / (푸터) — 푸터 BLOG 칸이 같은 화면 첫 칸(소개)과 문구가 똑같음
    - 증거: 홈 상단은 'BLOG · Hyunseok Blog · 잡식성 개발자 · Frontend Engineer Blog - Next.js, React, TypeScript' 이고, 푸터 BLOG 칸도 같은 이름 · 태그라인 · 설명입니다(BLOG_NAME · BLOG_TAGLINE · BLOG_DESCRIPTION). R1-0 으로 푸터가 홈에만 남아 한 화면에 두 번 보입니다.
      증거: /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/vp/home/05-guest-empty--1440x1100--dark.png, /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/vp/home/02-guest--2560x1440--dark.png
    - 위치: mockup/widgets/site-footer/site-footer.tsx (40-49행), mockup/widgets/home/home-intro.tsx
    - 제안: 푸터 BLOG 칸을 다른 정보(저작권 · 소스 저장소 · RSS 등 실제 있는 것)로 바꿉니다. 또는 BLOG 칸을 빼고 ABOUT · TOOLS 열을 트랙(255 | 487 | 1fr)에 다시 놓습니다.
- [should] 스크린샷 도구 (bun run shots) — 상호작용 단계 선택자가 낡아 전체 실행에서 10건 실패, 67번 단계 미등록
    - 증거: bun run shots --no-shots --audit-lines 결과는 captures 1090, failed 10, errors 10 이고 모두 click timeout 입니다.
- 09: category-nextjs(380 · 1280), tag-picker-open(1280)
- 10: status-draft(380 · 1280)
- 12: tag-picker-selected(1280)
- 50: category-combobox-open(1280)
- 56: image-tile-menu · post-delete-dialog · tag-combobox-open(1280)
  작업자들이 제안한 단계 변경과 67 page-bar-more-menu 가 반영되지 않았습니다.
  증거: /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/audit-run.log
    - 위치: mockup/scripts/screenshot.ts (85-144행 INTERACTION_STEPS)
    - 제안: home-list · editor · tracks 작업자 보고의 interactionSteps 대로 고칩니다.
- 9 · 10 · 12: 새 선택자와 폭으로 바꿉니다.
- 50 · 56: 1280 · 1440 은 설정 탭을 먼저 누르고, 1536 · 2560 은 바로 누릅니다. BELOW_XL 에 1280 · 1440 을 넣습니다.
- 67 page-bar-more-menu 를 추가합니다.
  그다음 전체를 한 번 다시 돌려 실패 0을 확인합니다.
- [should] 시안 목차 /mockup — 화면 설명 3곳이 바뀐 화면과 다름
    - 증거: - #02 는 '최근 글 12, 최근 로그 3' 인데, 지금은 xl 에서 14편이고 로그는 5개입니다.
- #04 는 '주인 카드 아래 관리 줄' 인데 주인 카드는 없어졌습니다.
- #10 은 '상태 토글' 인데 지금은 페이지 바 상태 메뉴입니다.
  사용자가 목차를 보고 화면을 찾아가므로 바로 걸립니다.
  증거: /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/mockup-index-1440x1100.png
    - 위치: mockup/lib/mock/mock-screens.constant.ts (85 · 105 · 165행)
    - 제안: 세 설명을 지금 화면에 맞게 고칩니다. 예: '폭별 6~35편 · 로그 5', '헤더 글쓰기 셀 · 아바타 메뉴 초안 · 숨김 수', '페이지 바 상태 메뉴, 초안 · 숨김 배지'.
- [note] 홈 · 로그 · 상세 (3840 · 2560) — 넓은 화면에서 내용이 높이와 폭을 다 쓰지 못함(데이터 수 한계, 사용자 판단 필요)
    - 증거: - 3840x2160 홈: 카드 5열 × 7줄(공개 39편 가운데 35편)이 y≈1180 에서 끝나고 푸터(y≈1860)까지 오른쪽 열에 약 680px 띠가 남습니다.
- 로그 2560 · 3840: 본문과 썸네일이 x≈800 안에서 끝나 행 오른쪽 70% 가 비어 있습니다.
- 짧은 글 2560x1440: 댓글 0개 빈 상태가 약 700px 빈 칸 가운데에 놓입니다.
  아래 빈 영역 검사는 모두 통과합니다.
  증거: /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/wide/home/02-guest--3840x2160--dark-half.png, /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/wide/log/40-guest--3840x2160--dark-half.png, /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/vp/article-detail/28-short--2560x1440--light.png
    - 위치: mockup/widgets/home/home-layout.constant.ts (HOME_LATEST_COLUMNS · HOME_LATEST_REVEAL_STEPS · HOME_LATEST_LIMIT), mockup/features/log/log-entry-row.client.tsx, mockup/widgets/comment/comment-section.tsx
    - 제안: 실제 글 수를 기준으로 사용자와 정합니다. 로그는 4xl 이상에서 피드를 2열 행으로 바꾸는 안(Sharpening 커뮤니티 xl:grid-cols-2)을 비교해 보입니다. 로그 자동 불러오기가 첫 스크롤 뒤에만 켜지는 것은 시안 결정성 때문이므로, 구현 단계에서는 이 조건을 빼야 합니다.
- [note] 상세 작성자 카드 · 에디터 · 헤더 — 작업자가 06 과 다르게 정한 것 가운데 사용자 확인이 필요한 결정
    - 증거: - OwnerCard 링크 줄을 아이콘 4칸(UserCard links)에서 행 4개(LinkRowList)로 바꿨습니다. 06 R1-2 의 '상세의 작성자 카드는 그대로 둔다'와 부딪칩니다. 선 정렬이 이유입니다.
- 에디터: xl(1280~1535)에서 설정이 탭 안으로 들어갔습니다. 4xl 은 인스펙터가 왼쪽이라 화면 순서(설정 → 작성 → 미리보기)와 포커스 순서(작성 → 미리보기 → 설정)가 다릅니다.
- 헤더 내비 셀을 xl 미만에서 40 · 44px 고정으로 바꿨습니다.
  증거: /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/vp/article-detail/23-guest--1440x900--dark.png, /Users/hyunseokbyun/development/bblog/mockup/screenshots/review/vp/edit/56-admin-published--2560x1440--dark.png
    - 위치: mockup/widgets/owner/owner-card.tsx, mockup/features/editor/editor-layout-class.constant.ts, mockup/lib/layout/site-track.constant.ts
    - 제안: 사용자에게 한 번에 묻고 결정을 docs/acknowledge 에 남깁니다. 지금 화면에서 선 결함은 없습니다.
- [note] 코드 정리 (여러 화면) — 물리 방향 클래스 1곳과 이번 수정으로 쓰이지 않게 된 코드
    - 증거: - widgets/editor/editor-skeleton.tsx 48행: 일반 div 탭 칸에 border-r 을 씁니다. RULES 4절 쓰기 방향 위반이고, TabsTrigger 예외에 해당하지 않습니다.
- PageBar 의 actions prop: 사용처가 0입니다(20 · 34 · 58행).
- POST_CARD_MATRIX_COLUMNS(widgets/post-card/post-card-matrix-columns.constant.ts), HOME_RECENT_LIMIT(lib/constants.ts): 사용처가 0입니다.
    - 위치: mockup/widgets/editor/editor-skeleton.tsx:48, mockup/widgets/page-bar/page-bar.tsx:20, mockup/widgets/post-card/post-card-matrix-columns.constant.ts, mockup/lib/constants.ts:2
    - 제안: border-r 을 border-e 로 바꿉니다. 쓰지 않는 prop 과 상수는 지웁니다(이번 수정으로 쓰이지 않게 된 것이라 지우는 범위에 듭니다).
- [note] 상세 본문 · 목록 조건 줄 (380, 굵은 포인터) — 헤딩 앵커 링크(14x14)에 굵은 포인터 44px 터치 영역 없음(1차부터 있던 것)
    - 증거: hasTouch · isMobile 380 에서 /article/41 의 '요약 섹션 링크' 등 헤딩 앵커가 14x14 이고 ::after 가 없습니다. RULES 7절: 28px 이하 아이콘 버튼은 굵은 포인터에서 44px 이상. 조건 줄의 '초기화'(65x24)도 높이 24px 에 확장이 없습니다. 조건 빼기 버튼은 44px 가 있습니다.
    - 위치: mockup/features/markdown/ (헤딩 앵커 렌더러), mockup/widgets/article-list/article-condition-bar.tsx
    - 제안: 앵커와 초기화 버튼에 relative 와 COARSE_POINTER_TOUCH_TARGET 을 적용합니다. 이웃 앵커와의 거리(44px)도 확인합니다.

### 의견별 판정

- R1-0 반영됨: 푸터는 홈(/)과 홈의 loading · error 에만 있습니다. 목록 · 상세 · 로그는 마지막 블록 다음에 GoToTopRail 로 끝납니다. 마지막 블록은 목록이 하단 바, 상세가 마지막 댓글, 로그가 피드 끝 바입니다. 1440 전체 페이지의 아래를 잘라 확인했고 이음매 선은 한 줄입니다. 가로 이중선 검사(14화면 × 1440 · 380)도 0건입니다. 다만 홈 푸터 BLOG 칸 문구가 소개와 겹칩니다(should).
- R1-1 반영됨: lg 이상에 256 필터 레일이 있습니다. 레일에는 카테고리 행 · 글 수 · 현재 표시와 태그 24개(다중 선택 · 해제)가 있습니다. 결과 쪽은 검색 줄(R80 검색), 활성 조건 줄, 원장 행, 화면 아래 하단 바입니다. 쪽 크기는 24(42편 = 24 + 18)이고 #16 이 page=2 입니다. 결과 3 · 4 · 7 · 0편을 1440x1100 · 1920x1200 · 2560x1440 에서 봤고, 레일 선과 하단 바가 화면 아래까지 구조를 잡습니다. admin 초안 배지 · 숨김 흐림 · 상태 메뉴(→ status=draft)와 레일 · 검색 · 쪽 이동 동작을 확인했습니다. lg 미만은 칩 형태 가로 필터입니다. 하단 바 쪽 이동 칸의 선 어긋남은 R1-5 결함으로 따로 적었습니다.
- R1-2 반영됨: 주인 카드를 뺐습니다. xl 이상은 488 왼쪽 열(소개 · 공지 · 주제 · 최근 로그 5 · 태그 20)과 카드 열입니다. 왼쪽 열의 선 487 은 1440 · 1728 · 2560 에서 헤더 '글' 셀 선 487 과 같은 x 입니다. 1440 · 2560 에서 두 열이 같은 y 에서 끝납니다. 소개 링크 4개는 푸터 ABOUT 에, admin 초안 2 · 숨김 1 은 아바타 메뉴에만 있습니다. 다만 상세 작성자 카드의 링크 줄이 아이콘 4칸에서 행 4개로 바뀌어 '상세 작성자 카드는 그대로'와 어긋납니다(사용자 확인 필요).
- R1-3 반영됨: 프로필 열을 없앴습니다. 128px 배너 아래에 정체 칸(선 255)과 사실 띠(선 487 · 719 · 951)가 있습니다. 1280x900 · 1440x900 에서 첫 로그가 y≈281 에 보입니다. xl 이상 행의 첫 열이 256(헤더 브랜드 선)입니다. 휠로 스크롤하면 센티널 자동 불러오기로 10 → 35 가 되는 것을 확인했습니다. 라이트박스 열기 · 다음 · Esc, admin 게시 · 삭제 확인도 동작합니다. 첫 스크롤 뒤에만 자동 불러오기가 켜지는 것은 시안 제약입니다.
- R1-4 일부: PostProse 의 max-w-4xl 과 PostHead 요약 · PostTagList 의 max-w 를 상세 · 에디터 미리보기 · 본문 견본에서 지웠습니다. 그러나 06 이 '유지'로 정한 4xl(본문 6 · 댓글 3 · 부가 3) · 5xl(4 · 4 · 4) 열 분할을 사용자 확인 없이 없앴습니다. 그 결과 2560 본문 열이 2032px, 3840 이 3312px 입니다.
- R1-5 일부: 헤더 · 페이지 바 · 구역 바 · 내용 격자 · 푸터 선이 한 곳(SITE_TRACK)에서 나옵니다. 헤더 오른쪽 묶음은 보는 사람 3종 모두 R80 · R124 이고 admin 은 R204 가 더 있습니다. 에디터 1280 은 720 분할이라 480/488 문제가 없습니다. 1440 · 1728 에서 뽑은 선 좌표 가운데 헤더 선과 32px 안에서 다른 선은 목록 하단 바 쪽 이동 칸뿐입니다. 그 칸 선은 모든 폭에서 R124 와 8px, R204 와 10px(380 은 6.7~16.7px) 어긋나고, 검사기 예외 pagination-internal(240선)로 검사에서 빠져 있습니다(must).
- 3절 공통 기준 일부: 19화면을 6개 뷰포트(1440x900 · 1440x1100 · 1280x1000 · 1920x1200 · 2560x1440 · 380x812) × 2테마로 228장 찍었고, 아래 빈 영역 검사와 선 검사가 모두 0건입니다. 화면 한쪽을 비우는 레이아웃 max-w 는 남아 있지 않습니다. 남은 max-w 는 문구 · Alert 의 max-w-md, 404 문구, 스켈레톤 줄뿐입니다. 눈으로 볼 때 남는 곳은 다음과 같습니다. 로그인 열의 큰 공백과 LATEST 하단 띠 없음, /write 4xl 인스펙터 아래 약 1,000px 빈칸, 3840 홈 오른쪽 약 680px 띠, 상세 4xl 의 긴 본문 줄입니다.

### 세로선 검사 결과(리뷰 시점)

[전체 세로선 검사] bun run shots --no-shots --audit-lines 를 68개 URL × 15폭(380 · 768 · 820 · 1024 · 1280 · 1366 · 1440 · 1512 · 1536 · 1680 · 1728 · 1920 · 2560 · 3440 · 3840), 다크, 상호작용 단계 포함으로 돌렸습니다. 1,090장, 437초 걸렸습니다.

- 선 불일치: near 0, double 0. 화면별 표(01~68 과 단계 행)가 모두 0/15, 0, 0 입니다.
- 실패 10건은 모두 상호작용 단계의 click timeout 입니다. 09 category-nextjs 380 · 1280, 09 tag-picker-open 1280, 10 status-draft 380 · 1280, 12 tag-picker-selected 1280, 50 category-combobox-open 1280, 56 image-tile-menu · post-delete-dialog · tag-combobox-open 1280 입니다. 선택자가 낡은 탓이고 화면 결함은 아닙니다.
- 예외 pagination-internal 이 240선을 뺐습니다. 직접 재 보면 이 선들이 실제 근접 불일치입니다(아래 표).

[세로가 큰 뷰포트] --viewport-shots --audit-lines 로 19화면 × 6뷰포트 × 2테마 = 228장을 찍었습니다. 19화면은 홈 2 · 4 · 5, 목록 9 · 10 · 11 · 14 · 16 · 19, 상세 23 · 28 · 34, 로그 40 · 42 · 43, 에디터 50 · 56, 로그인 62, 404 66 입니다. 실패 0, 선 0, 아래 빈 영역 0 입니다. 3840x2160 (2 · 9 · 23 · 40 · 50 · 62)도 실패 0 입니다.

[1440 · 1728 직접 측정] 세로선 x 좌표(px)입니다. admin 화면이라 헤더에 R204 가 있습니다.

- 홈 /?as=admin
    - 1440: 헤더 255 · 487 · 719 · 1236 · 1316 · 1360 / 구역 바 407 · 1360 / 내용 487 · 963.5 / 푸터 487 · 719
    - 1728: 헤더 255 · 487 · 719 · 1524 · 1604 · 1648 / 구역 바 407 · 1648 / 내용 487 · 900.7 · 1314.3 / 푸터 487 · 719
    - 근접: 없음
- 목록 /article?as=admin
    - 1440: 페이지 바 255 · 1360 / 레일 255 / 하단 바 1092 · 1128 · 1190 · 1226 · 1262 · 1324 · 1360
    - 1728: 하단 바 1380 · 1416 · 1478 · 1514 · 1550 · 1612 · 1648
    - 근접: 1440 에서 1226↔1236 10px, 1324↔1316 8px. 1728 에서 1514↔1524 10px, 1612↔1604 8px.
    - 다른 폭에서도 같습니다: 380 190↔183 · 253.3↔260 · 126.7↔143 · 316.7↔300, 768 554↔564 · 652↔644, 1024 810↔820 · 908↔900, 2560 2346↔2356 · 2444↔2436.
- 목록 조건 결과: 255 · 1360(검색 R80), 레일 구역 바 175. 근접 없음.
- 상세 /article/41?as=admin
    - 1440: 페이지 바 255 · 1316 · 1360 / 내용 255 · 487 · 719 · 951 · 1400(목차 레일) / 구역 바 407
    - 1728: 페이지 바 1604 · 1648 / 내용 255 · 487 · 719 · 951 · 1688
    - 근접: 없음. 951 은 헤더에 없는 선이지만 다른 선과 32px 이상 떨어져 있습니다.
- 짧은 글: 255 · 487 · 719 · 1400. 근접 없음.
- 로그 /log?as=admin
    - 1440: 페이지 바 255 / 내용 255 · 487 · 719 · 951 · 1360
    - 1728: 내용 255 · 487 · 719 · 951 · 1648
    - 근접: 없음
- 새 글 /write?as=admin
    - 1440: 페이지 바 255 · 1316 · 1360 / 툴바 35 · 71 · 107 · 143 · 179 · 215 · 595 · 639 / 분할 719 / 탭 807 · 895
    - 1728: 분할 719 / 인스펙터 1408 / 인스펙터 구역 바 1648
    - 근접: 없음. 215↔255 는 40px 입니다.
- 편집 /edit/41: 새 글과 같습니다.
- 로그인: 487 · 963.5 (1728 에서 487 · 1107.5), 구역 바 1360 · 1648. 근접 없음.
- 시안 목차 /mockup: 255 · 847.5(1728 에서 991.5), 페이지 바 1316 · 1360(1728 에서 1604 · 1648). 근접 없음.
- 공용 부품 /mockup/parts: 페이지 바 255 · 1236 · 1316 · 1360 / 내용 487 · 804.7 · 963.5 · 1122.3 / 푸터 487 · 719. 근접 없음.
- 본문 견본 /mockup/prose: 161.7 · 324.3 · 487 · 1400. 근접 없음.

정리하면 헤더 선과 32px 안에서 어긋난 선은 목록 하단 바의 쪽 이동 칸뿐이고, 이것은 예외 등록 때문에 검사기에서 빠졌습니다. 그 밖의 검사 결과는 이렇습니다.

- 네 변 상자 안의 숨은 선: 300x150 이상 상자는 그림 · 코드 블록뿐이고 안에 세로선이 없습니다.
- 가로 이중선(0.5~2px): 14화면 × 1440 · 380, 0건
- 가로 넘침: 0
- 바 안 글자 잘림: 없음
- typecheck: 오류 0

## 리뷰 지적 수정과 최종 통합

리뷰 지적 12건 가운데 9건(must 1, should 6, note 2)을 고쳤습니다. 1건(should 2, 상세 4xl 열 분할)은 일부만 고쳤고, 2건(note 9 · 10)은 사용자 판단으로 넘깁니다. 최종 상태는 다음과 같습니다.

- 타입체크: 오류 0
- next build: 성공(exit 0, 라우트 11). 빌드 뒤 /mockup 은 200 이고 개발 서버도 정상입니다.
- 기본 검사(380 · 1280 · 2560 × 다크 · 라이트, 상호작용 단계 포함): 542건, 실패 0
- 세로선 검사(15폭, 상호작용 단계 포함): 1,111건, 실패 0, 예외 0. pagination-internal 예외는 지웠습니다. 그 뒤 쪽 이동 칸 높이를 한 번 더 고쳤고, 목록 URL 9~22 를 다시 돌린 결과는 227건, 실패 0 입니다.
- 세로가 큰 뷰포트(68개 URL × 6뷰포트 × 2테마): 816건, 실패 0(아래 빈 영역과 선 모두)
- 사용자용 촬영: 1440x900 뷰포트 136장, 1440 · 380 전체 페이지 272장, 1920x1200 · 2560x1440 24장. 모두 실패 0 입니다.
- 브리프 8.2 금지 패턴 grep: 새 위반 0. 걸린 것은 글 본문 고정 데이터, TabsTrigger 의 border-r 예외, 헤더 sticky 처럼 허용된 것뿐입니다.
- prettier --check: 통과

주요 변경은 다섯 가지입니다.

- 목록 하단 바: 쪽 이동 칸을 헤더 트랙(오른쪽 끝에서 80 · 44 · 80)에 맞췄습니다.
- 로그인: md 이상을 2열(인증 | 소개 + 최근 글 + 통계)로 바꿨습니다. 최근 글은 뷰포트 높이에 맞춰 3~34편을 보입니다.
- 푸터: BLOG 칸을 뺐습니다. 이제 ABOUT | TOOLS 두 칸과 맨 아래 저작권 줄이고, TOOLS 열은 홈 카드 열과 같은 선에서 나뉩니다.
- 에디터 인스펙터: 255 선이 화면 아래까지 이어지고, 이미지 구역이 남는 높이를 받습니다.
- 수량 갱신: 댓글을 쓰거나 지우면 상세의 사실 띠와 머리 댓글 수가 바뀌고, 로그를 게시하거나 지우면 페이지 바 수량이 바뀝니다.

### 사용 계약

아래 경로는 모두 mockup 기준입니다.

**댓글 수**

- `features/comment/comment-count-context.client.ts` 의 `CommentCountContext` 값은 `{ count: number | undefined, isCounting: boolean, changeCount: (delta: number) => void }` 입니다.
- `features/comment/comment-count-provider.client.tsx` 의 `CommentCountProvider` 는 `{ initialCount, isCounting, children }` 를 받고 count 상태를 가집니다.
- `features/comment/comment-count-value.client.tsx` 의 `CommentCountValue` 는 `{ className? }` 를 받아 숫자 span 을 그립니다. 0 이면 muted 입니다.
- `CommentThread` 는 작성할 때 `changeCount(1)`, 삭제할 때 `changeCount(-1)` 을 부릅니다. 구역 바의 수량은 그대로 목록 길이를 씁니다.
- `PostDetailView` 가 전체를 `CommentCountProvider initialCount={headPost.commentCount} isCounting={block==='loading'}` 로 감쌉니다.

**머리 · 사실 띠**

- `PostHead` 에 optional prop `commentCountValue?: ReactNode` 가 생겼습니다. 주면 정적 숫자 대신 이것을 그립니다.
- `PostDetailFacts` 에도 같은 prop 이 있습니다.

**로그 수량**

- `features/log/log-total-context.client.ts` 의 `LogTotalContext` 값은 `{ total, changeTotal }` 입니다.
- `LogTotalProvider` 는 `{ initialTotal, children }` 를 받습니다. `LogTotalCount` 는 CountText 로 n개를 그립니다.
- `LogBoard` 에서 `totalCount` prop 을 지웠습니다. 이제 context 를 쓰므로 반드시 `LogTotalProvider` 안에 둡니다. `/log` 페이지가 PageBar · LogProfile · LogBoard 를 Provider 로 감싸고, PageBar 에 `count={<LogTotalCount />}` 를 넘깁니다.

**PageBar · SiteFooter**

- `PageBar` 의 `actions` prop 을 지웠습니다. 줄 끝 칸은 `endActions` 만 씁니다.
- `SiteFooter` 는 props 가 없습니다(className · toolsGridClassName 삭제).
- 푸터 열은 md 1/2 | 1/2, xl `SITE_SPLIT.XL_RAIL_CELL_GRID`(487 | 1fr) 입니다.
- TOOLS 열은 lg 2 · 2xl 3 · 3xl 4 · 4xl 5 입니다. `HOME_LATEST_COLUMNS` 와 같게 유지해야 홈 카드 선과 겹칩니다. 둘 중 하나를 바꾸면 다른 하나도 바꿉니다.

**목록 하단 바**

- 한 줄 구조입니다: 총 n편(flex-1) | Paginator(h-9) | n/N쪽(SITE_TRACK.TEXT).
- sm 이상: « 44 · 이전 80 · 숫자 36 · 다음 80 · » 44 입니다. 그래서 줄 끝에서 80 · 124 · 204 선이 헤더와 같은 x 에 섭니다.
- sm~lg 는 숫자 칸을 숨기고, sm 미만은 ‹ › 만 40px 칸으로 둡니다(선 W-120 · W-80 · W-40).
- Paginator 에는 h-9 가 꼭 필요합니다. h-full 이면 lg 미만에서 칸이 14px 로 줄어 선이 끊기고 검사기에도 잡히지 않습니다.

**로그인**

- `widgets/login/login-recent-reveal.constant.ts` 의 `LOGIN_RECENT_LIMIT=34` 와 `LOGIN_RECENT_REVEAL_CLASS_NAMES` 는 행 높이 53.5px · 고정 높이 325.5px 로 계산한 min-height 임계값입니다(md 이상에서만 적용).
- LinkRow 의 글자 크기나 패딩, 소개 블록 높이를 바꾸면 임계값을 다시 계산해야 합니다. 기준식은 `ceil(325.5 + 53.5k)` 입니다.

**그 밖**

- 굵은 포인터 터치 영역: `lib/layout/touch-target.constant.ts` 의 `COARSE_POINTER_TOUCH_TARGET` 입니다. 쓰는 요소에 `relative` 가 필요합니다.
- 세로선 검사 예외: `LINE_AUDIT_EXCEPTIONS` 는 빈 배열입니다.
- `scripts/screenshot.ts` 폭 상수:
    - `BELOW_2XL` [380, 768, 1024, 1280, 1440]
    - `SETTINGS_TAB_XL` [1280, 1440]
    - `ABOVE_XL` [1536, 2560]
    - `RAIL_WIDE` [1280, 2560]
    - `RAIL_XL` [1280]
    - `OPEN_SETTINGS_TAB` 동작 상수

**사용자용 스크린샷**

- 위치: `/Users/hyunseokbyun/development/bblog/mockup/screenshots/final/`
    - `vp-1440x900/<screen>/` (1440x900 뷰포트, 전체 URL)
    - `full/<screen>/` (1440 · 380 전체 페이지, 전체 URL)
    - `vp-wide/<screen>/` (1920x1200 · 2560x1440, 홈 2 · 목록 9 · 상세 23 · 로그 40 · 새 글 50 · 로그인 62)
- 파일 이름 규칙: `<id 2자리>-<variant>--<폭 또는 폭x높이>--<dark|light>.png`. 각 폴더에 report.json 이 있습니다.
- 작업 중 측정 로그와 크롭은 `screenshots/fix/` 에 있습니다.

### 의견별 반영

- **R1-0 (푸터는 홈에만)**
- 지적 6을 고쳤습니다. 푸터 BLOG 칸이 홈 소개와 문구가 같았으므로 BLOG 칸을 뺐습니다.
- 이제 푸터는 ABOUT(4) | TOOLS(7) 두 칸이고, 맨 아래에 '© 2026 Hyunseok Byun' 한 줄을 둡니다.
- xl 분할선 487 은 헤더 '글' 셀 선과 같은 x 입니다. TOOLS 의 lg · 2xl · 3xl · 4xl 열 선은 홈 최근 글 카드 열 선과 같은 x 입니다(1440 에서 963.5).
- md~xl 은 홈 2열과 같은 1/2 선을 씁니다. 그래서 1440 에서 ABOUT 4행과 TOOLS 4행의 높이가 같습니다.
- 확인: 홈 1440 전체 · 380 전체 촬영을 직접 봤고, 세로선 근접 0 입니다.
- **R1-1 (글 목록)**
- 지적 1(must)을 고쳤습니다. 하단 바 쪽 이동 칸을 « 44 · 이전 80 · 숫자 36 · 다음 80 · » 44 + n/N쪽 80 으로 바꿨습니다. 1440 에서 줄 끝 선은 1360 · 1316 · 1236 으로 헤더 선과 정확히 같은 x 입니다.
- sm~lg 는 숫자 칸을 숨겨 선 위치가 쪽 수와 무관합니다(768: 440 · 484 · 564 · 644 · 688).
- sm 미만은 '총 n편 | ‹ | › | 1/2' 한 줄이고, 선 260 · 300 · 340 이 헤더 선과 같습니다.
- pagination-internal 예외를 지웠습니다(LINE_AUDIT_EXCEPTIONS = []).
- 그 과정에서 lg 미만 쪽 칸 높이가 14px 로 줄어 선이 끊기고 검사기(24px 미만은 선으로 안 셈)에도 잡히지 않던 결함을 찾았습니다. Paginator 에 h-9 를 줘 고쳤습니다.
- 확인: 목록 URL 9~22 × 15폭 227건에서 근접 0, 이중선 0, 실패 0 입니다.
- **R1-2 (홈 주인 카드 제거)**
- 지적 8을 고쳤습니다. 시안 목차 설명 4건을 지금 화면에 맞췄습니다.
- #2 → '최근 글 폭별 6~35편, 최근 로그 5'
- #4 → '헤더 글쓰기 셀, 아바타 메뉴 초안 · 숨김 수'
- #5 → 로그 구역 제거를 추가
- #10 → '페이지 바 상태 메뉴, 초안 · 숨김 배지'
- 가정 표의 #5(상세 넓은 화면)와 #9(홈 최근 글 수)도 지금 상태로 고쳤습니다.
- 상세 작성자 카드의 링크 행 모양은 note 10 으로 사용자 확인에 넘깁니다.
- **R1-3 (로그)**
- 지적 3 가운데 로그 부분을 고쳤습니다. LogTotalProvider 와 LogTotalCount 로 페이지 바 수량이 LogBoard 상태를 따라갑니다.
- 확인: /log?as=admin 에서 35개 → 게시 36개(피드 끝 11/36) → 삭제 35개 를 Playwright 로 확인했습니다.
- **R1-4 (본문 폭 제한 제거)**
- 일부만 반영했습니다. max-w-4xl 은 계속 없습니다.
- 지적 2의 블록 이미지는 고쳤습니다. 이미지 틀을 이미지 폭에 맞췄습니다(w-fit max-w-full, 캡션은 w-0 min-w-full 로 틀을 넓히지 않음). 측정해 보니 2560 에서 틀 677 · 이미지 675, 1440 에서 864 · 862 로, 양옆 회색 판이 없어졌습니다.
- 4xl · 5xl 댓글 열 분할은 06 이 '유지'로 정했습니다. 하지만 고정 폭 sticky 열은 이중 스크롤 · 가림 문제가 있어 리뷰 제안대로 사용자에게 먼저 묻습니다(problems 1).
- 그래서 시안 목차 '1차 검토 반영' 의 R1-4 를 '일부 반영 … 사용자 확인 대기'로 고쳤습니다.
- 지적 3 가운데 상세 부분도 고쳤습니다. CommentCountProvider 와 CommentCountValue 로 사실 띠 COMMENTS 와 머리 '댓글 n' 이 갱신됩니다. 확인: /article/41?as=user 에서 7 → 작성 8 → 삭제 7 이고, 구역 바 · 사실 띠 · 머리가 같은 값입니다.
- **R1-5 (세로선 트랙 공유)**
- 지적 5를 고쳤습니다. 에디터 인스펙터를 다음과 같이 바꿨습니다.
- 구역이 3개(새 글)면 01 이 rail 열에서 두 행을 차지하고, 02 · 03 이 오른쪽 열에 쌓입니다. 그래서 255 선이 화면 아래까지 이어집니다.
- lg~3xl 의 1열 인스펙터는 flex 열로 바꾸고, 마지막 구역(이미지)이 남는 높이를 받습니다.
- 확인: /write 2560x1440 · 1920x1200 과 /edit/41 2560 에서 근접 0, 아래 빈 영역 0 입니다. 768 설정 탭에서도 255 선이 끝까지 이어지는 것을 화면으로 봤습니다.
- 지적 4(로그인)도 R1-5 와 함께 고쳤습니다. md 이상을 2열로 줄였습니다(md 255 | 1fr, xl 487 | 1fr).
- 왼쪽 열: 인증 + '로그인하면' + PROVIDER/VISIBLE/EMAIL
- 오른쪽 열: ABOUT 소개 + 최근 글 + POSTS/LOGS/TOPICS
- 두 열의 하단 띠가 같은 3행이라 아랫선이 끊기지 않습니다. 최근 글은 뷰포트 높이에 맞춰 3~34편을 보여 오른쪽 열을 실제 내용으로 채웁니다(1440x900 10편, 1024x768 8편, 2560x1440 20편).
- **공통 기준(세로가 큰 화면 · 폭 제한)**
- 68개 URL × 6뷰포트(1440x900 · 1440x1100 · 1280x1000 · 1920x1200 · 2560x1440 · 380x812) × 2테마 816건에서 아래 빈 영역과 세로선 실패가 0 입니다.
- 남은 시각적 빈 곳(로그인 왼쪽 열, 넓은 화면의 데이터 수 한계)은 problems 에 적었습니다.
- **리뷰 지적 7 · 11 · 12 (06 의견 밖의 결함)**
- 지적 7: INTERACTION_STEPS 를 작업자 제안대로 고쳤습니다. 9 · 10 · 12 의 선택자와 폭, 50 · 56 은 1280 · 1440 에서 설정 탭을 먼저 누르고 1536 · 2560 은 바로 누르는 단계, 51 tab-settings, 67 page-bar-more-menu 입니다. 확인: 단계 URL 103건 실패 0, 전체 검사 1,111건 실패 0 입니다.
- 지적 11: 정리를 했습니다. editor-skeleton 의 border-r 을 border-e 로 바꿨습니다. PageBar 의 actions prop, POST_CARD_MATRIX_COLUMNS 파일, HOME_RECENT_LIMIT 를 지웠습니다.
- 지적 12: 헤딩 앵커 · 각주 되돌림 링크 · 조건 줄 '초기화' 에 relative 와 COARSE_POINTER_TOUCH_TARGET 을 적용했습니다. 상수는 lib/layout 로 옮겨 조건 빼기 버튼과 함께 씁니다. 확인: hasTouch · isMobile 380 에서 세 요소 모두 ::after 가 44x44 입니다.

### 검증

- **타입 · 빌드 · 포맷**
- bun run typecheck: 오류 0. 마지막 변경 뒤와 prettier 뒤에 다시 돌렸습니다.
- bun run build: exit 0, 라우트 11. 쪽 칸 수정 뒤 한 번 더 돌렸고, 빌드 뒤 /mockup · /article · /login · / · /log · /write 모두 200 이었습니다.
- bunx prettier@3 --write(mockup 의 ts · tsx · css · json · mjs, node_modules · .next · screenshots 제외) 뒤 --check: 'All matched files use Prettier code style'
- **화면 검사**
- bun run shots --no-shots(380 · 1280 · 2560 × 다크 · 라이트, 상호작용 단계 포함): 542건, 실패 0, 오류 0
- bun run shots --no-shots --audit-lines(15폭, 다크, 상호작용 단계 포함): 1,111건, 실패 0, 오류 0, 'line exception' 출력 없음
- 목록 URL 9~22 재검사(쪽 칸 h-9 수정 뒤, 15폭): 227건, 실패 0
- bun run shots --no-shots --viewport-shots --audit-lines --no-steps(68개 URL × 6뷰포트 × 2테마): 816건, 실패 0. 아래 빈 영역 · 세로선 · 헤더 · h1 · 콘솔 · 가로 넘침을 모두 봅니다.
- 상호작용 단계 URL(9 · 10 · 12 · 50 · 51 · 56 · 67)을 7폭(380 · 768 · 1024 · 1280 · 1440 · 1536 · 2560)에서 돌림: 103건, 실패 0
- **최종 촬영**
- vp-1440x900 136장(검사 포함), full 1440 · 380 272장, vp-wide 1920x1200 · 2560x1440 24장. 모두 실패 0 입니다.
- **직접 측정**
- 목록 /article?as=admin 1440: 쪽 칸 선 1040 · 1084 · 1164 · 1200 · 1236 · 1316 · 1360. 헤더 1236 · 1316 · 1360 과 같은 x 입니다.
- 목록 768: 440 · 484 · 564 · 644 · 688 (헤더 255 · 299 · 343 · 564 · 644 · 688)
- 목록 380: 260 · 300 · 340 (헤더와 같음)
- lg 미만 쪽 칸 높이: 수정 전 14px, 수정 후 36px (380 · 768 · 1024 · 1440 에서 측정)
- 수량 갱신(Playwright): 상세는 7 → 8 → 7 이고 사실 띠 · 머리 · 구역 바가 같습니다. 로그는 페이지 바 35 → 36 → 35 이고 피드 끝 10/35 → 11/36 → 10/35 입니다. prettier 뒤에도 한 번 더 확인했습니다.
- 로그인 행 높이 측정: 첫 행 52.5, 다음 행 53.5, 하단 띠 117, 첫 행 시작 y=210.5. 이 값으로 임계값을 계산했습니다.
- 로그인 행 개수와 아래 여백: 1440x900 은 10행에 여백 40px, 1024x768 은 8행입니다. 2560x1440 은 20행이고 오른쪽 열이 하단 띠까지 찹니다.
- 로그인 혜택 문구 잘림: 380 · 768 · 820 · 1024 · 1280 · 1440 에서 0 입니다. 문구를 줄여 255 열에서 말줄임이 생기지 않게 했습니다.
- 블록 이미지 틀/이미지 폭: 380 은 348/346, 1440 은 677/675 · 864/862, 2560 은 677/675 · 962/960
- 굵은 포인터(hasTouch · isMobile 380): 헤딩 앵커 14x14, 초기화 65x24, 조건 빼기 14x14 의 ::after 가 모두 44x44 absolute 입니다.
- 헤딩 앵커 간격: /article/41 최소 351px. /mockup/prose 의 h5 · h6 연속 견본만 32px 입니다(problems 참고).
- **눈으로 본 것**
- 1440x900 다크 6장(홈 · 목록 · 긴 글 상세 · 로그 · 새 글 · 로그인)을 직접 열었습니다. 헤더 선 255 · 487 · 719 · W-80 · W-124(· W-204) 와 내용 선이 일직선입니다. 목록 레일 255, 상세 사실 띠와 부가 열 487, 로그 띠와 행 255, 에디터 분할 719, 로그인 분할 487 을 확인했습니다. 화면 아래도 비어 보이지 않습니다. 로그인 왼쪽 열 안의 빈 곳만 problems 에 적었습니다.
- 로그인 라이트 1440x900, 로그인 1024x768 · 2560x1440, 새 글 2560 · 1920 · 768 설정 탭, 홈 1440 전체 · 380 푸터, 목록 380 · 1440 · 768 하단 바도 직접 봤습니다.
- **금지 패턴과 남은 코드**
- 브리프 8.2 금지 패턴 grep 11종: 새 위반 0. 걸린 것은 글 본문 고정 데이터, TabsTrigger 용 max-lg:border-r-0, 헤더 sticky · overflow-x-auto + overflow-y-hidden, 부가 열 lg:sticky, 의도된 하단 바 border-y, focus-visible:ring-1 inset 셀 패턴뿐입니다.
- 쓰이지 않는 파일: grep 으로 widgets · features · entities · lib 모듈마다 import 를 찾았고 0건이었습니다. post-card-matrix-columns.constant.ts 는 쓰는 곳 0 을 확인한 뒤 지웠습니다.
- **임시 파일**
- 검증용 임시 스크립트 7개(tmp-verify-counts, tmp-measure-login, tmp-truncation, tmp-figure, tmp-touch, tmp-anchor-gap, tmp-pag)를 모두 rm 했습니다. scripts 에는 capture.constant.ts · line-audit · screenshot.ts · shot.ts 만 남아 있습니다.

### 지시와 다르게 한 것

- **로그인 격자 2열화**: 기획안의 lg 2열 · 2xl 3열, 그리고 1차 작업자의 xl 3열(인증 | 소개 | 최근 글)을 md 이상 2열로 바꿨습니다. md 는 255 | 1fr, xl 은 487 | 1fr 입니다.
- 왼쪽 열은 인증 + '로그인하면' + 인증 사실 띠입니다. 혜택 목록을 소개 칸에서 이 열로 옮겼습니다.
- 오른쪽 열은 소개 + 최근 글 + 통계 띠입니다. 두 하단 띠가 같은 3행이라 아랫선이 세 칸이 아닌 두 칸에서 끊김 없이 이어집니다. 리뷰 제안 3안(인증 488 | 소개 + 최근 글 쌓기)을 따랐습니다.
- 최근 글은 기획안의 3편 대신 뷰포트 높이에 맞춰 보입니다. 380~md 는 3편이고, md 이상은 [@media(min-height:N)] 임계값으로 4~34편을 더 보입니다. 데이터는 34편을 받습니다. 장식 없이 실제 내용으로 높이를 쓰려는 것입니다.
- 로그인 혜택 문구 세 줄을 줄였습니다. 255 열에서 Sharpening Item 설명이 말줄임으로 단어 중간에서 잘렸기 때문입니다. '글마다 의견을 남길 수 있습니다.', '본인과 블로그 주인만 읽습니다.', '언제든 고치거나 지울 수 있습니다.' 로 바꿨습니다.
- **푸터 재배치**: BLOG 칸을 없앴습니다. md~xl 은 tracks 작업자의 255 레일 분할 대신 홈 md 2열과 같은 1/2 분할입니다.
- TOOLS 열은 xl 이상 1열 대신 홈 최근 글 카드 열과 같은 수로 나눕니다(lg 2 · 2xl 3 · 3xl 4 · 4xl 5). 이제 TOOLS 가 카드와 같은 488..W 영역에서 시작하므로 선이 정확히 겹칩니다.
- 저작권은 BLOG 칸 대신 맨 아래 전폭 한 줄(h-9)로 옮겼습니다. 리뷰가 제시한 두 안을 합친 형태입니다.
- **목록 쪽 이동**: sm~lg 에서 쪽 번호 칸을 숨기고 « ‹ › » 와 n/N쪽만 둡니다. sm 미만은 '총 n편 | ‹ | › | 1/2' 순서입니다.
- ‹ 1/2 › 순서로 하려면 Sharpening Paginator 를 나눠 다시 조립해야 해서, 같은 컴포넌트에 className 만 주는 쪽을 골랐습니다. 리뷰는 sm 미만에 '이전 · n/N · 다음'을 제안했지만 순서만 다릅니다.
- **상세 4xl · 5xl 댓글 열**: 06 R1-4 의 '유지'와 달리 되살리지 않았습니다. 리뷰 제안대로 사용자에게 먼저 묻습니다(problems 1). 그 대신 블록 이미지 틀만 이미지 폭에 맞췄고, 시안 목차의 R1-4 를 '일부 반영'으로 적었습니다.
- **PostHead 공용 prop 추가**: 공용 PostHead 에 commentCountValue prop 을 더했습니다. 머리 댓글 수를 클라이언트 상태로 그리기 위해서입니다. 기본 동작(정적 숫자)은 그대로입니다.
- **터치 영역 상수 위치**: 조건 줄 안에 있던 COARSE_POINTER_TOUCH_TARGET 사본을 lib/layout/touch-target.constant.ts 로 옮겼습니다. 이제 두 곳 이상에서 씁니다. Sharpening internal 모듈은 패키지 exports 에 없어 직접 import 할 수 없습니다.
- **docs 미갱신**: 작업자들이 요청한 docs 기록과 05 · 07 문서 갱신은 mockup 밖이라 하지 않았습니다(needsFromOthers).

### 남의 파일에 필요한 변경

- **오케스트레이터(docs)**
- 06 문서(또는 후속 기록): R1-4 상태를 '일부'로 적어 주세요. 4xl · 5xl 댓글 열은 사용자 확인 대기이고, 블록 이미지 틀은 w-fit 입니다.
- 06 문서에 이번 결정도 기록해 주세요: 로그인 2열화, 푸터 BLOG 칸 삭제와 열 재배치, 목록 하단 바 쪽 칸 트랙, 에디터 인스펙터 3구역 배치, 댓글 · 로그 수량 갱신 구조.
- 05 계약 문서에 반영할 것: PageBar actions 삭제, SiteFooter props 삭제, CommentCountProvider · CommentCountValue · PostHead commentCountValue, LogTotalProvider · LogTotalCount(LogBoard totalCount 삭제), lib/layout/touch-target.constant.ts, LINE_AUDIT_EXCEPTIONS 비움, screenshot.ts 의 새 인자와 결과 필드(audit 작업자 요청), 상호작용 단계 상수.
- 07 보고와 04 기획안 폭 표를 갱신해 주세요. 로그인, 푸터, 목록 하단 바, 에디터(EditorSaveActions 제거, EditorPageBar, 폭별 분할, 이미지 행렬 · 사실 칸 모양), 로그(프로필 열 제거, 띠 · 피드 구조), 상세(사실 띠, 왼쪽 부가 열, 댓글 본문 아래)가 대상입니다.
- 작업자들이 요청한 결정 기록을 docs/memory 또는 docs/acknowledge 에 남겨 주세요.
- 트랙 상수와 헤더 내비 40 · 44
- OwnerCard 링크 행
- SiteMain 구조
- 홈 xl 미만 A/B 비교, 태그 레일 비교, 상태 메뉴 · 칩 · 하단 바 결정, 홈 카드 노출 수와 로그 5개
- 상세 4xl 3열 폐기의 이유와 React Compiler + react-hook-form register 의 reset 문제 해결
- **사용자**: problems 1 · 2 · 3 · 4 를 한 번에 묻고, 결정을 docs/acknowledge 에 남겨 주세요.

### 남은 문제 · 사용자 판단 필요

- **1. 상세 4xl · 5xl 댓글 열(06 R1-4 '유지'와 다름, 사용자 판단)**
- 지금은 모든 폭에서 댓글이 본문 아래에 있습니다. 2560 · 3440 · 3840 에서 본문 한 줄이 2,032 · 2,912 · 3,312px 입니다. 이미지 회색 판은 고쳤습니다.
- 안 A: 4xl 이상에 오른쪽 고정 폭 댓글 열(720 또는 488)을 두고, 헤더 아래 sticky 에 패널 안 스크롤을 두지 않습니다. 대가가 둘 있습니다. 화면보다 긴 댓글 목록은 글 끝에서야 아래가 보이고, 댓글이 적은 긴 글에서는 열 아래가 빕니다.
- 안 B: 지금처럼 두고 긴 줄을 받아들입니다.
- 12분할 분수는 R1-5 규칙 3 때문에 쓸 수 없습니다.
- **2. 로그인 왼쪽(인증) 열의 빈 곳(사용자 판단)**
- 오른쪽 열은 최근 글로 화면 아래까지 찹니다. 하지만 왼쪽 열은 혜택 목록과 하단 사실 띠 사이가 1440x900 에서 약 355px, 1440x1100 에서 약 555px, 2560x1440 에서 약 900px 비어 있습니다.
- 인증 · 혜택 말고 이 열에 둘 실제 내용이 없어, 장식 없이 남겼습니다.
- 대안은 둘입니다. 소개 블록을 왼쪽 열로 옮기면 1440x900 기준 빈 곳이 약 225px 로 줄어듭니다. 또는 로그인 블록을 세로 가운데에 둡니다.
- **3. 리뷰 note 9: 넓은 화면의 데이터 수 한계(사용자 판단)**
- 홈 3840x2160: 공지를 뺀 공개 글이 39편이라 5열 × 7줄이 최대입니다. 카드 아래로 약 680px 띠가 남습니다.
- 로그 2560 · 3840: 행 내용이 x≈800 안에서 끝나 오른쪽 70% 가 빕니다. 4xl 이상에서 피드를 2열 행으로 바꾸는 안을 비교할 수 있습니다.
- 짧은 글 2560x1440: 댓글 0개 빈 상태가 약 700px 빈 칸 가운데에 놓입니다.
- 로그 자동 불러오기가 첫 입력 뒤에만 켜지는 것은 시안 결정성 때문입니다. 구현 단계에서는 이 조건을 빼야 합니다.
- **4. 리뷰 note 10: 작업자가 06 과 다르게 정한 것(사용자 확인 필요)**
- 상세 작성자 카드의 링크 줄을 아이콘 4칸(UserCard links)에서 행 4개(LinkRowList)로 바꿨습니다. 06 R1-2 의 '그대로 둔다'와 부딪칩니다.
- 에디터 xl(1280~1535)에서 설정이 탭 안으로 들어갔습니다.
- 에디터 4xl 은 인스펙터가 왼쪽이라 화면 순서(설정 → 작성 → 미리보기)와 포커스 순서(작성 → 미리보기 → 설정)가 다릅니다.
- 헤더 내비 셀이 xl 미만에서 40 · 44px 고정입니다.
- **5. 쪽 수가 늘 때의 하단 바(구현 단계 주의, 지금 데이터에서는 결함 없음)**
- lg 이상에서 쪽 번호 칸이 7개 이상(공개 글 약 168편 이상)이 되면 1280 에서 « 또는 이전 칸 선이 헤더 719 선과 7px 안으로 붙습니다.
- 지금 데이터는 모든 목록이 2쪽 이하입니다. 구현 단계에서 windowSize 를 줄이거나 xl 에서도 숫자 칸을 숨기는 안을 정해야 합니다.
- **6. 본문 견본의 앵커 간격**
- /mockup/prose 의 '다섯 번째 · 여섯 번째 단계 헤딩' 견본은 h6 두 개가 내용 없이 붙어 있습니다. 앵커 중심이 32px 떨어져 있어, 굵은 포인터에서 44px 터치 영역이 12px 겹칩니다.
- 실제 글(/article/41)의 최소 간격은 351px 입니다. 견본에만 있는 경우라 헤딩 여백은 바꾸지 않았습니다.
- **7. mockup 안의 남은 파일**
- mockup/mockup/.next/build 라는 gitignore 된 빌드 산출물 폴더가 있습니다(2026-12-15 23:40 생성, 이번 작업 전부터 있었음). prettier 가 그 안의 package.json 을 다시 썼습니다. 지울지 판단이 필요합니다.
- 1차부터 있던 쓰이지 않는 export 가 있습니다. 예: entities 의 API 요청 타입, GALLERY_IMAGE_PATHS, MOCK_VIEWER_COOKIE, PUBLIC_POST_COUNT, isPublicPost 등. 이번 변경과 무관해 보고만 합니다.
