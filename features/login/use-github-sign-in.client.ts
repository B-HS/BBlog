'use client'

import { useTransition } from 'react'
import { toast } from 'sonner'
import { signInWithGithub } from '@entities/session.client'

const SIGN_IN_FAILED_MESSAGE = '로그인하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'

export const useGithubSignIn = (nextPath: string) => {
    const [isPending, startTransition] = useTransition()

    const signIn = () =>
        startTransition(async () => {
            try {
                await signInWithGithub(nextPath)
            } catch {
                toast.error(SIGN_IN_FAILED_MESSAGE)
            }
        })

    return { isPending, signIn }
}
