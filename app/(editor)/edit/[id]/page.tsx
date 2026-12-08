'use client'

import { useGetPost, useUpdatePost } from '@entities/post.client'
import { toHTMLWithTOC } from '@features/editor/markdown'
import { useDebounce } from '@lib/hooks/use-debounce'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import { Skeleton } from '@sharpening/shadcn/components/skeleton'
import { PostForm } from '@widgets/post/post-form'
import { ReactNode, useEffect, useState } from 'react'

const EditPage = ({ params }: { params: Promise<{ id: string }> }) => {
    const [id, setId] = useState<string>('')
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [categoryId, setCategoryId] = useState<number>()
    const [tagIds, setTagIds] = useState<number[]>([])
    const [previewContent, setPreviewContent] = useState<ReactNode>('')
    const [isInitialized, setIsInitialized] = useState(false)
    const debouncedContent = useDebounce(content, 100)

    const { data: post, isLoading, isError, refetch } = useGetPost(id)
    const { mutate: updatePost } = useUpdatePost(id)

    const handleSave = (isPublished: boolean) => {
        if (!categoryId) return

        const postData = {
            title,
            description: content,
            categoryId,
            tagIds,
            isPublished,
        }
        updatePost(postData)
    }

    useEffect(() => {
        toHTMLWithTOC(debouncedContent).then(({ content }) => {
            setPreviewContent(content)
        })
    }, [debouncedContent])

    useEffect(() => {
        if (post && !isInitialized) {
            setTitle(post.title)
            setContent(post.description)
            setCategoryId(post.categoryId)
            setTagIds(post.tags?.map((tag) => tag.tagId) ?? [])
            setIsInitialized(true)
        }
    }, [post, isInitialized])

    useEffect(() => {
        params.then(({ id }) => setId(id))
    }, [params])

    if (id && isError) {
        return (
            <main className='flex h-dvh flex-col bg-background p-4'>
                <h1 className='sr-only'>글 수정</h1>
                <Alert variant='destructive'>
                    <AlertTitle>글을 불러오지 못했습니다</AlertTitle>
                    <AlertDescription>네트워크 상태를 확인한 뒤 다시 시도해 주세요.</AlertDescription>
                    <div className='mt-2'>
                        <Button variant='outline' size='xs' onClick={() => refetch()}>
                            다시 시도
                        </Button>
                    </div>
                </Alert>
            </main>
        )
    }

    if (!id || isLoading || !isInitialized) {
        return (
            <main role='status' aria-busy='true' aria-label='글 불러오는 중' className='flex h-dvh flex-col bg-background md:flex-row'>
                <div className='flex min-w-0 flex-1 flex-col gap-3 bg-card p-4 md:border-e md:border-border'>
                    <Skeleton className='h-6 w-2/3' />
                    <Skeleton className='h-8 w-full' />
                    <Skeleton className='h-3 w-full' />
                    <Skeleton className='h-3 w-5/6' />
                    <Skeleton className='h-3 w-3/4' />
                </div>
                <div className='hidden min-w-0 flex-1 flex-col gap-3 bg-card p-4 md:flex'>
                    <Skeleton className='h-6 w-1/2' />
                    <Skeleton className='h-3 w-full' />
                    <Skeleton className='h-3 w-5/6' />
                    <Skeleton className='h-3 w-2/3' />
                </div>
            </main>
        )
    }

    return (
        <main className='flex h-dvh flex-col bg-background md:flex-row'>
            <PostForm
                title={title}
                categoryId={categoryId}
                tagIds={tagIds}
                content={content}
                previewContent={previewContent}
                handleSave={handleSave}
                setTitle={setTitle}
                setCategoryId={setCategoryId}
                setTagIds={setTagIds}
                setContent={setContent}
            />
        </main>
    )
}

export default EditPage
