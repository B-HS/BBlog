import { useSyncExternalStore } from 'react'
import { isMacPlatform } from '@features/editor/is-mac-platform'

const subscribeNever = () => () => undefined

export const useIsMacPlatform = () => useSyncExternalStore(subscribeNever, isMacPlatform, () => true)
