import type { FC } from 'react'
import type { PostListItem } from '@entities/post.schema'
import { getHomeLatestRevealClass } from '@widgets/home/get-home-latest-reveal-class'
import { HomeLatestEmpty } from '@widgets/home/home-latest-empty.client'
import { HOME_LATEST_COLUMNS } from '@widgets/home/home-layout.constant'
import { PostCard } from '@widgets/post-card/post-card'
import { PostCardMatrix } from '@widgets/post-card/post-card-matrix'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'home-latest-title'

type HomeLatestSectionProps = {
    posts: readonly PostListItem[]
    total: number
    isStackEnd: boolean
}

export const HomeLatestSection: FC<HomeLatestSectionProps> = ({ posts, total, isStackEnd }) => (
    <section data-slot='home-latest' aria-labelledby={TITLE_ID} className='flex flex-1 flex-col'>
        <SectionBar
            eyebrow='LATEST'
            title='최근 글'
            titleId={TITLE_ID}
            count={total}
            countUnit='편'
            action={total > 0 ? { href: '/article', ariaLabel: '글 전체' } : undefined}
        />
        {posts.length > 0 ? (
            <PostCardMatrix
                columns={HOME_LATEST_COLUMNS}
                label='최근 글'
                className={isStackEnd ? 'border-b border-border' : 'xl:border-b xl:border-border'}>
                {posts.map((post, index) => (
                    <PostCard key={post.postId} post={post} className={getHomeLatestRevealClass(index)} />
                ))}
            </PostCardMatrix>
        ) : (
            <HomeLatestEmpty />
        )}
    </section>
)
