import type { MarkdownStyles } from '@features/editor/editor.type'

export const EDITOR_TABS = ['write', 'preview', 'settings'] as const

export const PUBLISH_MODES = ['now', 'schedule'] as const

export const TITLE_MAX_LENGTH = 255
export const BODY_MAX_LENGTH = 300_000
export const TAG_MAX_COUNT = 50
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024
export const HISTORY_LIMIT = 500
export const HISTORY_DEBOUNCE_MS = 100

export const AUTOSAVE_DEBOUNCE_MS = 2000
export const AUTOSAVE_MAX_INTERVAL_MS = 15_000
export const AUTOSAVE_RETRY_MS = 15_000
export const BACKUP_DEBOUNCE_MS = 500
export const HANDOFF_TTL_MS = 60_000

export const NEW_POST_REVISION = '0.0'
export const EDITOR_BACKUP_KEY_PREFIX = 'bblog:editor-backup:'
export const NEW_POST_BACKUP_KEY = 'new'

export const SCHEDULE_MIN_LEAD_MS = 60 * 1000
export const SCHEDULE_MAX_AHEAD_MS = 366 * 24 * 60 * 60 * 1000
export const SCHEDULE_DEFAULT_LEAD_MS = 60 * 60 * 1000
export const SCHEDULE_STEP_MINUTES = 5
export const KST_OFFSET = '+09:00'
export const KST_LABEL = 'KST'

export const ZERO_WIDTH_SPACE = '​'
export const TAB_INDENT = '  '
export const LINK_TEXT_PLACEHOLDER = 'link text'
export const LINK_URL_PLACEHOLDER = 'url'

export const EMPTY_MARKDOWN_STYLES = {
    isBold: false,
    isItalic: false,
    isStrikethrough: false,
    isCode: false,
    isLink: false,
} as const satisfies MarkdownStyles

export const EDITOR_ELEMENT_ID = {
    TITLE: 'editor-title',
    TITLE_ERROR: 'editor-title-error',
    BODY: 'editor-body',
    BODY_ERROR: 'editor-body-error',
    CATEGORY: 'editor-category',
    CATEGORY_ERROR: 'editor-category-error',
    TAGS: 'editor-tags',
    TAGS_ERROR: 'editor-tags-error',
    SCHEDULE_DATE: 'editor-schedule-date',
    SCHEDULE_HOUR: 'editor-schedule-hour',
    SCHEDULE_MINUTE: 'editor-schedule-minute',
    SCHEDULE_ERROR: 'editor-schedule-error',
} as const

export const EDITOR_PATH = {
    EDIT: (postId: number) => `/edit/${postId}`,
    PREVIEW: (postId: number) => `/preview/${postId}`,
    ARTICLE: (postId: number) => `/article/${postId}`,
    ARTICLE_LIST: '/article',
    DRAFT_LIST: '/article?status=draft',
    PUBLIC_LIST: '/article',
} as const

export const SPLIT_LAYOUT_MEDIA_QUERY = '(min-width: 64rem)'

export const EDITOR_TOAST = {
    CREATED: '포스트가 생성되었습니다',
    CREATE_FAILED: '포스트 생성에 실패했습니다',
    CREATE_UNCONFIRMED: '새 글이 저장되었는지 확인하지 못했습니다',
    UPDATED: '포스트가 수정되었습니다',
    UPDATE_FAILED: '포스트 수정에 실패했습니다',
    SCHEDULED: '발행을 예약했습니다',
    SCHEDULE_CANCELED: '예약을 취소하고 초안으로 돌렸습니다',
    UNPUBLISHED: '발행을 취소하고 초안으로 돌렸습니다',
    DRAFT_DISCARDED: '작업본을 버리고 공개된 내용을 불러왔습니다',
    DISCARD_FAILED: '작업본을 버리지 못했습니다',
    RELOADED: '최신 내용을 불러왔습니다. 지금까지의 입력은 이 브라우저에 백업해 두었습니다',
    RELOAD_FAILED: '최신 내용을 불러오지 못했습니다',
    RESTORED: '백업한 입력을 복원했습니다',
    BACKUP_COPIED: '백업한 제목과 본문을 클립보드에 복사했습니다',
    BACKUP_COPY_FAILED: '백업을 클립보드에 복사하지 못했습니다',
    NOTHING_TO_SAVE: '이미 모두 저장되어 있습니다',
    EMPTY_DRAFT: '제목이나 본문을 입력하면 저장할 수 있습니다',
    INVALID_DRAFT: '입력 길이를 줄여야 저장할 수 있습니다',
    INCOMPLETE_SCHEDULED: '예약 글은 비어 있는 항목을 채워야 저장할 수 있습니다',
    DELETED: '포스트가 삭제되었습니다',
    DELETE_FAILED: '포스트 삭제에 실패했습니다',
    IMAGE_INSERTED: '이미지가 업로드되었습니다',
    IMAGE_ONLY: '이미지 파일만 업로드 가능합니다',
    IMAGE_TOO_LARGE: '파일 크기는 10MB 이하여야 합니다',
    IMAGE_UPLOAD_FAILED: '이미지 업로드에 실패했습니다',
    IMAGE_DELETED: '이미지를 삭제했습니다',
    IMAGE_DELETE_FAILED: '이미지를 삭제하지 못했습니다',
    IMAGE_MARKDOWN_COPIED: '이미지 마크다운이 복사되었습니다',
    IMAGE_COPY_FAILED: '클립보드에 복사하지 못했습니다',
    IMAGE_PLACED: '이미지를 본문에 넣었습니다',
    CATEGORY_CREATED: '카테고리를 추가했습니다',
    CATEGORY_CREATE_FAILED: '카테고리를 추가하지 못했습니다',
    TAG_CREATED: '태그를 추가했습니다',
    TAG_CREATE_FAILED: '태그를 추가하지 못했습니다',
} as const

export const EDITOR_REQUIRED_FIELD_LABEL = { title: '제목', description: '본문', categoryId: '카테고리' } as const
