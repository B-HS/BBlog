import type { FC } from 'react'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { cn } from '@sharpening/shadcn/lib/cn'
import { SiteMain } from '@lib/layout/site-main'
import { getHomeLatestRevealClass } from '@widgets/home/get-home-latest-reveal-class'
import { HomeLayout } from '@widgets/home/home-layout'
import { HOME_LATEST_COLUMNS, HOME_LATEST_LIMIT, HOME_SECTION_CLASS } from '@widgets/home/home-layout.constant'
import { HomeRowSkeleton } from '@widgets/home/home-row-skeleton'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { PostCardMatrix } from '@widgets/post-card/post-card-matrix'
import { PostCardSkeleton } from '@widgets/post-card/post-card-skeleton'
import { SectionBar } from '@widgets/section-bar/section-bar'
import { SiteFooter } from '@widgets/site-footer/site-footer'

const NOTICE_TITLE_WIDTHS = ['w-56', 'w-40', 'w-48'] as const
const TOPIC_TITLE_WIDTHS = ['w-14', 'w-16', 'w-28', 'w-12', 'w-20', 'w-24', 'w-10'] as const
const LOG_TITLE_WIDTHS = ['w-28', 'w-28', 'w-28', 'w-28', 'w-28'] as const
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
    <>
        <SiteMain data-page='home' aria-busy='true'>
            <HomeLayout
                notice={
                    <div className={HOME_SECTION_CLASS}>
                        <SectionBar eyebrow='NOTICE' title='공지' />
                        <LinkRowList aria-hidden='true'>
                            {NOTICE_TITLE_WIDTHS.map((width, index) => (
                                <HomeRowSkeleton key={index} titleWidthClass={width} hasLeading />
                            ))}
                        </LinkRowList>
                    </div>
                }
                latest={
                    <div className='flex flex-1 flex-col'>
                        <SectionBar eyebrow='LATEST' title='최근 글' />
                        <PostCardMatrix columns={HOME_LATEST_COLUMNS} label='최근 글 불러오는 중' isBusy className='xl:border-b xl:border-border'>
                            {Array.from({ length: HOME_LATEST_LIMIT }, (_, index) => (
                                <PostCardSkeleton key={index} className={getHomeLatestRevealClass(index)} />
                            ))}
                        </PostCardMatrix>
                    </div>
                }
                more={
                    <>
                        <div className={HOME_SECTION_CLASS}>
                            <SectionBar eyebrow='TOPICS' title='주제' />
                            <LinkRowList aria-hidden='true'>
                                {TOPIC_TITLE_WIDTHS.map((width, index) => (
                                    <HomeRowSkeleton key={index} titleWidthClass={width} />
                                ))}
                            </LinkRowList>
                        </div>
                        <div className={HOME_SECTION_CLASS}>
                            <SectionBar eyebrow='LOG' title='최근 로그' />
                            <LinkRowList aria-hidden='true'>
                                {LOG_TITLE_WIDTHS.map((width, index) => (
                                    <HomeRowSkeleton key={index} titleWidthClass={width} hasDescription hasTrailing={false} />
                                ))}
                            </LinkRowList>
                        </div>
                        <div className={cn(HOME_SECTION_CLASS, 'md:col-span-2')}>
                            <SectionBar eyebrow='TAGS' title='자주 쓴 태그' />
                            <div aria-hidden='true' className='flex flex-wrap content-start gap-1.5 p-3.5'>
                                {TAG_WIDTHS.map((width, index) => (
                                    <Skeleton key={index} className={cn('h-5', width)} />
                                ))}
                            </div>
                        </div>
                    </>
                }
            />
        </SiteMain>
        <SiteFooter />
    </>
)
