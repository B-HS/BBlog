import { HomeView } from '@widgets/home/home-view'
import { loadHome } from '@widgets/home/load-home'
import { HOME_METADATA } from '@lib/seo/home-metadata'
import { buildHomeJsonLd } from '@lib/seo/json-ld/home-json-ld'
import { JsonLdScript } from '@lib/seo/json-ld-script'

export const metadata = HOME_METADATA

export const revalidate = 300
export const dynamic = 'error'

const HomePage = async () => {
    const home = await loadHome()

    return (
        <>
            <JsonLdScript graph={buildHomeJsonLd(home.recent.data)} />
            <HomeView home={home} />
        </>
    )
}

export default HomePage
