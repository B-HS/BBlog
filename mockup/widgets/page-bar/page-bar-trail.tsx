import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { Fragment, type FC } from 'react'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@sharpening/shadcn/components/breadcrumb'

type PageBarTrailItem = { label: string; href?: string }

type PageBarTrailProps = {
    items: readonly PageBarTrailItem[]
    back: { label: string; href: string }
}

export const PageBarTrail: FC<PageBarTrailProps> = ({ items, back }) => (
    <>
        <Link
            href={back.href}
            className='inline-flex min-w-0 items-center gap-1 text-2xs leading-none font-medium text-muted-foreground transition-colors hover:text-foreground md:hidden [&_svg]:block [&_svg]:shrink-0'>
            <ChevronLeft aria-hidden='true' className='size-3.5' />
            <span className='truncate leading-normal'>{back.label}</span>
        </Link>
        <Breadcrumb aria-label='위치' className='hidden min-w-0 md:block'>
            <BreadcrumbList className='flex-nowrap'>
                {items.map((item, index) => (
                    <Fragment key={item.label}>
                        {index > 0 ? <BreadcrumbSeparator /> : null}
                        <BreadcrumbItem className='min-w-0'>
                            {item.href ? (
                                <BreadcrumbLink asChild>
                                    <Link href={item.href} className='truncate leading-normal'>
                                        {item.label}
                                    </Link>
                                </BreadcrumbLink>
                            ) : (
                                <BreadcrumbPage className='truncate leading-normal'>{item.label}</BreadcrumbPage>
                            )}
                        </BreadcrumbItem>
                    </Fragment>
                ))}
            </BreadcrumbList>
        </Breadcrumb>
    </>
)
