import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@app/globals.css'
import { AppProviders } from '@lib/providers/app-providers.client'
import { SiteHeader } from '@widgets/site-header/site-header'

export const metadata: Metadata = {
    title: {
        template: '%s | bblog 재디자인 시안',
        default: 'bblog 재디자인 시안',
    },
    description: 'Sharpening 디자인 시스템으로 다시 그린 bblog 화면 시안입니다. 실제 데이터가 아닌 고정 데이터로 렌더합니다.',
    robots: { index: false, follow: false },
}

const RootLayout = ({ children }: { children: ReactNode }) => (
    <html lang='ko' data-scroll-behavior='smooth' data-palette='neutral' data-radius='micro' suppressHydrationWarning>
        <body className='flex min-h-dvh flex-col bg-background text-foreground antialiased'>
            <AppProviders>
                <SiteHeader />
                {children}
            </AppProviders>
        </body>
    </html>
)

export default RootLayout
