'use client'

import localFont from 'next/font/local'
import { ThemeProvider } from 'next-themes'
import type { FC } from 'react'
import '@app/globals.css'
import { RetryButton } from '@features/state/retry-button.client'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

const jetbrainsMono = localFont({
    src: [
        { path: '../assets/fonts/jetbrains-mono-latin-400-normal.woff2', weight: '400', style: 'normal' },
        { path: '../assets/fonts/jetbrains-mono-latin-500-normal.woff2', weight: '500', style: 'normal' },
        { path: '../assets/fonts/jetbrains-mono-latin-600-normal.woff2', weight: '600', style: 'normal' },
    ],
    variable: '--font-jetbrains-mono',
    display: 'swap',
    preload: true,
    adjustFontFallback: false,
})

type GlobalErrorPageProps = { error: unknown; retry: () => void }

const GlobalErrorPage: FC<GlobalErrorPageProps> = ({ retry }) => (
    <html
        lang='ko'
        data-scroll-behavior='smooth'
        data-palette='neutral'
        data-radius='micro'
        className={jetbrainsMono.variable}
        suppressHydrationWarning>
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
