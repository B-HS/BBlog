import { useSyncExternalStore } from 'react'

export const useMediaQuery = (query: string) =>
    useSyncExternalStore(
        (onChange) => {
            const mediaQueryList = window.matchMedia(query)
            mediaQueryList.addEventListener('change', onChange)

            return () => mediaQueryList.removeEventListener('change', onChange)
        },
        () => window.matchMedia(query).matches,
        () => false,
    )
