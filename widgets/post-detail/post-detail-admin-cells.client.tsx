'use client'

import type { FC } from 'react'
import type { PostDetail } from '@entities/post.schema'
import { PostAdminMenu } from '@features/post-detail/post-admin-menu.client'
import { POST_PATH } from '@features/post-detail/post-detail.constant'
import { PostEditLink } from '@features/post-detail/post-edit-link'
import { useViewer } from '@features/state/use-viewer.client'
import { PageBarEndCell } from '@widgets/page-bar/page-bar-end-cell'

type PostDetailAdminCellsProps = {
    post: Pick<PostDetail, 'postId' | 'isNotice' | 'isComment' | 'isHide' | 'commentCount'>
}

export const PostDetailAdminCells: FC<PostDetailAdminCellsProps> = ({ post }) => {
    const viewer = useViewer()
    if (viewer.status !== 'admin') return null

    return (
        <>
            <PageBarEndCell position='second-last'>
                <PostAdminMenu
                    postId={post.postId}
                    initialFlags={{ isNotice: post.isNotice, isComment: post.isComment, isHide: post.isHide }}
                    commentCount={post.commentCount}
                    hiddenRedirectPath={POST_PATH.PREVIEW(post.postId)}
                />
            </PageBarEndCell>
            <PageBarEndCell position='last'>
                <PostEditLink postId={post.postId} />
            </PageBarEndCell>
        </>
    )
}
