import type { Metadata } from 'next'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { MockupIndex } from '@widgets/mockup-index/mockup-index'

export const metadata: Metadata = { title: '시안 목차' }

const MockupIndexPage = () => (
    <>
        <MockupIndex />
        <GoToTopRail />
    </>
)

export default MockupIndexPage
