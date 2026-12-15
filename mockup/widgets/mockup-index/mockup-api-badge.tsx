import type { FC } from 'react'
import { MOCK_API_PROPOSALS, type MockApiId } from '@lib/mock/mock-screens.constant'
import { MockupPriorityBadge } from '@widgets/mockup-index/mockup-priority-badge'

type MockupApiBadgeProps = { apiId: MockApiId }

export const MockupApiBadge: FC<MockupApiBadgeProps> = ({ apiId }) => {
    const proposal = MOCK_API_PROPOSALS.find((item) => item.id === apiId)

    if (!proposal) {
        return null
    }

    return (
        <MockupPriorityBadge priority={proposal.priority} title={`${proposal.priority} · ${proposal.title}`} className='font-mono'>
            {apiId}
        </MockupPriorityBadge>
    )
}
