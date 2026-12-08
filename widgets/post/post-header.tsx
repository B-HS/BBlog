import { Badge } from '@sharpening/shadcn/components/badge'
import { cn } from '@sharpening/shadcn/lib/cn'
import dayjs from 'dayjs'
import { Calendar } from 'lucide-react'
import { type FC } from 'react'

type PostHeaderProps = {
    title: string
    createdAt: Date
    category: string
}

export const PostHeader: FC<Partial<PostHeaderProps>> = ({ title, createdAt, category }) => {
    return (
        <header data-slot='post-header' className='flex flex-col border-b border-border bg-card'>
            <div className='flex h-sub-bar shrink-0 items-stretch justify-between border-b border-border'>
                <div className='flex min-w-0 items-center gap-2 px-3.5'>{category && <Badge variant='outline'>{category}</Badge>}</div>
                <div className='flex shrink-0 items-center gap-1.5 border-s border-border px-3.5 font-mono text-2xs leading-none text-muted-foreground tabular-nums [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                    <Calendar aria-hidden='true' />
                    <time>{createdAt ? dayjs(createdAt).format('YYYY.MM.DD') : '2025.01.01'}</time>
                </div>
            </div>
            <h1
                className={cn(
                    'px-4 py-4 text-xl leading-snug font-semibold tracking-tight sm:px-6 sm:text-2xl',
                    title ? 'text-foreground' : 'text-muted-foreground',
                )}>
                {title || '제목을 입력해주세요'}
            </h1>
        </header>
    )
}
