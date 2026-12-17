import localFont from 'next/font/local'
import { GoogleAnalytics, GoogleTagManager } from '@next/third-parties/google'
import { Analytics } from '@vercel/analytics/next'
import type { FC, PropsWithChildren } from 'react'
import { getSiteSettings } from '@entities/site-settings'
import '@app/globals.css'
import { GA_MEASUREMENT_ID, GTM_CONTAINER_ID } from '@lib/constants'
import { AppProviders } from '@lib/providers/app-providers.client'
import { buildRootMetadata, ROOT_VIEWPORT } from '@lib/seo/site-metadata'
import { SiteHeader } from '@widgets/site-header/site-header'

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

const IS_ANALYTICS_ENABLED = process.env.VERCEL === '1'

export const generateMetadata = async () => buildRootMetadata(await getSiteSettings())

export const viewport = ROOT_VIEWPORT

const RootLayout: FC<PropsWithChildren> = ({ children }) => (
    <html
        lang='ko'
        data-scroll-behavior='smooth'
        data-palette='neutral'
        data-radius='micro'
        className={jetbrainsMono.variable}
        suppressHydrationWarning>
        {IS_ANALYTICS_ENABLED ? <GoogleTagManager gtmId={GTM_CONTAINER_ID} /> : null}
        <body className='flex min-h-dvh flex-col bg-background text-foreground antialiased'>
            <AppProviders>
                <SiteHeader />
                {children}
            </AppProviders>
            {IS_ANALYTICS_ENABLED ? <Analytics /> : null}
        </body>
        {IS_ANALYTICS_ENABLED ? <GoogleAnalytics gaId={GA_MEASUREMENT_ID} /> : null}
    </html>
)

export default RootLayout
