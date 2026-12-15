'use client'

import { useDeferredValue, type FC } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { Typography } from '@sharpening/shadcn/components/typography'
import { VirtualScroll } from '@sharpening/shadcn/components/virtual-scroll'
import { cn } from '@sharpening/shadcn/lib/cn'
import { createExcerpt, countReadingMinutes } from '@entities/post-summary.util'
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
            <div data-slot='editor-preview-bar' className={cn(EDITOR_LAYOUT_CLASS.PANE_BAR, 'hidden xl:flex')}>
                <Typography asChild variant='eyebrow' className='font-mono'>
                    <span>PREVIEW</span>
                </Typography>
                <span className='text-xs font-semibold text-foreground'>미리보기</span>
            </div>
            <VirtualScroll
                mode='container'
                className={cn('flex-1', EDITOR_LAYOUT_CLASS.SCROLL)}
                viewportClassName={EDITOR_LAYOUT_CLASS.SCROLL_VIEWPORT}>
                <div data-slot='editor-preview' className='flex flex-col'>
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
                            excerpt: createExcerpt(deferredDescription),
                            readingMinutes: countReadingMinutes(deferredDescription),
                        }}
                    />
                    <article className='min-w-0 border-t border-border bg-card p-4 sm:p-6'>
                        {hasBody ? (
                            <EditorPreviewBoundary resetKey={deferredDescription}>
                                <PostProse>{renderMarkdown(deferredDescription).content}</PostProse>
                            </EditorPreviewBoundary>
                        ) : (
                            <p className='text-xs text-muted-foreground'>본문을 쓰면 여기에 결과가 보입니다.</p>
                        )}
                        {tags.length > 0 && <PostTagList tags={tags} isPreview className='mt-10 max-w-4xl' />}
                    </article>
                </div>
            </VirtualScroll>
        </>
    )
}
