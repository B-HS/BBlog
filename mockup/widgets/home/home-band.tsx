import type { FC, ReactNode } from 'react'

type HomeBandProps = {
    label: string
    children: ReactNode
}

export const HomeBand: FC<HomeBandProps> = ({ label, children }) => (
    <div data-slot='home-band' data-band={label} className='overflow-clip border-b border-border'>
        <div className='grid gap-px bg-border xl:-mb-px xl:grid-cols-12'>{children}</div>
    </div>
)
