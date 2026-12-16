import { notFound, permanentRedirect } from 'next/navigation'
import { getMessagePage } from '@entities/message'
import { createLogPageHref } from '@features/log/create-log-page-href'
import { LOG_FIRST_PAGE } from '@features/log/log-feed.constant'
import { parseLogPageParam } from '@features/log/parse-log-page-param'

const LogPageLayout = async ({ children, params }: LayoutProps<'/log/page/[page]'>) => {
    const pageNumber = parseLogPageParam((await params).page)
    if (pageNumber === null) notFound()
    if (pageNumber === LOG_FIRST_PAGE) permanentRedirect(createLogPageHref(LOG_FIRST_PAGE))

    const { totalPages } = await getMessagePage(pageNumber)
    if (pageNumber > totalPages) notFound()

    return children
}

export default LogPageLayout
