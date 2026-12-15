import type { ReactNode } from 'react'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'

const EditorLayout = ({ children }: { children: ReactNode }) => (
    <>
        <main className='flex flex-1 flex-col'>{children}</main>
        <GoToTopRail className='lg:hidden' />
    </>
)

export default EditorLayout
