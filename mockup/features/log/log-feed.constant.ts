export const LOG_BODY_MAX_LENGTH = 10000
export const LOG_MOCK_LATENCY_MS = 700
export const LOG_MOCK_PUBLISHED_AT = '2026-12-15T03:00:00.000Z'
export const LOG_MOCK_PUBLISHED_AT_LABEL = '2026.12.15 12:00'
export const LOG_SCROLL_INTENT_EVENTS = ['scroll', 'wheel', 'touchmove', 'keydown'] as const

export const LOG_ATTACH_SAMPLES = [
    { url: '/fixtures/log/log-04.svg', width: 1280, height: 720 },
    { url: '/fixtures/log/log-05.svg', width: 1000, height: 1000 },
    { url: '/fixtures/log/log-03.svg', width: 900, height: 1200 },
    { url: '/fixtures/log/log-08.svg', width: 1200, height: 900 },
] as const

export const LOG_TOAST = {
    PUBLISHED: '메시지가 생성되었습니다',
    DELETED: '메시지가 삭제되었습니다',
    UPLOADED: (count: number) => `${count}개의 이미지가 업로드되었습니다`,
} as const
