import type { FC, ReactNode } from 'react'

type PageBarProps = {
    label: string
    title: ReactNode
    children?: ReactNode
}

export const PageBar: FC<PageBarProps> = ({ label, title, children }) => (
    <div data-slot='page-bar' className='flex h-sub-bar shrink-0 items-stretch justify-between border-b border-border bg-card px-0'>
        <div className='flex min-w-0 items-stretch'>
            <div className='flex w-36 shrink-0 items-center border-e border-border px-3.5 md:w-rail'>
                <span className='truncate font-mono text-2xs leading-normal font-semibold tracking-tight text-foreground'>{label}</span>
            </div>
            <div className='flex min-w-0 items-center px-3.5'>
                <h1 className='truncate text-xs leading-normal font-semibold text-foreground'>{title}</h1>
            </div>
        </div>
        {children && <div className='flex shrink-0 items-stretch border-s border-border'>{children}</div>}
    </div>
)
