import type { ComponentProps, FC } from 'react'
import { Check } from 'lucide-react'
import type { Element } from 'hast'
import { cn } from '@sharpening/shadcn/lib/cn'

type MarkdownTaskCheckboxProps = ComponentProps<'input'> & { node?: Element }

const TASK_STATE_LABEL = {
    checked: '완료: ',
    unchecked: '미완료: ',
} as const

export const MarkdownTaskCheckbox: FC<MarkdownTaskCheckboxProps> = ({ checked }) => (
    <>
        <span
            aria-hidden='true'
            className={cn(
                'absolute start-0 top-1 inline-flex size-4 items-center justify-center rounded-[var(--sp-radius-control)] border border-border',
                checked ? 'border-primary bg-primary text-primary-foreground' : 'bg-card',
            )}>
            {checked && <Check className='size-3' />}
        </span>
        <span className='sr-only'>{checked ? TASK_STATE_LABEL.checked : TASK_STATE_LABEL.unchecked}</span>
    </>
)
