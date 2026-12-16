import type { ApiFailureCode } from '@lib/api/api-response.schema'

export const POST_ADMIN_TOAST = {
    UPDATED: '포스트가 수정되었습니다',
    DELETED: '포스트가 삭제되었습니다',
} as const

export const POST_ADMIN_ERROR_FALLBACK = '포스트를 수정하지 못했습니다. 잠시 뒤 다시 시도해 주세요'

export const POST_ADMIN_ERROR_MESSAGE: Partial<Record<ApiFailureCode, string>> = {
    UNAUTHORIZED: '로그인이 풀렸습니다. 다시 로그인해 주세요',
    FORBIDDEN: '관리자만 할 수 있는 작업입니다',
    BLOG_POST_NOT_FOUND: '이미 삭제되었거나 없는 글입니다',
    NOT_FOUND: '이미 삭제되었거나 없는 글입니다',
    BLOG_POST_CONFLICT: '다른 곳에서 이 글이 바뀌었습니다. 새로고침한 뒤 다시 시도해 주세요',
    VALIDATION_ERROR: '요청 값이 올바르지 않습니다',
    NETWORK: '서버에 연결하지 못했습니다. 네트워크를 확인해 주세요',
}

export const POST_PATH = {
    LIST: '/article',
    DETAIL: (postId: number) => `/article/${postId}`,
    PREVIEW: (postId: number) => `/preview/${postId}`,
    EDIT: (postId: number) => `/edit/${postId}`,
} as const
