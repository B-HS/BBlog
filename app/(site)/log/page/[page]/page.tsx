import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getMessagePage } from '@entities/message'
import { LOG_COUNT_UNIT } from '@features/log/log-feed.constant'
import { parseLogPageParam } from '@features/log/parse-log-page-param'
import { SiteMain } from '@lib/layout/site-main'
import { LogBoard } from '@widgets/log/log-board'
import { PageBar } from '@widgets/page-bar/page-bar'

export const metadata: Metadata = { title: '로그' }

export const revalidate = 300
export const dynamic = 'error'
export const generateStaticParams = () => []

const LogListPage = async ({ params }: PageProps<'/log/page/[page]'>) => {
    const pageNumber = parseLogPageParam((await params).page)
    if (pageNumber === null) notFound()

    const page = await getMessagePage(pageNumber)

    return (
        <SiteMain data-page='log'>
            <PageBar eyebrow='LOG' title='로그' count={page.totalElements} countUnit={LOG_COUNT_UNIT} />
            <LogBoard page={page} pageNumber={pageNumber} />
        </SiteMain>
    )
}

export default LogListPage
