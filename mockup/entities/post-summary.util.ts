const EXCERPT_MAX_LENGTH = 200
const EXCERPT_ELLIPSIS = '…'
const READING_CHARS_PER_MINUTE = 500
const CODE_FENCE_PATTERN = /```[\s\S]*?```/g
const URL_PATTERN = /https?:\/\/\S+/g

export const createExcerpt = (markdown: string) => {
    const plain = markdown
        .replace(CODE_FENCE_PATTERN, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(URL_PATTERN, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/^\s{0,3}(?:#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
        .replace(/\[[ xX]\]\s+/g, '')
        .replace(/`([^`]*)`/g, '$1')
        .replace(/[*~]+/g, '')
        .replace(/\|/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()

    if (plain.length <= EXCERPT_MAX_LENGTH) return plain

    return `${plain.slice(0, EXCERPT_MAX_LENGTH).trimEnd()}${EXCERPT_ELLIPSIS}`
}

export const countReadingMinutes = (markdown: string) => {
    const characterCount = markdown.replace(CODE_FENCE_PATTERN, '').replace(URL_PATTERN, '').replace(/\s/g, '').length

    return Math.max(1, Math.ceil(characterCount / READING_CHARS_PER_MINUTE))
}
