'use client'

import '@app/globals.css'
import { ThemeProvider } from 'next-themes'
import type { FC } from 'react'
import { RetryButton } from '@features/state/retry-button.client'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

type GlobalErrorPageProps = { error: unknown; retry: () => void }

const GlobalErrorPage: FC<GlobalErrorPageProps> = ({ retry }) => (
    <html lang='ko' data-scroll-behavior='smooth' data-palette='neutral' data-radius='micro' suppressHydrationWarning>
        <body className='flex min-h-dvh flex-col bg-background text-foreground antialiased'>
            <title>페이지를 불러오지 못했습니다</title>
            <ThemeProvider attribute={['class', 'data-theme']} defaultTheme='system' enableSystem disableTransitionOnChange>
                <main className='flex flex-1 flex-col'>
                    <RouteErrorPanel headingTag='h1' isHardHomeNavigation retryAction={<RetryButton onRetry={retry} />} />
                </main>
            </ThemeProvider>
        </body>
    </html>
)

export default GlobalErrorPage
