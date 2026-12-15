import type { Metadata } from 'next'
import { NotFoundPanel } from '@widgets/not-found/not-found-panel'

export const metadata: Metadata = { title: '페이지를 찾을 수 없음' }

const NotFoundPage = () => (
    <main className='flex flex-1 flex-col'>
        <NotFoundPanel />
    </main>
)

export default NotFoundPage
