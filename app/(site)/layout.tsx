import type { FC, PropsWithChildren } from 'react'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'

const SiteLayout: FC<PropsWithChildren> = ({ children }) => (
    <>
        {children}
        <GoToTopRail />
    </>
)

export default SiteLayout
