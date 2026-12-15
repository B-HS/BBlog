import { ImageIcon } from 'lucide-react'
import type { FC } from 'react'
import type { MessageRecord } from '@entities/message.type'
import { formatDateTime } from '@lib/format/date'
import { HOME_SIDE_SECTION_CLASS } from '@widgets/home/home-layout.constant'
import { HomeSectionMoreLink } from '@widgets/home/home-section-more-link'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'home-log-title'

type HomeLogSectionProps = {
    messages: readonly MessageRecord[]
    total: number
}

export const HomeLogSection: FC<HomeLogSectionProps> = ({ messages, total }) => (
    <section data-slot='home-log' aria-labelledby={TITLE_ID} className={HOME_SIDE_SECTION_CLASS}>
        <SectionBar
            eyebrow='LOG'
            title='최근 로그'
            titleId={TITLE_ID}
            end={<HomeSectionMoreLink href='/log' label='로그 전체' count={total} unit='개' />}
        />
        <LinkRowList>
            {messages.map((message) => (
                <LinkRow
                    key={message.id}
                    href='/log'
                    title={
                        <time dateTime={message.createdAt} className='font-mono tabular-nums'>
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
