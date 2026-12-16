'use client'

import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { GithubIcon } from '@entities/github-icon'
import { useGithubSignIn } from '@features/login/use-github-sign-in.client'

type LoginGithubButtonProps = { nextPath: string }

export const LoginGithubButton: FC<LoginGithubButtonProps> = ({ nextPath }) => {
    const { isPending, signIn } = useGithubSignIn(nextPath)

    return (
        <Button type='button' size='lg' data-slot='login-github' disabled={isPending} onClick={signIn}>
            {isPending ? <Spinner label='GitHub 로 이동하는 중' className='text-current' /> : <GithubIcon aria-hidden='true' />}
            GitHub로 계속하기
        </Button>
    )
}
