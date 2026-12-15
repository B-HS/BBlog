'use client'

import type { FC } from 'react'
import { RetryButton } from '@features/state/retry-button.client'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

type ErrorPageProps = { error: unknown; retry: () => void }

const ErrorPage: FC<ErrorPageProps> = ({ retry }) => (
    <main className='flex flex-1 flex-col'>
        <RouteErrorPanel headingTag='h1' retryAction={<RetryButton onRetry={retry} />} />
    </main>
)

export default ErrorPage
