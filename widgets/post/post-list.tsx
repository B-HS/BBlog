import { Empty } from '@sharpening/shadcn/components/empty'
import { FC, ReactNode } from 'react'
import type { getPostList } from '@entities/post'
import { PostCard } from './post-card'

type PostListProps = {
    posts: Awaited<ReturnType<typeof getPostList>>['data']
    children?: ReactNode
}

const POST_GRID_CLASS =
    '-mb-px grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 3xl:grid-cols-4 [&>*]:border-b [&>*]:border-border md:max-2xl:[&>*:nth-child(odd)]:border-e 2xl:max-3xl:[&>*:not(:nth-child(3n))]:border-e 3xl:[&>*:not(:nth-child(4n))]:border-e'

export const PostList: FC<PostListProps> = ({ posts, children }) => {
    if (posts.length === 0 && !children) return <Empty title='게시글이 없습니다' />

    return (
        <div data-slot='post-list' className='overflow-hidden bg-card'>
            <div className={POST_GRID_CLASS}>
                {posts.map((post) => (
                    <PostCard key={post.postId} post={post} />
                ))}
                {children}
            </div>
        </div>
    )
}
