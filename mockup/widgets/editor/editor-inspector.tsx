import type { FC } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'
import { VirtualScroll } from '@sharpening/shadcn/components/virtual-scroll'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { PostDetail } from '@entities/post.type'
import { EditorCategoryField } from '@features/editor/editor-category-field.client'
import { EditorImageGrid } from '@features/editor/editor-image-grid.client'
import { EditorImageUploadButton } from '@features/editor/editor-image-upload-button.client'
import { EDITOR_LAYOUT_CLASS } from '@features/editor/editor-layout-class.constant'
import { EditorPostDeleteButton } from '@features/editor/editor-post-delete-button.client'
import { EditorTagField } from '@features/editor/editor-tag-field.client'
import { EditorVisibilityFields } from '@features/editor/editor-visibility-fields.client'
import { formatDate } from '@lib/format/date'
import { SectionBar } from '@widgets/section-bar/section-bar'

type EditorInspectorProps = {
    post: Pick<PostDetail, 'postId' | 'createdAt' | 'updatedAt'> | null
    commentCount: number
}

const SECTION_CLASS_NAME = 'flex min-w-0 flex-col bg-card'
const FACT_VALUE_CLASS_NAME = 'font-mono text-xs text-foreground tabular-nums'

export const EditorInspector: FC<EditorInspectorProps> = ({ post, commentCount }) => {
    const facts = post
        ? [
              { label: 'POST', value: `#${post.postId}` },
              { label: 'WRITTEN', value: formatDate(post.createdAt), dateTime: post.createdAt },
              { label: 'UPDATED', value: formatDate(post.updatedAt), dateTime: post.updatedAt },
          ]
        : []

    return (
        <VirtualScroll mode='container' className={cn('flex-1', EDITOR_LAYOUT_CLASS.SCROLL)} viewportClassName={EDITOR_LAYOUT_CLASS.SCROLL_VIEWPORT}>
            <div
                data-slot='editor-inspector'
                className='grid grid-cols-1 gap-px bg-border md:grid-cols-[var(--sp-dim-sidebar-width)_minmax(0,1fr)] lg:grid-cols-1 5xl:grid-cols-2 md:[&>section:last-child:nth-child(odd)]:col-span-2 lg:[&>section:last-child:nth-child(odd)]:col-span-1 5xl:[&>section:last-child:nth-child(odd)]:col-span-2'>
                <section aria-labelledby='editor-section-classify' className={SECTION_CLASS_NAME}>
                    <SectionBar eyebrow='01' title='분류' titleId='editor-section-classify' />
                    <div className='flex flex-col gap-4 p-3.5'>
                        <EditorCategoryField />
                        <EditorTagField />
                    </div>
                </section>
                <section aria-labelledby='editor-section-visibility' className={SECTION_CLASS_NAME}>
                    <SectionBar eyebrow='02' title='공개 설정' titleId='editor-section-visibility' />
                    <EditorVisibilityFields />
                </section>
                <section aria-labelledby='editor-section-images' className={SECTION_CLASS_NAME}>
                    <SectionBar eyebrow='03' title='이미지' titleId='editor-section-images' end={<EditorImageUploadButton />} />
                    <EditorImageGrid />
                </section>
                {post && (
                    <section aria-labelledby='editor-section-info' className={SECTION_CLASS_NAME}>
                        <SectionBar
                            eyebrow='04'
                            title='글 정보 · 위험 구역'
                            titleId='editor-section-info'
                            action={{ label: '글 보기', href: `/article/${post.postId}` }}
                        />
                        <dl className='grid grid-cols-3 gap-px border-b border-border bg-border'>
                            {facts.map((fact) => (
                                <div key={fact.label} className='flex min-w-0 flex-col gap-1.5 bg-card px-3.5 py-2.5'>
                                    <Typography asChild variant='eyebrow' className='font-mono'>
                                        <dt>{fact.label}</dt>
                                    </Typography>
                                    <dd className={FACT_VALUE_CLASS_NAME}>
                                        {fact.dateTime ? <time dateTime={fact.dateTime}>{fact.value}</time> : fact.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        <div className='flex flex-col gap-2.5 p-3.5'>
                            <p className='text-2xs leading-relaxed text-muted-foreground'>
                                {commentCount > 0 ? (
                                    <>
                                        글을 삭제하면 달린 댓글 <span className='font-mono text-foreground tabular-nums'>{commentCount}</span>개도
                                        함께 지워집니다.
                                    </>
                                ) : (
                                    '달린 댓글이 없는 글입니다.'
                                )}{' '}
                                삭제한 글은 되돌릴 수 없습니다.
                            </p>
                            <EditorPostDeleteButton commentCount={commentCount} />
                        </div>
                    </section>
                )}
            </div>
        </VirtualScroll>
    )
}
