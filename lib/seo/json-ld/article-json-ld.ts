import type { CommentRecord } from '@entities/comment.schema'
import type { PostDetailResponse } from '@entities/post.schema'
import type { SiteLink } from '@entities/site-link.schema'
import { formatKstIso } from '@lib/format/date'
import { getArticleModifiedAt, getArticlePath, getArticlePublishedAt, toArticleDescription } from '@lib/seo/article-metadata'
import {
    createBreadcrumbNode,
    createOwnerNode,
    createWebSiteNode,
    OWNER_NODE_ID,
    toAbsoluteUrl,
    WEBSITE_NODE_ID,
} from '@lib/seo/json-ld/site-json-ld'
import { buildArticleOgUrl } from '@lib/seo/og-image-url'
import { ARTICLE_LIST_BREADCRUMB, ARTICLE_LIST_PATH, SITE_LANGUAGE } from '@lib/seo/seo.constant'

type ArticleJsonLdSource = { detail: PostDetailResponse; comments: CommentRecord[]; aboutLinks: readonly SiteLink[] }

const JSON_LD_IMAGE_VARIANTS = ['wide', 'standard', 'square'] as const
const WORD_SEPARATOR_PATTERN = /\s+/

export const buildArticleJsonLd = ({ detail: { post }, comments, aboutLinks }: ArticleJsonLdSource) => {
    const articleUrl = toAbsoluteUrl(getArticlePath(post.postId))
    const breadcrumbId = `${articleUrl}#breadcrumb`
    const publicComments = comments.filter((comment) => !comment.isHide)
    const words = post.description.trim().split(WORD_SEPARATOR_PATTERN).filter(Boolean)

    return [
        {
            '@type': 'BlogPosting',
            '@id': `${articleUrl}#post`,
            'url': articleUrl,
            'mainEntityOfPage': { '@type': 'WebPage', '@id': articleUrl },
            'headline': post.title,
            'description': toArticleDescription(post.excerpt),
            'inLanguage': SITE_LANGUAGE,
            'image': JSON_LD_IMAGE_VARIANTS.map((variant) => buildArticleOgUrl(post, variant)),
            'datePublished': formatKstIso(getArticlePublishedAt(post)),
            'dateModified': formatKstIso(getArticleModifiedAt(post)),
            'author': { '@id': OWNER_NODE_ID },
            'publisher': { '@id': OWNER_NODE_ID },
            'isPartOf': { '@id': WEBSITE_NODE_ID },
            'breadcrumb': { '@id': breadcrumbId },
            ...(post.categoryName ? { articleSection: post.categoryName } : {}),
            'keywords': post.tags.map((tag) => tag.tag),
            'wordCount': words.length,
            'timeRequired': `PT${post.readingMinutes}M`,
            'commentCount': post.commentCount,
            'comment': publicComments.map((comment) => ({
                '@type': 'Comment',
                'author': { '@type': 'Person', 'name': comment.userName },
                'datePublished': formatKstIso(comment.createdAt),
                'text': comment.comment,
            })),
        },
        createBreadcrumbNode(breadcrumbId, [
            ARTICLE_LIST_BREADCRUMB.HOME,
            ARTICLE_LIST_BREADCRUMB.ARTICLE,
            ...(post.categoryId !== null && post.categoryName
                ? [{ name: post.categoryName, path: `${ARTICLE_LIST_PATH}?categoryId=${post.categoryId}` }]
                : []),
            { name: post.title, path: getArticlePath(post.postId) },
        ]),
        createWebSiteNode(),
        createOwnerNode(aboutLinks),
    ]
}
