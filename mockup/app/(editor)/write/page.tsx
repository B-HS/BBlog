import type { Metadata } from 'next'
import { getCategoryList } from '@entities/category.mock'
import { getImageList } from '@entities/image.mock'
import { getTagList } from '@entities/tag.mock'
import { MOCK_TODAY } from '@lib/constants'
import { getMockVariant } from '@lib/mock/variant'
import { EDITOR_ERROR_DRAFT, EMPTY_EDITOR_VALUES } from '@widgets/editor/editor-initial-values.constant'
import { EditorWorkspace } from '@widgets/editor/editor-workspace'

export const metadata: Metadata = { title: '새 글' }

const WritePage = async () => {
    const { state, block } = await getMockVariant()
    const [categories, tags, images] = await Promise.all([getCategoryList(), getTagList(), getImageList()])
    const isSaveFailing = state === 'error'

    return (
        <EditorWorkspace
            post={null}
            initialValues={isSaveFailing ? EDITOR_ERROR_DRAFT : EMPTY_EDITOR_VALUES}
            saveOutcome={isSaveFailing ? 'error' : 'success'}
            initialFailedIntent={isSaveFailing ? 'publish' : null}
            categories={categories}
            tags={tags}
            imageSamples={images}
            imageBlock={block}
            previewDates={{ createdAt: `${MOCK_TODAY}T00:00:00.000Z` }}
        />
    )
}

export default WritePage
