import type { FC, ReactNode } from 'react'

type LoginFactItem = { id: string; label: string; value: ReactNode }

type LoginFactListProps = { items: readonly LoginFactItem[] }

export const LoginFactList: FC<LoginFactListProps> = ({ items }) => (
    <dl data-slot='login-facts' className='flex flex-col border-t border-border bg-muted/20'>
        {items.map((item) => (
            <div key={item.id} className='flex min-w-0 items-baseline justify-between gap-3 border-b border-border px-3.5 py-2.5 last:border-b-0'>
                <dt className='sp-eyebrow shrink-0'>{item.label}</dt>
                <dd className='min-w-0 truncate text-xs leading-normal font-semibold text-foreground'>{item.value}</dd>
            </div>
        ))}
    </dl>
)
