import Link from 'next/link'
import { House, TriangleAlert } from 'lucide-react'
import type { FC, ReactNode } from 'react'
import { Alert, AlertDescription } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import { cn } from '@sharpening/shadcn/lib/cn'
import { RetryButton } from '@features/state/retry-button.client'

const DEFAULT_TITLE = '페이지를 불러오지 못했습니다'
const DEFAULT_DESCRIPTION = '서버가 응답하지 않았습니다. 잠시 뒤 다시 시도해 주세요.'
const TITLE_ID = 'route-error-title'
const HOME_PATH = '/'

type RouteErrorPanelProps = {
    title?: string
    description?: string
    headingTag?: 'h1' | 'h2' | 'h3'
    retryAction?: ReactNode
    isHardHomeNavigation?: boolean
    className?: string
}

export const RouteErrorPanel: FC<RouteErrorPanelProps> = ({
    title = DEFAULT_TITLE,
    description = DEFAULT_DESCRIPTION,
    headingTag: Heading = 'h2',
    retryAction = <RetryButton />,
    isHardHomeNavigation = false,
    className,
}) => (
    <section
        data-slot='route-error-panel'
        aria-labelledby={TITLE_ID}
        className={cn('flex min-h-72 flex-1 items-center justify-center bg-background p-4 sm:p-6', className)}>
        <Alert variant='destructive' className='w-full max-w-md gap-1.5 px-4 py-3.5'>
            <Heading
                id={TITLE_ID}
                className='flex items-center gap-1.5 text-xs leading-none font-semibold text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                <TriangleAlert aria-hidden='true' className='text-destructive' />
                {title}
            </Heading>
            <AlertDescription>{description}</AlertDescription>
            <div className='mt-2.5 flex flex-col gap-2 sm:flex-row'>
                {retryAction}
                <Button asChild variant='ghost' size='sm'>
                    {isHardHomeNavigation ? (
                        <a href={HOME_PATH}>
                            <House aria-hidden='true' />
                            홈으로
                        </a>
                    ) : (
                        <Link href={HOME_PATH}>
                            <House aria-hidden='true' />
                            홈으로
                        </Link>
                    )}
                </Button>
            </div>
        </Alert>
    </section>
)
