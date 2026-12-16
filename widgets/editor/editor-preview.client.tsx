'use client'

import { useDeferredValue, type FC } from 'react'
import { FileText } from 'lucide-react'
import { useFormContext, useWatch } from 'react-hook-form'
import { Empty } from '@sharpening/shadcn/components/empty'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { Typography } from '@sharpening/shadcn/components/typography'
import { VirtualScroll } from '@sharpening/shadcn/components/virtual-scroll'
import { cn } from '@sharpening/shadcn/lib/cn'
import { createKstOffsetIso } from '@features/editor/create-kst-offset-iso'
import type { EditorFormValues } from '@features/editor/editor-form.schema'
import { EDITOR_LAYOUT_CLASS } from '@features/editor/editor-layout-class.constant'
import { EditorPreviewBoundary } from '@features/editor/editor-preview-boundary.client'
import { useEditorSession } from '@features/editor/use-editor-session'
import { useIsHydrated } from '@features/editor/use-is-hydrated'
import { validateSchedule } from '@features/editor/validate-schedule'
import { renderMarkdown } from '@features/markdown/render-markdown'
import { PostHead } from '@widgets/post-head/post-head'
import { PostTagList } from '@widgets/post-head/post-tag-list'
import { PostProse } from '@widgets/post-prose/post-prose'

const PROSE_LINE_WIDTHS = ['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3'] as const
const READING_CHARS_PER_MINUTE = 500
const CODE_FENCE_PATTERN = /```[\s\S]*?```/g
const URL_PATTERN = /https?:\/\/\S+/g
const WHITESPACE_PATTERN = /\s/g

const countReadingMinutes = (markdown: string) =>
    Math.max(
        1,
        Math.ceil(
            markdown.replace(CODE_FENCE_PATTERN, '').replace(URL_PATTERN, '').replace(WHITESPACE_PATTERN, '').length / READING_CHARS_PER_MINUTE,
        ),
    )

export const EditorPreview: FC = () => {
    const { control } = useFormContext<EditorFormValues>()
    const [title, description, categoryId, tagIds, isNotice, isHide] = useWatch({
        control,
        name: ['title', 'description', 'categoryId', 'tagIds', 'isNotice', 'isHide'],
    })
    const { categoryOptions, tagOptions, saved, schedule, previewNow } = useEditorSession()
    const deferredDescription = useDeferredValue(description)
    const isHydrated = useIsHydrated()

    const category = categoryOptions.find((item) => item.categoryId === categoryId)
    const tags = tagIds.flatMap((tagId) => tagOptions.filter((tag) => tag.tagId === tagId).map((tag) => ({ tagId: tag.tagId, tag: tag.tag })))
    const hasBody = deferredDescription.trim().length > 0
    const isSchedulePreview =
        saved.status !== 'published' && schedule.mode === 'schedule' && validateSchedule(schedule, Date.parse(previewNow)) === null
    const previewPublishedAt = isSchedulePreview ? new Date(createKstOffsetIso(schedule.date, schedule.time)).toISOString() : saved.publishedAt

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
                            categoryId,
                            categoryName: category?.category ?? null,
                            publishedAt: previewPublishedAt,
                            updatedAt: saved.updatedAt ?? previewNow,
                            isNotice,
                            isHide,
                            isPublished: saved.status === 'published' || saved.status === 'scheduled' || isSchedulePreview,
                            readingMinutes: countReadingMinutes(deferredDescription),
                        }}
                    />
                    <article className='flex min-w-0 flex-1 flex-col border-t border-border bg-card p-4 sm:p-6'>
                        {hasBody && isHydrated && (
                            <EditorPreviewBoundary resetKey={deferredDescription}>
                                <PostProse>{renderMarkdown(deferredDescription).content}</PostProse>
                            </EditorPreviewBoundary>
                        )}
                        {hasBody && !isHydrated && (
                            <div aria-hidden='true' className='flex flex-col gap-3'>
                                {PROSE_LINE_WIDTHS.map((width, index) => (
                                    <Skeleton key={`${width}-${index}`} className={cn('h-3.5', width)} />
                                ))}
                            </div>
                        )}
                        {!hasBody && (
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
