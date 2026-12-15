import type { ComponentProps, FC } from 'react'
import { Badge } from '@sharpening/shadcn/components/badge'
import type { MockApiPriority } from '@lib/mock/mock-screens.constant'

const VARIANT_BY_PRIORITY = {
    필수: 'signal',
    권장: 'secondary',
    선택: 'outline',
} as const satisfies Record<MockApiPriority, ComponentProps<typeof Badge>['variant']>

type MockupPriorityBadgeProps = Omit<ComponentProps<typeof Badge>, 'variant'> & { priority: MockApiPriority }

export const MockupPriorityBadge: FC<MockupPriorityBadgeProps> = ({ priority, children, ...props }) => (
    <Badge variant={VARIANT_BY_PRIORITY[priority]} {...props}>
        {children ?? priority}
    </Badge>
)
