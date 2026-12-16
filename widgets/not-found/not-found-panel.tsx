import Link from 'next/link'
import { House, Newspaper, SearchX } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Typography } from '@sharpening/shadcn/components/typography'

const TITLE_ID = 'not-found-title'

export const NotFoundPanel: FC = () => (
    <section
        data-slot='not-found'
        aria-labelledby={TITLE_ID}
        className='flex min-h-72 flex-1 flex-col items-center justify-center gap-3 bg-background p-6 text-center text-balance'>
        <div className='mb-1 grid size-16 place-items-center border border-border bg-card text-muted-foreground'>
            <SearchX aria-hidden='true' className='size-7' />
        </div>
        <Typography asChild variant='eyebrow' className='font-mono'>
            <span>ERROR 404</span>
        </Typography>
        <Typography variant='display' id={TITLE_ID}>
            페이지를 찾을 수 없습니다
        </Typography>
        <p className='max-w-xs text-xs leading-relaxed text-muted-foreground sm:max-w-sm sm:text-sm'>주소가 바뀌었거나 공개되지 않은 글입니다.</p>
        <div className='mt-2 flex flex-col gap-2 sm:flex-row'>
            <Button asChild size='lg'>
                <Link href='/'>
                    <House aria-hidden='true' />
                    홈으로
                </Link>
            </Button>
            <Button asChild variant='outline' size='lg'>
                <Link href='/article'>
                    <Newspaper aria-hidden='true' />글 목록
                </Link>
            </Button>
        </div>
    </section>
)
