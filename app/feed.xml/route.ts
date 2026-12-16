import { getPostFeed } from '@entities/post'
import { BLOG_DESCRIPTION, BLOG_NAME } from '@entities/owner.constant'
import { getArticleModifiedAt, getArticlePath, toArticleDescription } from '@lib/seo/article-metadata'
import { SITE_HOME_URL, toAbsoluteUrl } from '@lib/seo/json-ld/site-json-ld'
import { RSS_FEED_LIMIT, RSS_FEED_PATH, SITE_LANGUAGE } from '@lib/seo/seo.constant'

export const revalidate = 300

const XML_ESCAPE = new Map([
    ['&', '&amp;'],
    ['<', '&lt;'],
    ['>', '&gt;'],
    ['"', '&quot;'],
    ["'", '&apos;'],
])
const XML_ESCAPE_PATTERN = /[&<>"']/g

const escapeXml = (value: string) => value.replace(XML_ESCAPE_PATTERN, (char) => XML_ESCAPE.get(char) ?? char)

const toRfc822 = (isoDate: string) => new Date(isoDate).toUTCString()

export const GET = async () => {
    const posts = await getPostFeed(RSS_FEED_LIMIT)
    const lastBuildDate = posts
        .map((post) => getArticleModifiedAt({ ...post, createdAt: post.publishedAt }))
        .toSorted()
        .at(-1)
    const items = posts.map((post) => {
        const url = toAbsoluteUrl(getArticlePath(post.postId))
        const category = post.categoryName ? `<category>${escapeXml(post.categoryName)}</category>` : ''

        return [
            '<item>',
            `<title>${escapeXml(post.title)}</title>`,
            `<link>${url}</link>`,
            `<guid isPermaLink="true">${url}</guid>`,
            `<pubDate>${toRfc822(post.publishedAt)}</pubDate>`,
            category,
            `<description>${escapeXml(toArticleDescription(post.excerpt))}</description>`,
            '</item>',
        ].join('')
    })
    const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        '<channel>',
        `<title>${escapeXml(BLOG_NAME)}</title>`,
        `<link>${SITE_HOME_URL}</link>`,
        `<description>${escapeXml(BLOG_DESCRIPTION)}</description>`,
        `<language>${SITE_LANGUAGE}</language>`,
        lastBuildDate ? `<lastBuildDate>${toRfc822(lastBuildDate)}</lastBuildDate>` : '',
        `<atom:link href="${toAbsoluteUrl(RSS_FEED_PATH)}" rel="self" type="application/rss+xml"/>`,
        ...items,
        '</channel>',
        '</rss>',
    ].join('\n')

    return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
