import { HomeView } from '@widgets/home/home-view'
import { loadHome } from '@widgets/home/load-home'

export const revalidate = 300
export const dynamic = 'error'

const HomePage = async () => <HomeView home={await loadHome()} />

export default HomePage
