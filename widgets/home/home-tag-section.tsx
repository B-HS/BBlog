import Link from 'next/link'
import type { FC } from 'react'
import { badgeVariants } from '@sharpening/shadcn/components/badge'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { TagItem } from '@entities/tag.schema'
import { HOME_SECTION_CLASS } from '@widgets/home/home-layout.constant'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'home-tag-title'

type HomeTagSectionProps = {
    tags: readonly TagItem[]
    className?: string
}

export const HomeTagSection: FC<HomeTagSectionProps> = ({ tags, className }) => (
    <section data-slot='home-tags' aria-labelledby={TITLE_ID} className={cn(HOME_SECTION_CLASS, className)}>
        <SectionBar eyebrow='TAGS' title='자주 쓴 태그' titleId={TITLE_ID} count={tags.length} />
        <ul className='flex flex-wrap content-start gap-1.5 p-3.5'>
            {tags.map((tag) => (
                <li key={tag.tagId} className='flex'>
                    <Link
                        href={`/article?tagIds=${tag.tagId}`}
                        className={cn(
                            badgeVariants({ variant: 'outline' }),
                            'gap-1.5 font-mono transition-colors outline-none hover:bg-muted/60 focus-visible:border-ring',
                        )}>
                        #{tag.tag}
                        <span className='text-muted-foreground tabular-nums'>{tag.postCount}</span>
                    </Link>
                </li>
            ))}
        </ul>
    </section>
)
