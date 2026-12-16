import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostListItem } from '@entities/post.type'
import { formatDate } from '@lib/format/date'
import { LinkRow } from '@widgets/link-row/link-row'
import { LinkRowList } from '@widgets/link-row/link-row-list'
import { LOGIN_RECENT_REVEAL_CLASS_NAMES } from '@widgets/login/login-recent-reveal.constant'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'login-recent-title'
const ROW_CLASS_NAME = 'border-b-0 border-t first:border-t-0'

type LoginRecentPanelProps = { posts: readonly PostListItem[]; className?: string }

export const LoginRecentPanel: FC<LoginRecentPanelProps> = ({ posts, className }) => (
    <section data-slot='login-recent' aria-labelledby={TITLE_ID} className={cn('flex min-w-0 flex-col bg-card', className)}>
        <SectionBar eyebrow='LATEST' title='최근 글' titleId={TITLE_ID} action={{ href: '/article', ariaLabel: '글 전체' }} />
        {posts.length === 0 ? <p className='px-3.5 py-5 text-xs text-muted-foreground'>아직 공개된 글이 없습니다.</p> : null}
        <LinkRowList>
            {posts.map((post, index) => (
                <LinkRow
                    key={post.postId}
                    href={`/article/${post.postId}`}
                    title={post.title}
                    description={post.excerpt}
                    trailing={<time className='font-mono tabular-nums'>{formatDate(post.createdAt)}</time>}
                    className={cn(ROW_CLASS_NAME, LOGIN_RECENT_REVEAL_CLASS_NAMES[index])}
                />
            ))}
        </LinkRowList>
    </section>
)
