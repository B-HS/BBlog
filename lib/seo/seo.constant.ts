export const SITE_OG_VERSION = '2'

export const SITE_LOCALE = 'ko_KR'

export const SITE_LANGUAGE = 'ko'

export const SITE_THEME_COLOR = { LIGHT: '#f0f0f0', DARK: '#0e0e0e' } as const

export const SITE_OG_IMAGE_ALT = {
    HOME: 'Hyunseok Blog — 프론트엔드 개발 블로그',
    ARTICLE_LIST: 'Hyunseok Blog 글 목록',
    LOG: 'Hyunseok Blog 로그',
} as const

export const RSS_FEED_PATH = '/feed.xml'

export const RSS_FEED_LIMIT = 20

export const PUBLIC_POST_FEED_LIMIT = 5000

export const ARTICLE_DESCRIPTION_MAX_LENGTH = 200

export const HOME_JSON_LD_POST_LIMIT = 12

export const LOG_DESCRIPTION = '개발하며 남긴 짧은 기록과 사진을 최신순으로 모은 로그입니다.'

export const ARTICLE_MARKDOWN_SUFFIX = '.md'

export const ARTICLE_LIST_PATH = '/article'

export const LOG_PATH = '/log'

export const ARTICLE_LIST_BREADCRUMB = {
    HOME: { name: '홈', path: '/' },
    ARTICLE: { name: '글', path: ARTICLE_LIST_PATH },
} as const
