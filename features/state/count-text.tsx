import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'

type CountTextProps = {
    value: number
    unit?: string
    className?: string
}

export const CountText: FC<CountTextProps> = ({ value, unit, className }) => (
    <span data-slot='count-text' className={cn('shrink-0 text-2xs', value === 0 ? 'text-muted-foreground' : 'text-foreground', className)}>
        <span className='font-mono tabular-nums'>{value}</span>
        {unit ? <span className='text-muted-foreground'>{unit}</span> : null}
    </span>
)
