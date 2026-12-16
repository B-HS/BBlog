'use client'

import type { FC } from 'react'
import { RetryButton } from '@features/state/retry-button.client'
import { SiteMain } from '@lib/layout/site-main'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

type ErrorPageProps = { error: unknown; retry: () => void }

const ErrorPage: FC<ErrorPageProps> = ({ retry }) => (
    <SiteMain>
        <RouteErrorPanel headingTag='h1' retryAction={<RetryButton onRetry={retry} />} />
    </SiteMain>
)

export default ErrorPage
