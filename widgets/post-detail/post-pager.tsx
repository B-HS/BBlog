import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostDetailResponse } from '@entities/post.schema'
import { HyphenSafeTitle } from '@features/post-detail/hyphen-safe-title'
import { formatDate, formatKstIso } from '@lib/format/date'

type PostPagerProps = Pick<PostDetailResponse, 'prev' | 'next'> & {
    orientation: 'horizontal' | 'vertical'
    className?: string
}

const CELL_CLASS_NAME = 'flex min-w-0 flex-col gap-1.5 bg-card p-4'
const LINK_CLASS_NAME =
    'transition-colors outline-none hover:bg-[color-mix(in_oklab,var(--sp-muted)_60%,var(--sp-card))] focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'

export const PostPager: FC<PostPagerProps> = ({ prev, next, orientation, className }) => {
    const isHorizontal = orientation === 'horizontal'
    const cells = [
        { id: 'prev', label: '이전 글', target: prev, Icon: ArrowLeft, edgeLabel: '첫 글입니다', isEnd: false },
        { id: 'next', label: '다음 글', target: next, Icon: ArrowRight, edgeLabel: '가장 최근 글입니다', isEnd: isHorizontal },
    ]

    return (
        <nav
            aria-label='이전 · 다음 글'
            data-slot='post-pager'
            data-orientation={orientation}
            className={cn('grid min-w-0 grid-cols-1 gap-px bg-border', isHorizontal && 'sm:grid-cols-2', className)}>
            {cells.map(({ id, label, target, Icon, edgeLabel, isEnd }) =>
                target ? (
                    <Link
                        key={id}
                        href={`/article/${target.postId}`}
                        rel={id}
                        className={cn(CELL_CLASS_NAME, LINK_CLASS_NAME, isEnd && 'items-end text-end')}>
                        <span
                            className={cn(
                                'inline-flex items-center gap-1.5 text-2xs leading-none font-medium text-muted-foreground [&_svg]:block [&_svg]:size-3 [&_svg]:shrink-0',
                                isEnd && 'flex-row-reverse',
                            )}>
                            <Icon aria-hidden='true' />
                            {label}
                        </span>
                        <span className='line-clamp-2 max-w-full text-sm leading-snug font-semibold text-pretty text-foreground'>
                            <HyphenSafeTitle title={target.title} />
                        </span>
                        <span className='flex max-w-full min-w-0 items-center gap-1.5 text-2xs leading-normal text-muted-foreground'>
                            {target.categoryName ? (
                                <span className='inline-flex min-w-0 items-center gap-1.5'>
                                    <span className='truncate'>{target.categoryName}</span>
                                    <span aria-hidden='true'>·</span>
                                </span>
                            ) : null}
                            <time dateTime={formatKstIso(target.publishedAt)} className='shrink-0 font-mono tabular-nums'>
                                {formatDate(target.publishedAt)}
                            </time>
                        </span>
                    </Link>
                ) : (
                    <p key={id} className={cn(CELL_CLASS_NAME, 'justify-center text-2xs text-muted-foreground', isEnd && 'items-end text-end')}>
                        <span
                            className={cn(
                                'inline-flex items-center gap-1.5 leading-none font-medium [&_svg]:block [&_svg]:size-3 [&_svg]:shrink-0',
                                isEnd && 'flex-row-reverse',
                            )}>
                            <Icon aria-hidden='true' />
                            {label}
                        </span>
                        <span className='leading-normal'>{edgeLabel}</span>
                    </p>
                ),
            )}
        </nav>
    )
}
