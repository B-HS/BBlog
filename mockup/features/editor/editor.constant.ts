import type { MarkdownStyles } from '@features/editor/editor.type'

export const EDITOR_TABS = ['write', 'preview', 'settings'] as const

export const TITLE_MAX_LENGTH = 255
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024
export const HISTORY_LIMIT = 500
export const HISTORY_DEBOUNCE_MS = 100

export const SAVE_SIMULATION_MS = 900
export const UPLOAD_SIMULATION_MS = 1200
export const IMAGE_LIST_RETRY_SIMULATION_MS = 700
export const DELETE_SIMULATION_MS = 700

export const ZERO_WIDTH_SPACE = '\u200B'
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
} as const

export const SPLIT_LAYOUT_MEDIA_QUERY = '(min-width: 64rem)'

export const EDITOR_TOAST = {
    CREATED: '포스트가 생성되었습니다',
    CREATE_FAILED: '포스트 생성에 실패했습니다',
    UPDATED: '포스트가 수정되었습니다',
    UPDATE_FAILED: '포스트 수정에 실패했습니다',
    DELETED: '포스트가 삭제되었습니다',
    IMAGE_INSERTED: '이미지가 업로드되었습니다',
    IMAGE_ONLY: '이미지 파일만 업로드 가능합니다',
    IMAGE_TOO_LARGE: '파일 크기는 10MB 이하여야 합니다',
    IMAGE_UPLOAD_FAILED: '이미지 업로드에 실패했습니다',
    IMAGE_DELETED: '이미지를 삭제했습니다',
    IMAGE_MARKDOWN_COPIED: '이미지 마크다운이 복사되었습니다',
    IMAGE_COPY_FAILED: '클립보드에 복사하지 못했습니다',
    IMAGE_PLACED: '이미지를 본문에 넣었습니다',
    CATEGORY_CREATED: '카테고리를 추가했습니다',
    TAG_CREATED: '태그를 추가했습니다',
} as const
