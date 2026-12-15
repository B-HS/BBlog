import { notFound } from 'next/navigation'
import type { FC, PropsWithChildren } from 'react'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { getSession } from '@entities/session.mock'

const EditorLayout: FC<PropsWithChildren> = async ({ children }) => {
    const session = await getSession()

    if (session?.user.role !== 'admin') {
        notFound()
    }

    return (
        <>
            <main className='flex flex-1 flex-col'>{children}</main>
            <GoToTopRail className='lg:hidden' />
        </>
    )
}

export default EditorLayout
