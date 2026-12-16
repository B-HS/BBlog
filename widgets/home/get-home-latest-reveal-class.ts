import { HOME_LATEST_REVEAL_STEPS } from '@widgets/home/home-layout.constant'

export const getHomeLatestRevealClass = (index: number) => HOME_LATEST_REVEAL_STEPS.findLast((step) => index >= step.fromIndex)?.className
