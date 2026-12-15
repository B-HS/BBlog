import type { FC } from 'react'
import type { PostListItem } from '@entities/post.type'
import { formatDate } from '@lib/format/date'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'login-recent-title'

type LoginRecentPanelProps = { posts: readonly PostListItem[] }

export const LoginRecentPanel: FC<LoginRecentPanelProps> = ({ posts }) => (
    <section data-slot='login-recent' aria-labelledby={TITLE_ID} className='flex min-w-0 flex-col bg-card lg:col-span-2 2xl:col-span-1'>
        <SectionBar eyebrow='LATEST' title='최근 글' titleId={TITLE_ID} action={{ label: '글 전체', href: '/article' }} />
        <LinkRowList>
            {posts.map((post) => (
                <LinkRow
                    key={post.postId}
                    href={`/article/${post.postId}`}
                    title={post.title}
                    description={post.excerpt}
                    isDescriptionMultiline
                    trailing={<time className='font-mono tabular-nums'>{formatDate(post.createdAt)}</time>}
                />
            ))}
        </LinkRowList>
    </section>
)
