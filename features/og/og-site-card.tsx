import type { FC } from 'react'
import { BLOG_DESCRIPTION, BLOG_NAME } from '@entities/owner.constant'
import type { SiteProfile } from '@entities/site-settings.schema'
import { OgFact } from '@features/og/og-fact'
import { OgFrame } from '@features/og/og-frame'
import { OG_FRAME_LAYOUT } from '@features/og/og-frame-layout.constant'
import { OG_THEME } from '@features/og/og-theme.constant'
import { SITE_URL } from '@lib/constants'
import { formatLinkHost } from '@lib/format/link-host'
import { SITE_OG_IMAGE_SIZE } from '@lib/seo/og-image-url'

const SITE_KIND = 'BLOG'
const SITE_TITLE_FONT_SIZES = [144, 128, 112] as const
const FACT_LABEL = { AUTHOR: 'AUTHOR', ROLE: 'ROLE', GITHUB: 'GITHUB', BLOG: 'BLOG' } as const

type OgSiteCardProps = { profile: SiteProfile; githubHref: string | null }

export const OgSiteCard: FC<OgSiteCardProps> = ({ profile, githubHref }) => (
    <OgFrame
        size={SITE_OG_IMAGE_SIZE}
        layout={{ ...OG_FRAME_LAYOUT.card, titleFontSizes: SITE_TITLE_FONT_SIZES }}
        eyebrow={profile.tagline}
        kind={SITE_KIND}
        title={BLOG_NAME}
        excerpt={BLOG_DESCRIPTION}
        facts={[
            <OgFact key={FACT_LABEL.AUTHOR} label={FACT_LABEL.AUTHOR} width={OG_THEME.RAIL_WIDTH} isFirst isSans>
                {profile.name}
            </OgFact>,
            <OgFact key={FACT_LABEL.ROLE} label={FACT_LABEL.ROLE} isSans>
                {profile.roleLabel}
            </OgFact>,
            ...(githubHref
                ? [
                      <OgFact key={FACT_LABEL.GITHUB} label={FACT_LABEL.GITHUB}>
                          {formatLinkHost(githubHref)}
                      </OgFact>,
                  ]
                : []),
            <OgFact key={FACT_LABEL.BLOG} label={FACT_LABEL.BLOG} width={OG_THEME.END_CELL_WIDTH}>
                {formatLinkHost(SITE_URL)}
            </OgFact>,
        ]}
    />
)
