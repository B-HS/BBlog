import type { MessageRecord } from '@entities/message.type'
import { LOG_FIXTURE_IMAGE_DIR } from '@entities/message.constant'
import { ADMIN_USER } from '@entities/session.fixture'
import { OWNER_USER_ID } from '@lib/constants'

export type MessageSeed = {
    sequence: number
    body: string
    createdAt: string
    imageNames?: readonly string[]
}

const LOG_IMAGE_SIZE: Record<string, { width: number; height: number }> = {
    'log-01': { width: 1200, height: 800 },
    'log-02': { width: 1200, height: 800 },
    'log-03': { width: 900, height: 1200 },
    'log-04': { width: 1280, height: 720 },
    'log-05': { width: 1000, height: 1000 },
    'log-06': { width: 1200, height: 800 },
    'log-07': { width: 900, height: 1000 },
    'log-08': { width: 1200, height: 900 },
    'log-09': { width: 1200, height: 900 },
    'log-10': { width: 1000, height: 1000 },
    'log-11': { width: 1200, height: 800 },
    'log-12': { width: 900, height: 1200 },
    'log-13': { width: 1200, height: 800 },
    'log-14': { width: 1000, height: 880 },
    'log-15': { width: 1280, height: 720 },
    'log-16': { width: 1280, height: 720 },
    'log-17': { width: 1000, height: 1000 },
}

const pad = (value: number, length: number) => String(value).padStart(length, '0')

export const createMessageRecord = (seed: MessageSeed): MessageRecord => ({
    id: `00000000-0000-4000-8000-${pad(seed.sequence, 12)}`,
    userId: OWNER_USER_ID,
    body: seed.body,
    replyToId: null,
    retweetOfId: null,
    createdAt: seed.createdAt,
    updatedAt: seed.createdAt,
    deletedAt: null,
    images: (seed.imageNames ?? []).map((name, index) => ({
        id: `00000000-0000-4000-a000-${pad(seed.sequence * 10 + index, 12)}`,
        url: `${LOG_FIXTURE_IMAGE_DIR}/${name}.svg`,
        mimeType: 'image/svg+xml',
        width: LOG_IMAGE_SIZE[name]?.width ?? null,
        height: LOG_IMAGE_SIZE[name]?.height ?? null,
    })),
    user: { id: ADMIN_USER.id, name: ADMIN_USER.name, image: ADMIN_USER.image },
})

export const RECENT_MESSAGE_SEEDS: readonly MessageSeed[] = [
    {
        sequence: 35,
        body: '글 목록 격자를 다시 짰다.\n칸 사이 선이 두 번 그려지던 곳을 찾아서 소유자를 한 곳으로 정리했더니 훨씬 단단해 보인다.',
        createdAt: '2026-12-14T12:07:00.000Z',
        imageNames: ['log-01', 'log-02'],
    },
    {
        sequence: 34,
        body: '오늘의 교훈: 렌더 중에 new Date() 를 부르면 서버와 브라우저가 서로 다른 말을 한다.',
        createdAt: '2026-12-13T03:42:00.000Z',
    },
    {
        sequence: 33,
        body: '시안 스크린샷을 폭 380 과 2560 에서 번갈아 보는 중.\n한쪽에서만 어색한 곳이 생각보다 많다. 1280 만 보면 절대 모른다.',
        createdAt: '2026-12-11T14:20:00.000Z',
        imageNames: ['log-03'],
    },
    {
        sequence: 32,
        body: 'bun 으로 설치한 락파일이 배포 환경과 맞지 않아 한참 헤맸다. 버전부터 확인하자.',
        createdAt: '2026-12-09T08:15:00.000Z',
    },
    {
        sequence: 31,
        body: '점심으로 먹은 냉모밀이 의외로 좋았다.\n\n저녁은 가볍게 먹고 글 하나 마무리해야지.',
        createdAt: '2026-12-07T04:50:00.000Z',
    },
    {
        sequence: 30,
        body: '새 디자인 첫 화면 구성 메모.\n- 소개와 공지를 위 띠에\n- 최근 글은 격자로\n- 주제와 태그는 오른쪽 열에',
        createdAt: '2026-12-04T11:30:00.000Z',
        imageNames: ['log-04', 'log-05', 'log-06', 'log-07'],
    },
    {
        sequence: 29,
        body: '타입 하나를 z.infer 로 바꾸니 손으로 적은 타입 세 개가 지워졌다. 이런 정리가 제일 기분 좋다.',
        createdAt: '2026-12-01T09:05:00.000Z',
    },
    {
        sequence: 28,
        body: '카테고리 글 수를 서버에서 같이 주면 화면이 훨씬 단순해진다.\n지금은 목록 응답의 개수를 조합해서 쓰는 중.',
        createdAt: '2026-11-27T13:40:00.000Z',
    },
    {
        sequence: 27,
        body: '다크 모드에서만 보이던 대비 문제를 하나 고쳤다. 보조 텍스트 색을 한 단계 밝게.',
        createdAt: '2026-11-22T02:25:00.000Z',
        imageNames: ['log-08', 'log-09', 'log-10'],
    },
    {
        sequence: 26,
        body: '운동 다녀와서 코드를 보니 어제 막혔던 곳이 바로 보인다. 쉬는 것도 일의 일부.',
        createdAt: '2026-11-18T10:10:00.000Z',
    },
    {
        sequence: 25,
        body: 'cookies() 한 줄이 페이지 전체를 동적으로 바꾼다는 걸 오늘 알았다.\n긴 글로 정리 예정.',
        createdAt: '2026-11-15T06:55:00.000Z',
    },
    {
        sequence: 24,
        body: '블로그 로그 화면도 새 디자인으로 옮기는 중.\n짧은 기록이 쌓이는 곳이라 읽기 쉬운 행 목록이 맞다.',
        createdAt: '2026-11-10T12:00:00.000Z',
    },
]

export const RECENT_MESSAGE_FIXTURES = RECENT_MESSAGE_SEEDS.map(createMessageRecord)
