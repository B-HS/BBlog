'use client'

import { Button } from '@sharpening/shadcn/components/button'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { FC, useSyncExternalStore } from 'react'

const subscribeNothing = () => () => {}

export const ThemeChanger: FC = () => {
    const { setTheme, resolvedTheme } = useTheme()
    const isHydrated = useSyncExternalStore(
        subscribeNothing,
        () => true,
        () => false,
    )
    const isLight = isHydrated && resolvedTheme === 'light'

    return (
        <Button
            variant='outline'
            size='bar-icon'
            aria-label={isLight ? '다크 모드로 전환' : '라이트 모드로 전환'}
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className='border-e-0 border-s border-border'>
            <span className='hidden dark:inline-flex'>
                <Moon className='size-3.5' />
            </span>
            <span className='inline-flex dark:hidden'>
                <Sun className='size-3.5' />
            </span>
        </Button>
    )
}
