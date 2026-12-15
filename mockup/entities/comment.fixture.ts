import { SPECIAL_POST_ID } from '@entities/post-special.constant'
import type { CommentRecord } from '@entities/comment.type'
import { ADMIN_USER, VISITOR_USER } from '@entities/session.fixture'

type Commenter = Pick<CommentRecord, 'userId' | 'userName' | 'userImage'>

export const COMMENTER = {
    VISITOR: { userId: VISITOR_USER.id, userName: VISITOR_USER.name, userImage: null },
    SEOJUN: { userId: 'u-visitor-2', userName: '박서준', userImage: null },
    DOYUN: { userId: 'u-visitor-3', userName: '이도윤', userImage: null },
    YUJIN: { userId: 'u-visitor-4', userName: '최유진', userImage: null },
    OWNER: { userId: ADMIN_USER.id, userName: ADMIN_USER.name, userImage: ADMIN_USER.image },
} as const satisfies Record<string, Commenter>

type CommentSeed = {
    postId: number
    commenter: Commenter
    comment: string
    createdAt: string
    updatedAt?: string
    isHide?: boolean
}

const COMMENT_SEEDS: readonly CommentSeed[] = [
    { postId: 1, commenter: COMMENTER.DOYUN, comment: '첫 글 축하드립니다. 앞으로 올라올 글이 기대됩니다.', createdAt: '2023-05-08T01:10:00.000Z' },
    {
        postId: 3,
        commenter: COMMENTER.SEOJUN,
        comment: '레이아웃이 다시 렌더되지 않는다는 부분에서 막혀 있었는데 usePathname 으로 해결했습니다. 감사합니다.',
        createdAt: '2023-06-20T11:42:00.000Z',
    },
    {
        postId: 11,
        commenter: COMMENTER.YUJIN,
        comment: 'isComposing 을 확인하는 방식으로 Enter 중복 입력이 사라졌어요. 같은 문제로 이틀을 썼는데 도움이 많이 됐습니다.',
        createdAt: '2023-11-28T09:05:00.000Z',
    },
    {
        postId: 11,
        commenter: COMMENTER.OWNER,
        comment: '도움이 되었다니 다행입니다. 크롬과 사파리에서 compositionend 순서가 다르니 두 브라우저에서 모두 확인해 보세요.',
        createdAt: '2023-11-28T13:30:00.000Z',
    },
    {
        postId: 14,
        commenter: COMMENTER.VISITOR,
        comment: '저도 목록이 갱신되지 않아 고민이었는데 revalidatePath 에 목록 경로까지 같이 넣어야 한다는 점이 핵심이었네요.',
        createdAt: '2024-02-06T06:20:00.000Z',
        isHide: true,
    },
    {
        postId: 22,
        commenter: COMMENTER.DOYUN,
        comment: '컨테이너에 위쪽과 왼쪽만 주는 방식이 깔끔합니다. 칸 수가 맞지 않는 목록에 바로 적용했습니다.',
        createdAt: '2024-07-23T04:15:00.000Z',
    },
    {
        postId: 27,
        commenter: COMMENTER.SEOJUN,
        comment: '14 에서 15 로 올리고 화면이 자꾸 새로 불러와져서 이상했는데 기본값이 바뀐 거였군요.',
        createdAt: '2024-11-05T10:00:00.000Z',
    },
    {
        postId: SPECIAL_POST_ID.COMMENT_CLOSED,
        commenter: COMMENTER.SEOJUN,
        comment: '저희 블로그에도 비슷한 홍보 댓글이 달리기 시작했습니다. 상한 기준을 어떻게 잡으셨는지 궁금합니다.',
        createdAt: '2026-07-13T02:30:00.000Z',
    },
    {
        postId: SPECIAL_POST_ID.COMMENT_CLOSED,
        commenter: COMMENTER.DOYUN,
        comment: '로그인 필수만으로도 효과가 크다는 점에 공감합니다. 길이 제한도 같이 두는 편이 좋더라고요.',
        createdAt: '2026-07-13T08:45:00.000Z',
    },
    {
        postId: SPECIAL_POST_ID.COMMENT_CLOSED,
        commenter: COMMENTER.OWNER,
        comment: '상한은 구현하면서 정리해서 따로 글로 남기겠습니다. 의견 감사합니다.',
        createdAt: '2026-07-14T01:20:00.000Z',
    },
    {
        postId: 39,
        commenter: COMMENTER.VISITOR,
        comment: '저도 같은 오류로 배포가 막혔다가 이 글 덕분에 락파일 버전을 확인하고 풀었습니다.',
        createdAt: '2026-09-15T07:10:00.000Z',
    },
    {
        postId: SPECIAL_POST_ID.NOTICE_REDESIGN,
        commenter: COMMENTER.YUJIN,
        comment: '새 디자인 잘 보고 있습니다. 목차가 스크롤바 옆에 붙는 것이 읽을 때 편하네요.',
        createdAt: '2026-11-03T05:25:00.000Z',
    },
    {
        postId: SPECIAL_POST_ID.LONG,
        commenter: COMMENTER.SEOJUN,
        comment: 'cookies() 하나 때문에 ISR 이 꺼진다는 점이 놀랍습니다. 댓글만 클라이언트로 옮기면 SEO 에는 영향이 없나요?',
        createdAt: '2026-11-19T02:10:00.000Z',
    },
    {
        postId: SPECIAL_POST_ID.LONG,
        commenter: COMMENTER.OWNER,
        comment: '댓글은 본문과 달리 검색 노출이 목적이 아니라서 영향이 크지 않다고 판단했습니다. 본문과 제목은 서버에서 그대로 렌더됩니다.',
        createdAt: '2026-11-19T09:40:00.000Z',
    },
    {
        postId: SPECIAL_POST_ID.LONG,
        commenter: COMMENTER.VISITOR,
        comment: '회사 프로젝트에서도 같은 증상이 있었는데 원인이 로그인 사용자 판별 코드였습니다. 팀에 이 글을 공유하겠습니다.',
        createdAt: '2026-11-21T10:05:00.000Z',
        isHide: true,
    },
    {
        postId: SPECIAL_POST_ID.LONG,
        commenter: COMMENTER.DOYUN,
        comment: '저희 팀 이슈와 비슷한데 메일로 따로 물어봐도 될까요? 공개된 곳에는 적기 어려운 내용입니다.',
        createdAt: '2026-11-24T04:50:00.000Z',
        isHide: true,
    },
    {
        postId: SPECIAL_POST_ID.LONG,
        commenter: COMMENTER.VISITOR,
        comment: 'ISR 이 꺼졌다는 것을 빌드 로그 어디에서 확인하셨나요? 라우트 표의 기호로 보는 건가요?',
        createdAt: '2026-11-30T12:15:00.000Z',
        updatedAt: '2026-12-02T03:00:00.000Z',
    },
    {
        postId: SPECIAL_POST_ID.LONG,
        commenter: COMMENTER.OWNER,
        comment: '맞습니다. 빌드 결과의 라우트 목록에서 정적과 동적 표시가 바뀌어 있었습니다. 이 부분은 글에 스크린샷으로 보충하겠습니다.',
        createdAt: '2026-12-01T05:30:00.000Z',
    },
    {
        postId: SPECIAL_POST_ID.LONG,
        commenter: COMMENTER.YUJIN,
        comment: '정리된 글 감사합니다. 다음에는 Cache Components 와 함께 쓸 때의 주의점도 궁금합니다.',
        createdAt: '2026-12-06T08:00:00.000Z',
    },
    {
        postId: SPECIAL_POST_ID.LATEST,
        commenter: COMMENTER.SEOJUN,
        comment: '이중 선 문제를 소유자를 정해서 푸는 관점이 인상적이었습니다.',
        createdAt: '2026-12-13T06:00:00.000Z',
    },
]

export const COMMENT_FIXTURES: readonly CommentRecord[] = COMMENT_SEEDS.toSorted((a, b) => a.createdAt.localeCompare(b.createdAt)).map(
    (seed, index) => ({
        commentId: index + 1,
        postId: seed.postId,
        userId: seed.commenter.userId,
        userName: seed.commenter.userName,
        userImage: seed.commenter.userImage,
        comment: seed.comment,
        createdAt: seed.createdAt,
        updatedAt: seed.updatedAt ?? seed.createdAt,
        isHide: seed.isHide ?? false,
    }),
)
