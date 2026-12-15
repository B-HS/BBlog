'use client'

import { useTheme } from 'next-themes'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useSyncExternalStore, type FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@sharpening/shadcn/components/tooltip'
import { cn } from '@sharpening/shadcn/lib/cn'
import { HEADER_CELL_STATE_CLASS } from '@features/site-header/header-cell-state-class.constant'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

const THEME_SEQUENCE = ['system', 'light', 'dark'] as const

type ThemeMode = (typeof THEME_SEQUENCE)[number]

const THEME_META = {
    system: { label: '시스템', Icon: Monitor },
    light: { label: '라이트', Icon: Sun },
    dark: { label: '다크', Icon: Moon },
} as const satisfies Record<ThemeMode, unknown>

const subscribeNothing = () => () => {}

const toThemeMode = (value: string | undefined) => THEME_SEQUENCE.find((mode) => mode === value) ?? THEME_SEQUENCE[0]

export const ThemeCycle: FC = () => {
    const { theme, setTheme } = useTheme()
    const isMounted = useSyncExternalStore(
        subscribeNothing,
        () => true,
        () => false,
    )

    const currentMode = isMounted ? toThemeMode(theme) : THEME_SEQUENCE[0]
    const nextMode = THEME_SEQUENCE[(THEME_SEQUENCE.indexOf(currentMode) + 1) % THEME_SEQUENCE.length]
    const { Icon } = THEME_META[currentMode]
    const actionLabel = `테마: ${THEME_META[currentMode].label}, 누르면 ${THEME_META[nextMode].label}`

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar-icon'
                    aria-label={actionLabel}
                    data-theme-mode={currentMode}
                    onClick={() => setTheme(nextMode)}
                    className={cn(SITE_TRACK.ICON, 'border-s border-border', HEADER_CELL_STATE_CLASS.IDLE)}>
                    <Icon aria-hidden='true' className='size-3.5' />
                </Button>
            </TooltipTrigger>
            <TooltipContent>{actionLabel}</TooltipContent>
        </Tooltip>
    )
}
