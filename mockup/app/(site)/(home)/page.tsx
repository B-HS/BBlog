import { getMockVariant } from '@lib/mock/variant'
import { HomeSkeleton } from '@widgets/home/home-skeleton'
import { HomeView } from '@widgets/home/home-view'
import { RouteErrorPanel } from '@widgets/state/route-error-panel'

const HomePage = async () => {
    const { viewer, state } = await getMockVariant()

    if (state === 'loading') return <HomeSkeleton />

    if (state === 'error') return <RouteErrorPanel headingTag='h1' />

    return <HomeView isAdmin={viewer === 'admin'} />
}

export default HomePage
