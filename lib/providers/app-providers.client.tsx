'use client'

import { ThemeProvider } from 'next-themes'
import type { FC, PropsWithChildren } from 'react'
import { GoToTop } from '@sharpening/shadcn/components/go-to-top'
import { Toaster } from '@sharpening/shadcn/components/toast'
import { TooltipProvider } from '@sharpening/shadcn/components/tooltip'
import { VirtualScroll } from '@sharpening/shadcn/components/virtual-scroll'
import { QueryProvider } from '@lib/query/query-provider.client'

const TOOLTIP_DELAY_MS = 200
const TOASTER_OFFSET = { top: 'calc(var(--sp-dim-header-height) + 0.5rem)' }
const TOASTER_MOBILE_OFFSET = { top: 'calc(var(--sp-dim-header-height-mobile) + 0.5rem)' }

export const AppProviders: FC<PropsWithChildren> = ({ children }) => (
    <ThemeProvider attribute={['class', 'data-theme']} defaultTheme='system' enableSystem disableTransitionOnChange>
        <QueryProvider>
            <TooltipProvider delayDuration={TOOLTIP_DELAY_MS}>
                {children}
                <VirtualScroll mode='window' orientation='vertical' />
                <GoToTop />
                <Toaster position='top-center' offset={TOASTER_OFFSET} mobileOffset={TOASTER_MOBILE_OFFSET} />
            </TooltipProvider>
        </QueryProvider>
    </ThemeProvider>
)
