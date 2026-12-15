import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCategoryList } from '@entities/category.mock'
import { getImageList } from '@entities/image.mock'
import { getPost } from '@entities/post.mock'
import { getTagList } from '@entities/tag.mock'
import { getMockVariant } from '@lib/mock/variant'
import { EditorSkeleton } from '@widgets/editor/editor-skeleton'
import { EditorWorkspace } from '@widgets/editor/editor-workspace'
import { PageBar } from '@widgets/page-bar/page-bar'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

type EditPageProps = { params: Promise<{ id: string }> }

export const metadata: Metadata = { title: '글 수정' }

const EditPage = async ({ params }: EditPageProps) => {
    const { id } = await params
    const { state, block } = await getMockVariant()

    if (state === 'loading') return <EditorSkeleton />

    if (state === 'error') {
        return (
            <>
                <PageBar eyebrow={`EDIT · #${id}`} title='글 수정' />
                <RouteErrorPanel title='글을 불러오지 못했습니다' description='편집할 글을 받아 오지 못했습니다. 잠시 뒤 다시 시도해 주세요.' />
            </>
        )
    }

    const response = await getPost(id)
    if (!response) notFound()

    const { post } = response
    const [categories, tags, images] = await Promise.all([getCategoryList(), getTagList(), getImageList()])

    return (
        <EditorWorkspace
            post={post}
            initialValues={{
                title: post.title,
                description: post.description,
                categoryId: post.categoryId,
                tagIds: post.tags.map((tag) => tag.tagId),
                isNotice: post.isNotice,
                isHide: post.isHide,
                isComment: post.isComment,
            }}
            saveOutcome='success'
            initialFailedIntent={null}
            categories={categories}
            tags={tags}
            imageSamples={images}
            imageBlock={block}
            previewDates={{ createdAt: post.createdAt, updatedAt: post.updatedAt }}
        />
    )
}

export default EditPage
