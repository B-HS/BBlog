import type { Metadata } from 'next'
import { getMessagesByUserId } from '@entities/message.mock'
import { LOG_FIRST_ENTRY_AT, LOG_PROFILE } from '@entities/owner.constant'
import { LogBoard } from '@features/log/log-board.client'
import { toLogEntry } from '@features/log/to-log-entry'
import { formatDate } from '@lib/format/date'
import { OWNER_USER_ID } from '@lib/constants'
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
            <>
                <PageBar eyebrow='LOG' title='로그' />
                <RouteErrorPanel />
            </>
        )
    }

    const firstPage = await getMessagesByUserId(OWNER_USER_ID, 1)
    const laterPages = await Promise.all(
        Array.from({ length: Math.max(0, firstPage.totalPages - 1) }, (_, index) => getMessagesByUserId(OWNER_USER_ID, index + 2)),
    )
    const isAdmin = viewer === 'admin'

    return (
        <>
            <PageBar eyebrow='LOG' title='로그' count={firstPage.totalElements} countUnit='개' />
            <div className='grid flex-1 gap-px bg-border xl:grid-cols-12'>
                <div className='bg-background xl:col-span-4 4xl:col-span-3'>
                    <div className='xl:sticky xl:top-header'>
                        <LogProfile />
                    </div>
                </div>
                <div className='flex min-w-0 flex-col bg-card xl:col-span-8 4xl:col-span-9'>
                    <LogBoard
                        firstPage={firstPage.content.map(toLogEntry)}
                        laterPages={laterPages.map((page) => page.content.map(toLogEntry))}
                        totalCount={firstPage.totalElements}
                        block={block}
                        canWrite={isAdmin}
                        canDelete={isAdmin}
                        authorName={LOG_PROFILE.name}
                        avatarSrc={LOG_PROFILE.avatarSrc}
                        firstEntryLabel={formatDate(LOG_FIRST_ENTRY_AT)}
                    />
                </div>
            </div>
        </>
    )
}

export default LogPage
