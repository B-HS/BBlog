const MOCK_API_ERROR = {
    VALIDATION_ERROR: { status: 400, message: '요청 데이터가 유효하지 않습니다' },
    UNAUTHORIZED: { status: 401, message: '인증이 필요합니다' },
    FORBIDDEN: { status: 403, message: '접근 권한이 없습니다' },
    NOT_FOUND: { status: 404, message: '요청한 리소스를 찾을 수 없습니다' },
    INTERNAL_ERROR: { status: 500, message: '서버 내부 오류가 발생했습니다' },
    BLOG_POST_NOT_FOUND: { status: 404, message: '게시글을 찾을 수 없습니다' },
    BLOG_COMMENT_NOT_FOUND: { status: 404, message: '댓글을 찾을 수 없습니다' },
    BLOG_CATEGORY_NOT_FOUND: { status: 404, message: '카테고리를 찾을 수 없습니다' },
    BLOG_IMAGE_TOO_LARGE: { status: 413, message: '이미지 크기가 제한을 초과했습니다' },
    BLOG_IMAGE_INVALID_TYPE: { status: 422, message: '허용되지 않는 이미지 형식입니다' },
    BLOG_POST_CONFLICT: { status: 409, message: '다른 곳에서 글이 바뀌었습니다' },
    BLOG_SITE_LINK_CONFLICT: { status: 409, message: '다른 곳에서 사이트 링크가 바뀌었습니다' },
} as const

export type MockApiErrorCode = keyof typeof MOCK_API_ERROR

type MockValidationFailure = { data: unknown; issues: readonly unknown[] }

export type MockApiError = { code: MockApiErrorCode; status: number; message: string; validation: MockValidationFailure | null }

const ERROR_CODE_BY_STATUS: Partial<Record<number, MockApiErrorCode>> = {
    400: 'VALIDATION_ERROR',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'BLOG_POST_CONFLICT',
    413: 'BLOG_IMAGE_TOO_LARGE',
    422: 'BLOG_IMAGE_INVALID_TYPE',
}

const isMockApiErrorCode = (value: unknown): value is MockApiErrorCode => typeof value === 'string' && value in MOCK_API_ERROR

export const createMockApiError = (code: MockApiErrorCode, validation: MockValidationFailure | null = null): MockApiError => ({
    code,
    ...MOCK_API_ERROR[code],
    validation,
})

export const createMockApiErrorForStatus = (status: number): MockApiError => ({
    ...createMockApiError(ERROR_CODE_BY_STATUS[status] ?? 'INTERNAL_ERROR'),
    status,
})

export const isMockApiError = (value: unknown): value is MockApiError =>
    typeof value === 'object' && value !== null && 'code' in value && isMockApiErrorCode(value.code) && 'status' in value && 'validation' in value
