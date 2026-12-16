export type MockupReviewItem = {
    id: string
    screen: string
    opinion: string
    decision: string
    href: string
}

export const MOCKUP_REVIEW_DOC_PATHS = [
    'docs/memory/redesign-v2/06-review-round-1.md',
    'docs/memory/redesign-v2/09-review-round-2.md',
    'docs/memory/redesign-v2/11-review-round-3.md',
] as const

export const MOCKUP_REVIEW_ITEMS = [
    {
        id: 'R1-0',
        screen: '전역',
        opinion: '하단 푸터(Blog · About · Tools)가 모든 페이지에 붙는데 메인에만 있으면 된다',
        decision: '푸터를 (site) 레이아웃에서 빼고 홈만 그린다. 목록 · 상세 · 로그는 마지막 블록 다음에 문서 끝 레일로 끝난다.',
        href: '/?as=guest',
    },
    {
        id: 'R1-1',
        screen: '글 목록',
        opinion: '화면 세로가 900px 을 넘으면 아래가 비어 보인다',
        decision: 'lg 이상은 필터 레일(256) + 목록형(원장) 결과 + 화면 아래에 붙는 하단 바. 쪽 크기를 24 로 올린다.',
        href: '/article?as=guest',
    },
    {
        id: 'R1-2',
        screen: '홈',
        opinion: '내 프로필(POSTS · LOGS · TOPICS 통계와 버튼 4개)은 없어도 된다',
        decision: '홈에서 주인 카드를 뺀다. 소개 링크는 홈 푸터 ABOUT 이, admin 초안 · 숨김 수는 헤더 아바타 메뉴가 맡는다.',
        href: '/?as=admin',
    },
    {
        id: 'R1-3',
        screen: '로그',
        opinion: '왼쪽 프로필 열을 줄이거나, 위에 프로필 · 아래에 글이 무한 스크롤로 나오면 더 깔끔하다',
        decision: '프로필 열을 없애고 위에 낮은 프로필 띠, 아래에 풀폭 피드를 둔다. 다음 쪽은 센티널이 보이면 자동으로 불러온다.',
        href: '/log?as=guest',
    },
    {
        id: 'R1-4',
        screen: '글 본문',
        opinion: 'PostProse 의 max-w-4xl 때문에 고해상도에서 잘린 느낌이 난다',
        decision:
            'max-w-4xl 을 없애 본문이 놓인 칸의 폭을 다 쓴다(상세, 에디터 미리보기, 본문 견본). 4xl · 5xl 의 댓글 열 분할은 두지 않는다(2차 R2-3 에서 그대로 두기로 정함).',
        href: '/mockup/prose',
    },
    {
        id: 'R1-5',
        screen: '전역',
        opinion: '헤더 글 셀의 오른쪽 선과 그 아래 BLOG | NOTICE 의 선이 약 10px 어긋난다. 선은 위치를 맞춰 쓴다',
        decision:
            '모든 세로선을 한 트랙(레일 256 · 셀 232 · 오른쪽 끝에서 80 · 44 · 80)에서 만든다. xl 이상 주 분할선은 255 · 487 · 719 위에 둔다. 헤더 오른쪽 묶음은 보는 사람과 무관하게 같은 트랙이다.',
        href: '/mockup/parts',
    },
    {
        id: '공통',
        screen: '전역',
        opinion: '세로가 900px 보다 큰 화면에서 본다',
        decision:
            '내용이 화면보다 짧아도 열의 선과 하단 바가 화면 아래까지 구조를 잡는다. max-w 로 한쪽을 비우지 않는다. 확인 폭에 1440 을 넣고 뷰포트 촬영을 더한다.',
        href: '/article?as=guest&categoryId=3',
    },
    {
        id: 'R2-1',
        screen: '글 상세',
        opinion: '왼쪽 사용자 패널을 WRITTEN 칸의 폭만큼 줄인다',
        decision:
            '반영. 작성자 카드 · 이전 · 다음 글 · 같은 카테고리 글 패널을 lg 이상 모든 폭에서 레일 폭 256 으로 줄인다. 패널 오른쪽 선이 헤더 브랜드 셀 · 페이지 바 첫 셀 · WRITTEN 칸의 선과 일직선이고 본문이 남는 폭을 다 쓴다. 패널은 헤더 아래에 고정되고 세로가 짧은 화면에서는 이전 · 다음 글과 관련 글만 고정된다.',
        href: '/article/41?as=guest',
    },
    {
        id: 'R2-2',
        screen: '헤더',
        opinion: '글쓰기가 가능한 계정이면 사용자 메뉴에 글쓰기 버튼이 있으면 한다. 이어서: ADMIN 에게 보이는 글쓰기가 이미 있으면 그대로 둔다',
        decision: '변경 없음. admin 헤더의 글쓰기 셀을 유지하고 아바타 메뉴에는 넣지 않는다.',
        href: '/?as=admin',
    },
    {
        id: 'R2-3',
        screen: '글 상세',
        opinion: '2560px 이상에서 본문 한 줄이 2,000px 를 넘는다. 어떻게 할까',
        decision: '그대로 둔다. 2560px 이상의 상세 배치는 바꾸지 않는다.',
        href: '/article/41?as=guest',
    },
    {
        id: 'R2-4',
        screen: '로그인',
        opinion: '왼쪽 열의 로그인하면 목록 아래가 1440x900 에서 약 355px 빈다. 소개 블록을 왼쪽 열로 옮긴다',
        decision:
            '반영. 왼쪽 열은 인증 · 로그인하면 · 소개 · 사실 띠 순서이고 오른쪽 열은 최근 글이 맨 위부터 시작한다. 왼쪽 열의 빈 곳은 약 231px 로 줄었고 두 열의 하단 띠와 세로선은 그대로다.',
        href: '/login?as=guest',
    },
    {
        id: 'R2-5',
        screen: '로그',
        opinion: '2560px 이상에서 행 내용이 왼쪽 약 30% 에 모이고 오른쪽이 빈다. 어떻게 할까',
        decision: '그대로 둔다. 2560px 이상의 로그 행은 바꾸지 않는다.',
        href: '/log?as=guest',
    },
    {
        id: 'R3-1',
        screen: '홈 푸터',
        opinion:
            'TOOLS 격자의 마지막 항목(일본어 이력서/경력기술서 생성기)에 아랫선이 없다. 화면이 좁아져 맨 아래 줄이 되면 없는 게 맞지만 지금 폭에서는 칸이 닫히지 않는다',
        decision:
            '반영. 아랫선은 격자가 열의 아래 끝에 닿을 때만 잘리고, 열이 더 길면 마지막 줄의 아랫선이 보여 칸이 닫힌다(폭 1 · 2 · 3 · 4 · 5열 모두). 같은 원인의 목록(공지 · 주제 · 로그, 로그인 최근 글, 시안 목차 레일, 댓글, 본문 견본)도 고쳤고 선 검사에 열린 끝 · 가로 이중 선 검사를 더했다.',
        href: '/?as=guest',
    },
    {
        id: 'R3-2',
        screen: '전역',
        opinion: '어드민 페이지들은 어떻게 접근할 수 있는가(질문)',
        decision:
            '답변. 주소에 ?as=admin 을 붙이면 되고 쿠키로 유지된다. admin 전용 화면은 /write, /edit/41, /edit/43 이고 자세한 방법은 아래 시안 보는 법의 ADMIN 칸에 적었다.',
        href: '/write?as=admin',
    },
] as const satisfies readonly MockupReviewItem[]
