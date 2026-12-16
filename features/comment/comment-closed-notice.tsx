import { MessageSquareOff } from 'lucide-react'
import type { FC } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'

export const CommentClosedNotice: FC = () => (
    <div data-slot='comment-closed' className='p-4'>
        <Alert>
            <AlertTitle>
                <MessageSquareOff aria-hidden='true' />
                댓글이 닫힌 글입니다
            </AlertTitle>
            <AlertDescription>새 댓글은 쓸 수 없고, 지금까지 남은 댓글만 볼 수 있습니다.</AlertDescription>
        </Alert>
    </div>
)
