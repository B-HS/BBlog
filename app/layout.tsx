import type { Metadata } from 'next'
import type { FC, PropsWithChildren } from 'react'
import '@app/globals.css'

export const metadata: Metadata = {
    title: 'Hyunseok Blog',
}

const RootLayout: FC<PropsWithChildren> = ({ children }) => (
    <html lang='ko' data-scroll-behavior='smooth' data-palette='neutral' data-radius='micro' suppressHydrationWarning>
        <body className='flex min-h-dvh flex-col bg-background text-foreground antialiased'>{children}</body>
    </html>
)

export default RootLayout
