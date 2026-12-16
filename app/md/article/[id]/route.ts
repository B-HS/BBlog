import { getPostDetail } from '@entities/post'
import { parsePostId } from '@features/post-detail/parse-post-id'
import { getArticleModifiedAt, getArticlePath, getArticlePublishedAt, toArticleDescription } from '@lib/seo/article-metadata'
import { toAbsoluteUrl } from '@lib/seo/json-ld/site-json-ld'

export const revalidate = 300
export const generateStaticParams = () => []

const NOT_FOUND_STATUS = 404

const toYamlString = (value: string) => JSON.stringify(value)

const createNotFoundResponse = () =>
    new Response('Not Found', { status: NOT_FOUND_STATUS, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' } })

export const GET = async (_request: Request, { params }: RouteContext<'/md/article/[id]'>) => {
    const postId = parsePostId((await params).id)
    if (postId === null) return createNotFoundResponse()

    const detail = await getPostDetail(postId)
    if (!detail) return createNotFoundResponse()

    const { post } = detail
    const url = toAbsoluteUrl(getArticlePath(post.postId))
    const frontMatter = [
        '---',
        `title: ${toYamlString(post.title)}`,
        `description: ${toYamlString(toArticleDescription(post.excerpt))}`,
        `published: ${toYamlString(getArticlePublishedAt(post))}`,
        `updated: ${toYamlString(getArticleModifiedAt(post))}`,
        `url: ${toYamlString(url)}`,
        `tags: [${post.tags.map((tag) => toYamlString(tag.tag)).join(', ')}]`,
        '---',
    ].join('\n')

    return new Response(`${frontMatter}\n\n# ${post.title}\n\n${post.description.trim()}\n`, {
        headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            'X-Robots-Tag': 'noindex',
            'Link': `<${url}>; rel="canonical"`,
        },
    })
}
