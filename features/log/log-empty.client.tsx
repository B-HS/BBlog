'use client'

import { MessageSquareText } from 'lucide-react'
import type { FC } from 'react'
import { Empty } from '@sharpening/shadcn/components/empty'
import { LOG_EMPTY_DESCRIPTION } from '@features/log/log-feed.constant'
import { useViewer } from '@features/state/use-viewer.client'

export const LogEmpty: FC = () => {
    const viewer = useViewer()

    return (
        <Empty
            icon={<MessageSquareText aria-hidden='true' className='size-6' />}
            title='아직 로그가 없습니다'
            description={viewer.status === 'admin' ? LOG_EMPTY_DESCRIPTION.WRITER : LOG_EMPTY_DESCRIPTION.READER}
            className='min-h-72 flex-1'
        />
    )
}
