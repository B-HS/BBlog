import Link from 'next/link'
import { PenLine } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import type { PostDetail } from '@entities/post.type'
import { PostAdminMenu } from '@features/post-detail/post-admin-menu.client'
import { PageBar } from '@widgets/page-bar/page-bar'
import { PageBarTrail } from '@widgets/page-bar/page-bar-trail'

type PostDetailPageBarProps = {
    post?: Pick<PostDetail, 'postId' | 'categoryId' | 'categoryName' | 'isNotice' | 'isComment' | 'isHide' | 'commentCount'>
    isAdmin?: boolean
}

const LIST_TRAIL_ITEM = { label: '글', href: '/article' }
const BACK_LINK = { label: '글 목록', href: '/article' }

export const PostDetailPageBar: FC<PostDetailPageBarProps> = ({ post, isAdmin = false }) => {
    const trailItems = post?.categoryName
        ? [LIST_TRAIL_ITEM, { label: post.categoryName, href: `/article?categoryId=${post.categoryId}` }]
        : [LIST_TRAIL_ITEM]

    return (
        <PageBar
            eyebrow='ARTICLE'
            endActions={
                post && isAdmin
                    ? [
                          <Button key='edit' asChild variant='ghost' size='bar-sm' className='text-muted-foreground hover:text-foreground'>
                              <Link href={`/edit/${post.postId}`} aria-label='글 수정'>
                                  <PenLine aria-hidden='true' />
                                  <span className='hidden sm:inline'>수정</span>
                              </Link>
                          </Button>,
                          <PostAdminMenu
                              key='more'
                              postId={post.postId}
                              initialFlags={{ isNotice: post.isNotice, isComment: post.isComment, isHide: post.isHide }}
                              commentCount={post.commentCount ?? 0}
                          />,
                      ]
                    : undefined
            }>
            <PageBarTrail items={trailItems} back={BACK_LINK} />
        </PageBar>
    )
}
