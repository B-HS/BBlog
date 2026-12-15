import type { FC } from 'react'
import { Badge } from '@sharpening/shadcn/components/badge'
import type { MockViewer } from '@lib/mock/variant.constant'

const VARIANT_BY_VIEWER = {
    guest: 'outline',
    user: 'secondary',
    admin: 'default',
} as const satisfies Record<MockViewer, 'outline' | 'secondary' | 'default'>

type MockupViewerBadgeProps = { viewer: MockViewer }

export const MockupViewerBadge: FC<MockupViewerBadgeProps> = ({ viewer }) => (
    <Badge variant={VARIANT_BY_VIEWER[viewer]} className='font-mono'>
        {viewer}
    </Badge>
)
