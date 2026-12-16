import Link from 'next/link'
import { PenLine } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { POST_PATH } from '@features/post-detail/post-detail.constant'

type PostEditLinkProps = {
    postId: number
}

export const PostEditLink: FC<PostEditLinkProps> = ({ postId }) => (
    <Button asChild variant='ghost' size='bar-sm' className='text-muted-foreground hover:text-foreground'>
        <Link href={POST_PATH.EDIT(postId)} aria-label='글 수정'>
            <PenLine aria-hidden='true' />
            <span className='hidden sm:inline'>수정</span>
        </Link>
    </Button>
)
