import { ImageIcon } from 'lucide-react'
import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { MessageRecord } from '@entities/message.schema'
import { formatDateTime, formatKstIso } from '@lib/format/date'
import { HOME_LOG_REVEAL_STEPS, HOME_SECTION_CLASS } from '@widgets/home/home-layout.constant'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'home-log-title'

type HomeLogSectionProps = {
    messages: readonly MessageRecord[]
    total: number
    className?: string
}

export const HomeLogSection: FC<HomeLogSectionProps> = ({ messages, total, className }) => (
    <section data-slot='home-log' aria-labelledby={TITLE_ID} className={cn(HOME_SECTION_CLASS, className)}>
        <SectionBar
            eyebrow='LOG'
            title='최근 로그'
            titleId={TITLE_ID}
            count={total}
            countUnit='개'
            action={{ href: '/log', ariaLabel: '로그 전체' }}
        />
        <LinkRowList>
            {messages.map((message, index) => (
                <LinkRow
                    key={message.id}
                    className={HOME_LOG_REVEAL_STEPS.findLast((step) => index >= step.fromIndex)?.className}
                    href='/log'
                    title={
                        <time dateTime={formatKstIso(message.createdAt)} className='font-mono tabular-nums'>
                            {formatDateTime(message.createdAt)}
                        </time>
                    }
                    description={message.body}
                    isDescriptionMultiline
                    trailing={
                        message.images.length > 0 ? (
                            <span className='inline-flex items-center gap-1 leading-none [&_svg]:block [&_svg]:size-3 [&_svg]:shrink-0'>
                                <ImageIcon aria-hidden='true' />
                                이미지 <span className='font-mono tabular-nums'>{message.images.length}</span>
                            </span>
                        ) : null
                    }
                />
            ))}
        </LinkRowList>
    </section>
)
