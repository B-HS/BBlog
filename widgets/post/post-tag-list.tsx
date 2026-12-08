import { badgeVariants } from '@sharpening/shadcn/components/badge'
import { cn } from '@sharpening/shadcn/lib/cn'
import Link from 'next/link'
import { FC } from 'react'
import type { Tag } from '@entities/tag'

type PostTagListProps = {
    tags?: Tag[]
}

export const PostTagList: FC<PostTagListProps> = ({ tags }) => (
    <ul className='flex flex-wrap items-center gap-1.5'>
        {tags?.map((tag) => (
            <li key={tag.tagId}>
                <Link
                    href={`/article?tagId=${tag.tagId}`}
                    className={cn(
                        badgeVariants({ variant: 'outline' }),
                        'font-mono transition-colors outline-none hover:bg-muted/60 focus-visible:border-ring',
                    )}>
                    #{tag.tag}
                </Link>
            </li>
        ))}
    </ul>
)
