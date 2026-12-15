const MAC_PLATFORM_PATTERN = /Mac|iPhone|iPad/

export const isMacPlatform = () => MAC_PLATFORM_PATTERN.test(navigator.userAgent)
