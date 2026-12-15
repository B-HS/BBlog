import type { ReactNode } from 'react'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'

const SiteLayout = ({ children }: { children: ReactNode }) => (
    <>
        {children}
        <GoToTopRail />
    </>
)

export default SiteLayout
