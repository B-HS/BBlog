import { Fragment, type FC } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'
import { getRequestLocation } from '@lib/mock/request-location'
import { getMockVariant } from '@lib/mock/variant'

type RoutePlaceholderProps = { title: string }

export const RoutePlaceholder: FC<RoutePlaceholderProps> = async ({ title }) => {
    const variant = await getMockVariant()
    const location = await getRequestLocation()
    const rows = [
        { label: 'URL', value: location.href },
        { label: 'viewer', value: variant.viewer },
        { label: 'state', value: variant.state },
        { label: 'block', value: variant.block },
    ]

    return (
        <section data-slot='route-placeholder' className='flex flex-col gap-3 p-4 sm:p-6'>
            <Typography variant='eyebrow'>PLACEHOLDER</Typography>
            <Typography variant='h1'>{title}</Typography>
            <dl data-slot='mock-variant' className='grid max-w-full grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-xs'>
                {rows.map((row) => (
                    <Fragment key={row.label}>
                        <dt className='text-muted-foreground'>{row.label}</dt>
                        <dd data-variant-key={row.label} className='font-mono break-all'>
                            {row.value}
                        </dd>
                    </Fragment>
                ))}
            </dl>
        </section>
    )
}
