import type { Metadata } from 'next'
import { SiteMain } from '@lib/layout/site-main'
import { NotFoundPanel } from '@widgets/not-found/not-found-panel'

export const metadata: Metadata = { title: '페이지를 찾을 수 없습니다' }

const NotFoundPage = () => (
    <SiteMain>
        <NotFoundPanel />
    </SiteMain>
)

export default NotFoundPage
