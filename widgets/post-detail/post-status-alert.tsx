import Link from 'next/link'
import { ArrowRight, CalendarClock, EyeOff, FileDiff, FilePenLine } from 'lucide-react'
import type { FC } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import { POST_PATH } from '@features/post-detail/post-detail.constant'
import type { selectPostPreviewKind } from '@features/post-detail/select-post-preview-kind'
import { formatDateTime, formatKstIso } from '@lib/format/date'

type PostStatusAlertProps = {
    postId: number
    kind: NonNullable<ReturnType<typeof selectPostPreviewKind>>
    publishedAt: string | null
}

const STATUS_NOTICES = {
    draft: { Icon: FilePenLine, title: '초안', description: '공개되지 않은 글입니다. 관리자에게만 보입니다.', actionLabel: '수정에서 발행' },
    scheduled: {
        Icon: CalendarClock,
        title: '예약',
        description: '에 공개됩니다. 그 전에는 관리자에게만 보입니다.',
        actionLabel: '수정에서 예약 변경',
    },
    revising: {
        Icon: FileDiff,
        title: '작업본',
        description: '공개본을 고치고 있는 작업본입니다. 변경 발행 전까지 방문자에게는 공개본이 보입니다.',
        actionLabel: '수정에서 이어 쓰기',
    },
    hidden: {
        Icon: EyeOff,
        title: '숨김',
        description: '목록과 검색에서 빠져 있습니다. 주소를 아는 사람만 열 수 있습니다.',
        actionLabel: '수정에서 숨김 해제',
    },
} as const

export const PostStatusAlert: FC<PostStatusAlertProps> = ({ postId, kind, publishedAt }) => {
    const notice = STATUS_NOTICES[kind]

    return (
        <div data-slot='post-status' data-status={kind} className='bg-card px-4 py-3 sm:px-6'>
            <Alert variant='warning' className='gap-2.5 sm:flex-row sm:items-center sm:justify-between'>
                <div className='flex min-w-0 flex-col gap-1'>
                    <AlertTitle>
                        <notice.Icon aria-hidden='true' className='text-warning' />
                        {notice.title}
                    </AlertTitle>
                    <AlertDescription>
                        {kind === 'scheduled' && publishedAt ? (
                            <time dateTime={formatKstIso(publishedAt)} className='font-mono tabular-nums'>
                                {formatDateTime(publishedAt)}
                            </time>
                        ) : null}
                        {notice.description}
                    </AlertDescription>
                </div>
                <Button asChild variant='outline' size='sm' className='self-start sm:self-auto'>
                    <Link href={POST_PATH.EDIT(postId)}>
                        {notice.actionLabel}
                        <ArrowRight aria-hidden='true' />
                    </Link>
                </Button>
            </Alert>
        </div>
    )
}
