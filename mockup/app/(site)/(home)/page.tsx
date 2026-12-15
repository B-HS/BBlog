import { SiteMain } from '@lib/layout/site-main'
import { getMockVariant } from '@lib/mock/variant'
import { HomeSkeleton } from '@widgets/home/home-skeleton'
import { HomeView } from '@widgets/home/home-view'
import { SiteFooter } from '@widgets/site-footer/site-footer'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

const HomePage = async () => {
    const { viewer, state } = await getMockVariant()

    if (state === 'loading') return <HomeSkeleton />

    if (state === 'error') {
        return (
            <>
                <SiteMain data-page='home'>
                    <RouteErrorPanel headingTag='h1' />
                </SiteMain>
                <SiteFooter />
            </>
        )
    }

    return <HomeView isAdmin={viewer === 'admin'} />
}

export default HomePage
