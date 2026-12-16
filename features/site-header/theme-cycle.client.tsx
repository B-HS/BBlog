'use client'

import dynamic from 'next/dynamic'
import { ThemeCyclePlaceholder } from '@features/site-header/theme-cycle-placeholder'

export const ThemeCycle = dynamic(() => import('@features/site-header/theme-cycle-button.client').then((mod) => mod.ThemeCycleButton), {
    ssr: false,
    loading: () => <ThemeCyclePlaceholder />,
})
