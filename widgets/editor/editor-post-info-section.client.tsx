'use client'

import type { FC } from 'react'
import { Typography } from '@sharpening/shadcn/components/typography'
import { formatDate, formatDateTime, formatKstIso } from '@lib/format/date'
import { EDITOR_PATH } from '@features/editor/editor.constant'
import { EditorPostDeleteButton } from '@features/editor/editor-post-delete-button.client'
import { useEditorSession } from '@features/editor/use-editor-session'
import { SectionBar } from '@widgets/section-bar/section-bar'

type EditorPostInfoSectionProps = { className: string }

type PostFact = { label: string; value: string; dateTime?: string }

const FACT_VALUE_CLASS_NAME = 'font-mono text-xs text-foreground tabular-nums'
const PUBLISHED_FACT_LABEL = { scheduled: 'SCHEDULED', published: 'PUBLISHED', draft: 'PUBLISHED', unsaved: 'PUBLISHED' } as const

export const EditorPostInfoSection: FC<EditorPostInfoSectionProps> = ({ className }) => {
    const { saved, commentCount } = useEditorSession()
    const { postId, status, publishedAt, createdAt, updatedAt, isPublicHidden } = saved

    if (postId === null) return null

    const isPublicPage = status === 'published' && !isPublicHidden
    const facts: PostFact[] = [
        { label: 'POST', value: `#${postId}` },
        ...(createdAt ? [{ label: 'CREATED', value: formatDate(createdAt), dateTime: createdAt }] : []),
        ...(publishedAt ? [{ label: PUBLISHED_FACT_LABEL[status], value: formatDateTime(publishedAt), dateTime: publishedAt }] : []),
        ...(updatedAt ? [{ label: 'UPDATED', value: formatDate(updatedAt), dateTime: updatedAt }] : []),
    ]

    return (
        <section aria-labelledby='editor-section-info' className={className}>
            <SectionBar
                eyebrow='04'
                title='글 정보 · 위험 구역'
                titleId='editor-section-info'
                action={
                    isPublicPage ? { label: '글 보기', href: EDITOR_PATH.ARTICLE(postId) } : { label: '미리보기', href: EDITOR_PATH.PREVIEW(postId) }
                }
            />
            <dl className='flex flex-col'>
                {facts.map((fact) => (
                    <div key={fact.label} className='flex min-w-0 items-center justify-between gap-3 border-b border-border px-3.5 py-2'>
                        <Typography asChild variant='eyebrow' className='font-mono'>
                            <dt>{fact.label}</dt>
                        </Typography>
                        <dd className={FACT_VALUE_CLASS_NAME}>
                            {fact.dateTime ? <time dateTime={formatKstIso(fact.dateTime)}>{fact.value}</time> : fact.value}
                        </dd>
                    </div>
                ))}
            </dl>
            <div className='flex flex-col gap-2.5 p-3.5'>
                <p className='text-2xs leading-relaxed text-muted-foreground'>
                    {commentCount > 0 ? (
                        <>
                            글을 삭제하면 달린 댓글 <span className='font-mono text-foreground tabular-nums'>{commentCount}</span>개도 함께
                            지워집니다.
                        </>
                    ) : (
                        '달린 댓글이 없는 글입니다.'
                    )}{' '}
                    삭제한 글은 되돌릴 수 없습니다.
                </p>
                <EditorPostDeleteButton postId={postId} commentCount={commentCount} />
            </div>
        </section>
    )
}
