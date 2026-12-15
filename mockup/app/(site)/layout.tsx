import type { ReactNode } from 'react'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { SiteFooter } from '@widgets/site-footer/site-footer'

const SiteLayout = ({ children }: { children: ReactNode }) => (
    <>
        <main className='flex flex-1 flex-col'>{children}</main>
        <SiteFooter />
        <GoToTopRail />
    </>
)

export default SiteLayout
