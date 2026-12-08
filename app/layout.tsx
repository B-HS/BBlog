import { TanstackQueryProvider } from '@lib/providers/tanstack-query-provider'
import { ThemeProvider } from '@lib/providers/theme-provider'
import { GoogleAnalytics, GoogleTagManager } from '@next/third-parties/google'
import { GoToTop } from '@sharpening/shadcn/components/go-to-top'
import { Toaster } from '@sharpening/shadcn/components/toast'
import { TooltipProvider } from '@sharpening/shadcn/components/tooltip'
import { VirtualScroll } from '@sharpening/shadcn/components/virtual-scroll'
import { Analytics } from '@vercel/analytics/next'
import { Metadata } from 'next'
import { FC, PropsWithChildren } from 'react'
import './globals.css'

const TOOLTIP_DELAY_MS = 200

export const metadata: Metadata = {
    metadataBase: new URL(process.env.SITE_URL || 'https://blog.gumyo.net'),
    title: {
        default: process.env.SITE_NAME || 'Hyunseok Blog',
        template: `%s | ${process.env.SITE_NAME || 'Hyunseok Blog'}`,
    },
    description: 'Frontend Engineer Blog - Next.js, React, TypeScript',
    openGraph: {
        type: 'website',
        locale: 'ko_KR',
        siteName: process.env.SITE_NAME || 'Hyunseok Blog',
    },
    robots: {
        index: true,
        follow: true,
    },
}

const Layout: FC<PropsWithChildren> = ({ children }) => {
    return (
        <html
            lang='ko'
            data-scroll-behavior='smooth'
            data-palette='neutral'
            data-theme='dark'
            data-radius='micro'
            className='dark'
            suppressHydrationWarning>
            <GoogleAnalytics gaId='G-ZPL25Q1YDG' />
            <GoogleTagManager gtmId='GTM-TNCMGPK8' />
            <body className='flex min-h-dvh flex-col bg-background text-foreground antialiased'>
                <ThemeProvider attribute={['class', 'data-theme']} defaultTheme='system' enableSystem disableTransitionOnChange>
                    <TanstackQueryProvider>
                        <TooltipProvider delayDuration={TOOLTIP_DELAY_MS}>{children}</TooltipProvider>
                    </TanstackQueryProvider>
                </ThemeProvider>
                <VirtualScroll mode='window' orientation='vertical' />
                <GoToTop />
                <Toaster />
                <Analytics />
            </body>
        </html>
    )
}

export default Layout
