import type { FC } from 'react'
import { SiteMain } from '@lib/layout/site-main'
import { HomeLatestSection } from '@widgets/home/home-latest-section'
import { HomeLayout } from '@widgets/home/home-layout'
import { HomeLogSection } from '@widgets/home/home-log-section'
import { HomeNoticeSection } from '@widgets/home/home-notice-section'
import { HomeTagSection } from '@widgets/home/home-tag-section'
import { HomeTopicSection } from '@widgets/home/home-topic-section'
import { HOME_LOG_LIMIT, HOME_LOG_MAX_LIMIT, HOME_NOTICE_LIMIT, HOME_TOPIC_BASE_COUNT } from '@widgets/home/home-layout.constant'
import type { loadHome } from '@widgets/home/load-home'
import { SiteFooter } from '@widgets/site-footer/site-footer'

const FULL_ROW_CLASS = 'md:col-span-2'

type HomeViewProps = {
    home: Awaited<ReturnType<typeof loadHome>>
    tagline: string
}

export const HomeView: FC<HomeViewProps> = ({ home: { notices, recent, topics, tags, logs, logTotal }, tagline }) => {
    const hasTopics = topics.length > 0
    const hasLogs = logs.length > 0
    const hasTags = tags.length > 0
    const hasMore = hasTopics || hasLogs || hasTags
    const pairedRowClass = hasTopics && hasLogs ? undefined : FULL_ROW_CLASS
    const logShortfall = Math.max(0, HOME_NOTICE_LIMIT - notices.data.length) + Math.max(0, HOME_TOPIC_BASE_COUNT - topics.length)
    const logLimit = Math.min(HOME_LOG_MAX_LIMIT, HOME_LOG_LIMIT + logShortfall)

    return (
        <>
            <SiteMain data-page='home'>
                <HomeLayout
                    tagline={tagline}
                    notice={notices.data.length > 0 ? <HomeNoticeSection posts={notices.data} total={notices.pagination.total} /> : null}
                    latest={
                        <HomeLatestSection posts={recent.data} total={notices.pagination.total + recent.pagination.total} isStackEnd={!hasMore} />
                    }
                    more={
                        hasMore ? (
                            <>
                                {hasTopics ? <HomeTopicSection categories={topics} className={pairedRowClass} /> : null}
                                {hasLogs ? <HomeLogSection messages={logs.slice(0, logLimit)} total={logTotal} className={pairedRowClass} /> : null}
                                {hasTags ? <HomeTagSection tags={tags} className={FULL_ROW_CLASS} /> : null}
                            </>
                        ) : null
                    }
                />
            </SiteMain>
            <SiteFooter />
        </>
    )
}
