import { getSiteSettings } from '@entities/site-settings'
import { HomeView } from '@widgets/home/home-view'
import { loadHome } from '@widgets/home/load-home'
import { buildHomeMetadata } from '@lib/seo/home-metadata'
import { buildHomeJsonLd } from '@lib/seo/json-ld/home-json-ld'
import { JsonLdScript } from '@lib/seo/json-ld-script'

export const generateMetadata = async () => buildHomeMetadata(await getSiteSettings())

export const revalidate = 300
export const dynamic = 'error'

const HomePage = async () => {
    const [home, siteSettings] = await Promise.all([loadHome(), getSiteSettings()])

    return (
        <>
            <JsonLdScript graph={buildHomeJsonLd(home.recent.data, siteSettings)} />
            <HomeView home={home} tagline={siteSettings.profile.tagline} />
        </>
    )
}

export default HomePage
