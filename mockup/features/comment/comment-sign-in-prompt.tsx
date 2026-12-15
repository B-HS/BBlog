import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { GithubIcon } from '@entities/github-icon'

type CommentSignInPromptProps = {
    signInHref: string
}

export const CommentSignInPrompt: FC<CommentSignInPromptProps> = ({ signInHref }) => (
    <div data-slot='comment-sign-in' className='flex flex-col items-start gap-3 p-4'>
        <div className='flex flex-col gap-1'>
            <p className='text-xs leading-normal font-medium text-foreground'>댓글을 쓰려면 로그인하세요</p>
            <p className='text-2xs leading-relaxed text-muted-foreground'>GitHub 계정으로 로그인하면 이름과 프로필 이미지만 댓글에 보입니다.</p>
        </div>
        <Button asChild variant='outline' size='sm'>
            <a href={signInHref}>
                <GithubIcon aria-hidden='true' />
                GitHub로 로그인
            </a>
        </Button>
    </div>
)
