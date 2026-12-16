'use client'

import type { FC } from 'react'
import { useGithubSignIn } from '@features/login/use-github-sign-in.client'
import { RetryButton } from '@features/state/retry-button.client'

type LoginRetryButtonProps = { nextPath: string }

export const LoginRetryButton: FC<LoginRetryButtonProps> = ({ nextPath }) => {
    const { signIn } = useGithubSignIn(nextPath)

    return <RetryButton onRetry={signIn} />
}
