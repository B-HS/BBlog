'use client'

import { useQueryClient } from '@tanstack/react-query'
import type { FC, MouseEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@sharpening/shadcn/components/button'
import { cn } from '@sharpening/shadcn/lib/cn'
import { GithubIcon } from '@entities/github-icon'
import { signInWithGithub } from '@entities/session.client'
import { COMMENT_COMPOSER_MIN_HEIGHT_CLASS_NAME, COMMENT_SIGN_IN_FAILED } from '@features/comment/comment.constant'
import { QUERY_KEY } from '@lib/query/query-key'

type CommentSignInPromptProps = {
    callbackPath: string
}

const LOGIN_PATH = '/login'
const PRIMARY_MOUSE_BUTTON = 0

export const CommentSignInPrompt: FC<CommentSignInPromptProps> = ({ callbackPath }) => {
    const queryClient = useQueryClient()

    const handleClick = async (event: MouseEvent<HTMLAnchorElement>) => {
        if (event.button !== PRIMARY_MOUSE_BUTTON || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

        event.preventDefault()
        try {
            await signInWithGithub(callbackPath)
            await queryClient.invalidateQueries({ queryKey: QUERY_KEY.SESSION })
        } catch {
            toast.error(COMMENT_SIGN_IN_FAILED)
        }
    }

    return (
        <div data-slot='comment-sign-in' className={cn('flex flex-col items-start justify-center gap-3 p-4', COMMENT_COMPOSER_MIN_HEIGHT_CLASS_NAME)}>
            <div className='flex flex-col gap-1'>
                <p className='text-xs leading-normal font-medium text-foreground'>댓글을 쓰려면 로그인하세요</p>
                <p className='text-2xs leading-relaxed text-muted-foreground'>GitHub 계정으로 로그인하면 이름과 프로필 이미지만 댓글에 보입니다.</p>
            </div>
            <Button asChild variant='outline' size='sm'>
                <a href={`${LOGIN_PATH}?${new URLSearchParams({ next: callbackPath })}`} onClick={handleClick}>
                    <GithubIcon aria-hidden='true' />
                    GitHub로 로그인
                </a>
            </Button>
        </div>
    )
}
