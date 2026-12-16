export const getChangedRangeEnd = (previous: string, next: string) => {
    const sharedLength = Math.min(previous.length, next.length)
    let prefix = 0

    while (prefix < sharedLength && previous[prefix] === next[prefix]) prefix += 1

    let suffix = 0

    while (suffix < sharedLength - prefix && previous[previous.length - 1 - suffix] === next[next.length - 1 - suffix]) suffix += 1

    return next.length - suffix
}
