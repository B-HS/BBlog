import Link from 'next/link'
import { ArrowRight, EyeOff, FilePenLine } from 'lucide-react'
import type { FC } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import type { PostDetail } from '@entities/post.type'

type PostStatusAlertProps = {
    post: Pick<PostDetail, 'postId' | 'isPublished' | 'isHide'>
}

const STATUS_NOTICES = {
    draft: { Icon: FilePenLine, title: '초안', description: '공개되지 않은 글입니다. 관리자에게만 보입니다.', actionLabel: '수정에서 발행' },
    hidden: {
        Icon: EyeOff,
        title: '숨김',
        description: '목록과 검색에서 빠져 있습니다. 주소를 아는 사람만 열 수 있습니다.',
        actionLabel: '수정에서 숨김 해제',
    },
} as const

export const PostStatusAlert: FC<PostStatusAlertProps> = ({ post }) => {
    const draftNotice = post.isPublished ? undefined : STATUS_NOTICES.draft
    const notice = draftNotice ?? (post.isHide ? STATUS_NOTICES.hidden : undefined)
    if (!notice) return null

    return (
        <div data-slot='post-status' className='bg-card px-4 py-3 sm:px-6'>
            <Alert variant='warning' className='gap-2.5 sm:flex-row sm:items-center sm:justify-between'>
                <div className='flex min-w-0 flex-col gap-1'>
                    <AlertTitle>
                        <notice.Icon aria-hidden='true' className='text-warning' />
                        {notice.title}
                    </AlertTitle>
                    <AlertDescription>{notice.description}</AlertDescription>
                </div>
                <Button asChild variant='outline' size='sm' className='self-start sm:self-auto'>
                    <Link href={`/edit/${post.postId}`}>
                        {notice.actionLabel}
                        <ArrowRight aria-hidden='true' />
                    </Link>
                </Button>
            </Alert>
        </div>
    )
}
