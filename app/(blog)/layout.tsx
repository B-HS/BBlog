import { LayoutHeader } from '@widgets/layout/header'
import { FC, Fragment, PropsWithChildren } from 'react'

const Layout: FC<PropsWithChildren> = ({ children }) => {
    return (
        <Fragment>
            <LayoutHeader />
            <main className='flex min-h-0 flex-1 flex-col'>{children}</main>
        </Fragment>
    )
}

export default Layout
