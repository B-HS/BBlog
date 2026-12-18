import type { MetadataRoute } from 'next'
import { ARTICLE_LIST_PARAM, ARTICLE_LIST_PATH } from '@features/article-list/article-list.constant'
import { toAbsoluteUrl } from '@lib/seo/json-ld/site-json-ld'

const DEFAULT_DISALLOW = ['/api/']

const CLAUDEBOT_USER_AGENT = 'ClaudeBot'

const CLAUDEBOT_CRAWL_DELAY_SECONDS = 10

const CLAUDEBOT_BLOCKED_ARTICLE_LIST_PARAMS = [
    ARTICLE_LIST_PARAM.TAGS,
    ARTICLE_LIST_PARAM.LEGACY_TAG,
    ARTICLE_LIST_PARAM.KEYWORD,
    ARTICLE_LIST_PARAM.NOTICE,
    ARTICLE_LIST_PARAM.STATUS,
]

const CLAUDEBOT_DISALLOW = [
    ...DEFAULT_DISALLOW,
    '/_next/image',
    '/og/',
    '/md/',
    '/login',
    '/write',
    '/edit/',
    '/preview/',
    '/settings',
    ...CLAUDEBOT_BLOCKED_ARTICLE_LIST_PARAMS.map((param) => `${ARTICLE_LIST_PATH}?*${param}=`),
]

const robots = (): MetadataRoute.Robots => ({
    rules: [
        { userAgent: '*', allow: '/', disallow: DEFAULT_DISALLOW },
        { userAgent: CLAUDEBOT_USER_AGENT, allow: '/', disallow: CLAUDEBOT_DISALLOW, crawlDelay: CLAUDEBOT_CRAWL_DELAY_SECONDS },
    ],
    sitemap: toAbsoluteUrl('/sitemap.xml'),
})

export default robots
