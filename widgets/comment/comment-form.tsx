'use client'

import { useSession } from '@entities/auth.client'
import { useCreateComment } from '@entities/comment.client'
import { authClient } from '@lib/auth/auth-client'
import { Button } from '@sharpening/shadcn/components/button'
import { Checkbox } from '@sharpening/shadcn/components/checkbox'
import { Textarea } from '@sharpening/shadcn/components/textarea'
import { Github } from '@ui/icons/github'
import { FC, useState } from 'react'

type CommentFormProps = {
    postId: number
}

export const CommentForm: FC<CommentFormProps> = ({ postId }) => {
    const [comment, setComment] = useState('')
    const [isHide, setIsHide] = useState(false)
    const { data: session } = useSession()
    const { mutate: createComment, isPending } = useCreateComment()

    const user = session?.user

    const handleSubmit = () => {
        if (!comment.trim()) return
        createComment(
            { postId, comment, isHide },
            {
                onSuccess: () => {
                    setComment('')
                    setIsHide(false)
                },
            },
        )
    }

    const handleGithubLogin = () => {
        authClient.signIn.social({
            provider: 'github',
            callbackURL: window.location.href,
        })
    }

    if (!user) {
        return (
            <div className='flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/15 px-4 py-3'>
                <span className='text-xs text-muted-foreground'>댓글을 작성하려면 로그인이 필요합니다.</span>
                <Button type='button' size='sm' variant='outline' onClick={handleGithubLogin}>
                    <Github className='size-3.5' />
                    GitHub 로그인
                </Button>
            </div>
        )
    }

    return (
        <div className='flex flex-col gap-2 border-b border-border bg-muted/15 p-4'>
            <Textarea
                aria-label='댓글 입력'
                placeholder='댓글을 입력하세요'
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                className='min-h-20 resize-none bg-card'
                disabled={isPending}
            />
            <div className='flex items-center justify-between gap-2'>
                <label className='inline-flex cursor-pointer items-center gap-2 text-xs leading-none text-muted-foreground'>
                    <Checkbox checked={isHide} onCheckedChange={(checked) => setIsHide(checked === true)} disabled={isPending} />
                    <span>비밀글</span>
                </label>
                <Button type='button' size='sm' onClick={handleSubmit} disabled={isPending || !comment.trim()}>
                    {isPending ? '작성 중...' : '댓글 작성'}
                </Button>
            </div>
        </div>
    )
}
