import type { ComponentProps, FC } from 'react'
import type { Element } from 'hast'
import { toString } from 'hast-util-to-string'
import { CodeBlock } from '@sharpening/shadcn/components/code-block'

type MarkdownCodeBlockProps = ComponentProps<'pre'> & { node?: Element }

const LANGUAGE_CLASS_PREFIX = 'language-'
const PLAIN_LANGUAGE = 'text'
const UNHIGHLIGHTED_LANGUAGES = new Set([PLAIN_LANGUAGE, 'txt', 'plaintext', 'plain'])
const FILENAME_META_PATTERN = /(?:title|file|filename)=["']?([^"'\s]+)["']?/

export const MarkdownCodeBlock: FC<MarkdownCodeBlockProps> = ({ node, children }) => {
    const codeElement = node?.children.find((child) => child.type === 'element' && child.tagName === 'code')

    if (!codeElement || codeElement.type !== 'element') {
        return <pre className='overflow-x-auto overflow-y-hidden border border-border bg-sidebar p-3 font-mono text-2xs'>{children}</pre>
    }

    const classNames = codeElement.properties.className
    const languageClassName = Array.isArray(classNames) ? classNames.map(String).find((name) => name.startsWith(LANGUAGE_CLASS_PREFIX)) : undefined
    const language = languageClassName?.slice(LANGUAGE_CLASS_PREFIX.length) ?? PLAIN_LANGUAGE
    const filename = codeElement.data?.meta?.match(FILENAME_META_PATTERN)?.[1]

    return <CodeBlock code={toString(codeElement)} language={language} filename={filename} isHighlighted={!UNHIGHLIGHTED_LANGUAGES.has(language)} />
}
