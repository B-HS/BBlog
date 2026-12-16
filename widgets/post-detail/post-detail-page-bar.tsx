import type { FC } from 'react'
import type { PostDetail } from '@entities/post.schema'
import { PageBar } from '@widgets/page-bar/page-bar'
import { PageBarTrail } from '@widgets/page-bar/page-bar-trail'
import { PostDetailAdminCells } from '@widgets/post-detail/post-detail-admin-cells.client'

type PostDetailPageBarProps = {
    post: Pick<PostDetail, 'postId' | 'categoryId' | 'categoryName' | 'isNotice' | 'isComment' | 'isHide' | 'commentCount'>
}

const LIST_TRAIL_ITEM = { label: '글', href: '/article' }
const BACK_LINK = { label: '글 목록', href: '/article' }

export const PostDetailPageBar: FC<PostDetailPageBarProps> = ({ post }) => {
    const trailItems = post.categoryName
        ? [LIST_TRAIL_ITEM, { label: post.categoryName, href: `/article?categoryId=${post.categoryId}` }]
        : [LIST_TRAIL_ITEM]

    return (
        <PageBar
            eyebrow='ARTICLE'
            endSlot={
                <PostDetailAdminCells
                    post={{
                        postId: post.postId,
                        isNotice: post.isNotice,
                        isComment: post.isComment,
                        isHide: post.isHide,
                        commentCount: post.commentCount,
                    }}
                />
            }>
            <PageBarTrail items={trailItems} back={BACK_LINK} />
        </PageBar>
    )
}
