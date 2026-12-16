import type { FC } from 'react'
import { Marker } from '@sharpening/shadcn/components/marker'
import type { PostListItem } from '@entities/post.schema'
import { formatDate, formatKstIso } from '@lib/format/date'
import { HOME_SECTION_CLASS } from '@widgets/home/home-layout.constant'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'home-notice-title'

type HomeNoticeSectionProps = {
    posts: readonly PostListItem[]
    total: number
}

export const HomeNoticeSection: FC<HomeNoticeSectionProps> = ({ posts, total }) => (
    <section data-slot='home-notice' aria-labelledby={TITLE_ID} className={HOME_SECTION_CLASS}>
        <SectionBar
            eyebrow='NOTICE'
            title='공지'
            titleId={TITLE_ID}
            count={total}
            action={{ href: '/article?notice=true', ariaLabel: '공지 전체' }}
        />
        <LinkRowList>
            {posts.map((post) => {
                const shownAt = post.publishedAt ?? post.updatedAt

                return (
                    <LinkRow
                        key={post.postId}
                        href={`/article/${post.postId}`}
                        leading={<Marker label='NOTICE' />}
                        title={post.title}
                        trailing={
                            <time dateTime={formatKstIso(shownAt)} className='font-mono tabular-nums'>
                                {formatDate(shownAt)}
                            </time>
                        }
                    />
                )
            })}
        </LinkRowList>
    </section>
)
