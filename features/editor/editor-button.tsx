import { Button } from '@sharpening/shadcn/components/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@sharpening/shadcn/components/tooltip'
import { cn } from '@sharpening/shadcn/lib/cn'
import { type LucideIcon } from 'lucide-react'
import { createElement, type FC } from 'react'

type EditorButtonProps = {
    icon: LucideIcon
    label: string
    shortcut?: string
    onClick: () => void
    isActive?: boolean
    disabled?: boolean
}

export const EditorButton: FC<EditorButtonProps> = ({ icon, label, shortcut, onClick, isActive, disabled = false }) => (
    <Tooltip>
        <TooltipTrigger asChild>
            <Button
                type='button'
                variant='ghost'
                size='bar-icon'
                disabled={disabled}
                aria-label={label}
                aria-pressed={isActive}
                onClick={onClick}
                className={cn(
                    'w-9 border-e border-border',
                    isActive
                        ? 'bg-foreground text-background hover:bg-foreground/90'
                        : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                )}>
                {createElement(icon, { className: 'size-3.5' })}
            </Button>
        </TooltipTrigger>
        <TooltipContent>
            <span>{label}</span>
            {shortcut && <span className='font-mono text-3xs text-muted-foreground'>{shortcut}</span>}
        </TooltipContent>
    </Tooltip>
)
