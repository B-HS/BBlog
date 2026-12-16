import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { CategoryItem } from '@entities/category.schema'
import { CountText } from '@features/state/count-text'
import { HOME_SECTION_CLASS } from '@widgets/home/home-layout.constant'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'home-topic-title'

type HomeTopicSectionProps = {
    categories: readonly CategoryItem[]
    className?: string
}

export const HomeTopicSection: FC<HomeTopicSectionProps> = ({ categories, className }) => (
    <section data-slot='home-topics' aria-labelledby={TITLE_ID} className={cn(HOME_SECTION_CLASS, className)}>
        <SectionBar eyebrow='TOPICS' title='주제' titleId={TITLE_ID} count={categories.length} />
        <LinkRowList>
            {categories.map((category) => (
                <LinkRow
                    key={category.categoryId}
                    href={`/article?categoryId=${category.categoryId}`}
                    title={category.category}
                    trailing={<CountText value={category.postCount} unit='편' />}
                />
            ))}
        </LinkRowList>
    </section>
)
