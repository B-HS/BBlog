import type { ApiFailureCode } from '@lib/api/api-response.schema'

export const COMMENT_MAX_LENGTH = 5000

export const COMMENT_TOAST = {
    CREATED: '댓글이 작성되었습니다',
    UPDATED: '댓글이 수정되었습니다',
    DELETED: '댓글이 삭제되었습니다',
} as const

export const COMMENT_ERROR_FALLBACK = '댓글을 저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요'

export const COMMENT_ERROR_MESSAGE: Partial<Record<ApiFailureCode, string>> = {
    UNAUTHORIZED: '로그인이 풀렸습니다. 다시 로그인해 주세요',
    FORBIDDEN: '댓글이 닫힌 글입니다',
    BLOG_POST_NOT_FOUND: '댓글을 쓸 수 없는 글입니다',
    BLOG_COMMENT_NOT_FOUND: '이미 삭제되었거나 고칠 수 없는 댓글입니다',
    VALIDATION_ERROR: `댓글은 1자 이상 ${COMMENT_MAX_LENGTH}자 이하로 써 주세요`,
    NETWORK: '서버에 연결하지 못했습니다. 네트워크를 확인해 주세요',
}

export const COMMENT_SIGN_IN_FAILED = 'GitHub 로그인을 시작하지 못했습니다. 잠시 뒤 다시 시도해 주세요'

export const COMMENT_SECTION_ID = 'comments'
export const COMMENT_TITLE_ID = 'comments-title'

export const COMMENT_COMPOSER_MIN_HEIGHT_CLASS_NAME = 'min-h-41.5'
