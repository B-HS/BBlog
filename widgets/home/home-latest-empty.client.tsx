'use client'

import { FileText } from 'lucide-react'
import type { FC } from 'react'
import { Empty } from '@sharpening/shadcn/components/empty'
import { FirstPostLinkButton } from '@features/home/first-post-link-button'
import { useViewer } from '@features/state/use-viewer.client'

export const HomeLatestEmpty: FC = () => {
    const viewer = useViewer()

    return (
        <Empty
            data-empty='home-latest'
            icon={<FileText aria-hidden='true' className='size-6' />}
            title='아직 공개된 글이 없습니다'
            description='첫 글이 올라오면 이곳에 최근 글이 최신순으로 보입니다.'
            action={viewer.status === 'admin' ? <FirstPostLinkButton /> : undefined}
            className='min-h-72 flex-1'
        />
    )
}
