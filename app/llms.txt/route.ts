import { BLOG_DESCRIPTION, BLOG_NAME, BLOG_OWNER } from '@entities/owner.constant'
import { getPostFeed } from '@entities/post'
import { getSiteLinks } from '@entities/site-link'
import { getArticlePath, toArticleDescription } from '@lib/seo/article-metadata'
import { toAbsoluteUrl } from '@lib/seo/json-ld/site-json-ld'
import { ARTICLE_MARKDOWN_SUFFIX, LOG_PATH, PUBLIC_POST_FEED_LIMIT, RSS_FEED_PATH } from '@lib/seo/seo.constant'

export const revalidate = 300

const LINE_BREAK_PATTERN = /\s+/g

export const GET = async () => {
    const [posts, siteLinks] = await Promise.all([getPostFeed(PUBLIC_POST_FEED_LIMIT), getSiteLinks()])
    const postLines = posts.map((post) => {
        const url = toAbsoluteUrl(getArticlePath(post.postId))
        const summary = toArticleDescription(post.excerpt).replace(LINE_BREAK_PATTERN, ' ')

        return `- [${post.title}](${url}): ${summary} (마크다운: ${url}${ARTICLE_MARKDOWN_SUFFIX})`
    })
    const body = [
        `# ${BLOG_NAME}`,
        '',
        `> ${BLOG_DESCRIPTION}. ${BLOG_OWNER.name}(${BLOG_OWNER.handle}) 의 개발 블로그입니다. 모든 글은 한국어이고, 각 글은 주소 뒤에 ${ARTICLE_MARKDOWN_SUFFIX} 를 붙이면 마크다운 원문으로 받을 수 있습니다.`,
        '',
        '## 글',
        '',
        ...postLines,
        '',
        '## 소개',
        '',
        ...siteLinks.about.map((link) => `- [${link.label}](${link.href})`),
        `- [로그](${toAbsoluteUrl(LOG_PATH)}): 짧은 기록`,
        `- [RSS](${toAbsoluteUrl(RSS_FEED_PATH)})`,
        '',
    ].join('\n')

    return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
