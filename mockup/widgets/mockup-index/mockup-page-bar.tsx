import Link from 'next/link'
import { Blocks, Type } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { formatDate } from '@lib/format/date'
import { MOCK_TODAY } from '@lib/constants'
import { PageBar } from '@widgets/page-bar/page-bar'

const SLOT_BUTTON_CLASS = 'text-muted-foreground hover:text-foreground'

type MockupPageBarProps = { count: number }

export const MockupPageBar: FC<MockupPageBarProps> = ({ count }) => (
    <PageBar
        eyebrow='MOCKUP'
        title='시안 목차'
        count={count}
        countUnit='개'
        endActions={[
            <Button key='parts' asChild variant='ghost' size='bar-sm' className={SLOT_BUTTON_CLASS}>
                <Link href='/mockup/parts' aria-label='공용 부품'>
                    <Blocks aria-hidden='true' />
                    <span className='hidden sm:inline'>공용 부품</span>
                </Link>
            </Button>,
            <Button key='prose' asChild variant='ghost' size='bar-icon' className={SLOT_BUTTON_CLASS}>
                <Link href='/mockup/prose' aria-label='본문 견본'>
                    <Type aria-hidden='true' />
                </Link>
            </Button>,
        ]}>
        <span className='hidden shrink-0 items-center gap-1.5 text-2xs text-muted-foreground sm:inline-flex'>
            기준일 <span className='font-mono tabular-nums'>{formatDate(MOCK_TODAY)}</span>
        </span>
    </PageBar>
)
