'use client'

import { use, type FC } from 'react'
import { LogTotalContext } from '@features/log/log-total-context.client'
import { CountText } from '@features/state/count-text'

const LOG_COUNT_UNIT = '개'

export const LogTotalCount: FC = () => {
    const { total } = use(LogTotalContext)

    return <CountText value={total} unit={LOG_COUNT_UNIT} />
}
