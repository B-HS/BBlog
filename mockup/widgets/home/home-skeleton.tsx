import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { cn } from '@sharpening/shadcn/lib/cn'
import { HOME_RECENT_LIMIT } from '@lib/constants'
import { SitePageFrame } from '@widgets/article-list/site-page-frame'
import { HomeBand } from '@widgets/home/home-band'
import { HomeBandCell } from '@widgets/home/home-band-cell'
import { HomeIntro } from '@widgets/home/home-intro'
import {
    HOME_MOBILE_HIDDEN_CLASS,
    HOME_MOBILE_POST_COUNT,
    HOME_NOTICE_CELL_CLASS,
    HOME_SIDE_GRID_CLASS,
    HOME_SIDE_SECTION_CLASS,
    HOME_TOP_MAIN_GRID_CLASS,
} from '@widgets/home/home-layout.constant'
import { HomeOwnerSkeleton } from '@widgets/home/home-owner-skeleton'
import { HomeRowSkeleton } from '@widgets/home/home-row-skeleton'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { POST_CARD_MATRIX_COLUMNS } from '@widgets/post-card/post-card-matrix-columns.constant'
import { PostCardMatrix } from '@widgets/post-card/post-card-matrix'
import { PostCardSkeleton } from '@widgets/post-card/post-card-skeleton'
import { SectionBar } from '@widgets/section-bar/section-bar'

const NOTICE_TITLE_WIDTHS = ['w-56', 'w-40', 'w-48'] as const
const TOPIC_TITLE_WIDTHS = ['w-14', 'w-16', 'w-28', 'w-12', 'w-20', 'w-24', 'w-10'] as const
const LOG_TITLE_WIDTHS = ['w-28', 'w-28', 'w-28'] as const
const TAG_WIDTHS = [
    'w-20',
    'w-24',
    'w-14',
    'w-28',
    'w-16',
    'w-20',
    'w-12',
    'w-24',
    'w-16',
    'w-20',
    'w-14',
    'w-24',
    'w-12',
    'w-20',
    'w-16',
    'w-28',
    'w-14',
    'w-20',
    'w-12',
    'w-16',
] as const

export const HomeSkeleton: FC = () => (
    <SitePageFrame>
        <HomeBand label='top'>
            <HomeBandCell column='MAIN' className={HOME_TOP_MAIN_GRID_CLASS}>
                <HomeIntro />
                <div className={HOME_NOTICE_CELL_CLASS}>
                    <SectionBar eyebrow='NOTICE' title='공지' />
                    <LinkRowList aria-hidden='true'>
                        {NOTICE_TITLE_WIDTHS.map((width, index) => (
                            <HomeRowSkeleton key={index} titleWidthClass={width} hasLeading />
                        ))}
                    </LinkRowList>
                </div>
            </HomeBandCell>
            <HomeBandCell column='SIDE'>
                <HomeOwnerSkeleton />
            </HomeBandCell>
        </HomeBand>
        <HomeBand label='body'>
            <HomeBandCell column='MAIN'>
                <SectionBar eyebrow='LATEST' title='최근 글' />
                <PostCardMatrix columns={POST_CARD_MATRIX_COLUMNS.HOME} label='최근 글 불러오는 중' isBusy>
                    {Array.from({ length: HOME_RECENT_LIMIT }, (_, index) => (
                        <PostCardSkeleton key={index} className={index >= HOME_MOBILE_POST_COUNT ? HOME_MOBILE_HIDDEN_CLASS : undefined} />
                    ))}
                </PostCardMatrix>
            </HomeBandCell>
            <HomeBandCell column='SIDE' className={HOME_SIDE_GRID_CLASS}>
                <div className={HOME_SIDE_SECTION_CLASS}>
                    <SectionBar eyebrow='TOPICS' title='주제' />
                    <LinkRowList aria-hidden='true'>
                        {TOPIC_TITLE_WIDTHS.map((width, index) => (
                            <HomeRowSkeleton key={index} titleWidthClass={width} />
                        ))}
                    </LinkRowList>
                </div>
                <div className={HOME_SIDE_SECTION_CLASS}>
                    <SectionBar eyebrow='LOG' title='최근 로그' />
                    <LinkRowList aria-hidden='true'>
                        {LOG_TITLE_WIDTHS.map((width, index) => (
                            <HomeRowSkeleton key={index} titleWidthClass={width} hasDescription hasTrailing={false} />
                        ))}
                    </LinkRowList>
                </div>
                <div className={HOME_SIDE_SECTION_CLASS}>
                    <SectionBar eyebrow='TAGS' title='자주 쓴 태그' />
                    <div aria-hidden='true' className='flex flex-wrap gap-1.5 p-3.5'>
                        {TAG_WIDTHS.map((width, index) => (
                            <Skeleton key={index} className={cn('h-5', width)} />
                        ))}
                    </div>
                </div>
            </HomeBandCell>
        </HomeBand>
    </SitePageFrame>
)
