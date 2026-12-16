'use client'

import type { FC } from 'react'
import { AccountCellPlaceholder } from '@features/site-header/account-cell-placeholder'
import { LoginCell } from '@features/site-header/login-cell.client'
import { ViewerMenu } from '@features/site-header/viewer-menu.client'
import { useViewer } from '@features/state/use-viewer.client'

export const AccountCell: FC = () => {
    const viewer = useViewer()

    if (viewer.status === 'pending') return <AccountCellPlaceholder />
    if (viewer.status === 'guest') return <LoginCell />

    return <ViewerMenu user={viewer.user} isAdmin={viewer.status === 'admin'} />
}
