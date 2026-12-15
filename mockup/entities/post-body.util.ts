const CODE_FENCE = '```'

export const createCodeBlock = (language: string, source: string) => `${CODE_FENCE}${language}\n${source}\n${CODE_FENCE}`

export const createPostBody = (...blocks: string[]) => blocks.join('\n\n')
