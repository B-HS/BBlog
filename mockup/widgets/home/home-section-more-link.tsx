import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'

type HomeSectionMoreLinkProps = {
    href: string
    label: string
    count: number
    unit: string
}

export const HomeSectionMoreLink: FC<HomeSectionMoreLinkProps> = ({ href, label, count, unit }) => (
    <Button asChild variant='ghost' size='bar-sm' className='border-s border-border px-3.5 text-muted-foreground hover:text-foreground'>
        <Link href={href}>
            <span>
                {label} <span className='font-mono tabular-nums'>{count}</span>
                {unit}
            </span>
            <ArrowRight aria-hidden='true' className='size-3' />
        </Link>
    </Button>
)
