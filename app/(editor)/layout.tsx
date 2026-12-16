import type { FC, PropsWithChildren } from 'react'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { requireEditorAdmin } from '@widgets/editor/require-editor-admin'

const EditorLayout: FC<PropsWithChildren> = async ({ children }) => {
    await requireEditorAdmin()

    return (
        <>
            <main className='flex flex-1 flex-col'>{children}</main>
            <GoToTopRail className='lg:hidden' />
        </>
    )
}

export default EditorLayout
