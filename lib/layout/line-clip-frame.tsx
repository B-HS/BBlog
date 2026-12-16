import type { ComponentProps, FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'

type LineClipFrameProps = ComponentProps<'div'>

export const LineClipFrame: FC<LineClipFrameProps> = ({ className, ...props }) => (
    <div data-slot='line-clip-frame' {...props} className={cn('flex shrink-0 grow flex-col overflow-clip', className)} />
)
