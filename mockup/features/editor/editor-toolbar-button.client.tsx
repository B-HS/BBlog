'use client'

import type { FC, ReactNode } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Kbd } from '@sharpening/shadcn/components/kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@sharpening/shadcn/components/tooltip'
import { cn } from '@sharpening/shadcn/lib/cn'
import { useIsMacPlatform } from '@features/editor/use-is-mac-platform'

type EditorToolbarButtonProps = {
    label: string
    shortcutKey?: string
    hasShiftModifier?: boolean
    isActive?: boolean
    isDisabled?: boolean
    onClick: () => void
    children: ReactNode
}

export const EditorToolbarButton: FC<EditorToolbarButtonProps> = ({
    label,
    shortcutKey,
    hasShiftModifier = false,
    isActive,
    isDisabled = false,
    onClick,
    children,
}) => {
    const isMac = useIsMacPlatform()

    const macShortcut = `${hasShiftModifier ? '⇧' : ''}⌘${shortcutKey}`
    const otherShortcut = `Ctrl+${hasShiftModifier ? 'Shift+' : ''}${shortcutKey}`

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar-icon'
                    aria-label={label}
                    aria-pressed={isActive}
                    disabled={isDisabled}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={onClick}
                    className={cn(
                        'w-9 border-e border-border',
                        isActive
                            ? 'bg-foreground text-background hover:bg-foreground/90'
                            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                    )}>
                    {children}
                </Button>
            </TooltipTrigger>
            <TooltipContent>
                <span>{label}</span>
                {shortcutKey && <Kbd>{isMac ? macShortcut : otherShortcut}</Kbd>}
            </TooltipContent>
        </Tooltip>
    )
}
