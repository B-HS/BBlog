import type { ApiFailureCode } from '@lib/api/api-response.schema'

export const LOG_BODY_MAX_LENGTH = 10000
export const LOG_COUNT_UNIT = '개'
export const LOG_FIRST_PAGE = 1
export const LOG_LIGHTBOX_IMAGE_WIDTH = 1920

export const LOG_IMAGE_MAX_BYTES = 10 * 1024 * 1024
export const LOG_IMAGE_MIME_TYPES: readonly string[] = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export const LOG_TOAST = {
    PUBLISHED: '메시지가 생성되었습니다',
    DELETED: '메시지가 삭제되었습니다',
    UPLOADED: (count: number) => `${count}개의 이미지가 업로드되었습니다`,
} as const

export const LOG_EMPTY_DESCRIPTION = {
    WRITER: '위 입력창에서 첫 로그를 남겨 보세요.',
    READER: '로그가 올라오면 이곳에 시간순으로 쌓입니다.',
} as const

export const LOG_PUBLISH_ERROR_FALLBACK = '메시지 생성에 실패했습니다'
export const LOG_DELETE_ERROR_FALLBACK = '메시지 삭제에 실패했습니다'
export const LOG_UPLOAD_ERROR_FALLBACK = '이미지 업로드에 실패했습니다'

const LOG_COMMON_ERROR_MESSAGE: Partial<Record<ApiFailureCode, string>> = {
    UNAUTHORIZED: '로그인이 풀렸습니다. 다시 로그인해 주세요',
    FORBIDDEN: '로그를 관리할 권한이 없습니다',
    NETWORK: '서버에 연결하지 못했습니다. 네트워크를 확인해 주세요',
}

export const LOG_PUBLISH_ERROR_MESSAGE: Partial<Record<ApiFailureCode, string>> = {
    ...LOG_COMMON_ERROR_MESSAGE,
    VALIDATION_ERROR: `본문은 1자 이상 ${LOG_BODY_MAX_LENGTH}자 이하로 써 주세요`,
}

export const LOG_DELETE_ERROR_MESSAGE: Partial<Record<ApiFailureCode, string>> = {
    ...LOG_COMMON_ERROR_MESSAGE,
    NOT_FOUND: '이미 삭제된 로그입니다',
}

export const LOG_UPLOAD_ERROR_MESSAGE: Partial<Record<ApiFailureCode, string>> = {
    ...LOG_COMMON_ERROR_MESSAGE,
    BLOG_IMAGE_TOO_LARGE: '파일 크기는 10MB 이하여야 합니다',
    BLOG_IMAGE_INVALID_TYPE: '이미지 파일만 업로드 가능합니다',
}
