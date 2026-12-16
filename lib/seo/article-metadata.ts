import type { Metadata } from 'next'
import type { PostDetail, PostDetailResponse } from '@entities/post.schema'
import { SITE_URL } from '@lib/constants'
import { buildArticleOgAlt, buildArticleOgUrl, OG_IMAGE_SIZE } from '@lib/seo/og-image-url'
import { ARTICLE_DESCRIPTION_MAX_LENGTH, ARTICLE_LIST_PATH, ARTICLE_MARKDOWN_SUFFIX } from '@lib/seo/seo.constant'
import { createAlternates, createSocialMetadata } from '@lib/seo/site-metadata'

const ELLIPSIS = '…'

export const getArticlePath = (postId: number) => `${ARTICLE_LIST_PATH}/${postId}`

export const getArticlePublishedAt = (post: Pick<PostDetail, 'publishedAt' | 'createdAt'>) => post.publishedAt ?? post.createdAt

export const getArticleModifiedAt = (post: Pick<PostDetail, 'publishedAt' | 'createdAt' | 'updatedAt'>) => {
    const publishedAt = getArticlePublishedAt(post)

    return Date.parse(post.updatedAt) > Date.parse(publishedAt) ? post.updatedAt : publishedAt
}

export const toArticleDescription = (excerpt: string) => {
    const text = excerpt.trim()

    return text.length > ARTICLE_DESCRIPTION_MAX_LENGTH ? `${text.slice(0, ARTICLE_DESCRIPTION_MAX_LENGTH - 1)}${ELLIPSIS}` : text
}

export const buildArticleMetadata = ({ post }: PostDetailResponse): Metadata => {
    const path = getArticlePath(post.postId)
    const description = toArticleDescription(post.excerpt)

    return {
        title: post.title,
        description,
        alternates: createAlternates(path, { 'text/markdown': `${path}${ARTICLE_MARKDOWN_SUFFIX}` }),
        ...createSocialMetadata({
            title: post.title,
            description,
            path,
            image: { url: buildArticleOgUrl(post, 'card'), ...OG_IMAGE_SIZE.card, alt: buildArticleOgAlt(post) },
            article: {
                publishedTime: new Date(getArticlePublishedAt(post)).toISOString(),
                modifiedTime: new Date(getArticleModifiedAt(post)).toISOString(),
                authors: [`${SITE_URL}/`],
                section: post.categoryName ?? undefined,
                tags: post.tags.map((tag) => tag.tag),
            },
        }),
    }
}
