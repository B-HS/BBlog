'use client'

import { useGetCategoryList } from '@entities/category.client'
import { useGetTagList } from '@entities/tag.client'
import { Editor } from '@features/editor/editor'
import { Button } from '@sharpening/shadcn/components/button'
import { CategorySelect } from '../category/category-select'
import { PostImages } from './post-images'
import { TagSelect } from '../tag/tag-select'
import { FC, Fragment, ReactNode } from 'react'
import { PostHeader } from './post-header'
import { PostTagList } from './post-tag-list'
import dayjs from 'dayjs'

const PREVIEW_SCROLL_CLASS = 'min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--sp-border)_transparent] [scrollbar-width:thin]'

type PostFormProps = {
    title: string
    categoryId?: number
    tagIds: number[]
    content: string
    previewContent: ReactNode
    handleSave: (isPublished: boolean) => void
    setTitle: (title: string) => void
    setCategoryId: (categoryId: number) => void
    setTagIds: (tagIds: number[]) => void
    setContent: (content: string) => void
}

export const PostForm: FC<PostFormProps> = ({
    title,
    categoryId,
    tagIds,
    content,
    previewContent,
    handleSave,
    setTitle,
    setCategoryId,
    setTagIds,
    setContent,
}) => {
    const { data: tags } = useGetTagList()
    const { data: category } = useGetCategoryList()
    const selectedTags = tags?.filter((tag) => tagIds?.includes(tag.tagId)) ?? []

    return (
        <Fragment>
            <section
                aria-label='글 편집'
                className='flex min-h-0 w-full min-w-0 flex-1 flex-col bg-card md:w-1/2 md:flex-none md:border-e md:border-border'>
                <input
                    aria-label='제목'
                    placeholder='제목을 입력해주세요'
                    type='text'
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className='h-11 w-full shrink-0 border-b border-border bg-transparent px-4 text-lg font-semibold tracking-tight text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'
                />
                <div className='grid shrink-0 grid-cols-1 gap-3 border-b border-border p-4 sm:grid-cols-2'>
                    <CategorySelect value={categoryId} onChange={setCategoryId} />
                    <TagSelect selectedTagIds={tagIds} onChange={setTagIds} />
                </div>
                <Editor content={content} setContent={setContent} />
                <PostImages />
                <div className='flex h-10 shrink-0 items-stretch border-t border-border'>
                    <Button type='button' variant='ghost' size='bar' onClick={() => handleSave(false)} className='flex-1 border-e border-border'>
                        임시저장
                    </Button>
                    <Button type='button' variant='default' size='bar' onClick={() => handleSave(true)} className='flex-1'>
                        발행
                    </Button>
                </div>
            </section>
            <section aria-label='미리보기' className='hidden min-w-0 flex-col bg-card md:flex md:w-1/2'>
                <div className={PREVIEW_SCROLL_CLASS}>
                    <article className='min-w-0'>
                        <PostHeader
                            title={title}
                            category={category?.find((c) => c.categoryId === categoryId)?.category}
                            createdAt={dayjs('2025-01-01').toDate()}
                        />
                        <div className='p-4 sm:p-6'>{previewContent}</div>
                        {selectedTags.length > 0 && (
                            <div className='border-t border-border p-4'>
                                <PostTagList tags={selectedTags} />
                            </div>
                        )}
                    </article>
                </div>
            </section>
        </Fragment>
    )
}
