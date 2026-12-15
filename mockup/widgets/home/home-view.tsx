import type { FC } from 'react'
import { getCategoryList } from '@entities/category.mock'
import { getAdminPostCounts, getHomeStats } from '@entities/home.mock'
import { MESSAGE_HOME_SIZE } from '@entities/message.constant'
import { getMessagesByUserId } from '@entities/message.mock'
import { getPostList } from '@entities/post.mock'
import { getTagList } from '@entities/tag.mock'
import { HOME_RECENT_LIMIT, OWNER_USER_ID } from '@lib/constants'
import { SitePageFrame } from '@widgets/article-list/site-page-frame'
import { HomeBand } from '@widgets/home/home-band'
import { HomeBandCell } from '@widgets/home/home-band-cell'
import { HomeIntro } from '@widgets/home/home-intro'
import { HOME_NOTICE_LIMIT, HOME_SIDE_GRID_CLASS, HOME_TAG_LIMIT, HOME_TOP_MAIN_GRID_CLASS } from '@widgets/home/home-layout.constant'
import { HomeLatestSection } from '@widgets/home/home-latest-section'
import { HomeLogSection } from '@widgets/home/home-log-section'
import { HomeNoticeSection } from '@widgets/home/home-notice-section'
import { HomeTagSection } from '@widgets/home/home-tag-section'
import { HomeTopicSection } from '@widgets/home/home-topic-section'
import { OwnerCard } from '@widgets/owner/owner-card'

const PUBLIC_FILTER = { isPublished: true, isHide: false, view: 'summary' } as const

type HomeViewProps = {
    isAdmin: boolean
}

export const HomeView: FC<HomeViewProps> = async ({ isAdmin }) => {
    const [notices, recent, stats, adminPostCounts, categories, tags, logs] = await Promise.all([
        getPostList({ ...PUBLIC_FILTER, limit: HOME_NOTICE_LIMIT, isNotice: true }),
        getPostList({ ...PUBLIC_FILTER, limit: HOME_RECENT_LIMIT, isNotice: false }),
        getHomeStats(),
        isAdmin ? getAdminPostCounts() : undefined,
        getCategoryList(),
        getTagList(),
        getMessagesByUserId(OWNER_USER_ID, 1, MESSAGE_HOME_SIZE),
    ])
    const topics = categories
        .filter((category) => category.postCount > 0)
        .toSorted((a, b) => b.postCount - a.postCount || a.categoryId - b.categoryId)
    const topTags = tags
        .filter((tag) => tag.postCount > 0)
        .toSorted((a, b) => b.postCount - a.postCount || a.tagId - b.tagId)
        .slice(0, HOME_TAG_LIMIT)
    const hasSide = topics.length > 0 || logs.content.length > 0 || topTags.length > 0

    return (
        <SitePageFrame>
            <HomeBand label='top'>
                <HomeBandCell column='MAIN' className={HOME_TOP_MAIN_GRID_CLASS}>
                    <HomeIntro />
                    {notices.data.length > 0 ? <HomeNoticeSection posts={notices.data} total={notices.pagination.total} /> : null}
                </HomeBandCell>
                <HomeBandCell column='SIDE'>
                    <OwnerCard stats={stats} adminPostCounts={adminPostCounts} />
                </HomeBandCell>
            </HomeBand>
            <HomeBand label='body'>
                <HomeBandCell column={hasSide ? 'MAIN' : 'FULL'}>
                    <HomeLatestSection posts={recent.data} total={stats.postCount} canWrite={isAdmin} />
                </HomeBandCell>
                {hasSide ? (
                    <HomeBandCell column='SIDE' className={HOME_SIDE_GRID_CLASS}>
                        {topics.length > 0 ? <HomeTopicSection categories={topics} /> : null}
                        {logs.content.length > 0 ? <HomeLogSection messages={logs.content} total={logs.totalElements} /> : null}
                        {topTags.length > 0 ? <HomeTagSection tags={topTags} /> : null}
                    </HomeBandCell>
                ) : null}
            </HomeBand>
        </SitePageFrame>
    )
}
