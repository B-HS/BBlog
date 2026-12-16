import { useSyncExternalStore } from 'react'

const subscribeNever = () => () => undefined

export const useIsHydrated = () =>
    useSyncExternalStore(
        subscribeNever,
        () => true,
        () => false,
    )
