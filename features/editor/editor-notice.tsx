import type { FC, ReactNode } from 'react'
import { Alert, AlertDescription } from '@sharpening/shadcn/components/alert'

type EditorNoticeProps = {
    slot: string
    variant: 'destructive' | 'warning' | 'info'
    icon: ReactNode
    title: string
    description: ReactNode
    actions: ReactNode
}

export const EditorNotice: FC<EditorNoticeProps> = ({ slot, variant, icon, title, description, actions }) => (
    <div data-slot={slot} className='shrink-0 border-b border-border bg-background p-3 sm:px-3.5'>
        <Alert variant={variant} className='gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4'>
            <div className='flex min-w-0 flex-col gap-1.5'>
                <p className='flex items-center gap-1.5 text-xs leading-none font-semibold text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                    {icon}
                    {title}
                </p>
                <AlertDescription>{description}</AlertDescription>
            </div>
            <div className='flex shrink-0 flex-col gap-2 sm:flex-row'>{actions}</div>
        </Alert>
    </div>
)
