'use client'

import { useDeferredValue, type FC } from 'react'
import { FileText } from 'lucide-react'
import { useFormContext, useWatch } from 'react-hook-form'
import { Empty } from '@sharpening/shadcn/components/empty'
import { Typography } from '@sharpening/shadcn/components/typography'
import { VirtualScroll } from '@sharpening/shadcn/components/virtual-scroll'
import { cn } from '@sharpening/shadcn/lib/cn'
import { countReadingMinutes } from '@entities/post-summary.util'
import type { EditorFormValues } from '@features/editor/editor-form.schema'
import { EDITOR_LAYOUT_CLASS } from '@features/editor/editor-layout-class.constant'
import { EditorPreviewBoundary } from '@features/editor/editor-preview-boundary.client'
import { useEditorSession } from '@features/editor/use-editor-session'
import { renderMarkdown } from '@features/markdown/render-markdown'
import { PostHead } from '@widgets/post-head/post-head'
import { PostTagList } from '@widgets/post-head/post-tag-list'
import { PostProse } from '@widgets/post-prose/post-prose'

const UNCATEGORIZED_ID = 0

export const EditorPreview: FC = () => {
    const { control } = useFormContext<EditorFormValues>()
    const [title, description, categoryId, tagIds, isNotice, isHide] = useWatch({
        control,
        name: ['title', 'description', 'categoryId', 'tagIds', 'isNotice', 'isHide'],
    })
    const { categoryOptions, tagOptions, savedPost, previewDates } = useEditorSession()
    const deferredDescription = useDeferredValue(description)

    const category = categoryOptions.find((item) => item.categoryId === categoryId)
    const tags = tagIds.flatMap((tagId) => tagOptions.filter((tag) => tag.tagId === tagId).map((tag) => ({ tagId: tag.tagId, tag: tag.tag })))
    const hasBody = deferredDescription.trim().length > 0

    return (
        <>
            <div data-slot='editor-preview-bar' className={cn(EDITOR_LAYOUT_CLASS.PANE_BAR, EDITOR_LAYOUT_CLASS.PANE_BAR_VISIBILITY)}>
                <Typography asChild variant='eyebrow' className='font-mono'>
                    <span>PREVIEW</span>
                </Typography>
                <span className='text-xs font-semibold text-foreground'>미리보기</span>
            </div>
            <VirtualScroll
                mode='container'
                className={cn('flex-1', EDITOR_LAYOUT_CLASS.SCROLL)}
                viewportClassName={EDITOR_LAYOUT_CLASS.SCROLL_VIEWPORT}>
                <div data-slot='editor-preview' className='flex flex-1 flex-col'>
                    <PostHead
                        titleTag='h2'
                        isPreview
                        post={{
                            title: title.trim(),
                            categoryId: categoryId ?? UNCATEGORIZED_ID,
                            categoryName: category?.category ?? null,
                            createdAt: previewDates.createdAt,
                            updatedAt: previewDates.updatedAt,
                            isNotice,
                            isHide,
                            isPublished: savedPost.status === 'published',
                            readingMinutes: countReadingMinutes(deferredDescription),
                        }}
                    />
                    <article className='flex min-w-0 flex-1 flex-col border-t border-border bg-card p-4 sm:p-6'>
                        {hasBody ? (
                            <EditorPreviewBoundary resetKey={deferredDescription}>
                                <PostProse>{renderMarkdown(deferredDescription).content}</PostProse>
                            </EditorPreviewBoundary>
                        ) : (
                            <Empty
                                data-slot='editor-preview-empty'
                                icon={<FileText aria-hidden='true' className='size-5' />}
                                title='본문이 비어 있습니다'
                                description='본문을 쓰면 여기에 결과가 보입니다.'
                                className='flex-1 p-0'
                            />
                        )}
                        {tags.length > 0 && <PostTagList tags={tags} isPreview className='mt-10' />}
                    </article>
                </div>
            </VirtualScroll>
        </>
    )
}
