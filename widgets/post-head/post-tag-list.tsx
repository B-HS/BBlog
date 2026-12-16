import Link from 'next/link'
import type { FC } from 'react'
import { badgeVariants } from '@sharpening/shadcn/components/badge'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostTagRef } from '@entities/post.schema'

type PostTagListProps = {
    tags: readonly PostTagRef[]
    isPreview?: boolean
    className?: string
}

const TAG_CLASS_NAME = cn(badgeVariants({ variant: 'outline' }), 'font-mono')

export const PostTagList: FC<PostTagListProps> = ({ tags, isPreview = false, className }) => (
    <ul aria-label='태그' className={cn('flex flex-wrap gap-1.5', className)}>
        {tags.map((tag) => (
            <li key={tag.tagId} className='flex'>
                {isPreview ? (
                    <span className={TAG_CLASS_NAME}>#{tag.tag}</span>
                ) : (
                    <Link href={`/article?tagIds=${tag.tagId}`} className={cn(TAG_CLASS_NAME, 'transition-colors hover:bg-muted/60')}>
                        #{tag.tag}
                    </Link>
                )}
            </li>
        ))}
    </ul>
)
