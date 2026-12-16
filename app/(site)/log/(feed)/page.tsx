import type { Metadata } from 'next'
import { getMessagePage } from '@entities/message'
import { LOG_COUNT_UNIT, LOG_FIRST_PAGE } from '@features/log/log-feed.constant'
import { SiteMain } from '@lib/layout/site-main'
import { LogBoard } from '@widgets/log/log-board'
import { LogProfile } from '@widgets/log/log-profile'
import { PageBar } from '@widgets/page-bar/page-bar'

export const metadata: Metadata = { title: '로그' }

export const revalidate = 300
export const dynamic = 'error'

const LogPage = async () => {
    const page = await getMessagePage(LOG_FIRST_PAGE)

    return (
        <SiteMain data-page='log'>
            <PageBar eyebrow='LOG' title='로그' count={page.totalElements} countUnit={LOG_COUNT_UNIT} />
            <LogProfile />
            <LogBoard page={page} pageNumber={LOG_FIRST_PAGE} />
        </SiteMain>
    )
}

export default LogPage
