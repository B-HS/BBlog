import type { FC } from 'react'
import { getCategoryList } from '@entities/category.mock'
import { getMessagesByUserId } from '@entities/message.mock'
import { getPostList } from '@entities/post.mock'
import { getTagList } from '@entities/tag.mock'
import { OWNER_USER_ID } from '@lib/constants'
import { SiteMain } from '@lib/layout/site-main'
import { HomeLatestSection } from '@widgets/home/home-latest-section'
import { HomeLayout } from '@widgets/home/home-layout'
import { HOME_LATEST_LIMIT, HOME_LOG_LIMIT, HOME_NOTICE_LIMIT, HOME_TAG_LIMIT } from '@widgets/home/home-layout.constant'
import { HomeLogSection } from '@widgets/home/home-log-section'
import { HomeNoticeSection } from '@widgets/home/home-notice-section'
import { HomeTagSection } from '@widgets/home/home-tag-section'
import { HomeTopicSection } from '@widgets/home/home-topic-section'
import { SiteFooter } from '@widgets/site-footer/site-footer'

const PUBLIC_FILTER = { isPublished: true, isHide: false, view: 'summary' } as const
const FULL_ROW_CLASS = 'md:col-span-2'

type HomeViewProps = {
    isAdmin: boolean
}

export const HomeView: FC<HomeViewProps> = async ({ isAdmin }) => {
    const [notices, recent, categories, tags, logs] = await Promise.all([
        getPostList({ ...PUBLIC_FILTER, limit: HOME_NOTICE_LIMIT, isNotice: true }),
        getPostList({ ...PUBLIC_FILTER, limit: HOME_LATEST_LIMIT, isNotice: false }),
        getCategoryList(),
        getTagList(),
        getMessagesByUserId(OWNER_USER_ID, 1, HOME_LOG_LIMIT),
    ])
    const topics = categories
        .filter((category) => category.postCount > 0)
        .toSorted((a, b) => b.postCount - a.postCount || a.categoryId - b.categoryId)
    const topTags = tags
        .filter((tag) => tag.postCount > 0)
        .toSorted((a, b) => b.postCount - a.postCount || a.tagId - b.tagId)
        .slice(0, HOME_TAG_LIMIT)
    const hasTopics = topics.length > 0
    const hasLogs = logs.content.length > 0
    const hasTags = topTags.length > 0
    const hasMore = hasTopics || hasLogs || hasTags
    const pairedRowClass = hasTopics && hasLogs ? undefined : FULL_ROW_CLASS

    return (
        <>
            <SiteMain data-page='home'>
                <HomeLayout
                    notice={notices.data.length > 0 ? <HomeNoticeSection posts={notices.data} total={notices.pagination.total} /> : null}
                    latest={
                        <HomeLatestSection
                            posts={recent.data}
                            total={notices.pagination.total + recent.pagination.total}
                            canWrite={isAdmin}
                            isStackEnd={!hasMore}
                        />
                    }
                    more={
                        hasMore ? (
                            <>
                                {hasTopics ? <HomeTopicSection categories={topics} className={pairedRowClass} /> : null}
                                {hasLogs ? <HomeLogSection messages={logs.content} total={logs.totalElements} className={pairedRowClass} /> : null}
                                {hasTags ? <HomeTagSection tags={topTags} className={FULL_ROW_CLASS} /> : null}
                            </>
                        ) : null
                    }
                />
            </SiteMain>
            <SiteFooter />
        </>
    )
}
