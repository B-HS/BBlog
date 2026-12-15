import { House, TriangleAlert } from 'lucide-react'
import type { FC, ReactNode } from 'react'
import { Alert, AlertDescription } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'

const TITLE_ID = 'global-error-title'
const TITLE = '페이지를 불러오지 못했습니다'
const DESCRIPTION = '서버가 응답하지 않았습니다. 잠시 뒤 다시 시도해 주세요.'

type GlobalErrorPanelProps = { retryAction: ReactNode }

export const GlobalErrorPanel: FC<GlobalErrorPanelProps> = ({ retryAction }) => (
    <section
        data-slot='route-error-panel'
        aria-labelledby={TITLE_ID}
        className='flex min-h-72 flex-1 items-center justify-center bg-background p-4 sm:p-6'>
        <Alert variant='destructive' className='w-full max-w-md gap-1.5 px-4 py-3.5'>
            <h1
                id={TITLE_ID}
                className='flex items-center gap-1.5 text-xs leading-none font-semibold text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                <TriangleAlert aria-hidden='true' className='text-destructive' />
                {TITLE}
            </h1>
            <AlertDescription>{DESCRIPTION}</AlertDescription>
            <div className='mt-2.5 flex flex-col gap-2 sm:flex-row'>
                {retryAction}
                <Button asChild variant='ghost' size='sm'>
                    <a href='/'>
                        <House aria-hidden='true' />
                        홈으로
                    </a>
                </Button>
            </div>
        </Alert>
    </section>
)
