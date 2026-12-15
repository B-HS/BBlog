import type { Metadata } from 'next'
import { getMessagesByUserId } from '@entities/message.mock'
import { LOG_FIRST_ENTRY_AT, LOG_PROFILE } from '@entities/owner.constant'
import { LogBoard } from '@features/log/log-board.client'
import { LogTotalCount } from '@features/log/log-total-count.client'
import { LogTotalProvider } from '@features/log/log-total-provider.client'
import { toLogEntry } from '@features/log/to-log-entry'
import { formatDate } from '@lib/format/date'
import { OWNER_USER_ID } from '@lib/constants'
import { SiteMain } from '@lib/layout/site-main'
import { getMockVariant } from '@lib/mock/variant'
import { LogPageSkeleton } from '@widgets/log/log-page-skeleton'
import { LogProfile } from '@widgets/log/log-profile'
import { PageBar } from '@widgets/page-bar/page-bar'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

export const metadata: Metadata = { title: '로그' }

const LogPage = async () => {
    const { viewer, state, block } = await getMockVariant()

    if (state === 'loading') {
        return <LogPageSkeleton />
    }

    if (state === 'error') {
        return (
            <SiteMain data-page='log'>
                <PageBar eyebrow='LOG' title='로그' />
                <RouteErrorPanel />
            </SiteMain>
        )
    }

    const firstPage = await getMessagesByUserId(OWNER_USER_ID, 1)
    const laterPages = await Promise.all(
        Array.from({ length: Math.max(0, firstPage.totalPages - 1) }, (_, index) => getMessagesByUserId(OWNER_USER_ID, index + 2)),
    )
    const isAdmin = viewer === 'admin'

    return (
        <SiteMain data-page='log'>
            <LogTotalProvider initialTotal={firstPage.totalElements}>
                <PageBar eyebrow='LOG' title='로그' count={<LogTotalCount />} />
                <LogProfile />
                <LogBoard
                    firstPage={firstPage.content.map(toLogEntry)}
                    laterPages={laterPages.map((page) => page.content.map(toLogEntry))}
                    block={block}
                    canWrite={isAdmin}
                    canDelete={isAdmin}
                    authorName={LOG_PROFILE.name}
                    avatarSrc={LOG_PROFILE.avatarSrc}
                    firstEntryLabel={formatDate(LOG_FIRST_ENTRY_AT)}
                />
            </LogTotalProvider>
        </SiteMain>
    )
}

export default LogPage
