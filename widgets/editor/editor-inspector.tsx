import type { FC } from 'react'
import { VirtualScroll } from '@sharpening/shadcn/components/virtual-scroll'
import { cn } from '@sharpening/shadcn/lib/cn'
import { EditorCategoryField } from '@features/editor/editor-category-field.client'
import { EditorImageGrid } from '@features/editor/editor-image-grid.client'
import { EditorImageUploadButton } from '@features/editor/editor-image-upload-button.client'
import { EDITOR_LAYOUT_CLASS } from '@features/editor/editor-layout-class.constant'
import { EditorPublishActions } from '@features/editor/editor-publish-actions.client'
import { EditorPublishFields } from '@features/editor/editor-publish-fields.client'
import { EditorTagField } from '@features/editor/editor-tag-field.client'
import { EditorVisibilityFields } from '@features/editor/editor-visibility-fields.client'
import { EditorPostInfoSection } from '@widgets/editor/editor-post-info-section.client'
import { SectionBar } from '@widgets/section-bar/section-bar'

const SECTION_CLASS_NAME = 'flex min-w-0 flex-col bg-card'

export const EditorInspector: FC = () => (
    <VirtualScroll mode='container' className={cn('flex-1', EDITOR_LAYOUT_CLASS.SCROLL)} viewportClassName={EDITOR_LAYOUT_CLASS.SCROLL_VIEWPORT}>
        <div data-slot='editor-inspector' className={EDITOR_LAYOUT_CLASS.INSPECTOR_GRID}>
            <section aria-labelledby='editor-section-classify' className={SECTION_CLASS_NAME}>
                <SectionBar eyebrow='01' title='분류' titleId='editor-section-classify' />
                <div className='flex flex-col gap-4 p-3.5'>
                    <EditorCategoryField />
                    <EditorTagField />
                </div>
            </section>
            <section aria-labelledby='editor-section-visibility' className={SECTION_CLASS_NAME}>
                <SectionBar eyebrow='02' title='공개 설정' titleId='editor-section-visibility' />
                <EditorPublishFields />
                <EditorVisibilityFields />
                <EditorPublishActions />
            </section>
            <section aria-labelledby='editor-section-images' className={SECTION_CLASS_NAME}>
                <SectionBar eyebrow='03' title='이미지' titleId='editor-section-images' end={<EditorImageUploadButton />} />
                <EditorImageGrid />
            </section>
            <EditorPostInfoSection className={SECTION_CLASS_NAME} />
        </div>
    </VirtualScroll>
)
