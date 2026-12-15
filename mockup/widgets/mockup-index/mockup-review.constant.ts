export type MockupReviewItem = {
    id: string
    screen: string
    opinion: string
    decision: string
    href: string
}

export const MOCKUP_REVIEW_DOC_PATH = 'docs/memory/redesign-v2/06-review-round-1.md'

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
            '일부 반영. max-w-4xl 을 없애 본문이 놓인 칸의 폭을 다 쓴다(상세, 에디터 미리보기, 본문 견본). 4xl · 5xl 의 댓글 열 분할은 빠져 있고, 오른쪽 고정 폭 댓글 열을 둘지 사용자 확인을 기다린다.',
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
] as const satisfies readonly MockupReviewItem[]
