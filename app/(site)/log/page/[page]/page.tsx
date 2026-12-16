import { notFound } from 'next/navigation'
import { getMessagePage } from '@entities/message'
import { getSiteLinks } from '@entities/site-link'
import { LOG_COUNT_UNIT } from '@features/log/log-feed.constant'
import { parseLogPageParam } from '@features/log/parse-log-page-param'
import { SiteMain } from '@lib/layout/site-main'
import { buildLogJsonLd } from '@lib/seo/json-ld/log-json-ld'
import { JsonLdScript } from '@lib/seo/json-ld-script'
import { buildLogMetadata } from '@lib/seo/log-metadata'
import { LogBoard } from '@widgets/log/log-board'
import { PageBar } from '@widgets/page-bar/page-bar'

export const revalidate = 300
export const dynamic = 'error'
export const generateStaticParams = () => []

export const generateMetadata = async ({ params }: PageProps<'/log/page/[page]'>) => {
    const pageNumber = parseLogPageParam((await params).page)
    if (pageNumber === null) notFound()

    return buildLogMetadata(pageNumber)
}

const LogListPage = async ({ params }: PageProps<'/log/page/[page]'>) => {
    const pageNumber = parseLogPageParam((await params).page)
    if (pageNumber === null) notFound()

    const [page, siteLinks] = await Promise.all([getMessagePage(pageNumber), getSiteLinks()])

    return (
        <SiteMain data-page='log'>
            <JsonLdScript graph={buildLogJsonLd(page, pageNumber, siteLinks.about)} />
            <PageBar eyebrow='LOG' title='로그' count={page.totalElements} countUnit={LOG_COUNT_UNIT} />
            <LogBoard page={page} pageNumber={pageNumber} />
        </SiteMain>
    )
}

export default LogListPage
