import type { FC } from 'react'
import type { PostDetail } from '@entities/post.schema'
import { fitOgTags } from '@features/og/fit-og-tags'
import { OgFact } from '@features/og/og-fact'
import { OgFrame } from '@features/og/og-frame'
import { OG_FRAME_LAYOUT } from '@features/og/og-frame-layout.constant'
import { OG_THEME } from '@features/og/og-theme.constant'
import { SITE_URL } from '@lib/constants'
import { formatDate } from '@lib/format/date'
import { formatLinkHost } from '@lib/format/link-host'
import { OG_IMAGE_SIZE, type OgImageVariant } from '@lib/seo/og-image-url'

type OgArticleCardProps = {
    post: Pick<PostDetail, 'title' | 'excerpt' | 'categoryName' | 'publishedAt' | 'updatedAt' | 'readingMinutes' | 'tags' | 'isNotice'>
    variant: OgImageVariant
}

const ARTICLE_KIND = { ARTICLE: 'ARTICLE', NOTICE: 'NOTICE' } as const
const UNCATEGORIZED_EYEBROW = 'ARTICLE'
const READING_UNIT = '분'
const FACT_LABEL = { WRITTEN: 'WRITTEN', READING: 'READING', TAGS: 'TAGS', BLOG: 'BLOG' } as const

export const OgArticleCard: FC<OgArticleCardProps> = ({ post, variant }) => {
    const size = OG_IMAGE_SIZE[variant]
    const tagWidth =
        size.width -
        OG_THEME.RAIL_WIDTH -
        OG_THEME.SECOND_FACT_WIDTH -
        OG_THEME.END_CELL_WIDTH -
        OG_THEME.LINE_WIDTH * 3 -
        OG_THEME.FACT_PADDING_X * 2
    const tags = fitOgTags(
        post.tags.map(({ tag }) => tag),
        tagWidth,
    )
    const tagChipLabels = [...tags.labels, ...(tags.overflowLabel ? [tags.overflowLabel] : [])]
    const hasTags = tagChipLabels.length > 0

    return (
        <OgFrame
            size={size}
            layout={OG_FRAME_LAYOUT[variant]}
            eyebrow={post.categoryName ?? UNCATEGORIZED_EYEBROW}
            kind={post.isNotice ? ARTICLE_KIND.NOTICE : ARTICLE_KIND.ARTICLE}
            isKindEmphasized={post.isNotice}
            title={post.title}
            excerpt={post.excerpt}
            facts={[
                <OgFact key={FACT_LABEL.WRITTEN} label={FACT_LABEL.WRITTEN} width={OG_THEME.RAIL_WIDTH} isFirst>
                    {formatDate(post.publishedAt ?? post.updatedAt)}
                </OgFact>,
                <OgFact key={FACT_LABEL.READING} label={FACT_LABEL.READING} width={hasTags ? OG_THEME.SECOND_FACT_WIDTH : undefined}>
                    {`${post.readingMinutes}${READING_UNIT}`}
                </OgFact>,
                ...(hasTags
                    ? [
                          <OgFact key={FACT_LABEL.TAGS} label={FACT_LABEL.TAGS}>
                              {tagChipLabels.map((label) => (
                                  <div
                                      key={label}
                                      style={{
                                          display: 'flex',
                                          flexShrink: 0,
                                          paddingLeft: OG_THEME.TAG_PADDING_X,
                                          paddingRight: OG_THEME.TAG_PADDING_X,
                                          border: `${OG_THEME.LINE_WIDTH}px solid ${OG_THEME.COLOR.LINE}`,
                                          fontSize: OG_THEME.TAG_FONT_SIZE,
                                          color: label === tags.overflowLabel ? OG_THEME.COLOR.MUTED_FOREGROUND : OG_THEME.COLOR.FOREGROUND,
                                      }}>
                                      {label}
                                  </div>
                              ))}
                          </OgFact>,
                      ]
                    : []),
                <OgFact key={FACT_LABEL.BLOG} label={FACT_LABEL.BLOG} width={OG_THEME.END_CELL_WIDTH}>
                    {formatLinkHost(SITE_URL)}
                </OgFact>,
            ]}
        />
    )
}
