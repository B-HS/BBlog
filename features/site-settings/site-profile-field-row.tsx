import type { FC, ReactNode } from 'react'

type SiteProfileFieldRowProps = {
    field: string
    label: string
    labelFor?: string
    description: string
    error?: string
    errorId: string
    children: ReactNode
}

export const SiteProfileFieldRow: FC<SiteProfileFieldRowProps> = ({ field, label, labelFor, description, error, errorId, children }) => (
    <li data-slot='site-profile-row' data-field={field} className='flex flex-col border-b border-border bg-card md:flex-row'>
        <div className='flex min-w-0 items-center px-3.5 pt-2.5 md:w-rail md:shrink-0 md:border-e md:border-border md:py-1.5'>
            <label htmlFor={labelFor} className='truncate text-xs leading-normal font-medium text-foreground'>
                {label}
            </label>
        </div>
        <div className='flex min-w-0 flex-col gap-1 px-2 py-1.5 md:w-bar-cell md:shrink-0'>
            {children}
            {error ? (
                <p id={errorId} className='text-2xs leading-normal text-destructive'>
                    {error}
                </p>
            ) : null}
        </div>
        <p className='flex min-w-0 flex-1 items-center px-3.5 pb-2.5 text-2xs leading-normal text-muted-foreground md:px-2 md:py-1.5'>
            {description}
        </p>
    </li>
)
